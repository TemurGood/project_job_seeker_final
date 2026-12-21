export const PLAN_LIMITS = {
  free: {
    maxActiveSources: 3,
    maxAiGenerations: 5,
    telegramAlerts: false,
  },
  pro: {
    maxActiveSources: Infinity,
    maxAiGenerations: Infinity,
    telegramAlerts: true,
  },
} as const;

export const FINANCE_KEYWORDS = [
  "investment banking",
  "investment",
  "m&a",
  "mergers",
  "acquisitions",
  "private equity",
  "corporate development",
  "corp dev",
  "corpdev",
  "finance",
  "financial",
  "fp&a",
  "treasury",
  "strategy",
  "strategic finance",
  "capital markets",
  "venture",
  "valuation",
  "credit",
  "portfolio",
  "deal",
  "investor relations",
  "pricing",
  "controller",
  "accounting",
  "audit",
  "risk",
];

export const EU_LOCATION_REGEX =
  /\b(london|dublin|paris|frankfurt|berlin|munich|hamburg|amsterdam|rotterdam|zurich|geneva|basel|luxembourg|milan|rome|madrid|barcelona|stockholm|warsaw|krakow|vienna|brussels|lisbon|porto|prague|copenhagen|oslo|helsinki|tallinn|vilnius|riga|budapest|bucharest|athens|edinburgh|manchester|birmingham|europe|emea|eu|uk|u\.k\.|united kingdom|england|scotland|germany|deutschland|france|netherlands|holland|ireland|switzerland|spain|italy|poland|sweden|austria|belgium|portugal|denmark|norway|finland|czech|estonia|lithuania|latvia|hungary|romania|greece)\b/i;

export const NON_EU_LOCATION_REGEX =
  /\b(united states|usa|u\.s\.a\.|u\.s\.|new york|nyc|san francisco|chicago|austin|seattle|boston|los angeles|dallas|miami|atlanta|houston|denver|washington,?\s*dc|california|texas|illinois|massachusetts|florida|north america|canada|toronto|vancouver|montreal|mexico|brazil|sao paulo|singapore|tokyo|japan|india|bangalore|bengaluru|mumbai|sydney|melbourne|australia|hong kong|china|korea|seoul)\b/i;

export function isEuLocation(locationText: string): boolean {
  const text = (locationText || "").trim();
  if (!text) return false;
  if (EU_LOCATION_REGEX.test(text)) return true;
  return false;
}

export function isExplicitlyNonEu(locationText: string): boolean {
  const text = (locationText || "").trim();
  if (!text) return false;
  if (EU_LOCATION_REGEX.test(text)) return false;
  return NON_EU_LOCATION_REGEX.test(text);
}

export const EU_GOOGLE_NEWS_RSS_URL =
  'https://news.google.com/rss/search?q=("Investment+Banking"+OR+"M%26A"+OR+"Private+Equity")+("London"+OR+"Frankfurt"+OR+"Paris"+OR+"Amsterdam"+OR+"Dublin"+OR+"Zurich"+OR+"Europe")+(hiring+OR+analyst+OR+associate)&hl=en-GB&gl=GB&ceid=GB:en';

export const EU_ATS_PRESETS = [
  {
    name: "Adyen — Finance & Risk EU (Greenhouse)",
    provider: "ats_greenhouse" as const,
    slug: "adyen",
    hub: "Amsterdam / EU",
  },
  {
    name: "Monzo — Investments & Finance (Greenhouse)",
    provider: "ats_greenhouse" as const,
    slug: "monzo",
    hub: "London / Dublin",
  },
  {
    name: "N26 — Finance & Audit EU (Greenhouse)",
    provider: "ats_greenhouse" as const,
    slug: "n26",
    hub: "Berlin / EU",
  },
  {
    name: "GoCardless — Treasury & Finance (Greenhouse)",
    provider: "ats_greenhouse" as const,
    slug: "gocardless",
    hub: "London / UK",
  },
  {
    name: "SumUp — Credit & Finance EU (Greenhouse)",
    provider: "ats_greenhouse" as const,
    slug: "sumup",
    hub: "Berlin / Barcelona",
  },
];

