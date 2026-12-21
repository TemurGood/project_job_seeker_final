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

export const DEFAULT_DEMO_CV = `ALEXANDER VANCE, CFA Level II Candidate
New York, NY | Investment Banking & M&A Analyst

EXPERIENCE
Investment Banking Analyst — Bulge Bracket Advisory (2023 – Present)
• Executed 4 sell-side and buy-side M&A transactions totaling $1.8B across FinTech, Enterprise SaaS, and Financial Institutions (FIG).
• Built dynamic 3-statement operating models, DCF valuations, LBO sensitivity analyses, accretion/dilution models, and precedent transaction comps in Excel.
• Authored Confidential Information Memoranda (CIMs), management presentations, and Board valuation decks for C-suite and Private Equity sponsors.

Private Equity Summer Analyst — Mid-Market Growth Equity Fund (2022)
• Evaluated 18+ software & payments buyout opportunities ($50M–$250M EV); built LBO models with multiple debt tranches and waterfall return tables.
• Conducted commercial due diligence, cohort retention analysis, and customer calls supporting a $120M majority acquisition.

EDUCATION
B.S. in Finance & Economics, Magna Cum Laude (GPA 3.9/4.0)

SKILLS & LANGUAGES
DCF, LBO, M&A Modeling, Comparable Company Analysis, Capital IQ, Bloomberg, FactSet, SQL, Python (pandas), English (Native), German (Conversational).`;

export const DEFAULT_DEMO_RECRUITER_BIO = `VANCE EXECUTIVE SEARCH — Boutique IB, M&A & Private Equity Headhunting
London & New York | Managing Partner

SPECIALIZATION
• Retained and contingent executive search for Investment Banking (Analyst to MD), Private Equity Investment Professionals, Corporate Development, and Strategic Finance teams.
• Pre-vetted passive candidate network of 3,400+ bulge-bracket & elite boutique bankers (Goldman Sachs, Morgan Stanley, Lazard, Evercore, Centerview) and megafund PE associates.
• Average time-to-shortlist: 9 business days with 94% offer acceptance rate.
• Deep coverage across FinTech, SaaS, Industrials, and Infrastructure deals.`;

export const SAMPLE_LINKEDIN_ALERT_EMAIL = `Subject: "Investment Banking Analyst" and 3 new jobs in New York

LinkedIn Job Alerts

Your job alert for Investment Banking / M&A / Private Equity

1. Investment Banking Associate — Technology M&A
Lazard · New York, NY (On-site)
View job: https://www.linkedin.com/jobs/search/?keywords=Investment+Banking+Associate+M%26A&location=New+York

2. Private Equity Senior Associate — Growth Buyout
Vista Equity Partners · Austin, TX / New York, NY (Hybrid)
View job: https://www.linkedin.com/jobs/search/?keywords=Private+Equity+Senior+Associate&location=United+States

3. Corporate Development & M&A Manager
Stripe · San Francisco, CA / Remote
View job: https://www.linkedin.com/jobs/search/?keywords=Corporate+Development+M%26A+Manager&location=United+States

Manage your job alerts on LinkedIn.`;

export const TELEGRAM_CHANNEL_URL =
  process.env.NEXT_PUBLIC_TELEGRAM_CHANNEL_URL ||
  "https://t.me/project_job_seeker";
