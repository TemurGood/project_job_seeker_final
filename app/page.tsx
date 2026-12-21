"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Briefcase,
  CheckCircle2,
  Cpu,
  LayoutDashboard,
  Radar,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { LanguageSwitcher, useLanguage } from "@/components/LanguageProvider";
import { ThemeToggle } from "@/components/ThemeProvider";
import { getCreatorProfileUrl, TELEGRAM_CHANNEL_URL } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";

const FEATURE_ICONS = [Cpu, Radar, Bot, Send];

export default function LandingPage() {
  const { locale, t } = useLanguage();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const creatorHref = getCreatorProfileUrl(locale);

  useEffect(() => {
    try {
      const supabase = createClient();
      supabase.auth.getUser().then(({ data }) => {
        if (data.user) setIsLoggedIn(true);
      });
    } catch {
      // Ignore if env vars missing during static build
    }
  }, []);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 transition-colors duration-200 dark:bg-[#09090b] dark:text-zinc-100">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-[#09090b]/85">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-300 bg-zinc-950 text-white dark:border-zinc-400/25 dark:bg-zinc-300/10 dark:text-zinc-200">
              <Target className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-100">
                FinSniper
                <span className="text-zinc-500 dark:text-zinc-400">AI</span>
              </span>
              <span className="ml-2 hidden rounded border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 sm:inline-block">
                {t.common.brandSub}
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 text-sm text-zinc-600 dark:text-zinc-400 lg:flex">
            <a
              href="#architecture"
              className="transition hover:text-zinc-950 dark:hover:text-white"
            >
              {t.nav.architecture}
            </a>
            <a
              href="#modes"
              className="transition hover:text-zinc-950 dark:hover:text-white"
            >
              {t.nav.modes}
            </a>
            <a
              href="#pricing"
              className="transition hover:text-zinc-950 dark:hover:text-white"
            >
              {t.nav.pricing}
            </a>
            <a
              href={TELEGRAM_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-zinc-900 transition hover:text-zinc-600 dark:text-zinc-100 dark:hover:text-zinc-300"
            >
              <Send className="h-3.5 w-3.5" />
              Telegram
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle compact />
            <LanguageSwitcher compact />
            {isLoggedIn ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-300 dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                <LayoutDashboard className="h-4 w-4" />
                {t.common.openDashboard}
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden rounded-lg px-3.5 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-200/70 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800/70 dark:hover:text-white sm:inline-block"
                >
                  {t.common.logIn}
                </Link>
                <Link
                  href="/login?mode=signup"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-300 dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                  {t.common.getStarted}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-zinc-200 dark:border-zinc-800/70">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(24,24,27,0.06),_transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top,_rgba(255,255,255,0.09),_transparent_55%)]" />
        <div className="mx-auto max-w-7xl px-6 py-20 lg:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-3.5 py-1 text-xs font-medium text-zinc-700 shadow-xs dark:border-white/20 dark:bg-white/5 dark:text-zinc-200">
              <Sparkles className="h-3.5 w-3.5" />
              {t.landing.badge}
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-zinc-950 dark:text-zinc-100 sm:text-6xl">
              {t.landing.heroTitlePrefix}
              <span className="underline decoration-zinc-400 decoration-2 underline-offset-8 dark:decoration-white/40">
                {t.landing.heroTitleHighlight}
              </span>
              {t.landing.heroTitleSuffix}
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
              {t.landing.heroDesc}
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href={isLoggedIn ? "/dashboard" : "/login?mode=signup"}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-950 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-zinc-950/15 transition hover:bg-zinc-800 dark:bg-zinc-300 dark:text-zinc-950 dark:shadow-white/10 dark:hover:bg-zinc-200 sm:w-auto"
              >
                {isLoggedIn ? t.common.openDashboard : t.landing.ctaPrimary}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={TELEGRAM_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-7 py-3.5 text-sm font-semibold text-zinc-800 transition hover:border-zinc-500 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-200 dark:hover:border-zinc-400/50 dark:hover:text-white sm:w-auto"
              >
                <Send className="h-4 w-4" />
                {t.landing.ctaTelegram}
              </a>
            </div>
          </div>

          {/* Institutional Metrics Strip */}
          <div className="mt-16 grid grid-cols-2 gap-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/50 md:grid-cols-4">
            {t.landing.stats.map((stat) => (
              <div
                key={stat.label}
                className="border-l border-zinc-200 pl-4 first:border-l-0 dark:border-zinc-800"
              >
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                  {stat.label}
                </p>
                <p className="mt-1 font-mono text-xl font-bold text-zinc-950 dark:text-zinc-100">
                  {stat.value}
                </p>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  {stat.sub}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture / Features */}
      <section id="architecture" className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12 max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
            {t.landing.archEyebrow}
          </p>
          <h2 className="mt-2 text-3xl font-bold text-zinc-950 dark:text-zinc-100">
            {t.landing.archTitle}
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {t.landing.features.map((feat, idx) => {
            const Icon = FEATURE_ICONS[idx] || Cpu;
            return (
              <div
                key={feat.title}
                className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs transition hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-zinc-400/40"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-100 text-zinc-900 dark:border-zinc-400/25 dark:bg-zinc-300/10 dark:text-zinc-200">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-zinc-950 dark:text-zinc-100">
                  {feat.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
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
        className="border-y border-zinc-200 bg-zinc-100/60 py-20 dark:border-zinc-800/70 dark:bg-zinc-900/30"
      >
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="rounded-2xl border border-zinc-300 bg-white p-8 shadow-xs dark:border-white/20 dark:bg-zinc-900/80">
              <div className="inline-flex items-center gap-2 rounded-md bg-zinc-950 px-3 py-1 text-xs font-semibold text-white dark:bg-white/15 dark:text-zinc-100">
                <Briefcase className="h-3.5 w-3.5" />
                {t.landing.candTag}
              </div>
              <h3 className="mt-4 text-2xl font-bold text-zinc-950 dark:text-zinc-100">
                {t.landing.candTitle}
              </h3>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                {t.landing.candDesc}
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-zinc-700 dark:text-zinc-300">
                {t.landing.candBullets.map((b) => (
                  <li key={b} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-zinc-950 dark:text-zinc-100" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-zinc-300 bg-white p-8 shadow-xs dark:border-zinc-700 dark:bg-zinc-900/80">
              <div className="inline-flex items-center gap-2 rounded-md border border-zinc-300 bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                <Zap className="h-3.5 w-3.5" />
                {t.landing.hhTag}
              </div>
              <h3 className="mt-4 text-2xl font-bold text-zinc-950 dark:text-zinc-100">
                {t.landing.hhTitle}
              </h3>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                {t.landing.hhDesc}
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-zinc-700 dark:text-zinc-300">
                {t.landing.hhBullets.map((b) => (
                  <li key={b} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-zinc-950 dark:text-zinc-100" />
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
          <p className="font-mono text-xs uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
            {t.landing.pricingEyebrow}
          </p>
          <h2 className="mt-2 text-3xl font-bold text-zinc-950 dark:text-zinc-100">
            {t.landing.pricingTitle}
          </h2>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {/* Free Plan */}
          <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-8 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/60">
            <div>
              <span className="rounded-md border border-zinc-200 bg-zinc-100 px-2.5 py-1 font-mono text-xs text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                {t.common.free}
              </span>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="font-mono text-4xl font-bold text-zinc-950 dark:text-zinc-100">
                  $0
                </span>
                <span className="text-sm text-zinc-500 dark:text-zinc-400">
                  {t.common.perMonth}
                </span>
              </div>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                {t.landing.freeDesc}
              </p>
              <ul className="mt-6 space-y-3 text-sm text-zinc-700 dark:text-zinc-300">
                {t.landing.freeBullets.map((b) => (
                  <li key={b} className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-zinc-900 dark:text-zinc-100" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
            <Link
              href={isLoggedIn ? "/dashboard" : "/login?mode=signup"}
              className="mt-8 block w-full rounded-xl border border-zinc-300 bg-zinc-100 py-3 text-center text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
            >
              {t.landing.freeCta}
            </Link>
          </div>

          {/* Pro Plan */}
          <div className="relative flex flex-col justify-between rounded-2xl border-2 border-zinc-950 bg-white p-8 shadow-xl dark:border-zinc-400/35 dark:bg-zinc-900/90 dark:shadow-zinc-300/5">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-zinc-950 px-2.5 py-1 font-mono text-xs font-semibold text-white dark:bg-zinc-300 dark:text-zinc-950">
                  {t.common.pro}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {t.landing.proBadge}
                </span>
              </div>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="font-mono text-4xl font-bold text-zinc-950 dark:text-zinc-100">
                  $29
                </span>
                <span className="text-sm text-zinc-500 dark:text-zinc-400">
                  {t.common.perMonth}
                </span>
              </div>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                {t.landing.proDesc}
              </p>
              <ul className="mt-6 space-y-3 text-sm text-zinc-800 dark:text-zinc-200">
                {t.landing.proBullets.map((b) => (
                  <li key={b} className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-zinc-950 dark:text-zinc-100" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
            <Link
              href={isLoggedIn ? "/dashboard/billing" : "/login?mode=signup"}
              className="mt-8 block w-full rounded-xl bg-zinc-950 py-3 text-center text-sm font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-300 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              {t.landing.proCta}
            </Link>
          </div>
        </div>
      </section>

      {/* Built By / Creator Section */}
      <section className="mx-auto max-w-5xl px-6 pb-20">
        <div className="rounded-2xl border border-zinc-200 bg-white p-7 shadow-xs transition hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-zinc-400/40 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4 sm:gap-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-zinc-300 bg-zinc-50 font-mono text-sm font-semibold tracking-wider text-zinc-900 dark:border-zinc-400/35 dark:bg-zinc-300/10 dark:text-zinc-200">
                TY
              </div>
              <div className="max-w-2xl">
                <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                  {t.creator.eyebrow}
                </p>
                <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <h3 className="text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-100">
                    {t.creator.name}
                  </h3>
                  <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    {t.creator.role}
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {t.creator.description}
                </p>
              </div>
            </div>

            <a
              href={creatorHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-zinc-300 bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-zinc-800 dark:border-zinc-400/30 dark:bg-zinc-300 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              {t.creator.cta}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t border-zinc-200 py-8 text-center text-xs text-zinc-500 dark:border-zinc-800/80">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-6 sm:flex-row">
          <span>{t.landing.footer}</span>
          <a
            href={creatorHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-zinc-700 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            {t.creator.footerCredit}
            <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>
      </footer>
    </div>
  );
}
