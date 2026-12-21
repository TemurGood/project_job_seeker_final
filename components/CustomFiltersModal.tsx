"use client";

import { useState } from "react";
import {
  Ban,
  Building2,
  CheckCircle2,
  Loader2,
  MapPin,
  Plus,
  SlidersHorizontal,
  Tag,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { KNOWN_EUROPEAN_AGENCIES } from "@/lib/agencies";
import type { UserFilters } from "@/lib/types";

interface TagEditorSectionProps {
  icon: React.ReactNode;
  title: string;
  hint: string;
  placeholder: string;
  items: string[];
  onAdd: (value: string) => void;
  onRemove: (value: string) => void;
  emptyText: string;
}

function TagEditorSection({
  icon,
  title,
  hint,
  placeholder,
  items,
  onAdd,
  onRemove,
  emptyText,
}: TagEditorSectionProps) {
  const [draft, setDraft] = useState("");

  function submitDraft() {
    const clean = draft.trim();
    if (!clean) return;
    onAdd(clean);
    setDraft("");
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
      <div className="flex items-center gap-2 text-sm font-semibold text-zinc-950 dark:text-zinc-100">
        {icon}
        <h3>{title}</h3>
      </div>
      <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{hint}</p>

      <div className="mt-3 flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              submitDraft();
            }
          }}
          placeholder={placeholder}
          className="flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-950 placeholder-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-zinc-400"
        />
        <button
          type="button"
          onClick={submitDraft}
          className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-100 hover:bg-zinc-800 dark:bg-zinc-300 dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {items.length === 0 ? (
          <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
            {emptyText}
          </span>
        ) : (
          items.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-xs font-medium text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              {item}
              <button
                type="button"
                onClick={() => onRemove(item)}
                className="text-zinc-400 hover:text-rose-500 dark:text-zinc-500 dark:hover:text-rose-400"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))
        )}
      </div>
    </div>
  );
}

export default function CustomFiltersModal({
  open,
  filters,
  onClose,
  onSaved,
}: {
  open: boolean;
  filters: UserFilters;
  onClose: () => void;
  onSaved: (updated: UserFilters, retroactiveUpdatedIds: string[]) => void;
}) {
  const { t } = useLanguage();
  const [draft, setDraft] = useState<UserFilters>(filters);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  function addItem(key: keyof UserFilters, value: string) {
    const clean = value.trim();
    if (!clean) return;
    setDraft((prev) => {
      const exists = prev[key].some(
        (v) => v.toLowerCase() === clean.toLowerCase()
      );
      if (exists) return prev;
      return { ...prev, [key]: [...prev[key], clean] };
    });
  }

  function removeItem(key: keyof UserFilters, value: string) {
    setDraft((prev) => ({
      ...prev,
      [key]: prev[key].filter((v) => v !== value),
    }));
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/filters", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save filters");
      }

      onSaved(
        data.filters as UserFilters,
        Array.isArray(data.retroactiveUpdatedIds)
          ? data.retroactiveUpdatedIds
          : []
      );
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save custom filters"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-[#0f0f12]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-300 bg-zinc-900 text-zinc-100 dark:border-zinc-400/30 dark:bg-zinc-300/10 dark:text-zinc-200">
              <SlidersHorizontal className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-zinc-950 dark:text-zinc-100">
                {t.radar.filtersModalTitle}
              </h2>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                {t.radar.filtersModalSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 flex-1 space-y-4">
          <TagEditorSection
            icon={<Building2 className="h-4 w-4" />}
            title={t.radar.secAgenciesTitle}
            hint={t.radar.secAgenciesHint.replace(
              "{count}",
              String(KNOWN_EUROPEAN_AGENCIES.length)
            )}
            placeholder={t.radar.secAgenciesPlaceholder}
            items={draft.custom_agencies}
            onAdd={(v) => addItem("custom_agencies", v)}
            onRemove={(v) => removeItem("custom_agencies", v)}
            emptyText={t.radar.emptyTagList}
          />

          <TagEditorSection
            icon={<Ban className="h-4 w-4" />}
            title={t.radar.secExcludeTitle}
            hint={t.radar.secExcludeHint}
            placeholder={t.radar.secExcludePlaceholder}
            items={draft.exclude_keywords}
            onAdd={(v) => addItem("exclude_keywords", v)}
            onRemove={(v) => removeItem("exclude_keywords", v)}
            emptyText={t.radar.emptyTagList}
          />

          <TagEditorSection
            icon={<MapPin className="h-4 w-4" />}
            title={t.radar.secLocationsTitle}
            hint={t.radar.secLocationsHint}
            placeholder={t.radar.secLocationsPlaceholder}
            items={draft.custom_locations}
            onAdd={(v) => addItem("custom_locations", v)}
            onRemove={(v) => removeItem("custom_locations", v)}
            emptyText={t.radar.emptyTagList}
          />

          <TagEditorSection
            icon={<Tag className="h-4 w-4" />}
            title={t.radar.secKeywordsTitle}
            hint={t.radar.secKeywordsHint}
            placeholder={t.radar.secKeywordsPlaceholder}
            items={draft.custom_keywords}
            onAdd={(v) => addItem("custom_keywords", v)}
            onRemove={(v) => removeItem("custom_keywords", v)}
            emptyText={t.radar.emptyTagList}
          />
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        <div className="mt-5 flex items-center justify-end gap-2.5 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-zinc-300 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            {t.common.close}
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-5 py-2 text-xs font-semibold text-zinc-100 hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-300 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {saving ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                {t.common.saving}
              </>
            ) : (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                {t.radar.saveFiltersBtn}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
