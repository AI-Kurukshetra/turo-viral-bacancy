import PayoutOnboardClient from "@/components/PayoutOnboardClient";

export default function PayoutOnboardPage() {
  return (
    <main className="min-h-screen bg-breeze-50 px-6 py-12">
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <header>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ember-600">
            Stripe Connect
          </p>
          <h1 className="text-3xl font-semibold text-ink-900">Complete payout onboarding</h1>
          <p className="mt-2 text-sm text-ink-600">
            This is a test flow that simulates Stripe Connect onboarding. Once completed, payouts will show as
            connected.
          </p>
        </header>

        <PayoutOnboardClient />
      </div>
    </main>
  );
}
