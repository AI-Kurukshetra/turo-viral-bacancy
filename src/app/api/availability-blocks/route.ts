import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const supabase = createServerSupabaseClient();
  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = await request.json();
  const { vehicleId, startAt, endAt, reason } = payload ?? {};

  if (!vehicleId || !startAt || !endAt) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const startDate = new Date(startAt);
  const endDate = new Date(endAt);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()) || startDate >= endDate) {
    return NextResponse.json({ error: "Invalid date range" }, { status: 400 });
  }
  if (endDate.getTime() - startDate.getTime() < 60 * 60 * 1000) {
    return NextResponse.json({ error: "Blocks must be at least 1 hour" }, { status: 400 });
  }

  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("id, host_id")
    .eq("id", vehicleId)
    .single();

  if (!vehicle || vehicle.host_id !== authData.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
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
    return NextResponse.json({ error: "Block overlaps an existing booking" }, { status: 409 });
  }

  const { data: overlappingBlocks } = await supabase
    .from("availability_blocks")
    .select("id")
    .eq("vehicle_id", vehicleId)
    .lt("start_at", endAt)
    .gt("end_at", startAt)
    .limit(1);

  if (overlappingBlocks && overlappingBlocks.length > 0) {
    return NextResponse.json({ error: "Block overlaps an existing block" }, { status: 409 });
  }

  const { data, error } = await supabase
    .from("availability_blocks")
    .insert({
      vehicle_id: vehicleId,
      start_at: startAt,
      end_at: endAt,
      reason: reason ?? null
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ id: data.id });
}

export async function PATCH(request: Request) {
  const supabase = createServerSupabaseClient();
  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = await request.json();
  const { blockId, vehicleId, startAt, endAt, reason } = payload ?? {};

  if (!blockId || !vehicleId || !startAt || !endAt) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const startDate = new Date(startAt);
  const endDate = new Date(endAt);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()) || startDate >= endDate) {
    return NextResponse.json({ error: "Invalid date range" }, { status: 400 });
  }
  if (endDate.getTime() - startDate.getTime() < 60 * 60 * 1000) {
    return NextResponse.json({ error: "Blocks must be at least 1 hour" }, { status: 400 });
  }

  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("id, host_id")
    .eq("id", vehicleId)
    .single();

  if (!vehicle || vehicle.host_id !== authData.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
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
    return NextResponse.json({ error: "Block overlaps an existing booking" }, { status: 409 });
  }

  const { data: overlappingBlocks } = await supabase
    .from("availability_blocks")
    .select("id")
    .eq("vehicle_id", vehicleId)
    .neq("id", blockId)
    .lt("start_at", endAt)
    .gt("end_at", startAt)
    .limit(1);

  if (overlappingBlocks && overlappingBlocks.length > 0) {
    return NextResponse.json({ error: "Block overlaps an existing block" }, { status: 409 });
  }

  const { data, error } = await supabase
    .from("availability_blocks")
    .update({ start_at: startAt, end_at: endAt, reason: reason ?? null })
    .eq("id", blockId)
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ id: data.id });
}

export async function DELETE(request: Request) {
  const supabase = createServerSupabaseClient();
  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const blockId = searchParams.get("blockId");
  const vehicleId = searchParams.get("vehicleId");

  if (!blockId || !vehicleId) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("id, host_id")
    .eq("id", vehicleId)
    .single();

  if (!vehicle || vehicle.host_id !== authData.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { error } = await supabase
    .from("availability_blocks")
    .delete()
    .eq("id", blockId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
