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
  const {
    title,
    make,
    model,
    year,
    dailyRateCents,
    locationCity,
    locationState,
    seats,
    transmission,
    fuelType,
    description,
    imageUrls
  } = payload ?? {};

  if (!title || !make || !model || !year || !dailyRateCents || !locationCity || !locationState) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  await supabase
    .from("profiles")
    .update({ role: "host" })
    .eq("id", authData.user.id);

  const { data: vehicle, error } = await supabase
    .from("vehicles")
    .insert({
      host_id: authData.user.id,
      title,
      make,
      model,
      year,
      status: "active",
      location_city: locationCity,
      location_state: locationState,
      daily_rate_cents: dailyRateCents,
      seats,
      transmission,
      fuel_type: fuelType,
      description,
      instant_book: true
    })
    .select("id")
    .single();

  if (error || !vehicle) {
    return NextResponse.json({ error: error?.message ?? "Insert failed" }, { status: 400 });
  }

  if (Array.isArray(imageUrls) && imageUrls.length > 0) {
    const rows = imageUrls.map((url: string, index: number) => ({
      vehicle_id: vehicle.id,
      url,
      sort_order: index
    }));
    const { error: imageError } = await supabase.from("vehicle_images").insert(rows);
    if (imageError) {
      return NextResponse.json({ error: imageError.message }, { status: 400 });
    }
  }

  return NextResponse.json({ id: vehicle.id });
}

export async function PATCH(request: Request) {
  const supabase = createServerSupabaseClient();
  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = await request.json();
  const {
    id,
    title,
    make,
    model,
    year,
    dailyRateCents,
    locationCity,
    locationState,
    seats,
    transmission,
    fuelType,
    description,
    imageUrls
  } = payload ?? {};

  if (!id) {
    return NextResponse.json({ error: "Missing vehicle id" }, { status: 400 });
  }

  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("id, host_id")
    .eq("id", id)
    .single();

  if (!vehicle || vehicle.host_id !== authData.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { error } = await supabase
    .from("vehicles")
    .update({
      title,
      make,
      model,
      year,
      daily_rate_cents: dailyRateCents,
      location_city: locationCity,
      location_state: locationState,
      seats,
      transmission,
      fuel_type: fuelType,
      description
    })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (Array.isArray(imageUrls)) {
    const { error: deleteError } = await supabase
      .from("vehicle_images")
      .delete()
      .eq("vehicle_id", id);

    if (deleteError) {
      return NextResponse.json({ error: deleteError.message }, { status: 400 });
    }

    if (imageUrls.length > 0) {
      const rows = imageUrls.map((url: string, index: number) => ({
        vehicle_id: id,
        url,
        sort_order: index
      }));
      const { error: insertError } = await supabase.from("vehicle_images").insert(rows);
      if (insertError) {
        return NextResponse.json({ error: insertError.message }, { status: 400 });
      }
    }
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
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Missing vehicle id" }, { status: 400 });
  }

  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("id, host_id")
    .eq("id", id)
    .single();

  if (!vehicle || vehicle.host_id !== authData.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { error } = await supabase.from("vehicles").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
