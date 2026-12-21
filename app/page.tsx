"use client";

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
import { LanguageSwitcher, useLanguage } from "@/components/LanguageProvider";
import { TELEGRAM_CHANNEL_URL } from "@/lib/constants";

const FEATURE_ICONS = [Cpu, Radar, Bot, Send];

export default function LandingPage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-[#060b14] text-slate-100">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060b14]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-400">
              <Target className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white">
                FinSniper<span className="text-emerald-400">AI</span>
              </span>
              <span className="ml-2 hidden rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-400 sm:inline-block">
                {t.common.brandSub}
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 text-sm text-slate-400 lg:flex">
            <a href="#architecture" className="transition hover:text-white">
              {t.nav.architecture}
            </a>
            <a href="#modes" className="transition hover:text-white">
              {t.nav.modes}
            </a>
            <a href="#pricing" className="transition hover:text-white">
              {t.nav.pricing}
            </a>
            <a
              href={TELEGRAM_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-emerald-400 transition hover:text-emerald-300"
            >
              <Send className="h-3.5 w-3.5" />
              Telegram
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <LanguageSwitcher compact />
            <Link
              href="/login"
              className="hidden rounded-lg px-3.5 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800/70 hover:text-white sm:inline-block"
            >
              {t.common.logIn}
            </Link>
            <Link
              href="/login?mode=signup"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              {t.common.getStarted}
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
              {t.landing.badge}
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">
              {t.landing.heroTitlePrefix}
              <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
                {t.landing.heroTitleHighlight}
              </span>
              {t.landing.heroTitleSuffix}
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-slate-400">
              {t.landing.heroDesc}
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/login?mode=signup"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-7 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 sm:w-auto"
              >
                {t.landing.ctaPrimary}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={TELEGRAM_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-7 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-emerald-500/50 hover:text-white sm:w-auto"
              >
                <Send className="h-4 w-4 text-emerald-400" />
                {t.landing.ctaTelegram}
              </a>
            </div>
          </div>

          {/* Institutional Metrics Strip */}
          <div className="mt-16 grid grid-cols-2 gap-4 rounded-2xl border border-slate-800 bg-slate-900/50 p-6 md:grid-cols-4">
            {t.landing.stats.map((stat) => (
              <div
                key={stat.label}
                className="border-l border-slate-800 pl-4 first:border-l-0"
              >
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
            {t.landing.archEyebrow}
          </p>
          <h2 className="mt-2 text-3xl font-bold text-white">
            {t.landing.archTitle}
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {t.landing.features.map((feat, idx) => {
            const Icon = FEATURE_ICONS[idx] || Cpu;
            return (
              <div
                key={feat.title}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 transition hover:border-emerald-500/40"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-white">
                  {feat.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {feat.desc}
                </p>
              </div>
            );
          })}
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
                {t.landing.candTag}
              </div>
              <h3 className="mt-4 text-2xl font-bold text-white">
                {t.landing.candTitle}
              </h3>
              <p className="mt-2 text-sm text-slate-400">{t.landing.candDesc}</p>
              <ul className="mt-6 space-y-2.5 text-sm text-slate-300">
                {t.landing.candBullets.map((b) => (
                  <li key={b} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-amber-500/30 bg-slate-900/80 p-8">
              <div className="inline-flex items-center gap-2 rounded-md bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-400">
                <Zap className="h-3.5 w-3.5" />
                {t.landing.hhTag}
              </div>
              <h3 className="mt-4 text-2xl font-bold text-white">
                {t.landing.hhTitle}
              </h3>
              <p className="mt-2 text-sm text-slate-400">{t.landing.hhDesc}</p>
              <ul className="mt-6 space-y-2.5 text-sm text-slate-300">
                {t.landing.hhBullets.map((b) => (
                  <li key={b} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-400" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="mx-auto max-w-5xl px-6 py-20">
        <div className="mb-12 text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-emerald-400">
            {t.landing.pricingEyebrow}
          </p>
          <h2 className="mt-2 text-3xl font-bold text-white">
            {t.landing.pricingTitle}
          </h2>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {/* Free Plan */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-8">
            <div>
              <span className="rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 font-mono text-xs text-slate-300">
                {t.common.free}
              </span>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="font-mono text-4xl font-bold text-white">$0</span>
                <span className="text-sm text-slate-400">
                  {t.common.perMonth}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-400">{t.landing.freeDesc}</p>
              <ul className="mt-6 space-y-3 text-sm text-slate-300">
                {t.landing.freeBullets.map((b) => (
                  <li key={b} className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
            <Link
              href="/login?mode=signup"
              className="mt-8 block w-full rounded-xl border border-slate-700 bg-slate-800 py-3 text-center text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              {t.landing.freeCta}
            </Link>
          </div>

          {/* Pro Plan */}
          <div className="relative flex flex-col justify-between rounded-2xl border border-emerald-500/50 bg-slate-900/90 p-8 shadow-xl shadow-emerald-500/10">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-emerald-500/15 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-400">
                  {t.common.pro}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-400">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {t.landing.proBadge}
                </span>
              </div>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="font-mono text-4xl font-bold text-white">
                  $29
                </span>
                <span className="text-sm text-slate-400">
                  {t.common.perMonth}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-400">{t.landing.proDesc}</p>
              <ul className="mt-6 space-y-3 text-sm text-slate-200">
                {t.landing.proBullets.map((b) => (
                  <li key={b} className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
            <Link
              href="/login?mode=signup"
              className="mt-8 block w-full rounded-xl bg-emerald-500 py-3 text-center text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              {t.landing.proCta}
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-800/80 py-8 text-center text-xs text-slate-500">
        {t.landing.footer}
      </footer>
    </div>
  );
}
