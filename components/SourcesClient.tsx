"use client";

import { useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  Globe,
  Loader2,
  Mail,
  Plus,
  RefreshCw,
  Rss,
  Terminal,
  Trash2,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import {
  EU_ATS_PRESETS,
  PLAN_LIMITS,
  SAMPLE_LINKEDIN_ALERT_EMAIL,
} from "@/lib/constants";
import type { Profile, Source } from "@/lib/types";

interface McpInspectionPayload {
  endpoint: string;
  protocol: string;
  toolCount: number;
  tools: Array<{
    name: string;
    description?: string;
    inputSchema?: Record<string, unknown>;
  }>;
}

interface GmailBridgeStatus {
  bridgeConfigured: boolean;
  webhookConfigured: boolean;
  webhookEndpoint: string;
  gmailJobsCount: number;
}

export default function SourcesClient({
  profile,
  initialSources,
  gmailStatus,
}: {
  profile: Profile;
  initialSources: Source[];
  gmailStatus: GmailBridgeStatus;
}) {
  const { t } = useLanguage();
  const [sources, setSources] = useState<Source[]>(initialSources);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Custom RSS / RSS.app form (EMPTY by default per SPEC)
  const [rssName, setRssName] = useState("");
  const [rssUrl, setRssUrl] = useState("");
  const [addingRss, setAddingRss] = useState(false);

  // ATS Board form
  const [atsProvider, setAtsProvider] = useState<"ats_greenhouse" | "ats_lever">(
    "ats_greenhouse"
  );
  const [atsSlug, setAtsSlug] = useState("");
  const [atsName, setAtsName] = useState("");
  const [addingAts, setAddingAts] = useState(false);

  // LinkedIn Alert Email Modal
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [emailSubject, setEmailSubject] = useState(
    'New jobs for "Investment Banking / M&A"'
  );
  const [emailBody, setEmailBody] = useState("");
  const [testingEmail, setTestingEmail] = useState(false);
  const [emailResult, setEmailResult] = useState<string | null>(null);

  // Live MCP Inspector
  const [inspectingMcp, setInspectingMcp] = useState(false);
  const [mcpData, setMcpData] = useState<McpInspectionPayload | null>(null);
  const [mcpError, setMcpError] = useState<string | null>(null);

  // Live Gmail Bridge Sync
  const [syncingGmail, setSyncingGmail] = useState(false);
  const [gmailJobsCount, setGmailJobsCount] = useState(
    gmailStatus.gmailJobsCount
  );
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  const activeCount = sources.filter((s) => s.is_active).length;
  const maxActive =
    profile.plan === "pro" ? Infinity : PLAN_LIMITS.free.maxActiveSources;

  async function handleToggle(source: Source) {
    setBanner(null);
    const nextActive = !source.is_active;

    const res = await fetch(`/api/sources/${source.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: nextActive }),
    });
    const data = await res.json();
    if (!res.ok) {
      setBanner({
        type: "error",
        text: data.error || "Failed to update source",
      });
      return;
    }

    setSources((prev) =>
      prev.map((s) => (s.id === source.id ? { ...s, is_active: nextActive } : s))
    );
  }

  async function handleDelete(sourceId: string) {
    setBanner(null);
    const res = await fetch(`/api/sources/${sourceId}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json();
      setBanner({ type: "error", text: data.error || "Delete failed" });
      return;
    }
    setSources((prev) => prev.filter((s) => s.id !== sourceId));
  }

  async function handleAddRss(e: React.FormEvent) {
    e.preventDefault();
    if (!rssUrl.trim()) return;
    setAddingRss(true);
    setBanner(null);

    try {
      const res = await fetch("/api/sources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: rssName.trim() || "Custom RSS / LinkedIn Feed",
          type: "rss",
          url_or_slug: rssUrl.trim(),
          is_active: activeCount < maxActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not add RSS feed");

      setSources((prev) => [...prev, data.source as Source]);
      setRssName("");
      setRssUrl("");
      setBanner({
        type: "success",
        text: t.sources.rssAddedSuccess,
      });
    } catch (err) {
      setBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to add RSS feed",
      });
    } finally {
      setAddingRss(false);
    }
  }

  async function handleAddAts(e: React.FormEvent) {
    e.preventDefault();
    if (!atsSlug.trim()) return;
    setAddingAts(true);
    setBanner(null);

    const cleanSlug = atsSlug.trim().toLowerCase();
    const label =
      atsName.trim() ||
      `${cleanSlug.charAt(0).toUpperCase() + cleanSlug.slice(1)} (${
        atsProvider === "ats_lever" ? "Lever" : "Greenhouse"
      })`;

    try {
      const res = await fetch("/api/sources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: label,
          type: atsProvider,
          url_or_slug: cleanSlug,
          is_active: activeCount < maxActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not add ATS board");

      setSources((prev) => [...prev, data.source as Source]);
      setAtsSlug("");
      setAtsName("");
      setBanner({
        type: "success",
        text: `${t.sources.atsAddedPrefix}: "${cleanSlug}"`,
      });
    } catch (err) {
      setBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to add ATS board",
      });
    } finally {
      setAddingAts(false);
    }
  }

  async function handleQuickAddPreset(preset: (typeof EU_ATS_PRESETS)[number]) {
    setBanner(null);
    setAddingAts(true);
    try {
      const res = await fetch("/api/sources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: preset.name,
          type: preset.provider,
          url_or_slug: preset.slug,
          is_active: activeCount < maxActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not add preset board");

      setSources((prev) => [...prev, data.source as Source]);
      setBanner({
        type: "success",
        text: `${t.sources.atsAddedPrefix}: "${preset.slug}" (${preset.hub})`,
      });
    } catch (err) {
      setBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to add ATS board",
      });
    } finally {
      setAddingAts(false);
    }
  }

  async function safeParseJson(res: Response): Promise<Record<string, unknown>> {
    const raw = await res.text();
    try {
      return JSON.parse(raw) as Record<string, unknown>;
    } catch {
      const preview = raw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 180);
      throw new Error(
        `Server returned non-JSON response (HTTP ${res.status}): ${preview || "Timeout or invalid endpoint"}`
      );
    }
  }

  async function handleSyncGmailNow() {
    setSyncingGmail(true);
    setBanner(null);
    try {
      const res = await fetch("/api/gmail/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ forceRescan: false }),
      });
      const data = await safeParseJson(res);
      if (!res.ok) {
        throw new Error(
          typeof data.error === "string" ? data.error : "Gmail sync failed"
        );
      }

      if (typeof data.gmailJobsCount === "number") {
        setGmailJobsCount(data.gmailJobsCount);
      }
      if (data.source && typeof data.source === "object") {
        const src = data.source as Source;
        setSources((prev) =>
          prev.some((s) => s.id === src.id) ? prev : [...prev, src]
        );
      }

      const noteText = typeof data.note === "string" ? ` — ${data.note}` : "";
      setBanner({
        type: "success",
        text: `${t.sources.gmailSyncSuccess}: +${Number(data.newlyImported || 0)} new (${Number(data.gmailJobsCount || 0)} total Gmail/LinkedIn)${noteText}`,
      });
    } catch (err) {
      setBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Gmail sync failed",
      });
    } finally {
      setSyncingGmail(false);
    }
  }

  function copyWebhookUrl() {
    navigator.clipboard.writeText(gmailStatus.webhookEndpoint);
    setCopiedWebhook(true);
    setTimeout(() => setCopiedWebhook(false), 1800);
  }

  async function handleInspectMcp() {
    setInspectingMcp(true);
    setMcpError(null);
    try {
      const res = await fetch("/api/mcp/inspect");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "MCP inspection failed");
      setMcpData(data as McpInspectionPayload);
    } catch (err) {
      setMcpError(
        err instanceof Error ? err.message : "Failed to inspect /api/mcp"
      );
    } finally {
      setInspectingMcp(false);
    }
  }

  async function handleTestLinkedInEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!emailBody.trim()) return;
    setTestingEmail(true);
    setEmailResult(null);

    try {
      const res = await fetch("/api/webhooks/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: emailSubject,
          rawEmailText: emailBody,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Email parse failed");

      setEmailResult(
        `MCP parse_linkedin_email_alert: ${data.parsedCount} → ${data.insertedCount} new (${data.telegramSentCount || 0} Telegram)`
      );
    } catch (err) {
      setEmailResult(
        `Error: ${err instanceof Error ? err.message : "Failed to parse email"}`
      );
    } finally {
      setTestingEmail(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 border-b border-zinc-200 pb-5 dark:border-zinc-800/80 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-950 dark:text-zinc-100">
            {t.sources.title}
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {t.sources.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEmailModalOpen(true);
            setEmailResult(null);
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-900 transition hover:border-zinc-500 dark:border-zinc-400/25 dark:bg-zinc-300/10 dark:text-zinc-200 dark:hover:bg-zinc-300/15"
        >
          <Mail className="h-4 w-4" />
          {t.sources.testEmailBtn}
        </button>
      </div>

      {banner && (
        <div
          className={`mt-4 flex items-center justify-between rounded-xl border px-4 py-3 text-xs ${
            banner.type === "success"
              ? "border-zinc-300 bg-white text-zinc-900 dark:border-white/25 dark:bg-white/10 dark:text-zinc-100"
              : "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-200"
          }`}
        >
          <span>{banner.text}</span>
          <button onClick={() => setBanner(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Gmail -> LinkedIn Job Alerts Integration Card */}
      <section className="mt-6 rounded-2xl border border-sky-500/30 bg-white p-5 shadow-xs dark:border-sky-400/25 dark:bg-zinc-900/70">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-300">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-100">
                  {t.sources.gmailBridgeTitle}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" />
                  {gmailStatus.bridgeConfigured
                    ? t.sources.gmailConnected
                    : t.sources.gmailTimerOnly}
                </span>
                {gmailStatus.webhookConfigured && (
                  <span className="rounded-md border border-zinc-300 bg-zinc-100 px-2 py-0.5 font-mono text-[10px] text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {t.sources.gmailWebhookReady}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                {t.sources.gmailBridgeDesc}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-medium text-zinc-500">
                  {t.sources.gmailEndpointLabel}:
                </span>
                <code className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
                  {gmailStatus.webhookEndpoint}
                </code>
                <button
                  type="button"
                  onClick={copyWebhookUrl}
                  className="inline-flex items-center gap-1 rounded border border-zinc-300 bg-white px-2 py-0.5 text-[11px] text-zinc-700 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100"
                >
                  {copiedWebhook ? (
                    <>
                      <Check className="h-3 w-3" />
                      {t.common.copied}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      {t.common.copy}
                    </>
                  )}
                </button>
                <span className="rounded bg-sky-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                  {gmailJobsCount} {t.sources.gmailRolesImported}
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSyncGmailNow}
              disabled={syncingGmail || !gmailStatus.bridgeConfigured}
              title={
                gmailStatus.bridgeConfigured
                  ? t.sources.gmailSyncNow
                  : "Set GMAIL_BRIDGE_URL in Vercel Environment Variables to enable on-demand sync"
              }
              className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-300 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              {syncingGmail ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  {t.sources.gmailSyncing}
                </>
              ) : (
                <>
                  <RefreshCw className="h-3.5 w-3.5" />
                  {t.sources.gmailSyncNow}
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Active Sources List */}
      <section className="mt-6 rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/60">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-100">
              {t.sources.configuredTitle}
            </h2>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              {t.sources.activeLabel}:{" "}
              <span className="font-mono font-semibold text-zinc-950 dark:text-zinc-100">
                {activeCount}
              </span>{" "}
              /{" "}
              <span className="font-mono">
                {profile.plan === "pro" ? t.common.unlimited : maxActive}
              </span>{" "}
              ({profile.plan.toUpperCase()} {t.sources.planLabel})
            </p>
          </div>
        </div>

        <div className="mt-4 divide-y divide-zinc-200 dark:divide-zinc-800/80">
          {sources.length === 0 ? (
            <p className="py-6 text-center text-xs text-zinc-500">
              {t.sources.noSources}
            </p>
          ) : (
            sources.map((src) => (
              <div
                key={src.id}
                className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded border border-zinc-200 bg-zinc-100 px-2 py-0.5 font-mono text-[10px] uppercase text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      {src.type.replace("ats_", "")}
                    </span>
                    <p className="truncate text-sm font-medium text-zinc-950 dark:text-zinc-100">
                      {src.name}
                    </p>
                  </div>
                  <p className="mt-1 truncate font-mono text-xs text-zinc-500">
                    {src.url_or_slug}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleToggle(src)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      src.is_active
                        ? "border-zinc-950 bg-zinc-950 text-white dark:border-zinc-400/50 dark:bg-zinc-300 dark:text-zinc-950"
                        : "border-zinc-300 bg-zinc-100 text-zinc-600 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:text-white"
                    }`}
                  >
                    {src.is_active ? t.common.active : t.common.paused}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(src.id)}
                    className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-rose-600 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Add Forms Grid */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Empty Custom RSS / RSS.app Form */}
        <form
          onSubmit={handleAddRss}
          className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/60"
        >
          <div className="flex items-center gap-2">
            <Rss className="h-4 w-4 text-zinc-900 dark:text-zinc-100" />
            <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
              {t.sources.addRssTitle}
            </h3>
          </div>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            {t.sources.addRssDesc}
          </p>

          <div className="mt-4 space-y-3">
            <input
              type="text"
              value={rssName}
              onChange={(e) => setRssName(e.target.value)}
              placeholder={t.sources.rssNamePlaceholder}
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-950 placeholder-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-zinc-400"
            />
            <input
              type="url"
              required
              value={rssUrl}
              onChange={(e) => setRssUrl(e.target.value)}
              placeholder="https://rss.app/feeds/your-linkedin-feed.xml"
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 font-mono text-xs text-zinc-950 placeholder-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-zinc-400"
            />
            <button
              type="submit"
              disabled={addingRss}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-300 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              {addingRss ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              {t.sources.addRssBtn}
            </button>
          </div>
        </form>

        {/* Add Greenhouse / Lever ATS Board */}
        <form
          onSubmit={handleAddAts}
          className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/60"
        >
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-zinc-900 dark:text-zinc-100" />
            <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
              {t.sources.addAtsTitle}
            </h3>
          </div>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            {t.sources.addAtsDesc}
          </p>

          <div className="mt-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <select
                value={atsProvider}
                onChange={(e) =>
                  setAtsProvider(
                    e.target.value as "ats_greenhouse" | "ats_lever"
                  )
                }
                className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
              >
                <option value="ats_greenhouse">Greenhouse</option>
                <option value="ats_lever">Lever</option>
              </select>
              <input
                type="text"
                required
                value={atsSlug}
                onChange={(e) => setAtsSlug(e.target.value)}
                placeholder={t.sources.atsSlugPlaceholder}
                className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 font-mono text-xs text-zinc-950 placeholder-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-zinc-400"
              />
            </div>
            <input
              type="text"
              value={atsName}
              onChange={(e) => setAtsName(e.target.value)}
              placeholder={t.sources.atsNamePlaceholder}
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-950 placeholder-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-zinc-400"
            />
            <button
              type="submit"
              disabled={addingAts}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-zinc-200 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
            >
              {addingAts ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              {t.sources.addAtsBtn}
            </button>

            <div className="border-t border-zinc-200 pt-3 dark:border-zinc-800/80">
              <p className="mb-2 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                {t.sources.euPresetsLabel}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {EU_ATS_PRESETS.map((preset) => {
                  const alreadyAdded = sources.some(
                    (s) => s.url_or_slug.toLowerCase() === preset.slug
                  );
                  return (
                    <button
                      key={preset.slug}
                      type="button"
                      disabled={alreadyAdded || addingAts}
                      onClick={() => handleQuickAddPreset(preset)}
                      className="rounded-md border border-zinc-300 bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-800 transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/20 dark:bg-white/10 dark:text-zinc-200 dark:hover:bg-white/20"
                    >
                      + {preset.slug} ({preset.hub})
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Live MCP Inspector Panel */}
      <section className="mt-6 rounded-2xl border border-zinc-300 bg-white p-5 shadow-xs dark:border-white/20 dark:bg-zinc-900/70">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-300 bg-zinc-950 text-white dark:border-zinc-400/25 dark:bg-zinc-300/10 dark:text-zinc-200">
              <Cpu className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                {t.sources.inspectTitlePrefix}{" "}
                <span className="font-mono underline decoration-zinc-400">
                  /api/mcp
                </span>{" "}
                {t.sources.inspectTitleSuffix}
              </h2>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                {t.sources.inspectDesc}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleInspectMcp}
            disabled={inspectingMcp}
            className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-300 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {inspectingMcp ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                {t.sources.inspectingBtn}
              </>
            ) : (
              <>
                <Terminal className="h-3.5 w-3.5" />
                {t.sources.inspectBtn}
              </>
            )}
          </button>
        </div>

        {mcpError && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
            <AlertCircle className="h-4 w-4" />
            {mcpError}
          </div>
        )}

        {mcpData && (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-800 dark:text-zinc-200">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" />
                {t.sources.connectedTo}{" "}
                <span className="font-mono">{mcpData.endpoint}</span>
              </span>
              <span className="rounded bg-zinc-100 px-2 py-0.5 font-mono text-[11px] text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                {mcpData.toolCount} {t.sources.registeredTools}
              </span>
            </div>
            <pre className="max-h-96 overflow-auto rounded-xl border border-zinc-200 bg-zinc-50 p-4 font-mono text-xs text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
              {JSON.stringify(mcpData.tools, null, 2)}
            </pre>
          </div>
        )}
      </section>

      {/* Paste & Test LinkedIn Alert Email Modal */}
      {emailModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          onClick={() => setEmailModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-[#0f0f12]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-zinc-950 dark:text-zinc-100">
                  {t.sources.modalTitle}
                </h3>
                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                  {t.sources.modalDesc}
                </p>
              </div>
              <button
                onClick={() => setEmailModalOpen(false)}
                className="rounded-lg p-1 text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleTestLinkedInEmail} className="mt-4 space-y-3">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setEmailBody(SAMPLE_LINKEDIN_ALERT_EMAIL)}
                  className="rounded-md border border-zinc-300 bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-900 hover:bg-zinc-200 dark:border-zinc-400/25 dark:bg-zinc-300/10 dark:text-zinc-200 dark:hover:bg-zinc-300/15"
                >
                  {t.sources.loadSampleEmail}
                </button>
              </div>

              <input
                type="text"
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                placeholder={t.sources.subjectPlaceholder}
                className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
              />

              <textarea
                rows={10}
                required
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
                placeholder={t.sources.bodyPlaceholder}
                className="w-full rounded-lg border border-zinc-300 bg-zinc-50 p-3 font-mono text-xs text-zinc-900 placeholder-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-zinc-400"
              />

              {emailResult && (
                <div className="rounded-lg border border-zinc-300 bg-zinc-100 p-3 text-xs text-zinc-900 dark:border-white/25 dark:bg-white/10 dark:text-zinc-100">
                  {emailResult}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEmailModalOpen(false)}
                  className="rounded-lg border border-zinc-300 px-4 py-2 text-xs text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  {t.common.close}
                </button>
                <button
                  type="submit"
                  disabled={testingEmail}
                  className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-300 dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                  {testingEmail ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      {t.sources.parsingBtn}
                    </>
                  ) : (
                    t.sources.parseBtn
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
