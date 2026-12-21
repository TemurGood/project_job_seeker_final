import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Briefcase,
  CheckCircle2,
  Cpu,
  Radar,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { TELEGRAM_CHANNEL_URL } from "@/lib/constants";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#060b14] text-slate-100">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060b14]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-400">
              <Target className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white">
                FinSniper<span className="text-emerald-400">AI</span>
              </span>
              <span className="ml-2 hidden rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-400 sm:inline-block">
                MCP + Agents
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
            <a href="#architecture" className="transition hover:text-white">
              Architecture
            </a>
            <a href="#modes" className="transition hover:text-white">
              Candidate &amp; Headhunter
            </a>
            <a href="#pricing" className="transition hover:text-white">
              Pricing
            </a>
            <a
              href={TELEGRAM_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-emerald-400 transition hover:text-emerald-300"
            >
              <Send className="h-3.5 w-3.5" />
              Telegram Channel
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800/70 hover:text-white"
            >
              Log In
            </Link>
            <Link
              href="/login?mode=signup"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-800/70">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(16,185,129,0.14),_transparent_55%)]" />
        <div className="mx-auto max-w-7xl px-6 py-20 lg:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Institutional IB · M&amp;A · Private Equity · CorpDev Intelligence
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">
              Snipe High-Signal{" "}
              <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
                IB &amp; Private Equity
              </span>{" "}
              Roles Before the Market Moves
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-slate-400">
              FinSniper AI connects an integrated{" "}
              <span className="font-mono text-slate-200">MCP Server</span> to
              live ATS boards, finance RSS feeds, and LinkedIn email alerts —
              then deploys server-side Gemini AI agents to score every role
              against your CV, craft institutional outreach, and fire 8+ match
              alerts straight to Telegram.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/login?mode=signup"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-7 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 sm:w-auto"
              >
                Launch FinSniper Radar
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={TELEGRAM_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-7 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-emerald-500/50 hover:text-white sm:w-auto"
              >
                <Send className="h-4 w-4 text-emerald-400" />
                Live Telegram Alerts Channel
              </a>
            </div>
          </div>

          {/* Institutional Metrics Strip */}
          <div className="mt-16 grid grid-cols-2 gap-4 rounded-2xl border border-slate-800 bg-slate-900/50 p-6 md:grid-cols-4">
            {[
              { label: "MCP Protocol", value: "3 Live Tools", sub: "RSS · ATS · Email" },
              { label: "AI Agent Pipeline", value: "Scout → Scorer", sub: "Gemini 2.5 Flash" },
              { label: "Outreach Modes", value: "2 Modes", sub: "Candidate & Headhunter" },
              { label: "Alert Threshold", value: "8+ / 10 Score", sub: "Instant Telegram Push" },
            ].map((stat) => (
              <div key={stat.label} className="border-l border-slate-800 pl-4 first:border-l-0">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  {stat.label}
                </p>
                <p className="mt-1 font-mono text-xl font-bold text-white">
                  {stat.value}
                </p>
                <p className="text-xs text-emerald-400/90">{stat.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture / Features */}
      <section id="architecture" className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12 max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-widest text-emerald-400">
            Production Architecture
          </p>
          <h2 className="mt-2 text-3xl font-bold text-white">
            Built on Real MCP Infrastructure &amp; Multi-Agent AI
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Cpu,
              title: "Standards-Compliant MCP Server",
              desc: "Built at /api/mcp with @modelcontextprotocol/sdk exposing fetch_rss_jobs, fetch_ats_jobs (Greenhouse & Lever), and parse_linkedin_email_alert.",
            },
            {
              icon: Radar,
              title: "Scout & Scorer AI Agents",
              desc: "Server-side Gemini 2.5 Flash agents deduplicate roles, classify IB/M&A/PE/VC/CorpFin tracks, and score every role 1–10 against your CV.",
            },
            {
              icon: Bot,
              title: "Tailored Outreach Engine",
              desc: "Generates crisp institutional Cover Letters & <400-char LinkedIn Cold DMs — or B2B Client Pitches & BD DMs in Headhunter mode.",
            },
            {
              icon: Send,
              title: "Real-Time Telegram Alerts",
              desc: "High-conviction 8+/10 matches automatically push to Telegram with company, track, score, AI verdict, and direct application link.",
            },
          ].map((feat) => (
            <div
              key={feat.title}
              className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 transition hover:border-emerald-500/40"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                <feat.icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-white">{feat.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {feat.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Dual Mode Section */}
      <section
        id="modes"
        className="border-y border-slate-800/70 bg-slate-900/30 py-20"
      >
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/80 p-8">
              <div className="inline-flex items-center gap-2 rounded-md bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
                <Briefcase className="h-3.5 w-3.5" />
                Candidate Mode
              </div>
              <h3 className="mt-4 text-2xl font-bold text-white">
                For Analysts, Associates &amp; VPs
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                Paste your CV once. FinSniper scores every new IB, M&amp;A, PE,
                and CorpDev opening on DCF/LBO modeling, deal experience, and
                seniority fit — then drafts targeted cover letters and VP cold
                DMs.
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Strengths &amp; Gaps breakdown per job
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Institutional IB/PE Cover Letter + LinkedIn Cold DM
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Application pipeline tracker (New → Applied → Interview)
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-amber-500/30 bg-slate-900/80 p-8">
              <div className="inline-flex items-center gap-2 rounded-md bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-400">
                <Zap className="h-3.5 w-3.5" />
                Headhunter / BD Mode
              </div>
              <h3 className="mt-4 text-2xl font-bold text-white">
                For Finance Executive Recruiters
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                Flip one toggle in the radar bar to treat live finance openings
                as B2B client mandates. Generate executive search pitches and
                Hiring Manager / MD LinkedIn BD messages in one click.
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-amber-400" />
                  Instant mandate detection across Greenhouse, Lever &amp; RSS
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-amber-400" />
                  B2B Client Pitch Email + Hiring Manager LinkedIn BD DM
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-amber-400" />
                  Connect custom RSS.app LinkedIn feeds or email forwards
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="mx-auto max-w-5xl px-6 py-20">
        <div className="mb-12 text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-emerald-400">
            Transparent SaaS Pricing
          </p>
          <h2 className="mt-2 text-3xl font-bold text-white">
            Start Free. Upgrade When You Scale.
          </h2>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {/* Free Plan */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-8">
            <div>
              <span className="rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 font-mono text-xs text-slate-300">
                FREE
              </span>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="font-mono text-4xl font-bold text-white">$0</span>
                <span className="text-sm text-slate-400">/ month</span>
              </div>
              <p className="mt-2 text-sm text-slate-400">
                Everything you need to test the MCP Radar &amp; AI Scorer.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-slate-300">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Up to 3 active RSS / ATS sources
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  5 AI Outreach generations total
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Manual AI Radar scans &amp; live MCP Inspector
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Candidate &amp; Headhunter mode toggle
                </li>
              </ul>
            </div>
            <Link
              href="/login?mode=signup"
              className="mt-8 block w-full rounded-xl border border-slate-700 bg-slate-800 py-3 text-center text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Start Free
            </Link>
          </div>

          {/* Pro Plan */}
          <div className="relative flex flex-col justify-between rounded-2xl border border-emerald-500/50 bg-slate-900/90 p-8 shadow-xl shadow-emerald-500/10">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-emerald-500/15 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-400">
                  PRO
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-400">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Stripe Test Mode Ready
                </span>
              </div>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="font-mono text-4xl font-bold text-white">$29</span>
                <span className="text-sm text-slate-400">/ month</span>
              </div>
              <p className="mt-2 text-sm text-slate-400">
                Full institutional firepower for active candidates &amp; search
                desks.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-slate-200">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Unlimited active RSS, RSS.app &amp; ATS boards
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Unlimited AI Cover Letters, Cold DMs &amp; BD Pitches
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Automatic Telegram alerts for 8+ match scores
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Priority Cron radar scans &amp; LinkedIn email webhook
                </li>
              </ul>
            </div>
            <Link
              href="/login?mode=signup"
              className="mt-8 block w-full rounded-xl bg-emerald-500 py-3 text-center text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              Upgrade to Pro ($29/mo)
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-800/80 py-8 text-center text-xs text-slate-500">
        FinSniper AI · Institutional IB / M&amp;A / Private Equity Job &amp; Lead
        Sniper · Powered by MCP, Gemini 2.5 Flash, Supabase &amp; Stripe
      </footer>
    </div>
  );
}
