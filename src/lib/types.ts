export type UserRole = "free" | "pro_bdt" | "nrb_usd" | "institutional_b2b" | "admin";

export type PlanTier = "free" | "pro_bdt" | "nrb_usd" | "institutional_b2b";

export type BillingMode = "test" | "live";

export type SubscriptionStatus =
  | "active"
  | "trialing"
  | "past_due"
  | "canceled"
  | "refunded";

export type PaymentGateway = "sslcommerz_bkash" | "stripe";

export type ResidencyStatus = "resident" | "nrb" | "corporate" | "sponsor";

export type CurrencyCode = "BDT" | "USD";

export type LocaleCode = "en" | "bn";

export type DseCategory = "A" | "B" | "N" | "Z" | "G";

export type MarketSector =
  | "Pharmaceuticals & Chemicals"
  | "Bank"
  | "Telecommunication"
  | "Food & Allied"
  | "Engineering"
  | "Fuel & Power"
  | "Cement"
  | "Textile"
  | "Financial Institutions"
  | "Insurance"
  | "IT Sector"
  | "Mutual Funds"
  | "Ceramics Sector"
  | "Miscellaneous"
  | "Treasury Bonds";

export interface AnnualFinancialPoint {
  year: number;
  revenueCr: number;
  netIncomeCr: number;
  operatingCashFlowCr: number;
  eps: number;
  nocfps: number;
  navPerShare: number;
  cashDividendPct: number;
  stockDividendPct: number;
  roePct: number;
  debtToEquity: number;
  grossMarginPct: number;
  netMarginPct: number;
}

export interface PriceSeriesPoint {
  date: string;
  rawClose: number;
  bonusAdjClose: number;
  totalReturnIndex: number;
  usdRealIndex: number;
  dsexIndex: number;
  tbillIndex: number;
  sanchaypatraIndex: number;
  cpiIndex: number;
}

export interface CorporateActionItem {
  id: string;
  date: string;
  type: "CASH_DIV" | "BONUS" | "RIGHTS" | "AGM" | "RECORD_DATE";
  label: string;
  value: string;
  settlementNote: string;
}

export interface BankMetrics {
  nplPct: number;
  carPct: number;
  casaPct: number;
  ldrPct: number;
  netInterestMarginPct: number;
  costToIncomePct: number;
}

export interface ForensicProfile {
  beneishMScore: number; // < -2.22 clean; > -1.78 elevated manipulation risk
  piotroskiFScore: number; // 0..9
  auditOpinion: "UNQUALIFIED" | "EMPHASIS_OF_MATTER" | "QUALIFIED" | "ADVERSE";
  auditNote: string;
  cashConversionRatio: number; // OCF / Net Income
  redFlags: string[];
  greenFlags: string[];
  sponsorHoldingPct: number;
  institutionalHoldingPct: number;
  foreignHoldingPct: number;
  publicHoldingPct: number;
  floorRisk: boolean;
  zDowngradeRisk: boolean;
}

export interface DseSecurity {
  ticker: string;
  name: string;
  nameBn: string;
  sector: MarketSector;
  category: DseCategory;
  faceValue: number;
  ltp: number;
  prevClose: number;
  open: number;
  dayHigh: number;
  dayLow: number;
  changePct: number;
  volume: number;
  turnoverCr: number;
  marketCapCr: number;
  freeFloatMarketCapCr: number;
  peRatio: number | null;
  pbRatio: number;
  epsTtm: number;
  nocfpsTtm: number;
  navPerShare: number;
  dividendYieldPct: number;
  roePct: number;
  week52High: number;
  week52Low: number;
  circuitBreakerLow: number;
  circuitBreakerHigh: number;
  lastDividendText: string;
  recordDate: string | null;
  spotMarket: boolean;
  summary: string;
  summaryBn: string;
  forensic: ForensicProfile;
  bankMetrics?: BankMetrics;
  financials: AnnualFinancialPoint[];
  history: PriceSeriesPoint[];
  corporateActions: CorporateActionItem[];
}

export interface SectorSummary {
  sector: MarketSector;
  shortName: string;
  turnoverCr: number;
  marketCapCr: number;
  changePct: number;
  avgPe: number;
  advances: number;
  declines: number;
  unchanged: number;
  topMoverTicker: string;
  topMoverPct: number;
  x: number;
  z: number;
}

export type PsiCategory =
  | "DIVIDEND"
  | "QUARTERLY_EPS"
  | "RECORD_DATE"
  | "SPOT_MARKET"
  | "INSIDER_FILING"
  | "AUDIT_NOTICE"
  | "REGULATORY"
  | "Z_CATEGORY";

export interface PsiDisclosure {
  id: string;
  ticker: string;
  companyName: string;
  category: PsiCategory;
  severity: "info" | "positive" | "warning" | "critical";
  publishedAtBst: string;
  titleEn: string;
  titleBn: string;
  summaryEn: string;
  summaryBn: string;
  sourceRef: string;
}

