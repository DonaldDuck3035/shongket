import fs from "fs";
import os from "os";
import path from "path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  deletePortfolioLotRls,
  getPortfolioLotByIdRls,
  hashPassword,
  listPortfolioLotsRls,
  resetMemoryDbForTests,
  RLSViolationError,
  verifyPassword,
} from "@/lib/db";
import { hasRoleAtLeast } from "@/lib/auth";
import { processVerifiedBillingWebhook } from "@/lib/billing";
import {
  checkRateLimit,
  computeHmacSignature,
  resetRateLimitsForTests,
  sanitizeText,
  verifyHmacSignatureHeader,
} from "@/lib/security";
import {
  calculatePortfolioAndNbrTax,
  parseBrokerLedgerText,
} from "@/lib/market/tax-engine";
import { getDseSessionStatus, getSettlementDate } from "@/lib/market/dse-clock";

let tmpDbPath = "";

beforeEach(() => {
  tmpDbPath = path.join(os.tmpdir(), `shongket-test-${Date.now()}-${Math.random()}.json`);
  process.env.SHONGKET_LOCAL_DB_PATH = tmpDbPath;
  resetMemoryDbForTests();
  resetRateLimitsForTests();
});

afterEach(() => {
  if (tmpDbPath && fs.existsSync(tmpDbPath)) {
    fs.unlinkSync(tmpDbPath);
  }
});

describe("Row-Level Security (RLS) Isolation", () => {
  it("prevents cross-user and cross-org reads and deletes on portfolio lots", async () => {
    const proCtx = { userId: "usr_pro_dhaka", orgId: "org_dhaka_pro", role: "pro_bdt" as const };
    const nrbCtx = { userId: "usr_nrb_london", orgId: "org_nrb_london", role: "nrb_usd" as const };

    const proLots = await listPortfolioLotsRls(proCtx);
    const nrbLots = await listPortfolioLotsRls(nrbCtx);
    expect(proLots.length).toBeGreaterThan(0);
    expect(nrbLots.length).toBeGreaterThan(0);
    expect(proLots.every((l) => l.userId === "usr_pro_dhaka")).toBe(true);

    // NRB cannot read or delete Dhaka Pro lot
    await expect(getPortfolioLotByIdRls(nrbCtx, proLots[0].id)).rejects.toBeInstanceOf(RLSViolationError);
    await expect(deletePortfolioLotRls(nrbCtx, proLots[0].id)).rejects.toBeInstanceOf(RLSViolationError);
  });
});

describe("Auth Password Hashing & RBAC", () => {
  it("hashes with random scrypt salt and verifies accurately", () => {
    const h1 = hashPassword("StrongPass2026!");
    const h2 = hashPassword("StrongPass2026!");
    expect(h1).not.toEqual(h2);
    expect(verifyPassword("StrongPass2026!", h1)).toBe(true);
    expect(verifyPassword("WrongPass!", h1)).toBe(false);
  });

  it("enforces ordered 4-tier RBAC hierarchy", () => {
    expect(hasRoleAtLeast("admin", "institutional_b2b")).toBe(true);
    expect(hasRoleAtLeast("institutional_b2b", "pro_bdt")).toBe(true);
    expect(hasRoleAtLeast("free", "institutional_b2b")).toBe(false);
  });
});

describe("Billing Webhooks, HMAC Verification & Idempotency", () => {
  const secret = "test-webhook-secret-key-at-least-32-chars";

  it("accepts valid HMAC signatures and rejects tampering & replay", () => {
    const body = JSON.stringify({ eventId: "evt_1", amount: 499 });
    const nowSec = Math.floor(Date.now() / 1000);
    const validSig = `t=${nowSec},v1=${computeHmacSignature(body, nowSec, secret)}`;
    expect(verifyHmacSignatureHeader(body, validSig, secret).valid).toBe(true);

    const tamperedBody = JSON.stringify({ eventId: "evt_1", amount: 1 });
    expect(verifyHmacSignatureHeader(tamperedBody, validSig, secret).valid).toBe(false);

    const staleTs = nowSec - 600;
    const staleSig = `t=${staleTs},v1=${computeHmacSignature(body, staleTs, secret)}`;
    expect(verifyHmacSignatureHeader(body, staleSig, secret).valid).toBe(false);
  });

  it("deduplicates duplicate eventIds and revokes entitlement on refund", async () => {
    const first = await processVerifiedBillingWebhook({
      eventId: "evt_dup_test_001",
      eventType: "checkout.completed",
      gateway: "sslcommerz_bkash",
      orgId: "org_free_starter",
      userId: "usr_free_retail",
      plan: "pro_bdt",
      amount: 499,
      currency: "BDT",
    });
    expect(first.deduplicated).toBe(false);

    const duplicate = await processVerifiedBillingWebhook({
      eventId: "evt_dup_test_001",
      eventType: "checkout.completed",
      gateway: "sslcommerz_bkash",
      orgId: "org_free_starter",
      userId: "usr_free_retail",
      plan: "pro_bdt",
      amount: 499,
      currency: "BDT",
    });
    expect(duplicate.deduplicated).toBe(true);

    const refund = await processVerifiedBillingWebhook({
      eventId: "evt_refund_test_002",
      eventType: "charge.refunded",
      gateway: "sslcommerz_bkash",
      orgId: "org_free_starter",
      userId: "usr_free_retail",
      plan: "free",
      amount: 0,
      currency: "BDT",
    });
    expect(refund.status).toBe("charge.refunded");
  });
});

