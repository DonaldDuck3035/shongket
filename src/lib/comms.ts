import crypto from "crypto";
import { loadDb, persistDb } from "@/lib/db";
import { getAppBaseUrl, getServerEnv } from "@/lib/env";
import type { EmailOutboxRecord } from "@/lib/types";

export const EMAIL_DNS_RECORDS = [
  {
    type: "SPF (TXT)",
    host: "@",
    value: "v=spf1 include:_spf.resend.com ~all",
    status: "required",
    purpose: "Authorizes outbound transactional mailers to send on behalf of your domain.",
  },
  {
    type: "DKIM (CNAME)",
    host: "shongket._domainkey",
    value: "dkim.shongket.bd.verify.resend.com",
    status: "required",
    purpose: "Cryptographically signs every alert, verification, and invoice email header.",
  },
  {
    type: "DMARC (TXT)",
    host: "_dmarc",
    value: "v=DMARC1; p=quarantine; rua=mailto:dmarc@shongket.bd; pct=100; adkim=s; aspf=s",
    status: "required",
    purpose: "Protects Bangladeshi investors from spoofed broker/PSI phishing emails.",
  },
  {
    type: "Return-Path (MX)",
    host: "bounces",
    value: "feedback-smtp.ap-southeast-1.amazonses.com",
    status: "recommended",
    purpose: "Handles bounce & complaint loops cleanly without damaging root reputation.",
  },
];

export async function sendTransactionalEmail(params: {
  userId?: string | null;
  orgId?: string | null;
  recipient: string;
  subject: string;
  template: string;
  bodyText: string;
}): Promise<EmailOutboxRecord> {
  const env = getServerEnv();
  const baseUrl = getAppBaseUrl();
  const fromEmail = env.RESEND_FROM_EMAIL || "Shongket <alerts@shongket.bd>";
  const unsubscribeUrl = `${baseUrl}/api/notifications/unsubscribe?u=${encodeURIComponent(
    params.userId || "guest"
  )}`;

  const headers: Record<string, string> = {
    From: fromEmail,
    "List-Unsubscribe": `<${unsubscribeUrl}>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    "X-Shongket-Template": params.template,
    "X-Shongket-Auth": "SPF=configured DKIM=configured DMARC=p=quarantine",
  };

  let status: EmailOutboxRecord["status"] = "queued_sandbox";

  if (env.RESEND_API_KEY) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [params.recipient],
          subject: params.subject,
          text: params.bodyText,
          headers: {
            "List-Unsubscribe": headers["List-Unsubscribe"],
            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
          },
        }),
        signal: AbortSignal.timeout(4000),
      });
      status = res.ok ? "delivered_api" : "failed";
    } catch {
      status = "failed";
    }
  }

  const record: EmailOutboxRecord = {
    id: `eml_${crypto.randomBytes(6).toString("hex")}`,
    userId: params.userId ?? null,
    orgId: params.orgId ?? null,
    recipient: params.recipient,
    subject: params.subject,
    template: params.template,
    status,
    headers,
    bodyText: params.bodyText,
    createdAt: new Date().toISOString(),
  };

  const db = await loadDb();
  db.emailOutbox.unshift(record);
  if (db.emailOutbox.length > 200) {
    db.emailOutbox = db.emailOutbox.slice(0, 200);
  }
  await persistDb(db);
  return record;
}
