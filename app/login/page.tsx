"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Target,
} from "lucide-react";
import { LanguageSwitcher, useLanguage } from "@/components/LanguageProvider";
import { ThemeToggle } from "@/components/ThemeProvider";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const { t } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialSignup = searchParams.get("mode") === "signup";
  const redirectTo = searchParams.get("redirect") || "/dashboard";

  const [isSignUp, setIsSignUp] = useState(initialSignup);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    try {
      const supabase = createClient();
      if (isSignUp) {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (signUpErr) throw signUpErr;
        if (data.session) {
          router.push(redirectTo);
          router.refresh();
        } else {
          setInfo(t.login.signupInfo);
        }
      } else {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) throw signInErr;
        router.push(redirectTo);
        router.refresh();
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Authentication failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-xl dark:border-zinc-800 dark:bg-zinc-900/80 dark:shadow-2xl">
      <div className="mb-6 flex items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-300 bg-zinc-950 text-white dark:border-zinc-400/25 dark:bg-zinc-300/10 dark:text-zinc-200">
            <Target className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold text-zinc-950 dark:text-zinc-100">
            FinSniper<span className="text-zinc-500 dark:text-zinc-400">AI</span>
          </span>
        </Link>
        <div className="flex items-center gap-1.5">
          <ThemeToggle compact />
          <LanguageSwitcher compact />
        </div>
      </div>

      <h1 className="text-2xl font-bold text-zinc-950 dark:text-zinc-100">
        {isSignUp ? t.login.titleSignUp : t.login.titleSignIn}
      </h1>
      <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
        {isSignUp ? t.login.descSignUp : t.login.descSignIn}
      </p>

      <div className="mt-6 grid grid-cols-2 rounded-lg border border-zinc-200 bg-zinc-100 p-1 text-xs font-medium dark:border-zinc-800 dark:bg-zinc-950">
        <button
          type="button"
          onClick={() => {
            setIsSignUp(false);
            setError(null);
            setInfo(null);
          }}
          className={`rounded-md py-2 transition ${
            !isSignUp
              ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-100"
              : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
          }`}
        >
          {t.login.tabSignIn}
        </button>
        <button
          type="button"
          onClick={() => {
            setIsSignUp(true);
            setError(null);
            setInfo(null);
          }}
          className={`rounded-md py-2 transition ${
            isSignUp
              ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-100"
              : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
          }`}
        >
          {t.login.tabSignUp}
        </button>
      </div>

      {error && (
        <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {info && (
        <div className="mt-4 rounded-lg border border-zinc-300 bg-zinc-100 p-3 text-xs text-zinc-800 dark:border-white/25 dark:bg-white/10 dark:text-zinc-200">
          {info}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
            {t.login.emailLabel}
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="analyst@institution.com"
              className="w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-10 pr-3 text-sm text-zinc-950 placeholder-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-zinc-400"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
            {t.login.passwordLabel}
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
            <input
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t.login.passwordPlaceholder}
              className="w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-10 pr-10 text-sm text-zinc-950 placeholder-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-zinc-400"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-400 transition hover:text-zinc-900 dark:text-zinc-500 dark:hover:text-white"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-300 dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {isSignUp ? t.login.submittingSignUp : t.login.submittingSignIn}
            </>
          ) : (
            <>
              {isSignUp ? t.login.btnSignUp : t.login.btnSignIn}
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-12 dark:bg-[#09090b]">
      <Suspense fallback={<div className="text-sm text-zinc-500">Loading...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
