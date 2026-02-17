"use client";

import { useMemo, useState } from "react";
import StatusBanner from "@/components/StatusBanner";
import { createClient } from "@/lib/supabase/client";

export default function PasswordForm() {
  const supabase = useMemo(() => createClient(), []);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");
  const [loading, setLoading] = useState(false);

  const handleUpdate = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setMessage(error.message);
      setMessageType("error");
    } else {
      setMessage("Password updated.");
      setMessageType("success");
      setPassword("");
    }

    setLoading(false);
  };

  return (
    <form onSubmit={handleUpdate} className="grid gap-4 rounded-3xl border border-breeze-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-ink-900">Security</h2>
      <StatusBanner message={message} type={messageType} />
      <div className="grid gap-2">
        <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
          New password
        </label>
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
          placeholder="••••••••"
        />
      </div>
      <button
        type="submit"
        disabled={loading || password.length < 8}
        className="w-fit rounded-2xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white"
      >
        {loading ? "Updating..." : "Update password"}
      </button>
      <p className="text-xs text-ink-500">Minimum 8 characters.</p>
    </form>
  );
}
