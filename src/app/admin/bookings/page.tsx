import { requireAdmin } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function AdminBookingsPage({
  searchParams
}: {
  searchParams?: { start?: string; end?: string };
}) {
  await requireAdmin();
  const supabase = createServerSupabaseClient();

  const start = searchParams?.start ?? "";
  const end = searchParams?.end ?? "";

  let query = supabase
    .from("bookings")
    .select("id, start_at, end_at, status, total_cents, renter_id")
    .order("created_at", { ascending: false })
    .limit(50);

  if (start) {
    query = query.gte("end_at", `${start}T00:00:00.000Z`);
  }
  if (end) {
    query = query.lte("start_at", `${end}T23:59:59.999Z`);
  }

  const { data: bookings } = await query;

  const renterIds = Array.from(
    new Set((bookings ?? []).map((booking) => booking.renter_id).filter(Boolean))
  );
  const { data: renters } = renterIds.length
    ? await supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", renterIds)
    : { data: [] };
  const renterMap = new Map((renters ?? []).map((renter) => [renter.id, renter.full_name]));

  return (
    <main className="min-h-screen bg-ink-950 px-6 py-12 text-white">
      <div className="mx-auto w-full max-w-6xl">
        <header className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/60">
            Bookings
          </p>
          <h1 className="text-3xl font-semibold">Latest trips</h1>
          <p className="mt-2 text-sm text-white/60">Most recent 50 bookings.</p>
        </header>

        <form className="mb-6 flex flex-wrap items-end gap-4 rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold uppercase tracking-[0.3em] text-white/60">
              Start date
            </label>
            <input
              type="date"
              name="start"
              defaultValue={start}
              className="rounded-2xl border border-white/10 bg-white/10 px-4 py-2 text-sm text-white"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold uppercase tracking-[0.3em] text-white/60">
              End date
            </label>
            <input
              type="date"
              name="end"
              defaultValue={end}
              className="rounded-2xl border border-white/10 bg-white/10 px-4 py-2 text-sm text-white"
            />
          </div>
          <button
            type="submit"
            className="rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-ink-900"
          >
            Apply filters
          </button>
          <a
            href="/admin/bookings"
            className="rounded-2xl border border-white/30 px-4 py-2 text-sm font-semibold text-white/80"
          >
            Reset
          </a>
        </form>

        <div className="grid gap-4">
          {bookings && bookings.length > 0 ? (
            bookings.map((booking) => (
              <div key={booking.id} className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {renterMap.get(booking.renter_id) ?? "Renter"}
                    </p>
                    <p className="text-xs text-white/60">
                      {new Date(booking.start_at).toLocaleDateString()} →{" "}
                      {new Date(booking.end_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-white">
                      ${(booking.total_cents / 100).toFixed(2)}
                    </p>
                    <p className="text-xs uppercase tracking-[0.2em] text-white/60">
                      {booking.status}
                    </p>
                  </div>
                </div>
                <p className="mt-2 text-xs text-white/50">
                  Booking ID {booking.id.slice(0, 8).toUpperCase()}
                </p>
              </div>
            ))
          ) : (
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-sm text-white/70">
              No bookings yet.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
