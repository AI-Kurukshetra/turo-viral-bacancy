import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function BookingHistoryPage() {
  const profile = await requireUser();
  const supabase = createServerSupabaseClient();

  const { data: bookings } = await supabase
    .from("bookings")
    .select("id, status, start_at, end_at, total_cents, vehicles(title, host_id)")
    .eq("renter_id", profile.id)
    .order("created_at", { ascending: false });

  const hostIds = Array.from(
    new Set(
      (bookings ?? [])
        .map((booking) => (booking.vehicles as { host_id?: string } | null)?.host_id)
        .filter(Boolean) as string[]
    )
  );
  const { data: hosts } = hostIds.length
    ? await supabase
        .from("profiles")
        .select("id, full_name, avatar_url")
        .in("id", hostIds)
    : { data: [] };

  const hostMap = new Map((hosts ?? []).map((host) => [host.id, host]));
  const fallbackAvatar = "/avatars/default-avatar.svg";

  const formatStatus = (status: string) =>
    status
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/^\w/, (char) => char.toUpperCase());

  const getTone = (start: string, end: string, status: string) => {
    if (status === "cancelled" || status === "declined") return "cancelled";
    const now = new Date();
    const startDate = new Date(start);
    const endDate = new Date(end);
    if (now < startDate) return "upcoming";
    if (now > endDate) return "completed";
    return "ongoing";
  };

  return (
    <main className="min-h-screen bg-breeze-50 px-6 py-12">
      <div className="mx-auto w-full max-w-5xl">
        <header className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ember-600">
            Your trips
          </p>
          <h1 className="text-3xl font-semibold text-ink-900">Booking history</h1>
        </header>

        <div className="grid gap-4">
          {bookings && bookings.length > 0 ? (
            bookings.map((booking) => (
              <Link
                key={booking.id}
                href={`/bookings/${booking.id}`}
                className="rounded-3xl border border-breeze-200 bg-white p-5"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 overflow-hidden rounded-full border border-breeze-200 bg-breeze-50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={hostMap.get((booking.vehicles as { host_id?: string } | null)?.host_id ?? "")?.avatar_url ?? fallbackAvatar}
                      alt="Host"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-ink-900">
                      {(booking.vehicles as { title?: string } | null)?.title ?? "Trip"}
                    </div>
                    <div className="text-xs text-ink-500">
                      {hostMap.get((booking.vehicles as { host_id?: string } | null)?.host_id ?? "")?.full_name ?? "Host"}
                    </div>
                  </div>
                </div>
                <div className="mt-2 text-xs text-ink-600">
                  {new Date(booking.start_at).toLocaleDateString()} → {new Date(booking.end_at).toLocaleDateString()}
                </div>
                <div className="mt-3 text-xs font-semibold text-ink-900">
                  ${(booking.total_cents / 100).toFixed(2)}
                  <span
                    className={`ml-2 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                      getTone(booking.start_at, booking.end_at, booking.status) === "upcoming"
                        ? "border-amber-200 bg-amber-100 text-amber-800"
                        : getTone(booking.start_at, booking.end_at, booking.status) === "ongoing"
                          ? "border-sky-200 bg-sky-100 text-sky-800"
                          : getTone(booking.start_at, booking.end_at, booking.status) === "cancelled"
                            ? "border-rose-200 bg-rose-100 text-rose-800"
                            : "border-emerald-200 bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {formatStatus(booking.status)}
                  </span>
                </div>
              </Link>
            ))
          ) : (
            <div className="rounded-3xl border border-breeze-200 bg-white p-6 text-sm text-ink-700">
              No bookings yet.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
