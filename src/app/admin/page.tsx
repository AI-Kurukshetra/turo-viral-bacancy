import { getAdminMetrics } from "@/lib/admin-metrics";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import VerificationQueue from "@/components/admin/VerificationQueue";
import { requireAdmin } from "@/lib/auth";

export default async function AdminPage() {
  await requireAdmin();
  const metrics = await getAdminMetrics();
  const supabase = createServerSupabaseClient();

  const { data: verifications } = await supabase
    .from("verifications")
    .select(
      "id, user_id, license_number, status, document_path, created_at, profiles:profiles (full_name, phone)"
    )
    .eq("status", "pending");

  const queue = await Promise.all(
    (verifications ?? []).map(async (item) => {
      let documentUrl: string | null = null;
      if (item.document_path) {
        const { data } = await supabase.storage
          .from("verification-docs")
          .createSignedUrl(item.document_path, 3600);
        documentUrl = data?.signedUrl ?? null;
      }
      const profile = Array.isArray(item.profiles) ? item.profiles[0] : item.profiles;
      return {
        id: item.id,
        userId: item.user_id,
        name: profile?.full_name ?? "Unnamed host",
        phone: profile?.phone ?? null,
        licenseNumber: item.license_number,
        createdAt: item.created_at,
        documentUrl,
        status: item.status
      };
    })
  );

  const revenue = Number.isFinite(metrics.revenue) ? metrics.revenue : 0;
  const payoutsPending = Number.isFinite(metrics.payoutsPending) ? metrics.payoutsPending : 0;
  const conversion = Number.isFinite(metrics.conversion) ? metrics.conversion : 0;
  const avgDaily =
    metrics.dailyRevenue.length > 0 ? revenue / metrics.dailyRevenue.length : 0;

  return (
    <main className="min-h-screen bg-ink-950 px-6 py-12 text-white">
      <div className="mx-auto w-full max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/60">
              Admin control
            </p>
            <h1 className="text-3xl font-semibold">Command center</h1>
            <p className="mt-2 text-sm text-white/60">
              Revenue, conversion, and verification operations.
            </p>
          </div>
          <div className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/70">
            Secure admin
          </div>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/60">
              Revenue (30d)
            </p>
            <h2 className="mt-4 text-3xl font-semibold">
              ${(revenue / 100).toFixed(0)}
            </h2>
            <p className="text-sm text-white/60">Gross booking revenue</p>
          </section>
          <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/60">
              Conversion
            </p>
            <h2 className="mt-4 text-3xl font-semibold">
              {conversion.toFixed(1)}%
            </h2>
            <p className="text-sm text-white/60">Search to booking</p>
          </section>
          <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/60">
              Daily revenue (avg)
            </p>
            <h2 className="mt-4 text-3xl font-semibold">
              ${(avgDaily / 100).toFixed(0)}
            </h2>
            <p className="text-sm text-white/60">Last 30 days</p>
          </section>
          <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/60">
              Payouts pending
            </p>
            <h2 className="mt-4 text-3xl font-semibold">
              ${(payoutsPending / 100).toFixed(0)}
            </h2>
            <p className="text-sm text-white/60">Unprocessed host payouts</p>
          </section>
        </div>

        <section className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-semibold">Daily revenue</h2>
          <div className="mt-4 grid gap-2 text-sm text-white/70">
            {metrics.dailyRevenue.length === 0 ? (
              <p>No bookings yet.</p>
            ) : (
              metrics.dailyRevenue.map((row) => (
                <div key={row.date} className="flex items-center justify-between">
                  <span>{row.date}</span>
                  <span>${(row.total / 100).toFixed(0)}</span>
                </div>
              ))
            )}
          </div>
        </section>

        <div className="mt-6">
          <VerificationQueue items={queue} />
        </div>
      </div>
    </main>
  );
}
