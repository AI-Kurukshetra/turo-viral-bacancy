"use client";

import { useState } from "react";
import StatusBanner from "@/components/StatusBanner";

type Props = {
  provider: string | null;
  status: string | null;
  externalId: string | null;
  last4: string | null;
  payoutPaidCents: number;
  payoutPendingCents: number;
};

export default function PayoutSetupForm({
  provider,
  status,
  externalId,
  last4,
  payoutPaidCents,
  payoutPendingCents
}: Props) {
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");
  const [loading, setLoading] = useState(false);

  const handleSetup = async () => {
    setLoading(true);
    setMessage(null);

    const response = await fetch("/api/payouts/onboard", { method: "POST" });
    const data = await response.json();

    if (data?.success) {
      if (data?.url) {
        window.location.href = data.url;
        return;
      }
      setMessage(data.message ?? "Payout setup initiated.");
      setMessageType("success");
    } else {
      setMessage(data?.error ?? "Unable to start payout setup.");
      setMessageType("error");
    }

    setLoading(false);
  };

  return (
    <div className="grid gap-4">
      <div>
        <h2 className="text-lg font-semibold text-ink-900">Billing & payouts</h2>
        <p className="text-sm text-ink-600">Track earnings and set up payouts for hosted trips.</p>
      </div>

      <StatusBanner message={message} type={messageType} />

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-breeze-200 bg-breeze-50 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">Paid out</p>
          <p className="mt-2 text-2xl font-semibold text-ink-900">
            ${(payoutPaidCents / 100).toFixed(0)}
          </p>
        </div>
        <div className="rounded-2xl border border-breeze-200 bg-breeze-50 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">Pending</p>
          <p className="mt-2 text-2xl font-semibold text-ink-900">
            ${(payoutPendingCents / 100).toFixed(0)}
          </p>
        </div>
        <div className="rounded-2xl border border-breeze-200 bg-breeze-50 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">Payout method</p>
          <p className="mt-2 text-sm font-semibold text-ink-900">
            {provider ? `${provider}${last4 ? ` •••• ${last4}` : ""}` : "Not connected"}
          </p>
          <p className="text-xs text-ink-500">{status ?? "No payout method configured."}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-breeze-200 p-4 text-sm text-ink-700">
        <p className="font-semibold text-ink-900">Stripe test mode</p>
        <p className="mt-1 text-xs text-ink-500">
          This creates a placeholder payout method and readies the flow for Stripe Connect integration.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleSetup}
            disabled={loading}
            className="rounded-2xl bg-ink-900 px-4 py-2 text-xs font-semibold text-white"
          >
            {loading ? "Starting..." : status === "connected" ? "Manage Stripe setup" : "Start Stripe setup (test)"}
          </button>
          {externalId ? <span className="text-xs text-ink-500">Reference: {externalId}</span> : null}
        </div>
      </div>
    </div>
  );
}
