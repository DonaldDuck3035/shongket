import type {
  AnnualFinancialPoint,
  BankMetrics,
  BlockTrade,
  CorporateActionItem,
  DseCategory,
  DseSecurity,
  ForensicProfile,
  MacroBenchmarks,
  MarketSector,
  PriceSeriesPoint,
  PsiDisclosure,
  SectorSummary,
} from "@/lib/types";

// Deterministic pseudo-random helper so SSR and builds are completely reproducible
function seededNoise(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

interface SecuritySeedSpec {
  ticker: string;
  name: string;
  nameBn: string;
  sector: MarketSector;
  category: DseCategory;
  ltp: number;
  changePct: number;
  volume: number;
  marketCapCr: number;
  freeFloatRatio: number;
  epsTtm: number;
  nocfpsTtm: number;
  navPerShare: number;
  divPct: number;
  bonusPct: number;
  roePct: number;
  debtToEquity: number;
  grossMarginPct: number;
  netMarginPct: number;
  revBaseCr: number;
  cagrPct: number;
  spotMarket?: boolean;
  recordDate?: string | null;
  summary: string;
  summaryBn: string;
  beneish: number;
  piotroski: number;
  audit: ForensicProfile["auditOpinion"];
  auditNote: string;
  redFlags: string[];
  greenFlags: string[];
  holdings: [number, number, number, number]; // sponsor, inst, foreign, public
  floorRisk?: boolean;
  zRisk?: boolean;
  bankMetrics?: BankMetrics;
}

const SPECS: SecuritySeedSpec[] = [
  {
    ticker: "SQURPHARMA",
    name: "Square Pharmaceuticals PLC",
    nameBn: "স্কয়ার ফার্মাসিউটিক্যালস পিএলসি",
    sector: "Pharmaceuticals & Chemicals",
    category: "A",
    ltp: 224.8,
    changePct: 1.44,
    volume: 684200,
    marketCapCr: 19927,
    freeFloatRatio: 0.62,
    epsTtm: 23.82,
    nocfpsTtm: 26.41,
    navPerShare: 142.3,
    divPct: 110,
    bonusPct: 0,
    roePct: 16.9,
    debtToEquity: 0.04,
    grossMarginPct: 50.8,
    netMarginPct: 28.4,
    revBaseCr: 4920,
    cagrPct: 12.2,
    recordDate: null,
    summary:
      "Bangladesh's largest pharmaceutical manufacturer with fortress net-cash balance sheet, expanding Kenya export operations, and consistent >100% cash dividend payout.",
    summaryBn:
      "দেশের বৃহত্তম ওষুধ প্রস্তুতকারক প্রতিষ্ঠান; শক্তিশালী নগদ রিজার্ভ, কেনিয়া প্ল্যান্ট রপ্তানি প্রবৃদ্ধি এবং ধারাবাহিক নগদ লভ্যাংশ।",
    beneish: -2.68,
    piotroski: 8,
    audit: "UNQUALIFIED",
    auditNote: "Clean unqualified opinion; cash balances and export receivables verified without qualification.",
    redFlags: [],
    greenFlags: [
      "OCF exceeds Net Income (1.11× cash conversion) across 5 consecutive years",
      "Virtually debt-free (D/E 0.04×) amid elevated BDT lending rates",
      "Sustained 110% cash dividend funded entirely by operating cash flow",
    ],
    holdings: [35.03, 14.82, 13.41, 36.74],
  },
  {
    ticker: "BRACBANK",
    name: "BRAC Bank PLC",
    nameBn: "ব্র্যাক ব্যাংক পিএলসি",
    sector: "Bank",
    category: "A",
    ltp: 54.6,
    changePct: 2.25,
    volume: 2480500,
    marketCapCr: 9662,
    freeFloatRatio: 0.54,
    epsTtm: 7.42,
    nocfpsTtm: 11.84,
    navPerShare: 44.1,
    divPct: 15,
    bonusPct: 15,
    roePct: 17.8,
    debtToEquity: 0.42,
    grossMarginPct: 0,
    netMarginPct: 21.6,
    revBaseCr: 3420,
    cagrPct: 19.5,
    recordDate: "2027-05-17",
    summary:
      "Premier SME-focused commercial bank with majority stake in bKash, highest foreign institutional ownership among BD lenders, and record consolidated FY25 net profit above Tk 2,250 Cr.",
    summaryBn:
      "এসএমই খাতে শীর্ষস্থানীয় বাণিজ্যিক ব্যাংক, বিকাশের সংখ্যাগরিষ্ঠ অংশীদার এবং ব্যাংক খাতে সর্বোচ্চ বিদেশি প্রাতিষ্ঠানিক বিনিয়োগ।",
    beneish: -2.51,
    piotroski: 8,
    audit: "UNQUALIFIED",
    auditNote: "Clean IFRS-aligned audit opinion; provisioning buffer comfortably exceeds regulatory floor.",
    redFlags: ["15% stock dividend slightly dilutes near-term EPS denominator"],
    greenFlags: [
      "NPL ratio 2.8% vs sector average above 12%",
      "CAR 14.6% comfortably exceeds Bangladesh Bank 10% minimum",
      "36.2% foreign institutional ownership anchor",
    ],
    holdings: [46.17, 11.48, 36.22, 6.13],
    bankMetrics: {
      nplPct: 2.8,
      carPct: 14.6,
      casaPct: 48.2,
      ldrPct: 79.4,
      netInterestMarginPct: 4.3,
      costToIncomePct: 51.8,
    },
  },
  {
    ticker: "GP",
    name: "Grameenphone Ltd.",
    nameBn: "গ্রামীণফোন লিমিটেড",
    sector: "Telecommunication",
    category: "A",
    ltp: 329.5,
    changePct: -0.63,
    volume: 142300,
    marketCapCr: 44492,
    freeFloatRatio: 0.1,
    epsTtm: 25.44,
    nocfpsTtm: 38.9,
    navPerShare: 52.8,
    divPct: 330,
    bonusPct: 0,
    roePct: 49.2,
    debtToEquity: 0.62,
    grossMarginPct: 68.4,
    netMarginPct: 21.8,
    revBaseCr: 13200,
    cagrPct: 4.8,
    summary:
      "Largest listed company on DSE by market capitalization with 83M+ subscribers, high free cash flow yield, and Telenor parent governance.",
    summaryBn:
      "বাজার মূলধনের দিক থেকে ডিএসই-এর বৃহত্তম তালিকাভুক্ত কোম্পানি; উচ্চ নগদ প্রবাহ ও লভ্যাংশ প্রদানকারী।",
    beneish: -2.44,
    piotroski: 7,
    audit: "EMPHASIS_OF_MATTER",
    auditNote: "Emphasis of matter regarding ongoing BTRC spectrum/audit dispute contingencies.",
    redFlags: ["Only 10% public free float limits index liquidity", "Regulatory dispute headline sensitivity"],
    greenFlags: ["1.53× cash conversion ratio", "10.0% trailing cash dividend yield"],
    holdings: [90.0, 2.38, 1.02, 6.6],
  },
  {
    ticker: "BATBC",
    name: "British American Tobacco BD",
    nameBn: "ব্রিটিশ আমেরিকান টোব্যাকো বাংলাদেশ",
    sector: "Food & Allied",
    category: "A",
    ltp: 386.2,
    changePct: 0.89,
    volume: 98400,
    marketCapCr: 20855,
    freeFloatRatio: 0.27,
    epsTtm: 31.12,
    nocfpsTtm: 34.05,
    navPerShare: 112.4,
    divPct: 300,
    bonusPct: 0,
    roePct: 29.4,
    debtToEquity: 0.19,
    grossMarginPct: 49.2,
    netMarginPct: 18.6,
    revBaseCr: 7480,
    cagrPct: 6.4,
    summary:
      "Blue-chip FMCG/tobacco cash generator with dominant market share, deep institutional backing, and resilient pricing power against inflation.",
    summaryBn:
      "শক্তিশালী নগদ প্রবাহ ও উচ্চ লভ্যাংশের জন্য পরিচিত বহুজাতিক ব্লু-চিপ কোম্পানি।",
    beneish: -2.55,
    piotroski: 7,
    audit: "UNQUALIFIED",
    auditNote: "Clean unqualified opinion with full excise duty reconciliation disclosures.",
    redFlags: ["Annual FY budget supplementary duty risk"],
    greenFlags: ["Consistent 300% cash payout history", "29.4% ROE with conservative leverage"],
    holdings: [72.91, 13.84, 5.22, 8.03],
  },
  {
    ticker: "RENATA",
    name: "Renata PLC",
    nameBn: "রেনাটা পিএলসি",
    sector: "Pharmaceuticals & Chemicals",
    category: "A",
    ltp: 678.4,
    changePct: -1.12,
    volume: 44100,
    marketCapCr: 7781,
    freeFloatRatio: 0.49,
    epsTtm: 34.2,
    nocfpsTtm: 36.1,
    navPerShare: 298.6,
    divPct: 92,
    bonusPct: 0,
    roePct: 11.8,
    debtToEquity: 0.48,
    grossMarginPct: 46.5,
    netMarginPct: 11.4,
    revBaseCr: 2650,
    cagrPct: 10.6,
    summary:
      "Export-expanding pharma & animal health leader transitioning from debt-funded capex cycle toward EU/UK regulated generics shipments.",
    summaryBn:
      "ফার্মা ও অ্যানিম্যাল হেলথ খাতের অন্যতম শীর্ষ প্রতিষ্ঠান; ইউরোপ-যুক্তরাজ্য রপ্তানি সম্প্রসারণে মনোযোগী।",
    beneish: -2.31,
    piotroski: 6,
    audit: "UNQUALIFIED",
    auditNote: "Unqualified opinion; note on zero-coupon bond refinancing reducing interest expense.",
    redFlags: ["Higher finance cost during FY24–FY25 expansion phase"],
    greenFlags: ["Improving gross margin on export mix", "EU GMP approved oral solids line"],
    holdings: [51.29, 20.14, 21.05, 7.52],
  },
  {
    ticker: "WALTONHIL",
    name: "Walton Hi-Tech Industries PLC",
    nameBn: "ওয়ালটন হাই-টেক ইন্ডাস্ট্রিজ পিএলসি",
    sector: "Engineering",
    category: "A",
    ltp: 512.0,
    changePct: 0.35,
    volume: 62500,
    marketCapCr: 15510,
    freeFloatRatio: 0.05,
    epsTtm: 41.2,
    nocfpsTtm: 54.6,
    navPerShare: 268.4,
    divPct: 350,
    bonusPct: 0,
    roePct: 15.8,
    debtToEquity: 0.38,
    grossMarginPct: 37.8,
    netMarginPct: 16.2,
    revBaseCr: 6180,
    cagrPct: 9.2,
    spotMarket: true,
    recordDate: "2027-01-04",
    summary:
      "Dominant domestic appliances & electronics champion; low free float creates sharp technical swings and heightened scrutiny on related-party balances.",
    summaryBn:
      "ইলেকট্রনিক্স ও হোম অ্যাপ্লায়েন্স খাতে দেশের শীর্ষস্থানীয় উৎপাদনকারী প্রতিষ্ঠান।",
    beneish: -1.98,
    piotroski: 7,
    audit: "EMPHASIS_OF_MATTER",
    auditNote: "Emphasis of matter highlights low free-float compliance timeline and FX exposure.",
    redFlags: ["Ultra-low public free float (<5%) distorts price discovery", "Spot market restriction active near record date"],
    greenFlags: ["350% cash dividend for general public shareholders", "Strong OCF recovery"],
    holdings: [95.21, 0.85, 0.14, 3.8],
  },
  {
    ticker: "BERGERPBL",
    name: "Berger Paints Bangladesh Ltd.",
    nameBn: "বার্জার পেইন্টস বাংলাদেশ লিমিটেড",
    sector: "Miscellaneous",
    category: "A",
    ltp: 1798.5,
    changePct: 0.56,
    volume: 8900,
    marketCapCr: 8341,
    freeFloatRatio: 0.05,
    epsTtm: 72.1,
    nocfpsTtm: 81.4,
    navPerShare: 314.9,
    divPct: 500,
    bonusPct: 0,
    roePct: 24.1,
    debtToEquity: 0.06,
    grossMarginPct: 35.1,
    netMarginPct: 13.5,
    revBaseCr: 1840,
    cagrPct: 8.7,
    summary:
      "Market leader in decorative & industrial coatings with strong multinational governance and expansion into Mirsharai Economic Zone.",
    summaryBn:
      "রঙ ও কোটিং শিল্পে বাজার নেতৃত্বদানকারী বহুজাতিক প্রতিষ্ঠান; মীরসরাই অর্থনৈতিক অঞ্চলে নতুন কারখানা।",
    beneish: -2.62,
    piotroski: 8,
    audit: "UNQUALIFIED",
    auditNote: "Clean unqualified opinion with detailed related-party royalty disclosures.",
    redFlags: ["Illiquid daily turnover due to 95% sponsor holding"],
    greenFlags: ["500% cash dividend track record", "24.1% ROE with minimal debt"],
    holdings: [95.0, 3.12, 0.25, 1.63],
  },
  {
    ticker: "MARICO",
    name: "Marico Bangladesh Ltd.",
    nameBn: "মেরিকো বাংলাদেশ লিমিটেড",
    sector: "Pharmaceuticals & Chemicals",
    category: "A",
    ltp: 2418.0,
    changePct: 1.05,
    volume: 6400,
    marketCapCr: 7617,
    freeFloatRatio: 0.1,
    epsTtm: 162.4,
    nocfpsTtm: 178.9,
    navPerShare: 184.2,
    divPct: 1200,
    bonusPct: 0,
    roePct: 88.4,
    debtToEquity: 0.02,
    grossMarginPct: 58.6,
    netMarginPct: 33.2,
    revBaseCr: 1120,
    cagrPct: 10.1,
    summary:
      "Asset-light personal care powerhouse delivering DSE's highest ROE and interim cash dividend cadence.",
    summaryBn:
      "ব্যক্তিগত যত্ন পণ্যের শীর্ষস্থানীয় বহুজাতিক প্রতিষ্ঠান; ডিএসই-এর সর্বোচ্চ আরওই।",
    beneish: -2.74,
    piotroski: 9,
    audit: "UNQUALIFIED",
    auditNote: "Exemplary clean audit opinion and transparent quarterly interim dividend policy.",
    redFlags: ["Low float limits large institutional entry"],
    greenFlags: ["Piotroski F-Score 9/9", "Cash conversion >1.1× every fiscal year"],
    holdings: [90.0, 4.18, 2.24, 3.58],
  },
  {
    ticker: "CITYBANK",
    name: "The City Bank PLC",
    nameBn: "দ্য সিটি ব্যাংক পিএলসি",
    sector: "Bank",
    category: "A",
    ltp: 23.4,
    changePct: 1.74,
    volume: 3120400,
    marketCapCr: 3152,
    freeFloatRatio: 0.69,
    epsTtm: 5.84,
    nocfpsTtm: 8.15,
    navPerShare: 31.8,
    divPct: 15,
    bonusPct: 10,
    roePct: 18.6,
    debtToEquity: 0.51,
    grossMarginPct: 0,
    netMarginPct: 19.2,
    revBaseCr: 2280,
    cagrPct: 16.4,
    summary:
      "Leading digital retail & American Express franchise bank trading below book value with accelerating net interest income.",
    summaryBn:
      "ডিজিটাল ব্যাংকিং ও অ্যামেক্স কার্ড ফ্র্যাঞ্চাইজির জন্য পরিচিত শীর্ষস্থানীয় বেসরকারি ব্যাংক।",
    beneish: -2.38,
    piotroski: 7,
    audit: "UNQUALIFIED",
    auditNote: "Clean opinion; capital ratio comfortably exceeds BASEL-III thresholds.",
    redFlags: ["Routine stock dividend dilution (10% bonus)"],
    greenFlags: ["Trades at 0.74× P/B with 18.6% ROE", "Low NPL ratio (3.6%)"],
    holdings: [30.14, 24.1, 7.82, 37.94],
    bankMetrics: {
      nplPct: 3.6,
      carPct: 13.9,
      casaPct: 44.5,
      ldrPct: 81.2,
      netInterestMarginPct: 4.0,
      costToIncomePct: 54.1,
    },
  },
  {
    ticker: "EBL",
    name: "Eastern Bank PLC",
    nameBn: "ইস্টার্ন ব্যাংক পিএলসি",
    sector: "Bank",
    category: "A",
    ltp: 26.8,
    changePct: 0.75,
    volume: 940200,
    marketCapCr: 3640,
    freeFloatRatio: 0.68,
    epsTtm: 5.12,
    nocfpsTtm: 7.45,
    navPerShare: 33.4,
    divPct: 12.5,
    bonusPct: 12.5,
    roePct: 15.9,
    debtToEquity: 0.44,
    grossMarginPct: 0,
    netMarginPct: 20.1,
    revBaseCr: 2150,
    cagrPct: 13.8,
    summary:
      "Consistently conservative tier-1 corporate & retail lender maintaining sub-3.2% NPL ratios across credit cycles.",
    summaryBn:
      "রক্ষণশীল ঋণ ব্যবস্থাপনা ও স্থিতিশীল লভ্যাংশের জন্য খ্যাত প্রথম সারির ব্যাংক।",
    beneish: -2.47,
    piotroski: 8,
    audit: "UNQUALIFIED",
    auditNote: "Clean unqualified opinion with robust collateral coverage disclosures.",
    redFlags: ["Ongoing bonus share issuance"],
    greenFlags: ["NPL ratio 3.1%", "CAR 15.1% top-decile solvency"],
    holdings: [31.54, 42.18, 0.85, 25.43],
    bankMetrics: {
      nplPct: 3.1,
      carPct: 15.1,
      casaPct: 46.8,
      ldrPct: 78.6,
      netInterestMarginPct: 3.9,
      costToIncomePct: 49.4,
    },
  },
  {
    ticker: "ISLAMIBANK",
    name: "Islami Bank Bangladesh PLC",
    nameBn: "ইসলামী ব্যাংক বাংলাদেশ পিএলসি",
    sector: "Bank",
    category: "B",
    ltp: 41.2,
    changePct: -2.14,
    volume: 1840000,
    marketCapCr: 6633,
    freeFloatRatio: 0.46,
    epsTtm: 2.18,
    nocfpsTtm: -3.45,
    navPerShare: 44.6,
    divPct: 10,
    bonusPct: 0,
    roePct: 4.9,
    debtToEquity: 0.88,
    grossMarginPct: 0,
    netMarginPct: 4.1,
    revBaseCr: 5840,
    cagrPct: 5.1,
    summary:
      "Largest Shariah-compliant lender currently undergoing board restructuring, forensic asset-quality review, and liquidity rebuilding.",
    summaryBn:
      "দেশের বৃহত্তম শরিয়াহভিত্তিক ব্যাংক; বর্তমানে পরিচালনা পর্ষদ ও সম্পদ মান পুনর্গঠন প্রক্রিয়াধীন।",
    beneish: -1.42,
    piotroski: 3,
    audit: "QUALIFIED",
    auditNote: "Qualified opinion citing elevated unclassified exposure reassessment and provisioning shortfall pending central bank forbearance schedule.",
    redFlags: [
      "Qualified audit opinion on loan provisioning adequacy",
      "Negative operating cash flow per share (-3.45)",
      "Elevated NPL ratio (16.4%) above industry comfort band",
    ],
    greenFlags: ["Deepest remittance & retail deposit network in BD"],
    holdings: [50.08, 13.15, 17.85, 18.92],
    zRisk: true,
    bankMetrics: {
      nplPct: 16.4,
      carPct: 8.2,
      casaPct: 38.0,
      ldrPct: 91.5,
      netInterestMarginPct: 2.1,
      costToIncomePct: 68.4,
    },
  },
  {
    ticker: "BXPHARMA",
    name: "Beximco Pharmaceuticals Ltd.",
    nameBn: "বেক্সিমকো ফার্মাসিউটিক্যালস লিমিটেড",
    sector: "Pharmaceuticals & Chemicals",
    category: "A",
    ltp: 82.4,
    changePct: 1.98,
    volume: 1412000,
    marketCapCr: 3676,
    freeFloatRatio: 0.7,
    epsTtm: 13.45,
    nocfpsTtm: 16.2,
    navPerShare: 110.2,
    divPct: 40,
    bonusPct: 0,
    roePct: 12.6,
    debtToEquity: 0.24,
    grossMarginPct: 44.8,
    netMarginPct: 13.9,
    revBaseCr: 3250,
    cagrPct: 11.4,
    summary:
      "US-FDA approved exporter dual-listed in London (AIM: BXP) offering institutional-grade IFRS transparency at ~6.1× P/E.",
    summaryBn:
      "যুক্তরাষ্ট্রের এফডিএ অনুমোদিত এবং লন্ডনে তালিকাভুক্ত ওষুধ রপ্তানিকারক প্রতিষ্ঠান।",
    beneish: -2.41,
    piotroski: 8,
    audit: "UNQUALIFIED",
    auditNote: "Unqualified opinion reviewed under dual DSE & AIM London reporting governance.",
    redFlags: ["Group-name overhang weighs on valuation multiple vs peers"],
    greenFlags: ["Trades at 6.1× P/E and 0.75× P/B", "Strong US-FDA generic export pipeline"],
    holdings: [30.13, 21.84, 26.8, 21.23],
  },
  {
    ticker: "OLYMPIC",
    name: "Olympic Industries PLC",
    nameBn: "অলিম্পিক ইন্ডাস্ট্রিজ পিএলসি",
    sector: "Food & Allied",
    category: "A",
    ltp: 168.5,
    changePct: 2.81,
    volume: 528000,
    marketCapCr: 3369,
    freeFloatRatio: 0.56,
    epsTtm: 9.88,
    nocfpsTtm: 11.2,
    navPerShare: 56.4,
    divPct: 10,
    bonusPct: 0,
    roePct: 18.1,
    debtToEquity: 0.08,
    grossMarginPct: 25.4,
    netMarginPct: 7.8,
    revBaseCr: 1980,
    cagrPct: 10.2,
    summary:
      "Nationwide packaged bakery & confectionery leader with dominant distribution moat and healthy operating cash conversion.",
    summaryBn:
      "দেশব্যাপী বিস্কুট ও কনফেকশনারি খাতে শীর্ষস্থানীয় ব্র্যান্ড ও বিতরণ নেটওয়ার্ক।",
    beneish: -2.59,
    piotroski: 7,
    audit: "UNQUALIFIED",
    auditNote: "Clean unqualified opinion; raw material import hedges disclosed.",
    redFlags: ["Lower cash payout ratio during capex expansion"],
    greenFlags: ["Low leverage (D/E 0.08×)", "Strong foreign fund holding (32%+)"],
    holdings: [32.38, 19.65, 32.15, 15.82],
  },
  {
    ticker: "LHBL",
    name: "LafargeHolcim Bangladesh PLC",
    nameBn: "লাফার্জহোলসিম বাংলাদেশ পিএলসি",
    sector: "Cement",
    category: "A",
    ltp: 58.9,
    changePct: -0.34,
    volume: 1045000,
    marketCapCr: 6840,
    freeFloatRatio: 0.36,
    epsTtm: 4.18,
    nocfpsTtm: 5.12,
    navPerShare: 18.9,
    divPct: 38,
    bonusPct: 0,
    roePct: 22.8,
    debtToEquity: 0.03,
    grossMarginPct: 31.2,
    netMarginPct: 16.4,
    revBaseCr: 2040,
    cagrPct: 8.1,
    summary:
      "Only integrated limestone-to-clinker cement producer in Bangladesh via cross-border Meghalaya conveyor, insulating margins from imported clinker FX shocks.",
    summaryBn:
      "মেঘালয় থেকে নিজস্ব কনভেয়ারে চুনাপাথর আমদানির সুবিধাসম্পন্ন দেশের একমাত্র সমন্বিত সিমেন্ট কোম্পানি।",
    beneish: -2.52,
    piotroski: 7,
    audit: "UNQUALIFIED",
    auditNote: "Unqualified opinion with aggregates revenue segment reporting.",
    redFlags: ["Cyclical domestic infrastructure slowdown risk"],
    greenFlags: ["Self-sourced clinker moat", "6.4% cash dividend yield"],
    holdings: [64.68, 19.4, 0.72, 15.2],
  },
  {
    ticker: "UPGDCL",
    name: "United Power Generation & Dist.",
    nameBn: "ইউনাইটেড পাওয়ার জেনারেশন অ্যান্ড ডিস্ট্রিবিউশন",
    sector: "Fuel & Power",
    category: "A",
    ltp: 138.2,
    changePct: 0.14,
    volume: 215000,
    marketCapCr: 8012,
    freeFloatRatio: 0.1,
    epsTtm: 14.9,
    nocfpsTtm: 16.4,
    navPerShare: 64.2,
    divPct: 60,
    bonusPct: 0,
    roePct: 23.4,
    debtToEquity: 0.14,
    grossMarginPct: 48.2,
    netMarginPct: 28.9,
    revBaseCr: 3020,
    cagrPct: 4.2,
    summary:
      "Efficient captive & IPP power producer supplying industrial export zones with reliable receivable collections relative to grid-only peers.",
    summaryBn:
      "রপ্তানি প্রক্রিয়াকরণ অঞ্চলসহ শিল্প গ্রাহকদের বিদ্যুৎ সরবরাহকারী অন্যতম লাভজনক প্রতিষ্ঠান।",
    beneish: -2.18,
    piotroski: 6,
    audit: "EMPHASIS_OF_MATTER",
    auditNote: "Emphasis of matter regarding BPDB tariff renegotiation timing.",
    redFlags: ["Policy/capacity-charge renegotiation uncertainty"],
    greenFlags: ["High ROE (23.4%)", "Low D/E relative to power peers"],
    holdings: [90.0, 7.12, 0.04, 2.84],
  },
  {
    ticker: "IDLC",
    name: "IDLC Finance PLC",
    nameBn: "আইডিএলসি ফাইন্যান্স পিএলসি",
    sector: "Financial Institutions",
    category: "A",
    ltp: 34.5,
    changePct: 0.88,
    volume: 420800,
    marketCapCr: 1434,
    freeFloatRatio: 0.43,
    epsTtm: 4.12,
    nocfpsTtm: 6.4,
    navPerShare: 46.8,
    divPct: 15,
    bonusPct: 5,
    roePct: 9.1,
    debtToEquity: 2.1,
    grossMarginPct: 0,
    netMarginPct: 14.8,
    revBaseCr: 1120,
    cagrPct: 6.2,
    summary:
      "Benchmark non-bank financial institution (NBFI) with diversified SME, housing, and asset-management fee lines.",
    summaryBn:
      "দেশের শীর্ষস্থানীয় আর্থিক প্রতিষ্ঠান (এনবিএফআই); এসএমই, আবাসন ও অ্যাসেট ম্যানেজমেন্ট সেবা।",
    beneish: -2.39,
    piotroski: 6,
    audit: "UNQUALIFIED",
    auditNote: "Unqualified opinion with disciplined NBFI provisioning metrics.",
    redFlags: ["Elevated funding costs compress spread when T-bill yields stay >11%"],
    greenFlags: ["0.74× P/B valuation discount", "Asset-light fee income subsidiary"],
    holdings: [56.66, 28.14, 1.05, 14.15],
  },
  {
    ticker: "LANKABAFIN",
    name: "LankaBangla Finance PLC",
    nameBn: "লংকাবাংলা ফাইন্যান্স পিএলসি",
    sector: "Financial Institutions",
    category: "A",
    ltp: 13.6,
    changePct: 1.49,
    volume: 751412,
    marketCapCr: 722,
    freeFloatRatio: 0.66,
    epsTtm: 0.51,
    nocfpsTtm: 1.15,
    navPerShare: 18.32,
    divPct: 5,
    bonusPct: 0,
    roePct: 2.9,
    debtToEquity: 2.8,
    grossMarginPct: 0,
    netMarginPct: 5.2,
    revBaseCr: 640,
    cagrPct: 2.8,
    summary:
      "Leading credit-card & brokerage NBFI trading near historic book-value lows; earnings sensitive to capital market turnover.",
    summaryBn:
      "ক্রেডিট কার্ড ও ব্রোকারেজ সেবাভিত্তিক আর্থিক প্রতিষ্ঠান।",
    beneish: -1.94,
    piotroski: 5,
    audit: "UNQUALIFIED",
    auditNote: "Unqualified opinion; note on brokerage margin-loan provisioning window.",
    redFlags: ["Sub-5% ROE amid high provisioning requirements"],
    greenFlags: ["Trades at 0.74× NAV with strong brokerage market share"],
    holdings: [33.56, 24.48, 0.42, 41.54],
  },
  {
    ticker: "ENVOYTEX",
    name: "Envoy Textiles PLC",
    nameBn: "এনভয় টেক্সটাইলস পিএলসি",
    sector: "Textile",
    category: "A",
    ltp: 44.8,
    changePct: 3.46,
    volume: 618000,
    marketCapCr: 751,
    freeFloatRatio: 0.54,
    epsTtm: 8.24,
    nocfpsTtm: 14.88,
    navPerShare: 60.33,
    divPct: 32.5,
    bonusPct: 0,
    roePct: 14.1,
    debtToEquity: 0.64,
    grossMarginPct: 18.9,
    netMarginPct: 8.4,
    revBaseCr: 1580,
    cagrPct: 13.5,
    recordDate: "2026-10-26",
    summary:
      "World's first LEED Platinum denim mill benefiting directly from EU/US garment sourcing shifts and rising BDT export realization.",
    summaryBn:
      "বিশ্বের প্রথম লিড প্ল্যাটিনাম ডেনিম মিল; উচ্চ রপ্তানি নগদ প্রবাহ ও ৩২.৫% নগদ লভ্যাংশ।",
    beneish: -2.66,
    piotroski: 9,
    audit: "UNQUALIFIED",
    auditNote: "Clean unqualified opinion; sharp operating cash flow improvement confirmed.",
    redFlags: ["Gas/utility tariff pressure on textile margins"],
    greenFlags: ["NOCFPS surged to Tk 14.88 vs EPS Tk 8.24 (1.81×)", "5.4× P/E & 7.3% dividend yield"],
    holdings: [45.58, 41.2, 0.12, 13.1],
  },
  {
    ticker: "BSRMSTEEL",
    name: "BSRM Steels Limited",
    nameBn: "বিএসআরএম স্টিলস লিমিটেড",
    sector: "Engineering",
    category: "A",
    ltp: 56.2,
    changePct: 1.08,
    volume: 288000,
    marketCapCr: 2113,
    freeFloatRatio: 0.28,
    epsTtm: 10.12,
    nocfpsTtm: 14.6,
    navPerShare: 82.4,
    divPct: 32,
    bonusPct: 0,
    roePct: 12.6,
    debtToEquity: 0.92,
    grossMarginPct: 14.2,
    netMarginPct: 4.9,
    revBaseCr: 7420,
    cagrPct: 9.8,
    summary:
      "Market-leading rebar & construction steel manufacturer benefiting from infrastructure spending and declining scrap-steel input costs.",
    summaryBn:
      "নির্মাণ খাতে শীর্ষস্থানীয় ইস্পাত উৎপাদনকারী প্রতিষ্ঠান।",
    beneish: -2.29,
    piotroski: 7,
    audit: "UNQUALIFIED",
    auditNote: "Clean unqualified opinion; working capital cycle improved.",
    redFlags: ["FX-denominated LC liabilities for imported scrap"],
    greenFlags: ["5.6× P/E & 0.68× P/B", "1.44× cash conversion"],
    holdings: [71.71, 16.4, 0.24, 11.65],
  },
  {
    ticker: "DBH",
    name: "DBH Finance PLC",
    nameBn: "ডিবিএইচ ফাইন্যান্স পিএলসি",
    sector: "Financial Institutions",
    category: "A",
    ltp: 39.8,
    changePct: 0.51,
    volume: 194500,
    marketCapCr: 792,
    freeFloatRatio: 0.49,
    epsTtm: 4.85,
    nocfpsTtm: 5.9,
    navPerShare: 44.1,
    divPct: 15,
    bonusPct: 0,
    roePct: 11.4,
    debtToEquity: 1.85,
    grossMarginPct: 0,
    netMarginPct: 18.2,
    revBaseCr: 540,
    cagrPct: 5.4,
    summary:
      "Specialized housing finance leader maintaining sub-1% mortgage NPLs — lowest asset-quality stress in BD's lending ecosystem.",
    summaryBn:
      "গৃহঋণ খাতের বিশেষায়িত আর্থিক প্রতিষ্ঠান; খেলাপি ঋণ ১%-এর নিচে।",
    beneish: -2.57,
    piotroski: 7,
    audit: "UNQUALIFIED",
    auditNote: "Clean unqualified opinion; AAA domestic credit rating affirmed.",
    redFlags: ["Slow urban real-estate disbursement volume"],
    greenFlags: ["Lowest NPL ratio in BD financial institutions (<0.9%)", "AAA rating"],
    holdings: [51.32, 16.2, 16.05, 16.43],
  },
  {
    ticker: "MJLBL",
    name: "MJL Bangladesh PLC",
    nameBn: "এমজেএল বাংলাদেশ পিএলসি",
    sector: "Fuel & Power",
    category: "A",
    ltp: 94.6,
    changePct: -0.42,
    volume: 132000,
    marketCapCr: 2996,
    freeFloatRatio: 0.28,
    epsTtm: 8.84,
    nocfpsTtm: 10.6,
    navPerShare: 48.2,
    divPct: 52,
    bonusPct: 0,
    roePct: 18.9,
    debtToEquity: 0.41,
    grossMarginPct: 19.6,
    netMarginPct: 8.1,
    revBaseCr: 3410,
    cagrPct: 8.4,
    summary:
      "Joint venture blending & distributing Mobil lubricants in Bangladesh with diversified marine/OMERA LPG operations.",
    summaryBn:
      "মবিল লুব্রিকেন্টস ও ওমেরা এলপিজি ব্যবসার সমন্বিত জ্বালানি কোম্পানি।",
    beneish: -2.4,
    piotroski: 7,
    audit: "UNQUALIFIED",
    auditNote: "Unqualified opinion covering LPG & marine subsidiaries.",
    redFlags: ["Base-oil import FX cost swings"],
    greenFlags: ["5.5% cash dividend yield", "18.9% ROE"],
    holdings: [71.52, 22.14, 0.21, 6.13],
  },
  {
    ticker: "SUMITPOWER",
    name: "Summit Power Limited",
    nameBn: "সামিট পাওয়ার লিমিটেড",
    sector: "Fuel & Power",
    category: "B",
    ltp: 16.4,
    changePct: -1.8,
    volume: 882000,
    marketCapCr: 1751,
    freeFloatRatio: 0.37,
    epsTtm: 2.12,
    nocfpsTtm: 4.1,
    navPerShare: 40.9,
    divPct: 10,
    bonusPct: 0,
    roePct: 5.2,
    debtToEquity: 0.72,
    grossMarginPct: 26.8,
    netMarginPct: 7.4,
    revBaseCr: 3250,
    cagrPct: 1.5,
    summary:
      "Independent power producer facing plant-expiry PPA renewals and heightened governance scrutiny on dividend sustainability.",
    summaryBn:
      "বেসরকারি বিদ্যুৎ উৎপাদনকারী প্রতিষ্ঠান; পিপিএ নবায়ন ও বকেয়া বিল আদায়ে সংবেদনশীল।",
    beneish: -1.82,
    piotroski: 4,
    audit: "EMPHASIS_OF_MATTER",
    auditNote: "Emphasis of matter regarding expired rental plant PPA extensions and BPDB receivables aging.",
    redFlags: [
      "Category downgrade risk (A → B) on reduced payout",
      "Receivable collection lag from public utility off-taker",
    ],
    greenFlags: ["Trades at 0.40× book value"],
    holdings: [63.21, 18.4, 3.65, 14.74],
  },
  {
    ticker: "BEXIMCO",
    name: "Bangladesh Export Import Co.",
    nameBn: "বাংলাদেশ এক্সপোর্ট ইমপোর্ট কোম্পানি",
    sector: "Miscellaneous",
    category: "Z",
    ltp: 110.1,
    changePct: -4.18,
    volume: 1185000,
    marketCapCr: 9852,
    freeFloatRatio: 0.69,
    epsTtm: -1.84,
    nocfpsTtm: -4.22,
    navPerShare: 91.2,
    divPct: 0,
    bonusPct: 0,
    roePct: -2.0,
    debtToEquity: 1.62,
    grossMarginPct: 9.8,
    netMarginPct: -6.4,
    revBaseCr: 2840,
    cagrPct: -11.4,
    summary:
      "Forensic case study: Z-category industrial conglomerate grappling with debt restructuring, floor-price illiquidity overhang, and negative cash conversion.",
    summaryBn:
      "জেড-ক্যাটাগরিভুক্ত শিল্পগোষ্ঠী; ঋণ পুনর্গঠন ও নেতিবাচক নগদ প্রবাহের কারণে উচ্চ ঝুঁকিপূর্ণ।",
    beneish: -1.18,
    piotroski: 1,
    audit: "QUALIFIED",
    auditNote: "Qualified opinion: going-concern uncertainty across textile division and overdue Sukuk/bank covenants.",
    redFlags: [
      "Beneish M-Score -1.18 breaches -1.78 manipulation threshold",
      "Z-category settlement restriction (no netting / margin barred)",
      "Qualified audit opinion & negative OCF (-4.22)",
      "Prior floor-price liquidity trap distorted historical volatility",
    ],
    greenFlags: [],
    holdings: [30.55, 34.18, 0.94, 34.33],
    floorRisk: true,
    zRisk: true,
  },
  {
    ticker: "1STPRIMFMF",
    name: "Prime Finance First Mutual Fund",
    nameBn: "প্রাইম ফাইন্যান্স ফার্স্ট মিউচুয়াল ফান্ড",
    sector: "Mutual Funds",
    category: "A",
    ltp: 27.4,
    changePct: 2.62,
    volume: 742000,
    marketCapCr: 55,
    freeFloatRatio: 0.88,
    epsTtm: 1.15,
    nocfpsTtm: 1.4,
    navPerShare: 11.24,
    divPct: 10,
    bonusPct: 0,
    roePct: 10.2,
    debtToEquity: 0.0,
    grossMarginPct: 0,
    netMarginPct: 48.0,
    revBaseCr: 12,
    cagrPct: 3.1,
    summary:
      "Closed-end mutual fund trading at a sharp speculative premium to disclosed weekly NAV — demonstrating why BD funds require live NAV-discount checks.",
    summaryBn:
      "ক্লোজড-এন্ড মিউচুয়াল ফান্ড; বাজার মূল্য সাপ্তাহিক এনএভি-এর তুলনায় উল্লেখযোগ্য প্রিমিয়ামে লেনদেন হচ্ছে।",
    beneish: -2.11,
    piotroski: 5,
    audit: "UNQUALIFIED",
    auditNote: "Weekly NAV disclosed per DSE Mutual Fund rules.",
    redFlags: ["Trades at 2.44× market-price-to-NAV (extreme retail speculation premium)"],
    greenFlags: ["Zero leverage", "Weekly transparent portfolio NAV"],
    holdings: [10.0, 29.5, 0.0, 60.5],
  },
];

function buildFinancials(spec: SecuritySeedSpec): AnnualFinancialPoint[] {
  const years = [2022, 2023, 2024, 2025, 2026];
  return years.map((year, idx) => {
    const progress = idx / 4;
    const growthFactor = Math.pow(1 + spec.cagrPct / 100, idx - 3);
    const rev = Number((spec.revBaseCr * growthFactor * (0.97 + seededNoise(idx + spec.ltp) * 0.06)).toFixed(1));
    const eps = Number((spec.epsTtm * (0.68 + progress * 0.32) * (0.94 + seededNoise(idx * 3 + spec.ltp) * 0.12)).toFixed(2));
    const nocfps = Number((spec.nocfpsTtm * (0.65 + progress * 0.35)).toFixed(2));
    const ni = Number((rev * (spec.netMarginPct / 100)).toFixed(1));
    const ocf = Number((ni * (spec.epsTtm !== 0 ? spec.nocfpsTtm / spec.epsTtm : 1)).toFixed(1));
    const nav = Number((spec.navPerShare * (0.76 + progress * 0.24)).toFixed(2));

    return {
      year,
      revenueCr: Math.max(rev, 1),
      netIncomeCr: ni,
      operatingCashFlowCr: ocf,
      eps: idx === 4 ? spec.epsTtm : eps,
      nocfps: idx === 4 ? spec.nocfpsTtm : nocfps,
      navPerShare: idx === 4 ? spec.navPerShare : nav,
      cashDividendPct: idx === 4 ? spec.divPct : Math.round(spec.divPct * (0.85 + progress * 0.15)),
      stockDividendPct: idx === 4 ? spec.bonusPct : spec.bonusPct > 0 ? Math.max(5, spec.bonusPct - 5) : 0,
      roePct: Number((spec.roePct * (0.88 + progress * 0.12)).toFixed(1)),
      debtToEquity: Number(Math.max(0, spec.debtToEquity * (1.06 - progress * 0.06)).toFixed(2)),
      grossMarginPct: spec.grossMarginPct,
      netMarginPct: spec.netMarginPct,
    };
  });
}

function buildPriceHistory(spec: SecuritySeedSpecExtended): PriceSeriesPoint[] {
  const points: PriceSeriesPoint[] = [];
  const totalPoints = 36; // 3-year monthly institutional history (2024-01 -> 2026-12)
  const start = new Date("2024-01-31T00:00:00Z");

  // Approximate BDT/USD depreciation from ~110 -> ~122 over the window
  const bonusFactorPerYear = 1 + spec.bonusPct / 100;
  const divYieldPerMonth = spec.dividendYieldPctCalc
    ? spec.dividendYieldPctCalc / 1200
    : ((spec.divPct * 10) / 100) / Math.max(spec.ltp, 1) / 12;

  let totalIdx = 100;
  let dsexIdx = 100;
  let tbillIdx = 100;
  let sanchayIdx = 100;
  let cpiIdx = 100;

  for (let i = 0; i < totalPoints; i += 1) {
    const dt = new Date(start);
    dt.setUTCMonth(start.getUTCMonth() + i);
    const dateStr = dt.toISOString().slice(0, 10);

    const drift =
      spec.zRisk && spec.ticker === "BEXIMCO"
        ? -0.011
        : spec.cagrPct > 12
        ? 0.012
        : spec.cagrPct > 6
        ? 0.006
        : -0.002;
    const wave = (seededNoise(i * 7 + spec.ltp * 1.7) - 0.48) * 0.075;
    const progress = i / (totalPoints - 1);

    const rawClose = Number(
      Math.max(
        5,
        spec.ltp * (1 - drift * (totalPoints - 1 - i) + wave * (1 - progress * 0.65))
      ).toFixed(2)
    );
    const bonusAdjFactor = Math.pow(bonusFactorPerYear, -(totalPoints - 1 - i) / 12);
    const bonusAdjClose = Number((rawClose * bonusAdjFactor).toFixed(2));

    if (i > 0) {
      totalIdx = Number((totalIdx * (1 + drift + divYieldPerMonth + wave * 0.55)).toFixed(2));
      dsexIdx = Number((dsexIdx * (1 + 0.001 + (seededNoise(i * 19 + 4) - 0.49) * 0.045)).toFixed(2));
      tbillIdx = Number((tbillIdx * (1 + 0.108 / 12)).toFixed(2)); // ~10.8% annual T-Bill compounding
      sanchayIdx = Number((sanchayIdx * (1 + 0.115 / 12)).toFixed(2)); // ~11.5% Sanchaypatra
      cpiIdx = Number((cpiIdx * (1 + 0.092 / 12)).toFixed(2)); // ~9.2% BD CPI cumulative
    }

    const fxRatio = 110 / (110 + progress * 12); // USD real return drag from BDT depreciation
    const usdRealIndex = Number((totalIdx * fxRatio).toFixed(2));

    points.push({
      date: dateStr,
      rawClose: i === totalPoints - 1 ? spec.ltp : rawClose,
      bonusAdjClose: i === totalPoints - 1 ? spec.ltp : bonusAdjClose,
      totalReturnIndex: totalIdx,
      usdRealIndex,
      dsexIndex: dsexIdx,
      tbillIndex: tbillIdx,
      sanchaypatraIndex: sanchayIdx,
      cpiIndex: cpiIdx,
    });
  }
  return points;
}

interface SecuritySeedSpecExtended extends SecuritySeedSpec {
  dividendYieldPctCalc?: number;
}

function buildCorporateActions(spec: SecuritySeedSpec): CorporateActionItem[] {
  const actions: CorporateActionItem[] = [];
  if (spec.divPct > 0 || spec.bonusPct > 0) {
    actions.push({
      id: `${spec.ticker}_div_2026`,
      date: "2026-10-28",
      type: "CASH_DIV",
      label: `${spec.divPct}% Cash${spec.bonusPct > 0 ? ` + ${spec.bonusPct}% Bonus` : ""}`,
      value: `৳${((spec.divPct / 100) * 10).toFixed(2)}/share`,
      settlementNote: spec.spotMarket
        ? "Spot Market active — cash settlement only (T+0)"
        : "Standard T+2 settlement applies prior to record date",
    });
  }
  if (spec.bonusPct > 0) {
    actions.push({
      id: `${spec.ticker}_bonus_2025`,
      date: "2025-11-12",
      type: "BONUS",
      label: `${spec.bonusPct}% Stock Dividend (Bonus)`,
      value: `1:${Math.round(100 / spec.bonusPct)}`,
      settlementNote: "Diluted cost-basis adjustment applied automatically in Shongket charts & Tax Center",
    });
  }
  if (spec.recordDate) {
    actions.push({
      id: `${spec.ticker}_rd_next`,
      date: spec.recordDate,
      type: "RECORD_DATE",
      label: "Upcoming Record Date",
      value: spec.recordDate,
      settlementNote: "Buyers must settle prior to record date to qualify for dividend/AGM",
    });
  }
  actions.push({
    id: `${spec.ticker}_agm_2026`,
    date: "2026-12-18",
    type: "AGM",
    label: "Annual General Meeting (Digital Platform)",
    value: "FY26 Approved",
    settlementNote: "Audited statements archived in Shongket Filing Engine",
  });
  return actions;
}

export const DSE_SECURITIES: DseSecurity[] = SPECS.map((rawSpec) => {
  const spec: SecuritySeedSpecExtended = rawSpec;
  const prevClose = Number((spec.ltp / (1 + spec.changePct / 100)).toFixed(2));
  const spread = Math.max(0.2, spec.ltp * 0.014);
  const cashDivPerShare = (spec.divPct / 100) * 10;
  const dividendYieldPct = Number(((cashDivPerShare / Math.max(spec.ltp, 1)) * 100).toFixed(2));
  spec.dividendYieldPctCalc = dividendYieldPct;

  const peRatio = spec.epsTtm > 0 ? Number((spec.ltp / spec.epsTtm).toFixed(2)) : null;
  const pbRatio = Number((spec.ltp / Math.max(spec.navPerShare, 1)).toFixed(2));
  const turnoverCr = Number(((spec.volume * spec.ltp) / 10_000_000).toFixed(2));
  const circuitPct = spec.ltp <= 200 ? 0.1 : spec.ltp <= 500 ? 0.0875 : 0.075;

  return {
    ticker: spec.ticker,
    name: spec.name,
    nameBn: spec.nameBn,
    sector: spec.sector,
    category: spec.category,
    faceValue: 10,
    ltp: spec.ltp,
    prevClose,
    open: Number((prevClose * (1 + (seededNoise(spec.ltp) - 0.5) * 0.01)).toFixed(2)),
    dayHigh: Number((Math.max(spec.ltp, prevClose) + spread).toFixed(2)),
    dayLow: Number(Math.max(1, Math.min(spec.ltp, prevClose) - spread).toFixed(2)),
    changePct: spec.changePct,
    volume: spec.volume,
    turnoverCr,
    marketCapCr: spec.marketCapCr,
    freeFloatMarketCapCr: Number((spec.marketCapCr * spec.freeFloatRatio).toFixed(0)),
    peRatio,
    pbRatio,
    epsTtm: spec.epsTtm,
    nocfpsTtm: spec.nocfpsTtm,
    navPerShare: spec.navPerShare,
    dividendYieldPct,
    roePct: spec.roePct,
    week52High: Number((spec.ltp * 1.24).toFixed(2)),
    week52Low: Number((spec.ltp * 0.76).toFixed(2)),
    circuitBreakerLow: Number((prevClose * (1 - circuitPct)).toFixed(2)),
    circuitBreakerHigh: Number((prevClose * (1 + circuitPct)).toFixed(2)),
    lastDividendText:
      spec.divPct === 0 && spec.bonusPct === 0
        ? "No Dividend"
        : `${spec.divPct}% Cash${spec.bonusPct > 0 ? `, ${spec.bonusPct}% B` : ""}`,
    recordDate: spec.recordDate ?? null,
    spotMarket: Boolean(spec.spotMarket),
    summary: spec.summary,
    summaryBn: spec.summaryBn,
    forensic: {
      beneishMScore: spec.beneish,
      piotroskiFScore: spec.piotroski,
      auditOpinion: spec.audit,
      auditNote: spec.auditNote,
      cashConversionRatio:
        spec.epsTtm !== 0 ? Number((spec.nocfpsTtm / spec.epsTtm).toFixed(2)) : 0,
      redFlags: spec.redFlags,
      greenFlags: spec.greenFlags,
      sponsorHoldingPct: spec.holdings[0],
      institutionalHoldingPct: spec.holdings[1],
      foreignHoldingPct: spec.holdings[2],
      publicHoldingPct: spec.holdings[3],
      floorRisk: Boolean(spec.floorRisk),
      zDowngradeRisk: Boolean(spec.zRisk),
    },
    bankMetrics: spec.bankMetrics,
    financials: buildFinancials(spec),
    history: buildPriceHistory(spec),
    corporateActions: buildCorporateActions(spec),
  };
});

export function buildSectorSummaries(securities: DseSecurity[] = DSE_SECURITIES): SectorSummary[] {
  const coords: Record<string, [number, number, string]> = {
    "Pharmaceuticals & Chemicals": [-2.8, -1.6, "Pharma"],
    Bank: [-0.9, -1.6, "Banks"],
    Telecommunication: [1.0, -1.6, "Telecom"],
    "Food & Allied": [2.9, -1.6, "Food"],
    Engineering: [-2.8, 0.2, "Engg"],
    "Fuel & Power": [-0.9, 0.2, "Power"],
    Cement: [1.0, 0.2, "Cement"],
    Textile: [2.9, 0.2, "Textile"],
    "Financial Institutions": [-1.85, 2.0, "NBFI"],
    Miscellaneous: [0.05, 2.0, "Misc"],
    "Mutual Funds": [1.95, 2.0, "Funds"],
  };

  const map = new Map<MarketSector, DseSecurity[]>();
  for (const s of securities) {
    const arr = map.get(s.sector) ?? [];
    arr.push(s);
    map.set(s.sector, arr);
  }

  return Array.from(map.entries()).map(([sector, items]) => {
    const turnoverCr = Number(items.reduce((acc, i) => acc + i.turnoverCr, 0).toFixed(2));
    const marketCapCr = Number(items.reduce((acc, i) => acc + i.marketCapCr, 0).toFixed(0));
    const changePct = Number(
      (items.reduce((acc, i) => acc + i.changePct, 0) / items.length).toFixed(2)
    );
    const positivePe = items.filter((i) => i.peRatio !== null && i.peRatio > 0);
    const avgPe =
      positivePe.length > 0
        ? Number(
            (positivePe.reduce((acc, i) => acc + (i.peRatio ?? 0), 0) / positivePe.length).toFixed(1)
          )
        : 0;
    const sorted = [...items].sort((a, b) => b.changePct - a.changePct);
    const pos = coords[sector] ?? [0, 0, sector.slice(0, 8)];

    return {
      sector,
      shortName: pos[2],
      turnoverCr,
      marketCapCr,
      changePct,
      avgPe,
      advances: items.filter((i) => i.changePct > 0).length,
      declines: items.filter((i) => i.changePct < 0).length,
      unchanged: items.filter((i) => i.changePct === 0).length,
      topMoverTicker: sorted[0].ticker,
      topMoverPct: sorted[0].changePct,
      x: pos[0],
      z: pos[1],
    };
  });
}

export const SEED_PSI_DISCLOSURES: PsiDisclosure[] = [
  {
    id: "psi_walton_spot",
    ticker: "WALTONHIL",
    companyName: "Walton Hi-Tech Industries PLC",
    category: "SPOT_MARKET",
    severity: "warning",
    publishedAtBst: "2026-12-30 13:10 BST",
    titleEn: "Spot Market & Block Trade Notice ahead of Record Date",
    titleBn: "রেকর্ড তারিখের পূর্বে স্পট মার্কেট ও ব্লক ট্রেড বিজ্ঞপ্তি",
    summaryEn:
      "Trading of WALTONHIL shares will be allowed only in the Spot Market with T+0 settlement prior to the upcoming record date. Block transactions remain subject to DSE approval.",
    summaryBn:
      "আসন্ন রেকর্ড তারিখের আগে ওয়ালটন হাই-টেকের শেয়ার কেবলমাত্র স্পট মার্কেটে লেনদেন হবে।",
    sourceRef: "DSE-PSI-2026-1230-04",
  },
  {
    id: "psi_brac_div",
    ticker: "BRACBANK",
    companyName: "BRAC Bank PLC",
    category: "DIVIDEND",
    severity: "positive",
    publishedAtBst: "2026-12-30 11:42 BST",
    titleEn: "Record Consolidated Net Profit Milestone & 30% Dividend (15% C, 15% B)",
    titleBn: "রেকর্ড নিট মুনাফা ও ৩০% লভ্যাংশ ঘোষণা (১৫% নগদ, ১৫% বোনাস)",
    summaryEn:
      "Board recommends 15% cash and 15% stock dividend backed by record consolidated profit of Tk 2,250.94 Cr (+57% YoY). Foreign holding remains anchored at 36.22%.",
    summaryBn:
      "২,২৫০.৯৪ কোটি টাকা রেকর্ড সমন্বিত মুনাফার ভিত্তিতে ১৫% নগদ ও ১৫% বোনাস লভ্যাংশের সুপারিশ।",
    sourceRef: "DSE-PSI-2026-1230-02",
  },
  {
    id: "psi_envoy_eps",
    ticker: "ENVOYTEX",
    companyName: "Envoy Textiles PLC",
    category: "QUARTERLY_EPS",
    severity: "positive",
    publishedAtBst: "2026-12-29 14:28 BST",
    titleEn: "Operating Cash Flow Per Share Surges 3.1× to Tk 14.88",
    titleBn: "শেয়ারপ্রতি পরিচালন নগদ প্রবাহ ৩.১ গুণ বেড়ে ১৪.৮৮ টাকায়",
    summaryEn:
      "FY26 EPS stood at Tk 8.24 while NOCFPS jumped to Tk 14.88 from Tk 4.77 YoY alongside a 32.5% cash dividend recommendation and PLC name transition.",
    summaryBn:
      "শেয়ারপ্রতি আয় ৮.২৪ টাকা হলেও পরিচালন নগদ প্রবাহ ৪.৭৭ টাকা থেকে বেড়ে ১৪.৮৮ টাকায় উন্নীত হয়েছে।",
    sourceRef: "DSE-PSI-2026-1229-11",
  },
  {
    id: "psi_squrpharma_insider",
    ticker: "SQURPHARMA",
    companyName: "Square Pharmaceuticals PLC",
    category: "INSIDER_FILING",
    severity: "info",
    publishedAtBst: "2026-12-29 10:15 BST",
    titleEn: "Sponsor Director Buy Declaration (Section 135 Reporting)",
    titleBn: "উদ্যোক্তা পরিচালকের শেয়ার ক্রয়ের ঘোষণা",
    summaryEn:
      "One corporate sponsor reported intention to buy 150,000 shares at prevailing market price through the public market within 30 working days.",
    summaryBn:
      "একজন প্রাতিষ্ঠানিক উদ্যোক্তা আগামী ৩০ কার্যদিবসের মধ্যে বাজার মূল্যে ১,৫০,০০০ শেয়ার ক্রয়ের ঘোষণা দিয়েছেন।",
    sourceRef: "DSE-PSI-2026-1229-03",
  },
  {
    id: "psi_islamibank_audit",
    ticker: "ISLAMIBANK",
    companyName: "Islami Bank Bangladesh PLC",
    category: "AUDIT_NOTICE",
    severity: "critical",
    publishedAtBst: "2026-12-28 16:05 BST",
    titleEn: "Qualified Audit Opinion & CAR Below 10% Regulatory Minimum",
    titleBn: "কোয়ালিফায়েড অডিট মতামত ও মূলধন পর্যাপ্ততা ঘাটতি",
    summaryEn:
      "External auditors flagged provisioning shortfall across legacy stressed exposures. Capital Adequacy Ratio stands at 8.2% against Bangladesh Bank's 10.0% minimum.",
    summaryBn:
      "নিরীক্ষক প্রতিষ্ঠান ঋণের প্রভিশনিং ঘাটতির ওপর কোয়ালিফায়েড মতামত প্রদান করেছে।",
    sourceRef: "DSE-PSI-2026-1228-19",
  },
  {
    id: "psi_beximco_z",
    ticker: "BEXIMCO",
    companyName: "Bangladesh Export Import Co.",
    category: "Z_CATEGORY",
    severity: "critical",
    publishedAtBst: "2026-12-28 12:30 BST",
    titleEn: "Z-Category Settlement & Margin Prohibition Reminder",
    titleBn: "জেড-ক্যাটাগরি লেনদেন নিষ্পত্তি ও মার্জিন নিষেধাজ্ঞা",
    summaryEn:
      "Shares remain in Z-category due to non-declaration of dividend and debt restructuring delays. Fresh margin credit and netting remain barred.",
    summaryBn:
      "লভ্যাংশ না দেওয়া ও ঋণ পুনর্গঠনে বিলম্বের কারণে শেয়ারটি জেড-ক্যাটাগরিতে অবস্থান করছে।",
    sourceRef: "DSE-PSI-2026-1228-08",
  },
  {
    id: "psi_bsec_negative_equity",
    ticker: "MARKET",
    companyName: "BSEC Regulatory Feed",
    category: "REGULATORY",
    severity: "warning",
    publishedAtBst: "2026-12-27 18:20 BST",
    titleEn: "BSEC Eases Select Trading Curbs & Extends Negative-Equity Adjustment",
    titleBn: "নেগেটিভ ইক্যুইটি সমন্বয় সময়সীমা বৃদ্ধি ও লেনদেনে শিথিলতা",
    summaryEn:
      "Affected brokers and merchant banks receive extended provisioning timelines while prohibited from charging margin interest or declaring cash dividends during adjustment.",
    summaryBn:
      "সংশ্লিষ্ট ব্রোকার ও মার্চেন্ট ব্যাংকগুলোকে প্রভিশনিং সমন্বয়ের বাড়তি সময় দেওয়া হয়েছে।",
    sourceRef: "BSEC-REG-2026-1227-01",
  },
  {
    id: "psi_1stprimfmf_nav",
    ticker: "1STPRIMFMF",
    companyName: "Prime Finance First Mutual Fund",
    category: "RECORD_DATE",
    severity: "warning",
    publishedAtBst: "2026-12-26 15:10 BST",
    titleEn: "Weekly NAV Disclosure Flags 144% Market Price Premium",
    titleBn: "সাপ্তাহিক এনএভি প্রকাশ: বাজার মূল্যে ১৪৪% প্রিমিয়াম",
    summaryEn:
      "Disclosed Net Asset Value per unit at market price stands at Tk 11.24 compared to closing trade price of Tk 27.40.",
    summaryBn:
      "বাজার মূল্যে ইউনিটপ্রতি এনএভি ১১.২৪ টাকা, যেখানে ক্লোজিং প্রাইস ২৭.৪০ টাকা।",
    sourceRef: "DSE-MF-2026-1226-06",
  },
];

export const SEED_BLOCK_TRADES: BlockTrade[] = [
  {
    id: "blk_1",
    date: "2026-12-30",
    timeBst: "13:52 BST",
    ticker: "BRACBANK",
    quantity: 820000,
    minPrice: 55.2,
    maxPrice: 56.1,
    vwapPrice: 55.8,
    publicLtp: 54.6,
    premiumDiscountPct: 2.2,
    valueLakh: 457.56,
    tradesCount: 4,
    flag: "INSTITUTIONAL_ACCUMULATION",
  },
  {
    id: "blk_2",
    date: "2026-12-30",
    timeBst: "13:18 BST",
    ticker: "SQURPHARMA",
    quantity: 145000,
    minPrice: 224.0,
    maxPrice: 226.5,
    vwapPrice: 225.4,
    publicLtp: 224.8,
    premiumDiscountPct: 0.27,
    valueLakh: 326.83,
    tradesCount: 2,
    flag: "STANDARD",
  },
  {
    id: "blk_3",
    date: "2026-12-30",
    timeBst: "12:41 BST",
    ticker: "BEXIMCO",
    quantity: 410000,
    minPrice: 100.5,
    maxPrice: 103.0,
    vwapPrice: 101.8,
    publicLtp: 110.1,
    premiumDiscountPct: -7.54,
    valueLakh: 417.38,
    tradesCount: 3,
    flag: "DISCOUNT_EXIT",
  },
  {
    id: "blk_4",
    date: "2026-12-30",
    timeBst: "11:55 BST",
    ticker: "BXPHARMA",
    quantity: 280000,
    minPrice: 83.2,
    maxPrice: 84.5,
    vwapPrice: 83.95,
    publicLtp: 82.4,
    premiumDiscountPct: 1.88,
    valueLakh: 235.06,
    tradesCount: 2,
    flag: "INSTITUTIONAL_ACCUMULATION",
  },
  {
    id: "blk_5",
    date: "2026-12-30",
    timeBst: "11:12 BST",
    ticker: "ENVOYTEX",
    quantity: 390000,
    minPrice: 45.1,
    maxPrice: 45.8,
    vwapPrice: 45.4,
    publicLtp: 44.8,
    premiumDiscountPct: 1.34,
    valueLakh: 177.06,
    tradesCount: 3,
    flag: "INSTITUTIONAL_ACCUMULATION",
  },
  {
    id: "blk_6",
    date: "2026-12-30",
    timeBst: "10:48 BST",
    ticker: "ISLAMIBANK",
    quantity: 520000,
    minPrice: 38.4,
    maxPrice: 39.2,
    vwapPrice: 38.75,
    publicLtp: 41.2,
    premiumDiscountPct: -5.95,
    valueLakh: 201.5,
    tradesCount: 2,
    flag: "DISCOUNT_EXIT",
  },
  {
    id: "blk_7",
    date: "2026-12-30",
    timeBst: "10:25 BST",
    ticker: "BATBC",
    quantity: 42000,
    minPrice: 384.0,
    maxPrice: 387.5,
    vwapPrice: 385.6,
    publicLtp: 386.2,
    premiumDiscountPct: -0.16,
    valueLakh: 161.95,
    tradesCount: 1,
    flag: "STANDARD",
  },
];

export const SEED_MACRO: MacroBenchmarks = {
  dsex: { value: 5248.42, change: 38.14, changePct: 0.73 },
  ds30: { value: 1942.18, change: 19.65, changePct: 1.02 },
  dses: { value: 1178.94, change: -4.12, changePct: -0.35 },
  totalTurnoverCr: 618.4,
  advances: 214,
  declines: 132,
  unchanged: 51,
  usdBdt: 122.4,
  tbill91dPct: 10.65,
  tbill364dPct: 11.12,
  bgtb5yPct: 11.75,
  bgtb10yPct: 12.18,
  sanchaypatra5yPct: 11.52,
  cpiInflationPct: 9.18,
  source: "cached_snapshot",
  asOfBst: "2026-12-30 14:29 BST",
  isDelayed: true,
  delayMinutes: 15,
};
