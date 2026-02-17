import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const supabase = createServerSupabaseClient();
  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const bookingId = String(formData.get("bookingId") ?? "");
  const rating = Number(formData.get("rating"));
  const comment = String(formData.get("comment") ?? "");

  if (!bookingId || Number.isNaN(rating)) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const { data: booking } = await supabase
    .from("bookings")
    .select("id, renter_id, host_id, status")
    .eq("id", bookingId)
    .single();

  if (!booking || booking.status !== "completed") {
    return NextResponse.json({ error: "Booking not completed" }, { status: 400 });
  }

  const revieweeId = authData.user.id === booking.renter_id ? booking.host_id : booking.renter_id;

  const { error } = await supabase.from("reviews").insert({
    booking_id: bookingId,
    reviewer_id: authData.user.id,
    reviewee_id: revieweeId,
    rating,
    comment
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
