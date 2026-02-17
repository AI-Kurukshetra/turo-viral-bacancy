"use client";

import { useState } from "react";
import StatusBanner from "@/components/StatusBanner";

export default function PayoutOnboardClient() {
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");
  const [loading, setLoading] = useState(false);

  const handleComplete = async () => {
    setLoading(true);
    setMessage(null);

    const response = await fetch("/api/payouts/complete", { method: "POST" });
    const data = await response.json();

    if (data?.success) {
      setMessage("Payouts connected. Return to settings to view status.");
      setMessageType("success");
    } else {
      setMessage(data?.error ?? "Unable to complete onboarding.");
      setMessageType("error");
    }

    setLoading(false);
  };

  return (
    <section className="rounded-3xl border border-breeze-200 bg-white p-6">
      <StatusBanner message={message} type={messageType} />
      <div className="grid gap-4 text-sm text-ink-700">
        <div className="rounded-2xl border border-breeze-200 p-4">
          <p className="font-semibold text-ink-900">Step 1: Verify business</p>
          <p className="mt-1 text-xs text-ink-500">Confirm the legal entity and tax details.</p>
        </div>
        <div className="rounded-2xl border border-breeze-200 p-4">
          <p className="font-semibold text-ink-900">Step 2: Add bank details</p>
          <p className="mt-1 text-xs text-ink-500">Set a destination for host payouts.</p>
        </div>
        <div className="rounded-2xl border border-breeze-200 p-4">
          <p className="font-semibold text-ink-900">Step 3: Complete verification</p>
          <p className="mt-1 text-xs text-ink-500">Stripe reviews and activates payouts.</p>
        </div>
      </div>
      <button
        type="button"
        onClick={handleComplete}
        disabled={loading}
        className="mt-6 rounded-2xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white"
      >
        {loading ? "Completing..." : "Complete onboarding (test)"}
      </button>
    </section>
  );
}
