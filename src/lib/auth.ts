import crypto from "crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { appendAuditLog, loadDb, persistDb, toPublicUser } from "@/lib/db";
import { getJwtSecretString } from "@/lib/env";
import type { Organization, PublicUser, RLSContext, User, UserRole } from "@/lib/types";

export const SESSION_COOKIE_NAME = "shongket_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getJwtKey(): Uint8Array {
  return new TextEncoder().encode(getJwtSecretString());
}

export interface SessionClaims {
  sub: string;
  orgId: string;
  role: UserRole;
  jti: string;
}

export async function createSessionForUser(
  user: User,
  meta: { userAgent?: string; ipAddress?: string } = {}
): Promise<{ token: string; sessionId: string; expiresAt: string }> {
  const sessionId = `ses_${crypto.randomBytes(12).toString("hex")}`;
  const expiresAtDate = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);
  const expiresAt = expiresAtDate.toISOString();

  const db = await loadDb();
  db.sessions.unshift({
    id: sessionId,
    userId: user.id,
    orgId: user.orgId,
    userAgent: (meta.userAgent || "Web Client").slice(0, 180),
    ipAddress: (meta.ipAddress || "127.0.0.1").slice(0, 64),
    createdAt: new Date().toISOString(),
    expiresAt,
    revokedAt: null,
  });
  // Keep latest 100 sessions overall to bound state size
  if (db.sessions.length > 200) {
    db.sessions = db.sessions.slice(0, 200);
  }
  const dbUser = db.users.find((u) => u.id === user.id);
  if (dbUser) dbUser.lastLoginAt = new Date().toISOString();
  await persistDb(db);

  const token = await new SignJWT({
    orgId: user.orgId,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setJti(sessionId)
    .setIssuedAt()
    .setExpirationTime(expiresAtDate)
    .sign(getJwtKey());

  return { token, sessionId, expiresAt };
}

export function buildSessionCookieOptions(maxAge = SESSION_TTL_SECONDS) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

export async function verifySessionToken(token: string): Promise<SessionClaims | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtKey());
    if (
      typeof payload.sub !== "string" ||
      typeof payload.orgId !== "string" ||
      typeof payload.role !== "string" ||
      typeof payload.jti !== "string"
    ) {
      return null;
    }

    const db = await loadDb();
    const session = db.sessions.find((s) => s.id === payload.jti);
    if (!session || session.revokedAt) {
      return null;
    }
    if (new Date(session.expiresAt).getTime() <= Date.now()) {
      return null;
    }

    return {
      sub: payload.sub,
      orgId: payload.orgId,
      role: payload.role as UserRole,
      jti: payload.jti,
    };
  } catch {
    return null;
  }
}

export async function getAuthenticatedContext(): Promise<{
  user: PublicUser;
  org: Organization;
  sessionId: string;
  rls: RLSContext;
} | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const claims = await verifySessionToken(token);
  if (!claims) return null;

  const db = await loadDb();
  const user = db.users.find((u) => u.id === claims.sub);
  if (!user) return null;
  const org = db.organizations.find((o) => o.id === user.orgId);
  if (!org) return null;

  return {
    user: toPublicUser(user),
    org,
    sessionId: claims.jti,
    rls: {
      userId: user.id,
      orgId: org.id,
      role: user.role,
    },
  };
}

export async function revokeSessionById(sessionId: string, actorUserId?: string): Promise<boolean> {
  const db = await loadDb();
  const session = db.sessions.find((s) => s.id === sessionId);
  if (!session) return false;
  if (actorUserId && session.userId !== actorUserId) return false;
  session.revokedAt = new Date().toISOString();
  await persistDb(db);
  await appendAuditLog({
    orgId: session.orgId,
    userId: session.userId,
    action: "auth.session_revoked",
    resource: `session:${sessionId}`,
    outcome: "allow",
  });
  return true;
}

const ROLE_RANK: Record<UserRole, number> = {
  free: 1,
  pro_bdt: 2,
  nrb_usd: 3,
  institutional_b2b: 4,
  admin: 5,
};

export function hasRoleAtLeast(userRole: UserRole, minimum: UserRole): boolean {
  return (ROLE_RANK[userRole] ?? 0) >= (ROLE_RANK[minimum] ?? 99);
}

export function roleLabel(role: UserRole): string {
  const labels: Record<UserRole, string> = {
    free: "Free Retail",
    pro_bdt: "Pro Investor (BDT)",
    nrb_usd: "NRB Global (USD)",
    institutional_b2b: "Institutional B2B",
    admin: "Platform Admin",
  };
  return labels[role] ?? role;
}