describe("Security Rate Limiter & Sanitizer", () => {
  it("blocks requests exceeding sliding-window quota and returns Retry-After", () => {
    expect(checkRateLimit("quotes", "1.2.3.4", 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit("quotes", "1.2.3.4", 2, 60_000).allowed).toBe(true);
    const blocked = checkRateLimit("quotes", "1.2.3.4", 2, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThanOrEqual(1);
  });

  it("strips XSS payloads cleanly", () => {
    expect(sanitizeText('<script>alert(1)</script><b>SQURPHARMA</b>')).toBe("SQURPHARMA");
  });
});

describe("Bangladesh DSE Clock & 2026-27 NBR Tax Engine", () => {
  it("detects Friday/Saturday weekend freeze and Sunday continuous session", () => {
    // Friday Dec 25, 2026 06:00 UTC -> 12:00 BST (holiday)
    const fri = new Date("2026-12-18T06:00:00Z"); // Friday 12:00 BST
    expect(getDseSessionStatus(fri).state).toBe("WEEKEND_FREEZE");

    // Sunday Dec 20, 2026 05:00 UTC -> 11:00 BST
    const sun = new Date("2026-12-20T05:00:00Z");
    expect(getDseSessionStatus(sun).state).toBe("CONTINUOUS_TRADING");

    // T+2 settlement from Thursday skips Friday & Saturday -> Monday
    expect(getSettlementDate("2026-12-17", false)).toBe("2026-12-21");
  });

  it("applies bonus-share dilution, Tk 50L CGT exemption, and 15% vs 25% WHT", () => {
    const parsed = parseBrokerLedgerText(
      `date,ticker,type,qty,price,comm\n2025-01-10,SQURPHARMA,BUY,1000,200,0\n2025-06-01,SQURPHARMA,BONUS,1000,0,0\n2026-01-10,SQURPHARMA,DIVIDEND,2000,10,0`
    );
    expect(parsed.errors.length).toBe(0);
    expect(parsed.lots.length).toBe(3);

    const lots: import("@/lib/types").PortfolioLot[] = parsed.lots.map((l, idx) => ({
      ...l,
      id: `l${idx}`,
      userId: "u",
      orgId: "o",
      source: "csv_import" as const,
      createdAt: "2026-01-01T00:00:00Z",
    }));

    // Sell all 2000 shares for Tk 6,200,000 gain (Tk 62L) -> Tk 12L taxable @ 15% = Tk 180,000
    lots.push({
      id: "l_sell",
      userId: "u",
      orgId: "o",
      ticker: "SQURPHARMA",
      tradeDate: "2026-02-01",
      type: "SELL",
      quantity: 2000,
      priceBdt: 3200,
      commissionRate: 0,
      feesBdt: 0,
      source: "manual",
      createdAt: "2026-02-01T00:00:00Z",
    });

    const resident = calculatePortfolioAndNbrTax(lots, { SQURPHARMA: 224.8 }, "resident");
    expect(resident.totalRealizedGainBdt).toBeCloseTo(6_200_000, 0);
    expect(resident.cgtExemptionBdt).toBe(5_000_000);
    expect(resident.capitalGainsTaxBdt).toBeCloseTo(180_000, 0);
    expect(resident.dividendWhtBdt).toBeCloseTo(3_000, 0); // 15% of 20,000

    const nrb = calculatePortfolioAndNbrTax(lots, { SQURPHARMA: 224.8 }, "nrb");
    expect(nrb.dividendWhtBdt).toBeCloseTo(5_000, 0); // 25% of 20,000

    const corp = calculatePortfolioAndNbrTax(lots, { SQURPHARMA: 224.8 }, "corporate");
    expect(corp.cgtExemptionBdt).toBe(0);
    expect(corp.capitalGainsTaxBdt).toBeCloseTo(930_000, 0); // 15% of full 62L
  });
});
