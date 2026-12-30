import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAuthenticatedContext, hasRoleAtLeast } from "@/lib/auth";
import { appendAuditLog, listApiKeysRls, loadDb, persistDb, revokeApiKeyRls, RLSViolationError } from "@/lib/db";
import { sanitizeText, verifyCsrfOrigin } from "@/lib/security";

const createKeySchema = z.object({
  label: z.string().min(2).max(60),
  scopes: z
    .array(z.enum(["quotes:read", "fundamentals:read", "disclosures:read", "blocks:read"]))
    .min(1),
});

export async function GET() {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  const keys = await listApiKeysRls(ctx.rls);
  return NextResponse.json({
    canIssueKeys: hasRoleAtLeast(ctx.user.role, "institutional_b2b"),
    keys: keys.map((k) => ({
      id: k.id,
      label: k.label,
      keyPrefix: k.keyPrefix,
      scopes: k.scopes,
      lastUsedAt: k.lastUsedAt,
      revokedAt: k.revokedAt,
      createdAt: k.createdAt,
    })),
  });
}

export async function POST(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const ctx = await getAuthenticatedContext();
  if (!ctx) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  if (!hasRoleAtLeast(ctx.user.role, "institutional_b2b")) {
    return NextResponse.json(
      { error: "B2B API keys require Institutional Desk tier or Admin access." },
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = createKeySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid API key label or scopes" }, { status: 400 });

  const rawSecret = `shk_live_${crypto.randomBytes(18).toString("hex")}`;
  const hash = crypto.createHash("sha256").update(rawSecret).digest("hex");
  const prefix = `${rawSecret.slice(0, 14)}…${rawSecret.slice(-4)}`;

  const db = await loadDb();
  const record = {
    id: `key_${crypto.randomBytes(6).toString("hex")}`,
    userId: ctx.user.id,
    orgId: ctx.org.id,
    label: sanitizeText(parsed.data.label, 60),
    keyPrefix: prefix,
    keyHash: hash,
    scopes: parsed.data.scopes,
    lastUsedAt: null,
    revokedAt: null,
    createdAt: new Date().toISOString(),
  };

  db.apiKeys.unshift(record);
  await persistDb(db);
  await appendAuditLog({
    orgId: ctx.org.id,
    userId: ctx.user.id,
    action: "api_key.created",
    resource: `api_key:${record.id}`,
    outcome: "allow",
  });

  return NextResponse.json(
    {
      apiKey: rawSecret, // Displayed only once at creation time
      record: {
        id: record.id,
        label: record.label,
        keyPrefix: record.keyPrefix,
        scopes: record.scopes,
        createdAt: record.createdAt,
      },
    },
    { status: 201 }
  );
}

export async function DELETE(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const ctx = await getAuthenticatedContext();
  if (!ctx) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  const keyId = new URL(request.url).searchParams.get("id");
  if (!keyId) return NextResponse.json({ error: "Missing ?id=" }, { status: 400 });

  try {
    await revokeApiKeyRls(ctx.rls, keyId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof RLSViolationError) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    return NextResponse.json({ error: "API key not found" }, { status: 404 });
  }
}
