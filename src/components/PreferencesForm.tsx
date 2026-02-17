"use client";

import { useState } from "react";
import StatusBanner from "@/components/StatusBanner";

type Props = {
  notifyEmail: boolean;
  notifyTrip: boolean;
  marketingOptIn: boolean;
};

export default function PreferencesForm({
  notifyEmail,
  notifyTrip,
  marketingOptIn
}: Props) {
  const [email, setEmail] = useState(notifyEmail);
  const [trip, setTrip] = useState(notifyTrip);
  const [marketing, setMarketing] = useState(marketingOptIn);
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");
  const [loading, setLoading] = useState(false);
  const [testLoading, setTestLoading] = useState<"email" | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    const response = await fetch("/api/preferences", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        notifyEmail: email,
        notifyTrip: trip,
        marketingOptIn: marketing
      })
    });

    const data = await response.json();
    if (data?.success) {
      setMessage("Preferences updated.");
      setMessageType("success");
    } else {
      setMessage(data?.error ?? "Unable to update preferences.");
      setMessageType("error");
    }

    setLoading(false);
  };

  const sendTest = async (channel: "email") => {
    setTestLoading(channel);
    setMessage(null);

    const response = await fetch("/api/notifications/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ channel })
    });

    const data = await response.json();
    if (data?.success) {
      setMessage(`${channel.toUpperCase()} test sent.`);
      setMessageType("success");
    } else {
      setMessage(data?.error ?? "Unable to send test notification.");
      setMessageType("error");
    }

    setTestLoading(null);
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div>
        <h2 className="text-lg font-semibold text-ink-900">Notifications</h2>
        <p className="text-sm text-ink-600">Control how RideGrid keeps you updated.</p>
      </div>

      <StatusBanner message={message} type={messageType} />

      <label className="flex items-center justify-between gap-4 rounded-2xl border border-breeze-200 px-4 py-3 text-sm">
        <div>
          <p className="font-semibold text-ink-900">Email updates</p>
          <p className="text-xs text-ink-500">Booking confirmations, receipts, and important account notices.</p>
        </div>
        <input type="checkbox" checked={email} onChange={(event) => setEmail(event.target.checked)} />
      </label>

      <label className="flex items-center justify-between gap-4 rounded-2xl border border-breeze-200 px-4 py-3 text-sm">
        <div>
          <p className="font-semibold text-ink-900">Trip updates</p>
          <p className="text-xs text-ink-500">Changes to trip status, extensions, and cancellations.</p>
        </div>
        <input type="checkbox" checked={trip} onChange={(event) => setTrip(event.target.checked)} />
      </label>

      <label className="flex items-center justify-between gap-4 rounded-2xl border border-breeze-200 px-4 py-3 text-sm">
        <div>
          <p className="font-semibold text-ink-900">Marketing offers</p>
          <p className="text-xs text-ink-500">New host incentives and seasonal promotions.</p>
        </div>
        <input type="checkbox" checked={marketing} onChange={(event) => setMarketing(event.target.checked)} />
      </label>

      <button
        type="submit"
        disabled={loading}
        className="w-fit rounded-2xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white"
      >
        {loading ? "Saving..." : "Save preferences"}
      </button>

      <div className="rounded-2xl border border-breeze-200 bg-breeze-50 p-4 text-sm text-ink-700">
        <p className="font-semibold text-ink-900">Test notifications</p>
        <p className="mt-1 text-xs text-ink-500">Send a test message to confirm provider setup.</p>
        <div className="mt-3 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => sendTest("email")}
            disabled={testLoading !== null}
            className="rounded-2xl bg-ink-900 px-4 py-2 text-xs font-semibold text-white"
          >
            {testLoading === "email" ? "Sending..." : "Send test email"}
          </button>
        </div>
      </div>
    </form>
  );
}