export interface BlockTrade {
  id: string;
  date: string;
  timeBst: string;
  ticker: string;
  quantity: number;
  minPrice: number;
  maxPrice: number;
  vwapPrice: number;
  publicLtp: number;
  premiumDiscountPct: number;
  valueLakh: number;
  tradesCount: number;
  flag: "INSTITUTIONAL_ACCUMULATION" | "DISCOUNT_EXIT" | "STANDARD";
}

export interface MacroBenchmarks {
  dsex: { value: number; change: number; changePct: number };
  ds30: { value: number; change: number; changePct: number };
  dses: { value: number; change: number; changePct: number };
  totalTurnoverCr: number;
  advances: number;
  declines: number;
  unchanged: number;
  usdBdt: number;
  tbill91dPct: number;
  tbill364dPct: number;
  bgtb5yPct: number;
  bgtb10yPct: number;
  sanchaypatra5yPct: number;
  cpiInflationPct: number;
  source: "live_dse" | "cached_snapshot";
  asOfBst: string;
  isDelayed: boolean;
  delayMinutes: number;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  country: string;
  plan: PlanTier;
  billingMode: BillingMode;
  subscriptionStatus: SubscriptionStatus;
  trialEndsAt: string | null;
  dunningGraceUntil: string | null;
  validUntil: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  orgId: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  residency: ResidencyStatus;
  currency: CurrencyCode;
  locale: LocaleCode;
  emailVerified: boolean;
  emailVerificationToken?: string | null;
  passwordResetToken?: string | null;
  passwordResetExpiresAt?: string | null;
  isDemo: boolean;
  unsubscribedEmails: boolean;
  createdAt: string;
  lastLoginAt?: string | null;
}

export type PublicUser = Omit<
  User,
  "passwordHash" | "emailVerificationToken" | "passwordResetToken" | "passwordResetExpiresAt"
>;

export interface UserSession {
  id: string;
  userId: string;
  orgId: string;
  userAgent: string;
  ipAddress: string;
  createdAt: string;
  expiresAt: string;
  revokedAt?: string | null;
}

export type PortfolioTxType = "BUY" | "SELL" | "BONUS" | "DIVIDEND";

export interface PortfolioLot {
  id: string;
  userId: string;
  orgId: string;
  ticker: string;
  tradeDate: string;
  type: PortfolioTxType;
  quantity: number;
  priceBdt: number;
  commissionRate: number;
  feesBdt: number;
  source: "manual" | "csv_import" | "broker_pdf_text";
  notes?: string;
  createdAt: string;
}

export type AlertCondition =
  | "PRICE_ABOVE"
  | "PRICE_BELOW"
  | "PSI_DIVIDEND"
  | "PSI_EPS"
  | "BLOCK_TRADE_5L"
  | "INSIDER_FILING"
  | "Z_CATEGORY_RISK";

export type AlertChannel = "in_app" | "email" | "web_push" | "telegram";

export interface AlertRule {
  id: string;
  userId: string;
  orgId: string;
  ticker: string;
  condition: AlertCondition;
  thresholdValue: number | null;
  channels: AlertChannel[];
  active: boolean;
  lastTriggeredAt?: string | null;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  orgId: string;
  title: string;
  body: string;
  category: "alert" | "billing" | "security" | "disclosure";
  ticker?: string | null;
  readAt?: string | null;
  createdAt: string;
}

export interface ApiKeyRecord {
  id: string;
  userId: string;
  orgId: string;
  label: string;
  keyPrefix: string;
  keyHash: string;
  scopes: string[];
  lastUsedAt?: string | null;
  revokedAt?: string | null;
  createdAt: string;
}

export interface InvoiceRecord {
  id: string;
  orgId: string;
  userId: string;
  plan: PlanTier;
  gateway: PaymentGateway;
  currency: CurrencyCode;
  amount: number;
  prorationCredit: number;
  status: "paid" | "pending" | "failed" | "refunded";
  mode: BillingMode;
  externalRef: string;
  createdAt: string;
}

export interface WebhookEventRecord {
  eventId: string;
  gateway: PaymentGateway;
  eventType: string;
  signatureValid: boolean;
  payloadSummary: string;
  processedAt: string;
}

export interface EmailOutboxRecord {
  id: string;
  userId?: string | null;
  orgId?: string | null;
  recipient: string;
  subject: string;
  template: string;
  status: "delivered_api" | "queued_sandbox" | "failed";
  headers: Record<string, string>;
  bodyText: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  orgId?: string | null;
  userId?: string | null;
  action: string;
  resource: string;
  outcome: "allow" | "deny" | "error";
  ipAddress?: string | null;
  details?: Record<string, string | number | boolean | null>;
  createdAt: string;
}

export interface DatabaseSchema {
  version: number;
  organizations: Organization[];
  users: User[];
  sessions: UserSession[];
  portfolioLots: PortfolioLot[];
  alertRules: AlertRule[];
  notifications: NotificationItem[];
  apiKeys: ApiKeyRecord[];
  invoices: InvoiceRecord[];
  webhookEvents: WebhookEventRecord[];
  emailOutbox: EmailOutboxRecord[];
  auditLogs: AuditLogEntry[];
}

export interface RLSContext {
  userId: string;
  orgId: string;
  role: UserRole;
  ipAddress?: string;
}
