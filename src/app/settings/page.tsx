import { requireUser } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import PasswordForm from "@/components/PasswordForm";
import VerificationForm from "@/components/VerificationForm";
import PreferencesForm from "@/components/PreferencesForm";
import PayoutSetupForm from "@/components/PayoutSetupForm";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function SettingsPage() {
  const profile = await requireUser();
  const supabase = createServerSupabaseClient();

  const { data: authData } = await supabase.auth.getUser();

  const { data } = await supabase
    .from("profiles")
    .select("role, created_at, full_name, phone")
    .eq("id", profile.id)
    .single();

  const { data: verification } = await supabase
    .from("verifications")
    .select("license_number, verified, document_path, status, review_notes")
    .eq("user_id", profile.id)
    .maybeSingle();

  const { data: preferences } = await supabase
    .from("profile_settings")
    .select("notify_email, notify_trip, marketing_opt_in")
    .eq("user_id", profile.id)
    .maybeSingle();

  const { data: payoutMethod } = await supabase
    .from("payout_methods")
    .select("provider, status, external_id, last4")
    .eq("user_id", profile.id)
    .maybeSingle();

  const { data: payouts } = await supabase
    .from("payouts")
    .select("amount_cents, status")
    .eq("host_id", profile.id);

  const payoutPaid = (payouts ?? [])
    .filter((row) => row.status === "paid")
    .reduce((sum, row) => sum + row.amount_cents, 0);
  const payoutPending = (payouts ?? [])
    .filter((row) => row.status !== "paid")
    .reduce((sum, row) => sum + row.amount_cents, 0);

  return (
    <main className="min-h-screen bg-breeze-50 px-6 py-12">
      <div className="mx-auto w-full max-w-4xl space-y-6">
        <header>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ember-600">
            Settings
          </p>
          <h1 className="text-3xl font-semibold text-ink-900">Account settings</h1>
        </header>

        <section className="rounded-3xl border border-breeze-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-ink-900">Account</h2>
          <div className="mt-3 grid gap-2 text-sm text-ink-700">
            <div>Signed in as: {authData.user?.email ?? "—"}</div>
            <div>Role: {data?.role ?? "renter"}</div>
            <div>Member since: {data?.created_at ? new Date(data.created_at).toLocaleDateString() : "—"}</div>
          </div>
        </section>

        <section className="rounded-3xl border border-breeze-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-ink-900">Preferences</h2>
          <div className="mt-3 grid gap-2 text-sm text-ink-700">
            <div>Display name: {data?.full_name ?? "—"}</div>
            <div>Phone: {data?.phone ?? "—"}</div>
          </div>
        </section>

        <section className="rounded-3xl border border-breeze-200 bg-white p-6">
          <VerificationForm
            licenseNumber={verification?.license_number ?? ""}
            verified={verification?.verified ?? false}
            documentPath={verification?.document_path ?? null}
            status={verification?.status ?? "pending"}
            reviewNotes={verification?.review_notes ?? null}
          />
        </section>

        <section className="rounded-3xl border border-breeze-200 bg-white p-6">
          <PreferencesForm
            notifyEmail={preferences?.notify_email ?? true}
            notifyTrip={preferences?.notify_trip ?? true}
            marketingOptIn={preferences?.marketing_opt_in ?? false}
          />
        </section>

        <section className="rounded-3xl border border-breeze-200 bg-white p-6">
          <PayoutSetupForm
            provider={payoutMethod?.provider ?? null}
            status={payoutMethod?.status ?? null}
            externalId={payoutMethod?.external_id ?? null}
            last4={payoutMethod?.last4 ?? null}
            payoutPaidCents={payoutPaid}
            payoutPendingCents={payoutPending}
          />
        </section>

        <PasswordForm />
      </div>
    </main>
  );
}
