"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import StatusBanner from "@/components/StatusBanner";

export default function SignUpPage() {
  const supabase = useMemo(() => createClient(), []);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      if (data.user) {
        window.location.href = "/";
      } else {
        setCheckingSession(false);
      }
    });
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

  const handleSignUp = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`
      }
    });

    if (error) {
      setMessage(error.message);
      setMessageType("error");
    } else {
      setMessage("Account created. Check your email to confirm.");
      setMessageType("success");
    }

    setLoading(false);
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-breeze-50 px-6 py-16 text-ink-900">
      <div className="pointer-events-none absolute -left-32 top-[-120px] h-[320px] w-[320px] rounded-full bg-ember-200/50 blur-3xl" />
      <div className="pointer-events-none absolute right-[-160px] top-[120px] h-[360px] w-[360px] rounded-full bg-emerald-200/40 blur-3xl" />
      <div className="pointer-events-none absolute bottom-[-180px] left-[35%] h-[420px] w-[420px] rounded-full bg-sky-200/50 blur-3xl" />
      <div className="relative mx-auto grid w-full max-w-4xl gap-10 md:grid-cols-[1.1fr_0.9fr]">
        <div className="flex flex-col justify-center gap-6">
          <p className="text-sm font-semibold uppercase tracking-[0.4em] text-ember-600">
            Join RideGrid
          </p>
          <h1 className="font-display text-4xl font-semibold md:text-5xl">
            Create your RideGrid account.
          </h1>
          <p className="text-ink-700">
            Start hosting or booking premium vehicles in minutes.
          </p>
          <div className="rounded-2xl border border-breeze-200 bg-white/70 p-5 text-sm text-ink-700">
            Already have an account? <Link href="/sign-in" className="underline">Sign in</Link>.
          </div>
        </div>

        <div className="rounded-3xl border border-breeze-200 bg-white p-8 shadow-sm shadow-breeze-200/40">
          <StatusBanner message={message} type={messageType} />
          <form onSubmit={handleSignUp} className="mt-4 flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
                Full name
              </label>
              <input
                className="rounded-2xl border border-breeze-200 bg-white px-4 py-3 text-sm text-ink-900 placeholder:text-ink-400"
                type="text"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Jane Doe"
                required
              />
            </div>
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
                placeholder="Create a password"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="rounded-2xl bg-ink-900 px-4 py-3 text-sm font-semibold text-white"
            >
              {loading ? "Creating..." : "Create account"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
