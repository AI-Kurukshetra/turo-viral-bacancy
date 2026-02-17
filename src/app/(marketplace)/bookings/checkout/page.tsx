"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import StatusBanner from "@/components/StatusBanner";

export default function CheckoutPage() {
  const params = useSearchParams();
  const vehicleId = params.get("vehicleId") ?? "";
  const startAt = params.get("startAt") ?? "";
  const endAt = params.get("endAt") ?? "";
  const policyId = params.get("policyId") ?? "";
  const supabase = useMemo(() => createClient(), []);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");

  const formatDateTime = (value: string) => {
    if (!value) return "Select Date";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return value;
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit"
    }).format(parsed);
  };

  const vehicleLabel = useMemo(() => {
    if (!vehicleId) return "Select a vehicle";
    return `Vehicle ${vehicleId.slice(0, 8).toUpperCase()}`;
  }, [vehicleId]);

  const startLabel = useMemo(() => formatDateTime(startAt), [startAt]);
  const endLabel = useMemo(() => formatDateTime(endAt), [endAt]);

  const handleCheckout = async () => {
    setLoading(true);
    setMessage(null);

    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) {
      setMessage("Please sign in to continue.");
      setMessageType("error");
      setLoading(false);
      return;
    }

    if (!vehicleId || !startAt || !endAt) {
      setMessage("Select a vehicle and dates to continue.");
      setMessageType("info");
      setLoading(false);
      return;
    }

    const response = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        vehicleId,
        startAt,
        endAt,
        policyId,
        successUrl: `${window.location.origin}/bookings/success`,
        cancelUrl: `${window.location.origin}/bookings/checkout?vehicleId=${vehicleId}`
      })
    });

    const data = await response.json();
    if (data?.url) {
      setMessage("Redirecting to secure checkout...");
      setMessageType("success");
      window.location.href = data.url;
    } else {
      setMessage(data?.error ?? "Something went wrong.");
      setMessageType("error");
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-breeze-50 px-6 py-12">
      <div className="mx-auto w-full max-w-5xl">
        <header className="rounded-3xl border border-breeze-200 bg-white p-6 shadow-sm shadow-breeze-200/40">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ember-600">
                Checkout
              </p>
              <h1 className="mt-3 text-3xl font-semibold text-ink-900">Confirm your trip</h1>
              <p className="mt-2 text-sm text-ink-700">
                Review your details and pay securely with Stripe.
              </p>
            </div>
            <div className="rounded-2xl border border-breeze-200 bg-breeze-50 px-4 py-3 text-xs font-semibold uppercase tracking-[0.24em] text-ink-600">
              Instant Book
            </div>
          </div>
          <div className="mt-6 grid gap-3 text-sm text-ink-700 md:grid-cols-3">
            <div className="rounded-2xl border border-breeze-200 bg-breeze-50 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-breeze-400">
                Vehicle
              </p>
              <p className="mt-2 font-semibold text-ink-900">{vehicleLabel}</p>
            </div>
            <div className="rounded-2xl border border-breeze-200 bg-breeze-50 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-breeze-400">
                Start
              </p>
                <p className="mt-2 font-semibold text-ink-900">{startLabel}</p>
            </div>
            <div className="rounded-2xl border border-breeze-200 bg-breeze-50 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-breeze-400">
                End
              </p>
                <p className="mt-2 font-semibold text-ink-900">{endLabel}</p>
            </div>
          </div>
        </header>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="rounded-3xl border border-breeze-200 bg-white p-6 shadow-sm shadow-breeze-200/40">
            <h2 className="text-lg font-semibold text-ink-900">Trip details</h2>
            <p className="mt-2 text-sm text-ink-600">Confirm the booking you are about to pay for.</p>
            <div className="mt-5 grid gap-4 text-sm text-ink-700">
              <div className="rounded-2xl border border-breeze-200 bg-breeze-50 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-breeze-400">
                    Pickup window
                  </p>
                  <span className="rounded-full border border-breeze-200 bg-white px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-ink-600">
                    Instant
                  </span>
                </div>
                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ink-500">
                      Start
                    </p>
                    <p className="mt-2 text-sm font-semibold text-ink-900">{startLabel}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ink-500">
                      End
                    </p>
                    <p className="mt-2 text-sm font-semibold text-ink-900">{endLabel}</p>
                  </div>
                </div>
              </div>
              <div className="rounded-2xl border border-breeze-200 bg-breeze-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-breeze-400">
                  Vehicle
                </p>
                <p className="mt-2 text-sm font-semibold text-ink-900">{vehicleLabel}</p>
              </div>
              <div className="rounded-2xl border border-breeze-200 bg-breeze-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-breeze-400">
                  Policy
                </p>
                <p className="mt-2 text-sm font-semibold text-ink-900">
                  {policyId ? `Plan ${policyId}` : "Non-Refundable"}
                </p>
                <p className="mt-2 text-xs text-ink-500">
                  All RideGrid policies are non-cancellable and non-refundable.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-breeze-200 bg-white p-6 shadow-sm shadow-breeze-200/40">
            <h2 className="text-lg font-semibold text-ink-900">Payment summary</h2>
            <StatusBanner message={message} type={messageType} />
            <div className="mt-4 flex flex-col gap-3 text-sm text-ink-700">
              <div className="flex justify-between">
                <span>Trip subtotal</span>
                <span className="text-ink-600">Calculated at checkout</span>
              </div>
              <div className="flex justify-between">
                <span>Service fee</span>
                <span className="text-ink-600">Calculated at checkout</span>
              </div>
              <div className="flex justify-between border-t border-breeze-200 pt-3 font-semibold text-ink-900">
                <span>Total</span>
                <span>Calculated at checkout</span>
              </div>
            </div>
            <button
              onClick={handleCheckout}
              disabled={loading || !vehicleId || !startAt || !endAt}
              className="mt-6 w-full rounded-2xl bg-ink-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-ink-800 disabled:cursor-not-allowed disabled:bg-ink-300"
            >
              {loading ? "Redirecting..." : "Pay with Stripe"}
            </button>
            <p className="mt-3 text-xs text-ink-500">
              You will be redirected to Stripe’s secure checkout to complete payment.
            </p>
            <div className="mt-5 rounded-2xl border border-breeze-200 bg-breeze-50 px-4 py-3 text-xs text-ink-600">
              Final totals and taxes will be shown before you confirm payment in Stripe.
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
