"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import StatusBanner from "@/components/StatusBanner";

export default function SignInPage() {
  const supabase = useMemo(() => createClient(), []);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;
    const checkSession = async () => {
      const { data } = await supabase.auth.getUser();
      if (!active) return;
      if (data.user) {
        try {
          const { data: profile } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", data.user.id)
            .single();
          if (!active) return;
          if (profile?.role === "admin") {
            window.location.href = "/admin";
          } else if (profile?.role === "host") {
            window.location.href = "/host/dashboard";
          } else {
            window.location.href = "/";
          }
        } catch {
          window.location.href = "/";
        }
      } else {
        setCheckingSession(false);
      }
    };

    void checkSession();
    return () => {
      active = false;
    };
  }, [supabase]);

  if (checkingSession) {
    return (
      <main className="relative min-h-screen overflow-hidden bg-breeze-50 px-6 py-16 text-ink-900">
        <div className="pointer-events-none absolute -left-32 top-[-120px] h-[320px] w-[320px] rounded-full bg-ember-200/50 blur-3xl" />
        <div className="pointer-events-none absolute right-[-160px] top-[120px] h-[360px] w-[360px] rounded-full bg-emerald-200/40 blur-3xl" />
        <div className="pointer-events-none absolute bottom-[-180px] left-[35%] h-[420px] w-[420px] rounded-full bg-sky-200/50 blur-3xl" />
        <div className="relative mx-auto flex w-full max-w-3xl items-center justify-center py-20 text-sm text-ink-600">
          Checking session…
        </div>
      </main>
    );
  }

  const handlePasswordSignIn = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    if (error) {
      setMessage(error.message);
      setMessageType("error");
    } else {
      const { data: authData } = await supabase.auth.getUser();
      const role =
        authData.user
          ? (
              await supabase
                .from("profiles")
                .select("role")
                .eq("id", authData.user.id)
                .single()
            ).data?.role
          : null;
      setMessage("Signed in. Redirecting...");
      setMessageType("success");
      window.location.href =
        role === "admin" ? "/admin" : role === "host" ? "/host/dashboard" : "/";
    }
    setLoading(false);
  };

  const handleMagicLink = async () => {
    setLoading(true);
    setMessage(null);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`
      }
    });
    if (error) {
      setMessage(error.message);
      setMessageType("error");
    } else {
      setMessage("Magic link sent. Check your email.");
      setMessageType("success");
    }
    setLoading(false);
  };

  // OAuth disabled for now.

  return (
    <main className="relative min-h-screen overflow-hidden bg-breeze-50 px-6 py-16 text-ink-900">
      <div className="pointer-events-none absolute -left-32 top-[-120px] h-[320px] w-[320px] rounded-full bg-ember-200/50 blur-3xl" />
      <div className="pointer-events-none absolute right-[-160px] top-[120px] h-[360px] w-[360px] rounded-full bg-emerald-200/40 blur-3xl" />
      <div className="pointer-events-none absolute bottom-[-180px] left-[35%] h-[420px] w-[420px] rounded-full bg-sky-200/50 blur-3xl" />
      <div className="relative mx-auto grid w-full max-w-5xl gap-12 md:grid-cols-[1.1fr_0.9fr]">
        <div className="flex flex-col justify-center gap-6">
          <p className="text-sm font-semibold uppercase tracking-[0.4em] text-ember-600">
            RideGrid access
          </p>
          <h1 className="font-display text-4xl font-semibold md:text-5xl">
            Welcome back to RideGrid.
          </h1>
          <p className="text-ink-700">
            Sign in to manage bookings, track your fleet, and unlock concierge support.
          </p>
          <div className="rounded-2xl border border-breeze-200 bg-white/70 p-5 text-sm text-ink-700">
            New here? <Link href="/sign-up" className="underline">Create an account</Link>.
          </div>
        </div>

        <div className="rounded-3xl border border-breeze-200 bg-white p-8 shadow-sm shadow-breeze-200/40">
          <StatusBanner message={message} type={messageType} />
          <form onSubmit={handlePasswordSignIn} className="mt-4 flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
                Email
              </label>
              <input
                className="rounded-2xl border border-breeze-200 bg-white px-4 py-3 text-sm text-ink-900 placeholder:text-ink-400"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@ridegrid.com"
                required
                data-testid="sign-in-email"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
                Password
              </label>
              <input
                className="rounded-2xl border border-breeze-200 bg-white px-4 py-3 text-sm text-ink-900 placeholder:text-ink-400"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                data-testid="sign-in-password"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="rounded-2xl bg-ink-900 px-4 py-3 text-sm font-semibold text-white"
            >
              Sign in with password
            </button>
            <button
              type="button"
              onClick={handleMagicLink}
              disabled={loading || !email}
              className="rounded-2xl border border-ink-900 px-4 py-3 text-sm font-semibold text-ink-900"
            >
              Send magic link
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
