import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function getVehicleReviews(vehicleId: string) {
  const supabase = createServerSupabaseClient();

  const { data, error } = await supabase
    .from("reviews")
    .select("id, rating, comment, created_at, booking_id, bookings(vehicle_id), reviewer:profiles(full_name, avatar_url)")
    .eq("bookings.vehicle_id", vehicleId)
    .order("created_at", { ascending: false })
    .limit(8);

  if (error) {
    return [];
  }

  return data ?? [];
}

export async function getVehicleReviewSummaries(vehicleIds: string[]) {
  if (vehicleIds.length === 0) {
    return new Map<string, { avg: number; count: number }>();
  }

  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase
    .from("vehicle_rating_summary")
    .select("vehicle_id, avg_rating, rating_count")
    .in("vehicle_id", vehicleIds);

  if (error || !data) {
    return new Map<string, { avg: number; count: number }>();
  }

  const summary = new Map<string, { avg: number; count: number }>();
  data.forEach((row) => {
    summary.set(row.vehicle_id, { avg: row.avg_rating, count: row.rating_count });
  });

  return summary;
}
