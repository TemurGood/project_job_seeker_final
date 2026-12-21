# SPEC.md — FinSniper AI (IB / M&A / Private Equity Job & Lead Sniper)

## 1. Project Overview
**FinSniper AI** is a production-ready SaaS web application that monitors Investment Banking (IB), M&A, Private Equity (PE), and Corporate Finance job openings via an integrated **MCP (Model Context Protocol) server**, scores them against a user's CV/profile using **backend AI agents**, generates tailored outreach (Cover Letter + LinkedIn Cold DM or Headhunter BD Pitch), sends high-priority Telegram alerts, and monetizes via **Stripe subscriptions**.

- **GitHub Repository:** `https://github.com/TemurGood/project_job_seeker_final.git`
- **Public Telegram Channel:** `https://t.me/project_job_seeker` (`@project_job_seeker_bot`)
- **Target Deployment:** Vercel (Next.js App Router)

---

## 2. Tech Stack & Project Structure
- **Framework:** Next.js 15+ (App Router, TypeScript)
- **Styling & UI:** Tailwind CSS, `lucide-react` (institutional FinTech aesthetic — dark slate/navy theme with emerald and amber accents)
- **MCP Protocol:** `@modelcontextprotocol/sdk` (Streamable HTTP / JSON-RPC MCP server at `/api/mcp` + internal MCP client called by backend agents)
- **AI Backend Agents:** `@google/genai` (model: `gemini-2.5-flash`) — strictly server-side
- **RSS / Feed Parsing:** `rss-parser`
- **Database & Auth:** Supabase (`@supabase/supabase-js`, `@supabase/ssr`) — PostgreSQL + Email/Password Auth
- **Payments:** Stripe (`stripe`) — Test Mode Checkout Sessions + Webhook handler
- **Notifications:** Telegram Bot API (native `fetch`)

### Recommended Directory Layout
- `app/page.tsx` — Public SaaS landing page with pricing & CTA
- `app/login/page.tsx` — Supabase Email/Password sign-in & sign-up
- `app/dashboard/page.tsx` — Main Radar Feed + Job Detail Drawer
- `app/dashboard/profile/page.tsx` — CV / Recruiter Bio & target filters
- `app/dashboard/sources/page.tsx` — RSS/ATS source manager, empty RSS.app input, LinkedIn email tester, live MCP Inspector
- `app/dashboard/billing/page.tsx` — Free vs Pro plan status & Stripe Checkout
- `app/api/mcp/route.ts` — Standards-compliant MCP server endpoint
- `app/api/radar/scan/route.ts` — Orchestrates Scout Agent -> Scorer Agent -> Telegram Alerts
- `app/api/jobs/[id]/outreach/route.ts` — Outreach Agent (Candidate & Headhunter modes)
- `app/api/jobs/[id]/status/route.ts` — Update pipeline status (`new`, `applied`, `interview`, `rejected`, `archived`)
- `app/api/webhooks/email/route.ts` — Inbound webhook for forwarded LinkedIn Job Alerts
- `app/api/stripe/checkout/route.ts` — Creates Stripe Checkout Session
- `app/api/webhooks/stripe/route.ts` — Processes Stripe subscription events
- `app/api/cron/scan/route.ts` — Optional Vercel Cron endpoint (protected by `CRON_SECRET`)
- `lib/mcp-client.ts` — Backend MCP client calling `/api/mcp`
- `lib/agents/` — `scout.ts`, `scorer.ts`, `outreach.ts`
- `lib/telegram.ts` — Telegram alert sender for 8+ score matches
- `supabase/schema.sql` — Full PostgreSQL schema and RLS policies

---

## 3. Environment Variables (`.env.local.example`)
Create `.env.local.example` in the repo root and verify `.gitignore` excludes `.env*` (except `.env.local.example`). **Never hardcode secrets in source files or commit `.env.local`.**

    # App
    NEXT_PUBLIC_APP_URL=http://localhost:3000
    NEXT_PUBLIC_TELEGRAM_CHANNEL_URL=https://t.me/project_job_seeker

    # AI (Gemini)
    GEMINI_API_KEY=your_gemini_api_key

    # Supabase
    NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
    NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
    SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

    # Stripe (Test Mode)
    STRIPE_SECRET_KEY=sk_test_...
    STRIPE_WEBHOOK_SECRET=whsec_...
    STRIPE_PRO_PRICE_ID=price_...

    # Telegram Alerts
    TELEGRAM_BOT_TOKEN=your_telegram_bot_token
    TELEGRAM_CHAT_ID=your_chat_id_or_channel_username

    # Optional Webhooks & Cron
    EMAIL_WEBHOOK_SECRET=any_random_secret_string
    CRON_SECRET=any_random_cron_secret

