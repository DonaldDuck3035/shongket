-- Shongket (সংকেত) PostgreSQL Schema + Row-Level Security (RLS)
-- Compatible with Neon Postgres / Supabase Postgres deployments.
-- Application runtime enforces equivalent RLSContext isolation in src/lib/db.ts.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS organizations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  country TEXT NOT NULL DEFAULT 'Bangladesh',
  plan TEXT NOT NULL CHECK (plan IN ('free', 'pro_bdt', 'nrb_usd', 'institutional_b2b')),
  billing_mode TEXT NOT NULL DEFAULT 'test' CHECK (billing_mode IN ('test', 'live')),
  subscription_status TEXT NOT NULL DEFAULT 'active'
    CHECK (subscription_status IN ('active', 'trialing', 'past_due', 'canceled', 'refunded')),
  trial_ends_at TIMESTAMPTZ,
  dunning_grace_until TIMESTAMPTZ,
  valid_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('free', 'pro_bdt', 'nrb_usd', 'institutional_b2b', 'admin')),
  residency TEXT NOT NULL DEFAULT 'resident' CHECK (residency IN ('resident', 'nrb', 'corporate', 'sponsor')),
  currency TEXT NOT NULL DEFAULT 'BDT' CHECK (currency IN ('BDT', 'USD')),
  locale TEXT NOT NULL DEFAULT 'en' CHECK (locale IN ('en', 'bn')),
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_login_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  org_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_agent TEXT NOT NULL,
  ip_address TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS portfolio_lots (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  org_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  ticker TEXT NOT NULL,
  trade_date DATE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('BUY', 'SELL', 'BONUS', 'DIVIDEND')),
  quantity NUMERIC(18, 4) NOT NULL,
  price_bdt NUMERIC(18, 4) NOT NULL,
  commission_rate NUMERIC(8, 6) NOT NULL DEFAULT 0.004,
  fees_bdt NUMERIC(18, 4) NOT NULL DEFAULT 0,
  source TEXT NOT NULL DEFAULT 'manual',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS alert_rules (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  org_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  ticker TEXT NOT NULL,
  condition TEXT NOT NULL CHECK (condition IN ('PRICE_ABOVE', 'PRICE_BELOW', 'PSI_DIVIDEND', 'PSI_EPS', 'BLOCK_TRADE_5L', 'INSIDER_FILING', 'Z_CATEGORY_RISK')),
  threshold_value NUMERIC(18, 4),
  channels TEXT[] NOT NULL DEFAULT ARRAY['in_app'],
  active BOOLEAN NOT NULL DEFAULT TRUE,
  last_triggered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  org_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  category TEXT NOT NULL,
  ticker TEXT,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS api_keys (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  org_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  key_prefix TEXT NOT NULL,
  key_hash TEXT UNIQUE NOT NULL,
  scopes TEXT[] NOT NULL DEFAULT ARRAY['quotes:read', 'fundamentals:read'],
  last_used_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS invoices (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan TEXT NOT NULL,
  gateway TEXT NOT NULL CHECK (gateway IN ('sslcommerz_bkash', 'stripe')),
  currency TEXT NOT NULL CHECK (currency IN ('BDT', 'USD')),
  amount NUMERIC(18, 2) NOT NULL,
  proration_credit NUMERIC(18, 2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('paid', 'pending', 'failed', 'refunded')),
  mode TEXT NOT NULL CHECK (mode IN ('test', 'live')),
  external_ref TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS webhook_events (
  event_id TEXT PRIMARY KEY,
  gateway TEXT NOT NULL,
  event_type TEXT NOT NULL,
  signature_valid BOOLEAN NOT NULL,
  payload_json JSONB NOT NULL,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS email_outbox (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  org_id TEXT REFERENCES organizations(id) ON DELETE SET NULL,
  recipient TEXT NOT NULL,
  subject TEXT NOT NULL,
  template TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('delivered_api', 'queued_sandbox', 'failed')),
  headers_json JSONB NOT NULL,
  body_text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  org_id TEXT,
  user_id TEXT,
  action TEXT NOT NULL,
  resource TEXT NOT NULL,
  outcome TEXT NOT NULL CHECK (outcome IN ('allow', 'deny', 'error')),
  ip_address TEXT,
  details JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row-Level Security on every tenant-scoped table
ALTER TABLE portfolio_lots ENABLE ROW LEVEL SECURITY;
ALTER TABLE alert_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_outbox ENABLE ROW LEVEL SECURITY;

-- Enforce tenant & user isolation via session GUCs set inside transactions:
-- SET LOCAL app.current_user_id = '...'; SET LOCAL app.current_org_id = '...'; SET LOCAL app.current_role = '...';
CREATE POLICY portfolio_lots_isolation ON portfolio_lots
  USING (user_id = current_setting('app.current_user_id', true) AND org_id = current_setting('app.current_org_id', true))
  WITH CHECK (user_id = current_setting('app.current_user_id', true) AND org_id = current_setting('app.current_org_id', true));

CREATE POLICY alert_rules_isolation ON alert_rules
  USING (user_id = current_setting('app.current_user_id', true) AND org_id = current_setting('app.current_org_id', true))
  WITH CHECK (user_id = current_setting('app.current_user_id', true) AND org_id = current_setting('app.current_org_id', true));

CREATE POLICY notifications_isolation ON notifications
  USING (user_id = current_setting('app.current_user_id', true) OR current_setting('app.current_role', true) = 'admin');

CREATE POLICY api_keys_isolation ON api_keys
  USING (org_id = current_setting('app.current_org_id', true))
  WITH CHECK (org_id = current_setting('app.current_org_id', true));

CREATE POLICY sessions_isolation ON sessions
  USING (user_id = current_setting('app.current_user_id', true) OR current_setting('app.current_role', true) = 'admin');

CREATE POLICY invoices_isolation ON invoices
  USING (org_id = current_setting('app.current_org_id', true) OR current_setting('app.current_role', true) = 'admin');

CREATE POLICY email_outbox_isolation ON email_outbox
  USING (user_id = current_setting('app.current_user_id', true) OR current_setting('app.current_role', true) = 'admin');
