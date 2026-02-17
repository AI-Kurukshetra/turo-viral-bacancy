import { requireAdmin } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function AdminPayoutsPage() {
  await requireAdmin();
  const supabase = createServerSupabaseClient();

  const { data: payouts } = await supabase
    .from("payouts")
    .select("id, amount_cents, status, created_at, host_id")
    .order("created_at", { ascending: false })
    .limit(50);

  const hostIds = Array.from(
    new Set((payouts ?? []).map((payout) => payout.host_id).filter(Boolean))
  );
  const { data: hosts } = hostIds.length
    ? await supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", hostIds)
    : { data: [] };
  const hostMap = new Map((hosts ?? []).map((host) => [host.id, host.full_name]));

  return (
    <main className="min-h-screen bg-ink-950 px-6 py-12 text-white">
      <div className="mx-auto w-full max-w-6xl">
        <header className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/60">
            Payouts
          </p>
          <h1 className="text-3xl font-semibold">Payout operations</h1>
          <p className="mt-2 text-sm text-white/60">Most recent 50 payouts.</p>
        </header>

        <div className="grid gap-4">
          {payouts && payouts.length > 0 ? (
            payouts.map((payout) => (
              <div key={payout.id} className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {hostMap.get(payout.host_id) ?? "Host"}
                    </p>
                    <p className="text-xs text-white/60">
                      {new Date(payout.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-white">
                      ${(payout.amount_cents / 100).toFixed(2)}
                    </p>
                    <p className="text-xs uppercase tracking-[0.2em] text-white/60">
                      {payout.status}
                    </p>
                  </div>
                </div>
                <p className="mt-2 text-xs text-white/50">
                  Payout ID {payout.id.slice(0, 8).toUpperCase()}
                </p>
              </div>
            ))
          ) : (
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-sm text-white/70">
              No payouts yet.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