---

## 4. Core Architecture

### 4.1 Real MCP Server (`/api/mcp`) + MCP Client
Implement a standards-compliant MCP server at `/api/mcp` using `@modelcontextprotocol/sdk` (supporting `tools/list` and `tools/call` over HTTP) exposing 3 tools:

1. **`fetch_rss_jobs`**
   - Input: `{ urls: string[], limitPerFeed?: number }`
   - Action: Fetches and normalizes items from any RSS/Atom XML feeds (default free finance feeds + user-added custom feeds such as future `RSS.app` LinkedIn feeds). Must gracefully handle timeouts or malformed feeds without failing the entire scan.
2. **`fetch_ats_jobs`**
   - Input: `{ boards: Array<{ provider: "greenhouse" | "lever", slug: string }>, keywords?: string[] }`
   - Action: Fetches live open roles from public Greenhouse (`https://boards-api.greenhouse.io/v1/boards/{slug}/jobs`) and Lever (`https://api.lever.co/v0/postings/{slug}?mode=json`) JSON endpoints and filters by IB / M&A / PE / Corporate Development / Finance keywords.
3. **`parse_linkedin_email_alert`**
   - Input: `{ rawEmailText: string, subject?: string }`
   - Action: Extracts structured job listings (company, title, location, URL) from forwarded LinkedIn Job Alert emails.

**Backend MCP Client (`lib/mcp-client.ts`):**
- The **Scout Agent** must invoke MCP tools through the MCP client protocol (`tools/list`, `tools/call`) rather than calling raw parsers directly.
- Expose a live **"Inspect `/api/mcp` Tools"** panel in `/dashboard/sources` that queries `/api/mcp` and renders the actual registered MCP tool schemas for demo/defense verification.

### 4.2 Default Free Sources + Empty Custom `RSS.app` Slot + LinkedIn Email Alerts
Seed default free sources automatically for every new user so the radar works immediately on first click:

- **Default Free RSS Feeds:**
  - Google News Finance Hiring RSS: `https://news.google.com/rss/search?q=("Investment+Banking"+OR+"M%26A"+OR+"Private+Equity")+hiring+OR+analyst+OR+associate&hl=en-US&gl=US&ceid=US:en`
  - Reddit FinancialCareers RSS: `https://www.reddit.com/r/FinancialCareers/new/.rss`
- **Default Free Public ATS Boards (Greenhouse/Lever):**
  - Include 3–5 verified active finance/fintech/VC public boards (test HTTP 200 during build; e.g., `stripe`, `coinbase`, `robinhood`, `carta`, `plaid`, filtered for Finance, Strategy, CorpDev, M&A, Treasury, or Investment roles).
- **Custom RSS / `RSS.app` Input (Left Empty by Default):**
  - Provide a dedicated **"Connect LinkedIn via RSS.app / Custom RSS"** form with an **empty input field** (placeholder: `https://rss.app/feeds/your-linkedin-feed.xml`) so the user can plug in any RSS.app or custom RSS feed later in one click.
- **LinkedIn Email Alerts (Option 3):**
  - `POST /api/webhooks/email` ingests forwarded LinkedIn Job Alert emails (validated via `EMAIL_WEBHOOK_SECRET`), calls the MCP tool `parse_linkedin_email_alert`, and pushes extracted roles into the Scorer pipeline.
  - Provide a **"Paste & Test LinkedIn Alert Email"** modal in `/dashboard/sources` so users can paste a sample LinkedIn alert email and trigger the full MCP + Agent flow directly from the UI.

### 4.3 Backend AI Agents (`lib/agents/`)
All agents run strictly on the server using `@google/genai` (`gemini-2.5-flash`) with structured JSON output and clear error handling if `GEMINI_API_KEY` is missing or invalid:

