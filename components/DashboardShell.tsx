"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CreditCard,
  ExternalLink,
  FileText,
  Home,
  LogOut,
  Radar,
  Rss,
  Send,
  Target,
} from "lucide-react";
import { LanguageSwitcher, useLanguage } from "@/components/LanguageProvider";
import { ThemeToggle } from "@/components/ThemeProvider";
import { getCreatorProfileUrl, TELEGRAM_CHANNEL_URL } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/types";

export default function DashboardShell({
  profile,
  children,
}: {
  profile: Profile;
  children: React.ReactNode;
}) {
  const { locale, t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const creatorHref = getCreatorProfileUrl(locale);

  const navItems = [
    { href: "/", label: t.nav.home, icon: Home },
    { href: "/dashboard", label: t.nav.radarFeed, icon: Radar },
    { href: "/dashboard/profile", label: t.nav.profileCv, icon: FileText },
    { href: "/dashboard/sources", label: t.nav.sourcesMcp, icon: Rss },
    { href: "/dashboard/billing", label: t.nav.billingPlan, icon: CreditCard },
  ];

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 text-zinc-950 transition-colors duration-200 dark:bg-[#09090b] dark:text-zinc-100 lg:flex-row">
      {/* Persistent Left Sidebar */}
      <aside className="flex w-full shrink-0 flex-col justify-between border-b border-zinc-200 bg-white dark:border-zinc-800/80 dark:bg-[#0f0f12] lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:border-b-0 lg:border-r">
        <div>
          <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800/80">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-300 bg-zinc-950 text-white dark:border-zinc-400/25 dark:bg-zinc-300/10 dark:text-zinc-200">
                <Target className="h-4 w-4" />
              </div>
              <span className="text-base font-bold tracking-tight text-zinc-950 dark:text-zinc-100">
                FinSniper
                <span className="text-zinc-500 dark:text-zinc-400">AI</span>
              </span>
            </Link>
            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-1.5 lg:hidden">
                <ThemeToggle compact />
                <LanguageSwitcher compact />
              </div>
              <span
                className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                  profile.plan === "pro"
                    ? "bg-zinc-950 text-white dark:bg-zinc-300 dark:text-zinc-950"
                    : "border border-zinc-300 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                }`}
              >
                {profile.plan}
              </span>
            </div>
          </div>

          <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-col">
            {navItems.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-zinc-950 text-white shadow-xs dark:bg-zinc-300 dark:text-zinc-950"
                      : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-white"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden space-y-3 border-t border-zinc-200 p-4 dark:border-zinc-800/80 lg:block">
          <div className="flex items-center justify-between gap-2">
            <LanguageSwitcher compact />
            <ThemeToggle compact />
          </div>

          <a
            href={creatorHref}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-center text-[11px] font-medium text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-500 dark:hover:text-zinc-200"
          >
            by Temur Yakhshiev ↗
          </a>

          <a
            href={TELEGRAM_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-800 transition hover:border-zinc-400 hover:bg-zinc-100 dark:border-zinc-400/25 dark:bg-zinc-300/5 dark:text-zinc-200 dark:hover:bg-zinc-300/10"
          >
            <span className="flex items-center gap-2">
              <Send className="h-3.5 w-3.5" />
              {t.common.telegramAlerts}
            </span>
            <ExternalLink className="h-3 w-3" />
          </a>

          <div className="flex items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900/80">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-200">
                {profile.email || "User"}
              </p>
              <p className="text-[11px] text-zinc-500">
                {profile.mode === "recruiter"
                  ? t.common.headhunterMode
                  : t.common.candidateMode}
              </p>
            </div>
            <button
              onClick={handleSignOut}
              title={t.common.signOut}
              className="rounded-md p-1.5 text-zinc-500 transition hover:bg-zinc-200 hover:text-rose-600 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-rose-400"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
