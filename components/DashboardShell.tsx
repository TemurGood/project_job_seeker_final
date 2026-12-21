"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CreditCard,
  ExternalLink,
  FileText,
  LogOut,
  Radar,
  Rss,
  Send,
  Target,
} from "lucide-react";
import { LanguageSwitcher, useLanguage } from "@/components/LanguageProvider";
import { TELEGRAM_CHANNEL_URL } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/types";

export default function DashboardShell({
  profile,
  children,
}: {
  profile: Profile;
  children: React.ReactNode;
}) {
  const { t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();

  const navItems = [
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
    <div className="flex min-h-screen flex-col bg-[#060b14] text-slate-100 lg:flex-row">
      {/* Persistent Left Sidebar */}
      <aside className="flex w-full shrink-0 flex-col justify-between border-b border-slate-800/80 bg-[#090f1c] lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:border-b-0 lg:border-r">
        <div>
          <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-4">
            <Link href="/dashboard" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-400">
                <Target className="h-4 w-4" />
              </div>
              <span className="text-base font-bold tracking-tight text-white">
                FinSniper<span className="text-emerald-400">AI</span>
              </span>
            </Link>
            <div className="flex items-center gap-2">
              <div className="lg:hidden">
                <LanguageSwitcher compact />
              </div>
              <span
                className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                  profile.plan === "pro"
                    ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                    : "border border-slate-700 bg-slate-800 text-slate-300"
                }`}
              >
                {profile.plan}
              </span>
            </div>
          </div>

          <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-col">
            {navItems.map((item) => {
              const active =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-emerald-500/12 text-emerald-300 ring-1 ring-inset ring-emerald-500/30"
                      : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-100"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden space-y-3 border-t border-slate-800/80 p-4 lg:block">
          <div className="flex justify-center">
            <LanguageSwitcher />
          </div>

          <a
            href={TELEGRAM_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/20"
          >
            <span className="flex items-center gap-2">
              <Send className="h-3.5 w-3.5" />
              {t.common.telegramAlerts}
            </span>
            <ExternalLink className="h-3 w-3" />
          </a>

          <div className="flex items-center justify-between rounded-lg bg-slate-900/80 px-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-slate-200">
                {profile.email || "User"}
              </p>
              <p className="text-[11px] text-slate-500">
                {profile.mode === "recruiter"
                  ? t.common.headhunterMode
                  : t.common.candidateMode}
              </p>
            </div>
            <button
              onClick={handleSignOut}
              title={t.common.signOut}
              className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-rose-400"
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
