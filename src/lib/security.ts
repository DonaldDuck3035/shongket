import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";

// Sliding-window in-memory rate limiter (complemented by Vercel WAF in production)
interface RateBucket {
  timestamps: number[];
}

const rateBuckets = new Map<string, RateBucket>();

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSec: number;
}

export function checkRateLimit(
  bucketName: string,
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const compositeKey = `${bucketName}:${key}`;
  const cutoff = now - windowMs;
  const existing = rateBuckets.get(compositeKey) || { timestamps: [] };
  existing.timestamps = existing.timestamps.filter((ts) => ts > cutoff);

  if (existing.timestamps.length >= limit) {
    const oldest = existing.timestamps[0] ?? now;
    const resetAt = oldest + windowMs;
    const retryAfterSec = Math.max(1, Math.ceil((resetAt - now) / 1000));
    rateBuckets.set(compositeKey, existing);
    return { allowed: false, limit, remaining: 0, resetAt, retryAfterSec };
  }

  existing.timestamps.push(now);
  rateBuckets.set(compositeKey, existing);

  // Opportunistic bound so map cannot grow unboundedly
  if (rateBuckets.size > 5000) {
    for (const [k, v] of rateBuckets.entries()) {
      const pruned = v.timestamps.filter((ts) => ts > cutoff);
      if (pruned.length === 0) rateBuckets.delete(k);
    }
  }

  return {
    allowed: true,
    limit,
    remaining: Math.max(0, limit - existing.timestamps.length),
    resetAt: now + windowMs,
    retryAfterSec: 0,
  };
}

export function resetRateLimitsForTests(): void {
  rateBuckets.clear();
}

export function applyRateLimitHeaders(
  response: NextResponse,
  result: RateLimitResult
): NextResponse {
  response.headers.set("X-RateLimit-Limit", String(result.limit));
  response.headers.set("X-RateLimit-Remaining", String(result.remaining));
  response.headers.set("X-RateLimit-Reset", String(Math.floor(result.resetAt / 1000)));
  if (!result.allowed) {
    response.headers.set("Retry-After", String(result.retryAfterSec));
  }
  return response;
}

export function getClientIp(request: NextRequest | Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.slice(0, 64);
  return "127.0.0.1";
}

export function sanitizeText(input: string, maxLength = 500): string {
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/javascript:/gi, "")
    .replace(/on\w+\s*=/gi, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

export function isBotHoneypotTriggered(payload: unknown): boolean {
  if (!payload || typeof payload !== "object") return false;
  const record = payload as Record<string, unknown>;
  const trap = record.website_url ?? record.company_website_hp;
  return typeof trap === "string" && trap.trim().length > 0;
}

export function verifyCsrfOrigin(request: NextRequest | Request): boolean {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return true;

  const origin = request.headers.get("origin");
  if (!origin) return true; // Non-browser curl/API calls carry no Origin header

  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!host) return false;

  try {
    const originHost = new URL(origin).host.toLowerCase();
    const requestHost = host.toLowerCase();
    if (originHost === requestHost) return true;
    // Allow same-project Vercel preview/prod alias hostnames
    if (originHost.endsWith(".vercel.app") && requestHost.endsWith(".vercel.app")) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function createCorsHeaders(originHeader?: string | null): Record<string, string> {
  const allowedOrigin = originHeader && /^https?:\/\//.test(originHeader) ? originHeader : "*";
  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type, X-Requested-With",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

export function computeHmacSignature(payload: string, timestampSec: number, secret: string): string {
  const signedPayload = `${timestampSec}.${payload}`;
  return crypto.createHmac("sha256", secret).update(signedPayload).digest("hex");
}

export function verifyHmacSignatureHeader(
  rawBody: string,
  signatureHeader: string | null,
  secret: string,
  toleranceSec = 300
): { valid: boolean; reason?: string } {
  if (!signatureHeader) return { valid: false, reason: "Missing signature header" };

  const parts = Object.fromEntries(
    signatureHeader
      .split(",")
      .map((chunk) => chunk.trim().split("="))
      .filter((pair) => pair.length === 2)
  ) as { t?: string; v1?: string };

  const ts = Number(parts.t);
  const sig = parts.v1;
  if (!Number.isFinite(ts) || !sig || !/^[a-f0-9]{64}$/i.test(sig)) {
    return { valid: false, reason: "Malformed signature header" };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - ts) > toleranceSec) {
    return { valid: false, reason: "Timestamp outside replay window" };
  }

  const expected = computeHmacSignature(rawBody, ts, secret);
  const a = Buffer.from(sig, "hex");
  const b = Buffer.from(expected, "hex");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { valid: false, reason: "HMAC digest mismatch" };
  }

  return { valid: true };
}

export function generateCorrelationId(): string {
  return `shk_${crypto.randomBytes(6).toString("hex")}`;
}
