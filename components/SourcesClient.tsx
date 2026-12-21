"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Cpu,
  Globe,
  Loader2,
  Mail,
  Plus,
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

export default function SourcesClient({
  profile,
  initialSources,
}: {
  profile: Profile;
  initialSources: Source[];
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
      <div className="flex flex-col gap-3 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">{t.sources.title}</h1>
          <p className="mt-1 text-sm text-slate-400">{t.sources.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEmailModalOpen(true);
            setEmailResult(null);
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/20"
        >
          <Mail className="h-4 w-4" />
          {t.sources.testEmailBtn}
        </button>
      </div>

      {banner && (
        <div
          className={`mt-4 flex items-center justify-between rounded-xl border px-4 py-3 text-xs ${
            banner.type === "success"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
              : "border-rose-500/40 bg-rose-500/10 text-rose-200"
          }`}
        >
          <span>{banner.text}</span>
          <button onClick={() => setBanner(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Active Sources List */}
      <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-white">
              {t.sources.configuredTitle}
            </h2>
            <p className="text-xs text-slate-400">
              {t.sources.activeLabel}:{" "}
              <span className="font-mono font-semibold text-emerald-400">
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

        <div className="mt-4 divide-y divide-slate-800/80">
          {sources.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500">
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
                    <span className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 font-mono text-[10px] uppercase text-slate-300">
                      {src.type.replace("ats_", "")}
                    </span>
                    <p className="truncate text-sm font-medium text-white">
                      {src.name}
                    </p>
                  </div>
                  <p className="mt-1 truncate font-mono text-xs text-slate-500">
                    {src.url_or_slug}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleToggle(src)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      src.is_active
                        ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                        : "border-slate-700 bg-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    {src.is_active ? t.common.active : t.common.paused}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(src.id)}
                    className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-800 hover:text-rose-400"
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
          className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5"
        >
          <div className="flex items-center gap-2">
            <Rss className="h-4 w-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-white">
              {t.sources.addRssTitle}
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-400">{t.sources.addRssDesc}</p>

          <div className="mt-4 space-y-3">
            <input
              type="text"
              value={rssName}
              onChange={(e) => setRssName(e.target.value)}
              placeholder={t.sources.rssNamePlaceholder}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
            />
            <input
              type="url"
              required
              value={rssUrl}
              onChange={(e) => setRssUrl(e.target.value)}
              placeholder="https://rss.app/feeds/your-linkedin-feed.xml"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={addingRss}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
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
          className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5"
        >
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-white">
              {t.sources.addAtsTitle}
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-400">{t.sources.addAtsDesc}</p>

          <div className="mt-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <select
                value={atsProvider}
                onChange={(e) =>
                  setAtsProvider(
                    e.target.value as "ats_greenhouse" | "ats_lever"
                  )
                }
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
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
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <input
              type="text"
              value={atsName}
              onChange={(e) => setAtsName(e.target.value)}
              placeholder={t.sources.atsNamePlaceholder}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={addingAts}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-60"
            >
              {addingAts ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              {t.sources.addAtsBtn}
            </button>

            <div className="border-t border-slate-800/80 pt-3">
              <p className="mb-2 text-[11px] font-medium text-slate-400">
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
                      className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-[11px] font-medium text-sky-300 transition hover:bg-sky-500/20 disabled:cursor-not-allowed disabled:opacity-40"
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
      <section className="mt-6 rounded-2xl border border-emerald-500/30 bg-slate-900/70 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-400">
              <Cpu className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">
                {t.sources.inspectTitlePrefix}{" "}
                <span className="font-mono text-emerald-400">/api/mcp</span>{" "}
                {t.sources.inspectTitleSuffix}
              </h2>
              <p className="text-xs text-slate-400">{t.sources.inspectDesc}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleInspectMcp}
            disabled={inspectingMcp}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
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
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
            <AlertCircle className="h-4 w-4" />
            {mcpError}
          </div>
        )}

        {mcpData && (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-emerald-300">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" />
                {t.sources.connectedTo}{" "}
                <span className="font-mono">{mcpData.endpoint}</span>
              </span>
              <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-slate-300">
                {mcpData.toolCount} {t.sources.registeredTools}
              </span>
            </div>
            <pre className="max-h-96 overflow-auto rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-emerald-200/90">
              {JSON.stringify(mcpData.tools, null, 2)}
            </pre>
          </div>
        )}
      </section>

      {/* Paste & Test LinkedIn Alert Email Modal */}
      {emailModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          onClick={() => setEmailModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-[#090f1c] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-white">
                  {t.sources.modalTitle}
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  {t.sources.modalDesc}
                </p>
              </div>
              <button
                onClick={() => setEmailModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleTestLinkedInEmail} className="mt-4 space-y-3">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setEmailBody(SAMPLE_LINKEDIN_ALERT_EMAIL)}
                  className="rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300 hover:bg-amber-500/20"
                >
                  {t.sources.loadSampleEmail}
                </button>
              </div>

              <input
                type="text"
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                placeholder={t.sources.subjectPlaceholder}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />

              <textarea
                rows={10}
                required
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
                placeholder={t.sources.bodyPlaceholder}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
              />

              {emailResult && (
                <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                  {emailResult}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEmailModalOpen(false)}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-xs text-slate-300 hover:bg-slate-800"
                >
                  {t.common.close}
                </button>
                <button
                  type="submit"
                  disabled={testingEmail}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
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
