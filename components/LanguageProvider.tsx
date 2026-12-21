"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Globe } from "lucide-react";
import {
  LOCALE_LABELS,
  translations,
  type Dictionary,
  type Locale,
} from "@/lib/i18n";

interface LanguageContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Dictionary;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: "en",
  setLocale: () => {},
  t: translations.en,
});

const STORAGE_KEY = "finsniper_locale";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlLang = params.get("lang")?.trim().toLowerCase();
      if (urlLang === "en" || urlLang === "ru" || urlLang === "uz") {
        setLocaleState(urlLang);
        window.localStorage.setItem(STORAGE_KEY, urlLang);
        document.documentElement.lang = urlLang;
        return;
      }

      const saved = window.localStorage.getItem(STORAGE_KEY) as Locale | null;
      if (saved === "en" || saved === "ru" || saved === "uz") {
        setLocaleState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  function setLocale(next: Locale) {
    setLocaleState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
      document.documentElement.lang = next;
    } catch {
      // Ignore
    }
  }

  return (
    <LanguageContext.Provider
      value={{ locale, setLocale, t: translations[locale] }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale } = useLanguage();
  const locales: Locale[] = ["en", "ru", "uz"];

  return (
    <div
      className={`inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-white p-0.5 dark:border-zinc-800 dark:bg-zinc-950 ${
        compact ? "text-[11px]" : "text-xs"
      }`}
      aria-label="Language selector"
    >
      <Globe className="ml-1.5 h-3.5 w-3.5 text-zinc-500" />
      {locales.map((loc) => (
        <button
          key={loc}
          type="button"
          onClick={() => setLocale(loc)}
          className={`rounded-md px-2 py-1 font-mono font-semibold transition ${
            locale === loc
              ? "bg-zinc-900 text-zinc-100 dark:bg-zinc-300 dark:text-zinc-950"
              : "text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
          }`}
        >
          {LOCALE_LABELS[loc]}
        </button>
      ))}
    </div>
  );
}
