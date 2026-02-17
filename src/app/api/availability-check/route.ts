import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isValidDateRange } from "@/lib/booking-validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const supabase = createServerSupabaseClient();

  const payload = await request.json();
  const { vehicleId, startAt, endAt } = payload ?? {};

  if (!vehicleId || !startAt || !endAt) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  if (!isValidDateRange(startAt, endAt)) {
    return NextResponse.json({ error: "Invalid date range" }, { status: 400 });
  }

  const { data: overlappingBookings } = await supabase
    .from("bookings")
    .select("id")
    .eq("vehicle_id", vehicleId)
    .in("status", ["approved", "active", "completed"])
    .lt("start_at", endAt)
    .gt("end_at", startAt)
    .limit(1);

  if (overlappingBookings && overlappingBookings.length > 0) {
    return NextResponse.json({ available: false, reason: "Booked for selected dates" });
  }

  const { data: overlappingBlocks } = await supabase
    .from("availability_blocks")
    .select("id")
    .eq("vehicle_id", vehicleId)
    .lt("start_at", endAt)
    .gt("end_at", startAt)
    .limit(1);

  if (overlappingBlocks && overlappingBlocks.length > 0) {
    return NextResponse.json({ available: false, reason: "Blocked by host" });
  }

  return NextResponse.json({ available: true });
}
