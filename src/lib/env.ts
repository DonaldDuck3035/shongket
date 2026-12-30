import { z } from "zod";

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  SHONGKET_JWT_SECRET: z.string().min(16).optional(),
  SHONGKET_WEBHOOK_SECRET: z.string().min(16).optional(),
  SHONGKET_DB_ENCRYPTION_KEY: z.string().min(16).optional(),
  BLOB_READ_WRITE_TOKEN: z.string().optional(),
  DATABASE_URL: z.string().optional(),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  SSLCOMMERZ_STORE_ID: z.string().optional(),
  SSLCOMMERZ_STORE_PASSWD: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  RESEND_FROM_EMAIL: z.string().optional(),
  TELEGRAM_BOT_TOKEN: z.string().optional(),
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),
  NEXT_PUBLIC_VAPID_PUBLIC_KEY: z.string().optional(),
  VAPID_PRIVATE_KEY: z.string().optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedEnv: ServerEnv | null = null;

export function getServerEnv(): ServerEnv {
  if (cachedEnv) return cachedEnv;
  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    console.warn("[env] Invalid server environment values detected:", parsed.error.flatten().fieldErrors);
    cachedEnv = {
      NODE_ENV: process.env.NODE_ENV === "production" ? "production" : "development",
    };
    return cachedEnv;
  }
  cachedEnv = parsed.data;
  return cachedEnv;
}

export function getJwtSecretString(): string {
  const env = getServerEnv();
  return (
    env.SHONGKET_JWT_SECRET ||
    "dev-shongket-local-jwt-secret-change-in-production-bd2026-dse"
  );
}

export function getWebhookSecretString(): string {
  const env = getServerEnv();
  return (
    env.SHONGKET_WEBHOOK_SECRET ||
    "dev-shongket-webhook-hmac-secret-change-in-production-bd2026"
  );
}

export function getDbEncryptionKeyHex(): string {
  const env = getServerEnv();
  return (
    env.SHONGKET_DB_ENCRYPTION_KEY ||
    "2c8f4a9d71b6e305f4a8c2d9e1b703a56c8f4a9d71b6e305f4a8c2d9e1b703a5"
  );
}

export function getAppBaseUrl(): string {
  return getServerEnv().NEXT_PUBLIC_APP_URL || "https://shongket.vercel.app";
}

export function isLiveStripeConfigured(): boolean {
  return Boolean(getServerEnv().STRIPE_SECRET_KEY);
}

export function isLiveSslCommerzConfigured(): boolean {
  const env = getServerEnv();
  return Boolean(env.SSLCOMMERZ_STORE_ID && env.SSLCOMMERZ_STORE_PASSWD);
}
