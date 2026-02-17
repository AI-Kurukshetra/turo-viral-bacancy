import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function getAdminMetrics() {
  const supabase = createServerSupabaseClient();

  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const thirtyDaysAgo = new Date(start.getTime() - 29 * 86400000);

  const { data: bookings } = await supabase
    .from("bookings")
    .select("id, total_cents, created_at")
    .gte("created_at", thirtyDaysAgo.toISOString());

  const revenue = (bookings ?? []).reduce((sum, booking) => sum + booking.total_cents, 0);

  const dailyRevenueMap = new Map<string, number>();
  (bookings ?? []).forEach((booking) => {
    const date = new Date(booking.created_at);
    const key = date.toISOString().slice(0, 10);
    dailyRevenueMap.set(key, (dailyRevenueMap.get(key) ?? 0) + booking.total_cents);
  });

  const dailyRevenue = Array.from(dailyRevenueMap.entries()).map(([date, total]) => ({
    date,
    total
  }));

  const { data: pendingPayouts } = await supabase
    .from("payouts")
    .select("amount_cents")
    .eq("status", "pending");

  const payoutsPending = (pendingPayouts ?? []).reduce((sum, row) => sum + row.amount_cents, 0);

  const { data: searchEvents } = await supabase
    .from("analytics_events")
    .select("id")
    .eq("event_type", "search");

  const { data: bookingEvents } = await supabase
    .from("analytics_events")
    .select("id")
    .eq("event_type", "booking");

  const conversion = bookingEvents && searchEvents && searchEvents.length > 0
    ? (bookingEvents.length / searchEvents.length) * 100
    : 0;

  return {
    revenue,
    payoutsPending,
    conversion,
    dailyRevenue
  };
}
