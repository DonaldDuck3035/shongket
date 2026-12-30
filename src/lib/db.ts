import crypto from "crypto";
import fs from "fs";
import path from "path";
import { get, put } from "@vercel/blob";
import { getDbEncryptionKeyHex, getServerEnv } from "@/lib/env";
import type {
  AlertRule,
  ApiKeyRecord,
  AuditLogEntry,
  DatabaseSchema,
  EmailOutboxRecord,
  InvoiceRecord,
  NotificationItem,
  Organization,
  PortfolioLot,
  RLSContext,
  User,
  UserSession,
  WebhookEventRecord,
} from "@/lib/types";

const DB_VERSION = 1;
const BLOB_PATH = "shongket-state/db-v1.enc";

export class RLSViolationError extends Error {
  status = 403;
  constructor(message = "Row-Level Security policy violation: access denied.") {
    super(message);
    this.name = "RLSViolationError";
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const key = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${key}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, expectedHex] = storedHash.split(":");
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function hashSeedPassword(password: string): string {
  const salt = "shongket_seed_salt_v1_dhaka2026";
  const key = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${key}`;
}

function deriveAesKey(): Buffer {
  const raw = getDbEncryptionKeyHex();
  return crypto.createHash("sha256").update(raw).digest();
}

function encryptPayload(plaintext: string): Buffer {
  const iv = crypto.randomBytes(12);
  const key = deriveAesKey();
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]);
}

function decryptPayload(payload: Buffer): string {
  const iv = payload.subarray(0, 12);
  const tag = payload.subarray(12, 28);
  const ciphertext = payload.subarray(28);
  const key = deriveAesKey();
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
}

function getLocalDbPath(): string {
  if (process.env.SHONGKET_LOCAL_DB_PATH) {
    return process.env.SHONGKET_LOCAL_DB_PATH;
  }
  if (process.env.VERCEL === "1" || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return path.join("/tmp", "shongket-db.json");
  }
  return path.join(process.cwd(), ".local-db", "shongket-db.json");
}

function buildSeedDatabase(): DatabaseSchema {
  const now = new Date().toISOString();
  const daysFromNow = (d: number) => new Date(Date.now() + d * 86_400_000).toISOString();

  const organizations: Organization[] = [
    {
      id: "org_dhaka_pro",
      name: "Meghna Retail Portfolio",
      slug: "meghna-retail",
      country: "Bangladesh",
      plan: "pro_bdt",
      billingMode: "test",
      subscriptionStatus: "active",
      trialEndsAt: null,
      dunningGraceUntil: null,
      validUntil: daysFromNow(28),
      createdAt: daysFromNow(-60),
      updatedAt: now,
    },
    {
      id: "org_nrb_london",
      name: "Canary Wharf NRB Desk",
      slug: "canary-wharf-nrb",
      country: "United Kingdom",
      plan: "nrb_usd",
      billingMode: "test",
      subscriptionStatus: "active",
      trialEndsAt: null,
      dunningGraceUntil: null,
      validUntil: daysFromNow(30),
      createdAt: daysFromNow(-45),
      updatedAt: now,
    },
    {
      id: "org_motijheel_trec",
      name: "Motijheel Alpha Securities (TREC-142)",
      slug: "motijheel-alpha",
      country: "Bangladesh",
      plan: "institutional_b2b",
      billingMode: "test",
      subscriptionStatus: "active",
      trialEndsAt: null,
      dunningGraceUntil: null,
      validUntil: daysFromNow(180),
      createdAt: daysFromNow(-90),
      updatedAt: now,
    },
    {
      id: "org_free_starter",
      name: "Starter Retail BO",
      slug: "starter-retail",
      country: "Bangladesh",
      plan: "free",
      billingMode: "test",
      subscriptionStatus: "active",
      trialEndsAt: null,
      dunningGraceUntil: null,
      validUntil: null,
      createdAt: daysFromNow(-12),
      updatedAt: now,
    },
  ];

  const users: User[] = [
    {
      id: "usr_pro_dhaka",
      orgId: "org_dhaka_pro",
      name: "Nafis Chowdhury",
      email: "pro@shongket.bd",
      passwordHash: hashSeedPassword("ShongketDemo2026!"),
      role: "pro_bdt",
      residency: "resident",
      currency: "BDT",
      locale: "en",
      emailVerified: true,
      isDemo: true,
      unsubscribedEmails: false,
      createdAt: daysFromNow(-60),
      lastLoginAt: now,
    },
    {
      id: "usr_nrb_london",
      orgId: "org_nrb_london",
      name: "Samira Haque",
      email: "nrb@shongket.bd",
      passwordHash: hashSeedPassword("ShongketDemo2026!"),
      role: "nrb_usd",
      residency: "nrb",
      currency: "USD",
      locale: "en",
      emailVerified: true,
      isDemo: true,
      unsubscribedEmails: false,
      createdAt: daysFromNow(-45),
      lastLoginAt: now,
    },
    {
      id: "usr_inst_b2b",
      orgId: "org_motijheel_trec",
      name: "Tariqul Islam, CFA",
      email: "desk@motijheelalpha.bd",
      passwordHash: hashSeedPassword("ShongketDemo2026!"),
      role: "institutional_b2b",
      residency: "corporate",
      currency: "USD",
      locale: "en",
      emailVerified: true,
      isDemo: true,
      unsubscribedEmails: false,
      createdAt: daysFromNow(-90),
      lastLoginAt: now,
    },
    {
      id: "usr_free_retail",
      orgId: "org_free_starter",
      name: "Rashed Karim",
      email: "free@shongket.bd",
      passwordHash: hashSeedPassword("ShongketDemo2026!"),
      role: "free",
      residency: "resident",
      currency: "BDT",
      locale: "en",
      emailVerified: false,
      emailVerificationToken: "verify_demo_free_token_2026",
      isDemo: true,
      unsubscribedEmails: false,
      createdAt: daysFromNow(-12),
      lastLoginAt: now,
    },
    {
      id: "usr_platform_admin",
      orgId: "org_motijheel_trec",
      name: "Shongket Security Admin",
      email: "admin@shongket.bd",
      passwordHash: hashSeedPassword("ShongketDemo2026!"),
      role: "admin",
      residency: "corporate",
      currency: "BDT",
      locale: "en",
      emailVerified: true,
      isDemo: true,
      unsubscribedEmails: false,
      createdAt: daysFromNow(-120),
      lastLoginAt: now,
    },
  ];

  const portfolioLots: PortfolioLot[] = [
    {
      id: "lot_pro_1",
      userId: "usr_pro_dhaka",
      orgId: "org_dhaka_pro",
      ticker: "SQURPHARMA",
      tradeDate: "2024-04-18",
      type: "BUY",
      quantity: 2000,
      priceBdt: 206.5,
      commissionRate: 0.004,
      feesBdt: 1652,
      source: "csv_import",
      notes: "Core pharma accumulation",
      createdAt: daysFromNow(-50),
    },
    {
      id: "lot_pro_2",
      userId: "usr_pro_dhaka",
      orgId: "org_dhaka_pro",
      ticker: "BRACBANK",
      tradeDate: "2024-08-22",
      type: "BUY",
      quantity: 12000,
      priceBdt: 41.2,
      commissionRate: 0.004,
      feesBdt: 1977.6,
      source: "csv_import",
      notes: "SME banking leader",
      createdAt: daysFromNow(-48),
    },
    {
      id: "lot_pro_3",
      userId: "usr_pro_dhaka",
      orgId: "org_dhaka_pro",
      ticker: "BRACBANK",
      tradeDate: "2025-06-15",
      type: "BONUS",
      quantity: 1800,
      priceBdt: 0,
      commissionRate: 0,
      feesBdt: 0,
      source: "manual",
      notes: "15% Stock Dividend — diluted cost basis",
      createdAt: daysFromNow(-40),
    },
    {
      id: "lot_pro_4",
      userId: "usr_pro_dhaka",
      orgId: "org_dhaka_pro",
      ticker: "SQURPHARMA",
      tradeDate: "2025-12-20",
      type: "DIVIDEND",
      quantity: 2000,
      priceBdt: 11.0,
      commissionRate: 0,
      feesBdt: 0,
      source: "manual",
      notes: "110% cash dividend (Tk 11/share)",
      createdAt: daysFromNow(-10),
    },
    {
      id: "lot_pro_5",
      userId: "usr_pro_dhaka",
      orgId: "org_dhaka_pro",
      ticker: "ENVOYTEX",
      tradeDate: "2025-03-11",
      type: "BUY",
      quantity: 5000,
      priceBdt: 36.4,
      commissionRate: 0.004,
      feesBdt: 728,
      source: "csv_import",
      notes: "Export denim value play",
      createdAt: daysFromNow(-30),
    },
    {
      id: "lot_nrb_1",
      userId: "usr_nrb_london",
      orgId: "org_nrb_london",
      ticker: "GP",
      tradeDate: "2024-06-10",
      type: "BUY",
      quantity: 1500,
      priceBdt: 292.0,
      commissionRate: 0.004,
      feesBdt: 1752,
      source: "csv_import",
      notes: "NRB dividend anchor",
      createdAt: daysFromNow(-35),
    },
    {
      id: "lot_nrb_2",
      userId: "usr_nrb_london",
      orgId: "org_nrb_london",
      ticker: "BATBC",
      tradeDate: "2024-09-05",
      type: "BUY",
      quantity: 1000,
      priceBdt: 360.0,
      commissionRate: 0.004,
      feesBdt: 1440,
      source: "csv_import",
      notes: "NRB multinational basket",
      createdAt: daysFromNow(-32),
    },
    {
      id: "lot_nrb_3",
      userId: "usr_nrb_london",
      orgId: "org_nrb_london",
      ticker: "GP",
      tradeDate: "2025-05-02",
      type: "DIVIDEND",
      quantity: 1500,
      priceBdt: 33.0,
      commissionRate: 0,
      feesBdt: 0,
      source: "manual",
      notes: "330% cash dividend (25% NRB WHT applies)",
      createdAt: daysFromNow(-18),
    },
    {
      id: "lot_free_1",
      userId: "usr_free_retail",
      orgId: "org_free_starter",
      ticker: "CITYBANK",
      tradeDate: "2025-02-04",
      type: "BUY",
      quantity: 1000,
      priceBdt: 21.8,
      commissionRate: 0.004,
      feesBdt: 87.2,
      source: "manual",
      notes: "Starter holding",
      createdAt: daysFromNow(-12),
    },
  ];

  const alertRules: AlertRule[] = [
    {
      id: "alt_pro_1",
      userId: "usr_pro_dhaka",
      orgId: "org_dhaka_pro",
      ticker: "BRACBANK",
      condition: "BLOCK_TRADE_5L",
      thresholdValue: 500000,
      channels: ["in_app", "email", "web_push"],
      active: true,
      lastTriggeredAt: daysFromNow(-1),
      createdAt: daysFromNow(-22),
    },
    {
      id: "alt_pro_2",
      userId: "usr_pro_dhaka",
      orgId: "org_dhaka_pro",
      ticker: "SQURPHARMA",
      condition: "INSIDER_FILING",
      thresholdValue: null,
      channels: ["in_app", "telegram"],
      active: true,
      lastTriggeredAt: daysFromNow(-1),
      createdAt: daysFromNow(-15),
    },
    {
      id: "alt_nrb_1",
      userId: "usr_nrb_london",
      orgId: "org_nrb_london",
      ticker: "ISLAMIBANK",
      condition: "Z_CATEGORY_RISK",
      thresholdValue: null,
      channels: ["in_app", "email"],
      active: true,
      lastTriggeredAt: daysFromNow(-2),
      createdAt: daysFromNow(-14),
    },
  ];

  const notifications: NotificationItem[] = [
    {
      id: "ntf_1",
      userId: "usr_pro_dhaka",
      orgId: "org_dhaka_pro",
      title: "Block Trade Alert: BRACBANK (+2.20% Premium)",
      body: "820,000 shares crossed in the block market at VWAP ৳55.80 (৳4.58 Cr total).",
      category: "alert",
      ticker: "BRACBANK",
      readAt: null,
      createdAt: daysFromNow(-0.1),
    },
    {
      id: "ntf_2",
      userId: "usr_pro_dhaka",
      orgId: "org_dhaka_pro",
      title: "Sponsor Buy Filing: SQURPHARMA",
      body: "Corporate sponsor declared intention to purchase 150,000 shares within 30 working days.",
      category: "disclosure",
      ticker: "SQURPHARMA",
      readAt: null,
      createdAt: daysFromNow(-1),
    },
    {
      id: "ntf_3",
      userId: "usr_nrb_london",
      orgId: "org_nrb_london",
      title: "Qualified Audit Flag: ISLAMIBANK",
      body: "Auditor raised provisioning shortfall note. CAR stands at 8.2% vs 10% minimum.",
      category: "disclosure",
      ticker: "ISLAMIBANK",
      readAt: null,
      createdAt: daysFromNow(-2),
    },
  ];

  const rawDemoKey = "shk_live_demo_motijheel_9f8e7d6c5b4a";
  const apiKeys: ApiKeyRecord[] = [
    {
      id: "key_inst_1",
      userId: "usr_inst_b2b",
      orgId: "org_motijheel_trec",
      label: "Research Desk Production Feed",
      keyPrefix: "shk_live_demo_…5b4a",
      keyHash: crypto.createHash("sha256").update(rawDemoKey).digest("hex"),
      scopes: ["quotes:read", "fundamentals:read", "disclosures:read", "blocks:read"],
      lastUsedAt: daysFromNow(-0.2),
      revokedAt: null,
      createdAt: daysFromNow(-30),
    },
  ];

  const invoices: InvoiceRecord[] = [
    {
      id: "inv_pro_101",
      orgId: "org_dhaka_pro",
      userId: "usr_pro_dhaka",
      plan: "pro_bdt",
      gateway: "sslcommerz_bkash",
      currency: "BDT",
      amount: 499,
      prorationCredit: 0,
      status: "paid",
      mode: "test",
      externalRef: "SSL-BKASH-20261202-01",
      createdAt: daysFromNow(-28),
    },
    {
      id: "inv_nrb_202",
      orgId: "org_nrb_london",
      userId: "usr_nrb_london",
      plan: "nrb_usd",
      gateway: "stripe",
      currency: "USD",
      amount: 19,
      prorationCredit: 0,
      status: "paid",
      mode: "test",
      externalRef: "pi_test_nrb_20261201",
      createdAt: daysFromNow(-29),
    },
    {
      id: "inv_inst_301",
      orgId: "org_motijheel_trec",
      userId: "usr_inst_b2b",
      plan: "institutional_b2b",
      gateway: "stripe",
      currency: "USD",
      amount: 490,
      prorationCredit: 0,
      status: "paid",
      mode: "test",
      externalRef: "pi_test_trec142_20261201",
      createdAt: daysFromNow(-29),
    },
  ];

  const webhookEvents: WebhookEventRecord[] = [
    {
      eventId: "evt_seed_bkash_001",
      gateway: "sslcommerz_bkash",
      eventType: "checkout.completed",
      signatureValid: true,
      payloadSummary: "org_dhaka_pro · pro_bdt · BDT 499",
      processedAt: daysFromNow(-28),
    },
  ];

  const emailOutbox: EmailOutboxRecord[] = [
    {
      id: "eml_seed_1",
      userId: "usr_pro_dhaka",
      orgId: "org_dhaka_pro",
      recipient: "pro@shongket.bd",
      subject: "[Shongket] Block Trade Alert: BRACBANK (+2.20% above LTP)",
      template: "psi_alert",
      status: "queued_sandbox",
      headers: {
        From: "Shongket <alerts@shongket.bd>",
        "List-Unsubscribe": "<https://shongket.vercel.app/api/notifications/unsubscribe?u=usr_pro_dhaka>",
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        "X-Shongket-Auth": "SPF=pass DKIM=pass DMARC=p=quarantine",
      },
      bodyText:
        "820,000 BRACBANK shares executed in the DSE block market at VWAP ৳55.80 (+2.20% premium vs public LTP ৳54.60).",
      createdAt: daysFromNow(-0.1),
    },
  ];

  const auditLogs: AuditLogEntry[] = [
    {
      id: "aud_seed_1",
      orgId: "org_motijheel_trec",
      userId: "usr_platform_admin",
      action: "security.rls_initialized",
      resource: "database:all_tables",
      outcome: "allow",
      ipAddress: "127.0.0.1",
      details: { tablesProtected: 7, encryption: "AES-256-GCM" },
      createdAt: daysFromNow(-3),
    },
  ];

  return {
    version: DB_VERSION,
    organizations,
    users,
    sessions: [],
    portfolioLots,
    alertRules,
    notifications,
    apiKeys,
    invoices,
    webhookEvents,
    emailOutbox,
    auditLogs,
  };
}

let memoryDb: DatabaseSchema | null = null;
let loadedFromBlob = false;

async function readStreamToBuffer(stream: ReadableStream<Uint8Array>): Promise<Buffer> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) chunks.push(value);
  }
  return Buffer.concat(chunks.map((c) => Buffer.from(c)));
}

function getStorageMode(): "vercel_blob" | "local_fs" {
  return getServerEnv().BLOB_READ_WRITE_TOKEN ? "vercel_blob" : "local_fs";
}

export function getDbHealthInfo() {
  return {
    adapter: getStorageMode(),
    encryptedAtRest: getStorageMode() === "vercel_blob",
    rlsEnforced: true,
    version: DB_VERSION,
  };
}

export async function loadDb(): Promise<DatabaseSchema> {
  if (memoryDb && (loadedFromBlob || getStorageMode() === "local_fs")) {
    return memoryDb;
  }

  // Try Vercel Blob encrypted persistence when token is provisioned
  if (getStorageMode() === "vercel_blob") {
    try {
      const result = await get(BLOB_PATH, { access: "private", useCache: false });
      if (result?.statusCode === 200 && result.stream) {
        const buf = await readStreamToBuffer(result.stream);
        const jsonStr = decryptPayload(buf);
        const parsed = JSON.parse(jsonStr) as DatabaseSchema;
        if (parsed && parsed.version === DB_VERSION) {
          memoryDb = parsed;
          loadedFromBlob = true;
          return memoryDb;
        }
      }
    } catch {
      // Fallback to public read attempt if store was created as public
      try {
        const result = await get(BLOB_PATH, { access: "public", useCache: false });
        if (result?.statusCode === 200 && result.stream) {
          const buf = await readStreamToBuffer(result.stream);
          const jsonStr = decryptPayload(buf);
          const parsed = JSON.parse(jsonStr) as DatabaseSchema;
          if (parsed && parsed.version === DB_VERSION) {
            memoryDb = parsed;
            loadedFromBlob = true;
            return memoryDb;
          }
        }
      } catch {
        // Seed fresh state on first boot
      }
    }
  }

  // Local atomic JSON store
  const localPath = getLocalDbPath();
  if (fs.existsSync(/*turbopackIgnore: true*/ localPath)) {
    try {
      const raw = fs.readFileSync(/*turbopackIgnore: true*/ localPath, "utf8");
      const parsed = JSON.parse(raw) as DatabaseSchema;
      if (parsed && parsed.version === DB_VERSION) {
        memoryDb = parsed;
        return memoryDb;
      }
    } catch {
      // Recover by re-seeding
    }
  }

  const seeded = buildSeedDatabase();
  memoryDb = seeded;
  await persistDb(seeded);
  return seeded;
}

export async function persistDb(db: DatabaseSchema): Promise<void> {
  memoryDb = db;
  const serialized = JSON.stringify(db, null, 2);

  if (getStorageMode() === "vercel_blob") {
    const encrypted = encryptPayload(serialized);
    try {
      await put(BLOB_PATH, encrypted, {
        access: "private",
        contentType: "application/octet-stream",
        addRandomSuffix: false,
        allowOverwrite: true,
      });
      loadedFromBlob = true;
      return;
    } catch {
      try {
        await put(BLOB_PATH, encrypted, {
          access: "public",
          contentType: "application/octet-stream",
          addRandomSuffix: false,
          allowOverwrite: true,
        });
        loadedFromBlob = true;
        return;
      } catch (err) {
        console.warn("[db] Blob persistence fallback to local FS:", err);
      }
    }
  }

  const localPath = getLocalDbPath();
  const dir = path.dirname(localPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmpPath = `${localPath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, serialized, "utf8");
  fs.renameSync(tmpPath, localPath);
}

export function resetMemoryDbForTests(): void {
  memoryDb = null;
  loadedFromBlob = false;
}

export async function appendAuditLog(entry: Omit<AuditLogEntry, "id" | "createdAt">): Promise<void> {
  const db = await loadDb();
  db.auditLogs.unshift({
    ...entry,
    id: `aud_${crypto.randomBytes(6).toString("hex")}`,
    createdAt: new Date().toISOString(),
  });
  if (db.auditLogs.length > 500) {
    db.auditLogs = db.auditLogs.slice(0, 500);
  }
  await persistDb(db);
}

// =====================================================================
// Row-Level Security (RLS) Protected Repository Methods
// =====================================================================

export async function listPortfolioLotsRls(ctx: RLSContext): Promise<PortfolioLot[]> {
  const db = await loadDb();
  return db.portfolioLots.filter(
    (lot) => lot.userId === ctx.userId && lot.orgId === ctx.orgId
  );
}

export async function deletePortfolioLotRls(ctx: RLSContext, lotId: string): Promise<void> {
  const db = await loadDb();
  const target = db.portfolioLots.find((l) => l.id === lotId);
  if (!target) {
    throw new Error("Lot not found");
  }
  if (target.userId !== ctx.userId || target.orgId !== ctx.orgId) {
    await appendAuditLog({
      orgId: ctx.orgId,
      userId: ctx.userId,
      action: "portfolio_lot.delete",
      resource: `portfolio_lot:${lotId}`,
      outcome: "deny",
      ipAddress: ctx.ipAddress,
      details: { reason: "rls_owner_mismatch" },
    });
    throw new RLSViolationError("Cannot delete another user's portfolio lot.");
  }
  db.portfolioLots = db.portfolioLots.filter((l) => l.id !== lotId);
  await persistDb(db);
}

export async function getPortfolioLotByIdRls(
  ctx: RLSContext,
  lotId: string
): Promise<PortfolioLot> {
  const db = await loadDb();
  const lot = db.portfolioLots.find((l) => l.id === lotId);
  if (!lot) throw new Error("Lot not found");
  if (lot.userId !== ctx.userId || lot.orgId !== ctx.orgId) {
    await appendAuditLog({
      orgId: ctx.orgId,
      userId: ctx.userId,
      action: "portfolio_lot.read",
      resource: `portfolio_lot:${lotId}`,
      outcome: "deny",
      ipAddress: ctx.ipAddress,
      details: { reason: "rls_cross_tenant_blocked" },
    });
    throw new RLSViolationError("Cannot access another user's portfolio lot.");
  }
  return lot;
}

export async function listAlertRulesRls(ctx: RLSContext): Promise<AlertRule[]> {
  const db = await loadDb();
  return db.alertRules.filter((r) => r.userId === ctx.userId && r.orgId === ctx.orgId);
}

export async function deleteAlertRuleRls(ctx: RLSContext, alertId: string): Promise<void> {
  const db = await loadDb();
  const target = db.alertRules.find((r) => r.id === alertId);
  if (!target) throw new Error("Alert rule not found");
  if (target.userId !== ctx.userId || target.orgId !== ctx.orgId) {
    await appendAuditLog({
      orgId: ctx.orgId,
      userId: ctx.userId,
      action: "alert_rule.delete",
      resource: `alert_rule:${alertId}`,
      outcome: "deny",
      ipAddress: ctx.ipAddress,
    });
    throw new RLSViolationError("Cannot modify another user's alert rule.");
  }
  db.alertRules = db.alertRules.filter((r) => r.id !== alertId);
  await persistDb(db);
}

export async function listNotificationsRls(ctx: RLSContext): Promise<NotificationItem[]> {
  const db = await loadDb();
  return db.notifications.filter((n) => n.userId === ctx.userId && n.orgId === ctx.orgId);
}

export async function listApiKeysRls(ctx: RLSContext): Promise<ApiKeyRecord[]> {
  const db = await loadDb();
  return db.apiKeys.filter((k) => k.orgId === ctx.orgId);
}

export async function revokeApiKeyRls(ctx: RLSContext, keyId: string): Promise<void> {
  const db = await loadDb();
  const target = db.apiKeys.find((k) => k.id === keyId);
  if (!target) throw new Error("API key not found");
  if (target.orgId !== ctx.orgId && ctx.role !== "admin") {
    await appendAuditLog({
      orgId: ctx.orgId,
      userId: ctx.userId,
      action: "api_key.revoke",
      resource: `api_key:${keyId}`,
      outcome: "deny",
      ipAddress: ctx.ipAddress,
    });
    throw new RLSViolationError("Cannot revoke another organization's API key.");
  }
  target.revokedAt = new Date().toISOString();
  await persistDb(db);
}

export async function listInvoicesRls(ctx: RLSContext): Promise<InvoiceRecord[]> {
  const db = await loadDb();
  if (ctx.role === "admin") return db.invoices;
  return db.invoices.filter((i) => i.orgId === ctx.orgId);
}

export async function listSessionsRls(ctx: RLSContext): Promise<UserSession[]> {
  const db = await loadDb();
  return db.sessions.filter((s) => s.userId === ctx.userId && !s.revokedAt);
}

export async function listEmailOutboxRls(ctx: RLSContext): Promise<EmailOutboxRecord[]> {
  const db = await loadDb();
  if (ctx.role === "admin") return db.emailOutbox;
  return db.emailOutbox.filter((e) => e.userId === ctx.userId || e.orgId === ctx.orgId);
}

export async function listAuditLogsRls(ctx: RLSContext): Promise<AuditLogEntry[]> {
  const db = await loadDb();
  if (ctx.role === "admin") return db.auditLogs;
  return db.auditLogs.filter((l) => l.orgId === ctx.orgId || l.userId === ctx.userId);
}

export function toPublicUser(user: User) {
  return {
    id: user.id,
    orgId: user.orgId,
    name: user.name,
    email: user.email,
    role: user.role,
    residency: user.residency,
    currency: user.currency,
    locale: user.locale,
    emailVerified: user.emailVerified,
    isDemo: user.isDemo,
    unsubscribedEmails: user.unsubscribedEmails,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt ?? null,
  };
}
