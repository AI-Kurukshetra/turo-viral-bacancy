import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function getHostProfile(hostId: string) {
  const supabase = createServerSupabaseClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, avatar_url")
    .eq("id", hostId)
    .single();

  if (error) {
    return null;
  }

  const { data: vehicles } = await supabase
    .from("vehicles")
    .select("id")
    .eq("host_id", hostId);

  const { data: reviews } = await supabase
    .from("reviews")
    .select("rating")
    .eq("reviewee_id", hostId);

  const avgRating = reviews && reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : null;

  return {
    ...data,
    listingCount: vehicles?.length ?? 0,
    avgRating
  };
}

export async function getHostReviews(hostId: string) {
  const supabase = createServerSupabaseClient();

  const { data, error } = await supabase
    .from("reviews")
    .select("id, rating, comment, created_at, reviewer_id, reviewer:profiles(full_name, avatar_url)")
    .eq("reviewee_id", hostId)
    .order("created_at", { ascending: false })
    .limit(10);

  if (error) {
    return [];
  }

  return data ?? [];
}

export async function getHostVehicles(hostId: string) {
  const supabase = createServerSupabaseClient();

  const { data, error } = await supabase
    .from("vehicles")
    .select("id, title, location_city, location_state")
    .eq("host_id", hostId)
    .eq("status", "active")
    .order("created_at", { ascending: false });

  if (error) {
    return [];
  }

  return data ?? [];
}
