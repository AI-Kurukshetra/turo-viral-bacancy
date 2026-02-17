import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { stripe } from "@/lib/stripe";
import { isValidDateRange, parseDate } from "@/lib/booking-validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const supabase = createServerSupabaseClient();
  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = await request.json();
  const {
    vehicleId,
    startAt,
    endAt,
    policyId,
    successUrl,
    cancelUrl
  } = payload ?? {};

  if (!vehicleId || !startAt || !endAt || !successUrl || !cancelUrl) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("id, host_id, daily_rate_cents")
    .eq("id", vehicleId)
    .single();

  if (!vehicle) {
    return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
  }

  if (!isValidDateRange(startAt, endAt)) {
    return NextResponse.json({ error: "Minimum booking is 1 hour" }, { status: 400 });
  }

  const startDate = parseDate(startAt);
  const endDate = parseDate(endAt);
  if (!startDate || !endDate) {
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
    return NextResponse.json({ error: "Vehicle is unavailable for selected dates" }, { status: 409 });
  }

  const { data: overlappingBlocks } = await supabase
    .from("availability_blocks")
    .select("id")
    .eq("vehicle_id", vehicleId)
    .lt("start_at", endAt)
    .gt("end_at", startAt)
    .limit(1);

  if (overlappingBlocks && overlappingBlocks.length > 0) {
    return NextResponse.json({ error: "Vehicle is blocked for selected dates" }, { status: 409 });
  }

  const { data: policy } = policyId
    ? await supabase
        .from("booking_policies")
        .select("id, price_multiplier")
        .eq("id", policyId)
        .single()
    : { data: null };

  const multiplier = policy?.price_multiplier ?? 1;

  const days = Math.max(1, Math.ceil((endDate.getTime() - startDate.getTime()) / 86400000));
  const baseSubtotal = vehicle.daily_rate_cents * days;
  const coverageFee = Math.round(baseSubtotal * (multiplier - 1));
  const subtotalCents = baseSubtotal + coverageFee;
  const serviceFeeCents = Math.round(subtotalCents * 0.08);
  const totalCents = subtotalCents + serviceFeeCents;

  const { data: booking, error } = await supabase
    .from("bookings")
    .insert({
      renter_id: authData.user.id,
      host_id: vehicle.host_id,
      vehicle_id: vehicle.id,
      policy_id: policy?.id ?? null,
      status: "approved",
      start_at: startAt,
      end_at: endAt,
      subtotal_cents: subtotalCents,
      service_fee_cents: serviceFeeCents,
      total_cents: totalCents
    })
    .select("id")
    .single();

  if (error || !booking) {
    return NextResponse.json({ error: error?.message ?? "Booking failed" }, { status: 400 });
  }

  await supabase.from("analytics_events").insert({
    event_type: "booking",
    metadata: { bookingId: booking.id, vehicleId }
  });

  const { data: existingConversation } = await supabase
    .from("conversations")
    .select("id")
    .eq("booking_id", booking.id)
    .single();

  if (!existingConversation) {
    await supabase.from("conversations").insert({
      booking_id: booking.id,
      host_id: vehicle.host_id,
      renter_id: authData.user.id
    });
  }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "usd",
          unit_amount: totalCents,
          product_data: {
            name: "RideGrid booking",
            description: `Booking ${booking.id}`
          }
        },
        quantity: 1
      }
    ],
    metadata: {
      bookingId: booking.id
    },
    success_url: `${successUrl}?bookingId=${booking.id}`,
    cancel_url: cancelUrl
  });

  return NextResponse.json({ url: session.url, bookingId: booking.id });
}