1. **Scout Agent (`lib/agents/scout.ts`):**
   - Calls MCP tools (`fetch_rss_jobs`, `fetch_ats_jobs`) via `lib/mcp-client.ts`.
   - Deduplicates postings by `external_url` or normalized `title + company`.
   - Extracts & classifies structured fields: `category` (`IB` | `M&A` | `PE` | `CorpFin` | `VC` | `Other`), `company`, `title`, `seniority` (`Analyst` | `Associate` | `VP` | `Director` | `Other`), `location`, `summary`.
2. **Scorer Agent (`lib/agents/scorer.ts`):**
   - Compares each new job against the user's saved `cv_text` and `target_roles` (DCF, LBO, financial modeling, M&A execution, sector experience, languages, locations).
   - Outputs `match_score` (integer `1–10`), `match_verdict` (2 concise sentences), `strengths` (string array), and `gaps` (string array).
   - If `match_score >= 8` and Telegram env vars are configured (and user is Pro or testing), sends a formatted Telegram alert via `lib/telegram.ts` with company, role, score, verdict, and direct link, then marks `telegram_sent = true`.
3. **Outreach Agent (`lib/agents/outreach.ts`):**
   - Adapts to the user's selected mode (`profiles.mode`):
     - **Candidate Mode:** Generates (a) a crisp, institutional IB/PE **Cover Letter** tailored to the CV and job description, and (b) a concise **LinkedIn Cold DM** (under 400 characters) addressed to a recruiter or VP at that bank/fund.
     - **Headhunter / BD Mode:** Generates (a) a B2B **Client Pitch Email** positioning the user as a specialist finance headhunter who can fill this role, and (b) a short **LinkedIn BD Message** to the Hiring Manager / MD.

### 4.4 Database Schema (`supabase/schema.sql`)
Provide a complete, idempotent SQL migration file with Row Level Security (RLS) enabled so every user only accesses their own data:

- **`profiles`**: `id` (uuid PK referencing `auth.users`), `email` (text), `mode` (`'candidate' | 'recruiter'`, default `'candidate'`), `cv_text` (text), `target_roles` (text), `plan` (`'free' | 'pro'`, default `'free'`), `stripe_customer_id` (text), `stripe_subscription_id` (text), `ai_generations_used` (int, default `0`), `created_at` (timestamptz). Include a Postgres trigger to auto-create a profile + seed default free sources when a new user signs up.
- **`sources`**: `id` (uuid PK), `user_id` (uuid FK `profiles.id`), `name` (text), `type` (`'rss' | 'ats_greenhouse' | 'ats_lever' | 'linkedin_email'`), `url_or_slug` (text), `is_active` (bool, default `true`), `created_at` (timestamptz).
- **`jobs`**: `id` (uuid PK), `user_id` (uuid FK `profiles.id`), `source_id` (uuid FK `sources.id`, nullable), `external_url` (text), `title` (text), `company` (text), `category` (text), `seniority` (text), `location` (text), `raw_description` (text), `match_score` (int), `match_verdict` (text), `strengths` (jsonb), `gaps` (jsonb), `status` (`'new' | 'applied' | 'interview' | 'rejected' | 'archived'`, default `'new'`), `cover_letter` (text), `linkedin_dm` (text), `telegram_sent` (bool, default `false`), `created_at` (timestamptz). Add unique constraint on `(user_id, external_url)`.

### 4.5 Authentication & Payments (Stripe Test Mode)
- **Auth:** Supabase Email/Password sign-up and sign-in (`/login`), with Next.js middleware protecting `/dashboard/*` routes.
- **Plan Limits (enforced server-side):**
  - **Free Plan:** Up to 3 active sources, up to 5 AI outreach generations total, manual radar scans.
  - **Pro Plan ($29/mo — Stripe Test Mode):** Unlimited sources (including custom RSS.app feeds), unlimited AI outreach generations, automatic Telegram alerts for 8+ matches.
- **Stripe Integration:**
  - `POST /api/stripe/checkout` — creates a Stripe Checkout Session (`mode: 'subscription'`, `line_items: [{ price: process.env.STRIPE_PRO_PRICE_ID, quantity: 1 }]`, passing `user_id` in metadata) and returns the checkout URL.
  - `POST /api/webhooks/stripe` — verifies `stripe-signature` with `STRIPE_WEBHOOK_SECRET`; upgrades `profiles.plan = 'pro'` on `checkout.session.completed` and downgrades to `'free'` on `customer.subscription.deleted`.

