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
  const { vehicleId, url } = payload ?? {};

  if (!vehicleId || !url) {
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

  const { data, error } = await supabase
    .from("vehicle_images")
    .insert({ vehicle_id: vehicleId, url, sort_order: 0 })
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
  const { imageId, vehicleId, sortOrder } = payload ?? {};

  if (!imageId || !vehicleId || typeof sortOrder !== "number") {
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
    .from("vehicle_images")
    .update({ sort_order: sortOrder })
    .eq("id", imageId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request) {
  const supabase = createServerSupabaseClient();
  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const imageId = searchParams.get("imageId");
  const vehicleId = searchParams.get("vehicleId");

  if (!imageId || !vehicleId) {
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

  const { error } = await supabase.from("vehicle_images").delete().eq("id", imageId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
