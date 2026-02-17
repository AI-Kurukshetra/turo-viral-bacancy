import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function getBookingById(id: string) {
  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase
    .from("bookings")
    .select(
      "id, status, start_at, end_at, total_cents, vehicle_id, vehicles(title, location_city, location_state), conversations(id)"
    )
    .eq("id", id)
    .single();

  if (error) {
    return null;
  }

  return data;
}

export async function getPolicies() {
  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase
    .from("booking_policies")
    .select("id, tier, name, description, price_multiplier")
    .order("price_multiplier", { ascending: true });

  if (error) {
    return [];
  }

  return data ?? [];
}