---

## 5. Frontend Dashboard UX
Build a sharp, responsive FinTech SaaS interface with a persistent left sidebar:

1. **Public Landing Page (`/`):**
   - Hero value proposition for IB / M&A / PE job hunting & finance recruiting, feature overview (MCP Radar, AI Scorer, Outreach Generator, Telegram Alerts), Free vs Pro pricing table, and "Get Started" / "Log In" buttons.
2. **Radar Feed (`/dashboard`):**
   - Top bar: **Candidate / Headhunter** mode toggle, **"Run AI Radar Scan"** button with live progress states (*Calling MCP Server -> Scout Filtering -> Scorer Agent -> Telegram Alerts*), Plan badge (`FREE` / `PRO`), and clickable button **"Telegram Alerts Channel"** linking to `NEXT_PUBLIC_TELEGRAM_CHANNEL_URL` (`https://t.me/project_job_seeker`, opens in new tab).
   - KPI summary strip: Total Roles Found, High-Match (8+), Applied/Pitched, Outreach Generated.
   - Filters: Category pills (`All`, `IB`, `M&A`, `PE`, `CorpFin`, `VC`), Minimum Score (`All`, `7+`, `8+`), Pipeline Status, Search input.
   - Job Cards: Company, Role Title, Category badge, Match Score badge (emerald 8–10, amber 5–7, slate 1–4), AI verdict snippet, status selector (`New / Applied / Interview / Rejected`), click to open **Detail Drawer**.
3. **Job Detail Drawer:**
   - Full AI Fit Analysis (Score, Strengths list, Gaps list) + link to original job posting.
   - One-click **"Generate Outreach"** button producing Cover Letter + LinkedIn Cold DM (or Client Pitch + BD DM in Headhunter mode) with Copy buttons and persistence in Supabase.
4. **Profile & CV (`/dashboard/profile`):**
   - Textarea for CV / Resume (or Headhunter Agency Bio), Target Roles / Keywords input, Mode switcher, and a **"Load Demo IB Analyst CV"** button for instant live demonstrations.
5. **Sources & MCP (`/dashboard/sources`):**
   - Active source list with enable/disable toggles and delete button.
   - Empty **"Add Custom RSS / RSS.app Feed"** form + **"Add Greenhouse / Lever Board"** form.
   - **"Test LinkedIn Alert Email"** modal invoking MCP `parse_linkedin_email_alert`.
   - **"Inspect `/api/mcp` Tools"** panel displaying live JSON tool definitions returned by the MCP server.
6. **Billing (`/dashboard/billing`):**
   - Current plan badge, usage progress bars (Active Sources, AI Generations), Free vs Pro comparison cards, and **"Upgrade to Pro ($29/mo)"** Stripe Checkout button.

---

## 6. Graceful Fallbacks & Security
- Never crash with an unhandled 500 if optional env vars (Stripe or Telegram) are not yet configured — return clear JSON messages and display helpful setup banners in the UI.
- Keep all AI calls, MCP calls, Stripe secret operations, and Supabase Service Role operations strictly server-side.
- Validate all inputs with clean TypeScript schemas and handle RSS/ATS network failures per source so one dead URL never breaks the scan.

---

## 7. Build, Verification & Deployment Checklist
1. Initialize Next.js (App Router, TypeScript, Tailwind CSS) in the project root and configure `git remote origin` to `https://github.com/TemurGood/project_job_seeker_final.git`.
2. Verify all default free RSS & ATS URLs return HTTP 200; swap any inactive ATS board slug for a live one before finishing.
3. Run `npm run build` and fix all TypeScript and ESLint errors until the production build passes cleanly.
4. Test `/api/mcp` with `tools/list` and `tools/call` locally to verify real MCP responses.
5. Output a concise final checklist covering:
   - Running `supabase/schema.sql` in Supabase SQL Editor.
   - Filling `.env.local` and testing locally (`npm run dev`).
   - Adding Environment Variables on Vercel and deploying via GitHub push.