export const DEFAULT_DEMO_CV = `ALEXANDER VANCE, CFA Level II Candidate
London, UK / Frankfurt, DE | Investment Banking & M&A Analyst

EXPERIENCE
Investment Banking Analyst — European Bulge Bracket Advisory (2023 – Present)
• Executed 4 sell-side and buy-side M&A transactions totaling €1.6B across European FinTech, Enterprise SaaS, and Financial Institutions (FIG).
• Built dynamic 3-statement operating models, DCF valuations, LBO sensitivity analyses, accretion/dilution models, and precedent transaction comps in Excel.
• Authored Confidential Information Memoranda (CIMs), management presentations, and Board valuation decks for C-suite and European Private Equity sponsors.

Private Equity Summer Analyst — Pan-European Mid-Market Buyout Fund (2022)
• Evaluated 18+ software & payments buyout opportunities (€50M–€250M EV); built LBO models with multiple debt tranches and waterfall return tables.
• Conducted commercial due diligence, cohort retention analysis, and customer calls supporting a €120M majority acquisition.

EDUCATION
B.S. in Finance & Economics, Magna Cum Laude (GPA 3.9/4.0)

SKILLS & LANGUAGES
DCF, LBO, M&A Modeling, Comparable Company Analysis, Capital IQ, Bloomberg, FactSet, SQL, Python (pandas), English (Native), German (Conversational).`;

export const DEFAULT_DEMO_RECRUITER_BIO = `VANCE EXECUTIVE SEARCH — Boutique European IB, M&A & Private Equity Headhunting
London, Frankfurt & Zurich | Managing Partner

SPECIALIZATION
• Retained and contingent executive search for Investment Banking (Analyst to MD), Private Equity Investment Professionals, Corporate Development, and Strategic Finance teams across Europe.
• Pre-vetted passive candidate network of 3,400+ bulge-bracket & elite boutique bankers (Goldman Sachs, Morgan Stanley, Lazard, Evercore, Rothschild) and pan-European PE associates.
• Average time-to-shortlist: 9 business days with 94% offer acceptance rate.
• Deep coverage across FinTech, SaaS, Industrials, and Infrastructure deals in the EU & UK.`;

export const SAMPLE_LINKEDIN_ALERT_EMAIL = `Subject: "Investment Banking Associate" and 3 new jobs in Europe

LinkedIn Job Alerts

Your job alert for Investment Banking / M&A / Private Equity (Europe)

1. Investment Banking Associate — European Technology M&A
Rothschild & Co · London, United Kingdom (On-site)
View job: https://www.linkedin.com/jobs/search/?keywords=Investment+Banking+Associate+M%26A&location=London%2C+England%2C+United+Kingdom

2. Private Equity Senior Associate — Pan-European Buyout
EQT Group · Frankfurt / Amsterdam, Europe (Hybrid)
View job: https://www.linkedin.com/jobs/search/?keywords=Private+Equity+Associate&location=European+Union

3. Corporate Development & M&A Manager — EMEA
Adyen · Amsterdam, Netherlands (Hybrid)
View job: https://www.linkedin.com/jobs/search/?keywords=Corporate+Development+M%26A&location=European+Union

Manage your job alerts on LinkedIn.`;

export const TELEGRAM_CHANNEL_URL =
  process.env.NEXT_PUBLIC_TELEGRAM_CHANNEL_URL ||
  "https://t.me/project_job_seeker";

export const CREATOR_URL = (
  process.env.NEXT_PUBLIC_CREATOR_URL || "https://goodheropage.vercel.app"
).replace(/\/+$/, "");

export function getCreatorProfileUrl(locale: "en" | "ru" | "uz"): string {
  return `${CREATOR_URL}/?lang=${locale}`;
}
