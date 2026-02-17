import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function getHostMetrics(hostId: string) {
  const supabase = createServerSupabaseClient();

  const { data: bookings } = await supabase
    .from("bookings")
    .select("id, total_cents, start_at, end_at, status, vehicle_id")
    .eq("host_id", hostId);

  const completed = (bookings ?? []).filter((b) => b.status === "completed");
  const revenue = completed.reduce((sum, b) => sum + b.total_cents, 0);

  const { data: vehicles } = await supabase
    .from("vehicles")
    .select("id, daily_rate_cents")
    .eq("host_id", hostId);

  const totalVehicles = vehicles?.length ?? 0;
  const totalBookings = bookings?.length ?? 0;

  const utilizationDays = (bookings ?? []).reduce((sum, b) => {
    const start = new Date(b.start_at).getTime();
    const end = new Date(b.end_at).getTime();
    return sum + Math.max(1, Math.ceil((end - start) / 86400000));
  }, 0);

  return {
    revenue,
    totalVehicles,
    totalBookings,
    utilizationDays
  };
}
