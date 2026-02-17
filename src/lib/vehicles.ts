import { createServerSupabaseClient } from "@/lib/supabase/server";

export type VehicleCard = {
  id: string;
  title: string;
  location_city: string;
  location_state: string;
  daily_rate_cents: number;
  rating?: number | null;
  images: { url: string }[] | null;
};

export type VehicleFilters = {
  location?: string;
  startAt?: string;
  endAt?: string;
  blockedIds?: string;
  priceMin?: number;
  priceMax?: number;
  seats?: number;
  transmission?: string;
  fuelType?: string;
  mileageMin?: number;
  mileageMax?: number;
  ratingMin?: number;
  sort?: "newest" | "price_asc" | "price_desc";
  page?: number;
  pageSize?: number;
};

export async function getActiveVehicles(filters: VehicleFilters = {}) {
  const supabase = createServerSupabaseClient();

  const pageSize = filters.pageSize ?? 24;
  const page = Math.max(1, filters.page ?? 1);
  const offset = (page - 1) * pageSize;

  if (filters.startAt && filters.endAt) {
    const { data: available, error } = await supabase.rpc("search_available_vehicles", {
      start_at: filters.startAt,
      end_at: filters.endAt,
      location: filters.location ?? null,
      price_min: typeof filters.priceMin === "number" ? Math.round(filters.priceMin * 100) : null,
      price_max: typeof filters.priceMax === "number" ? Math.round(filters.priceMax * 100) : null,
      seats: typeof filters.seats === "number" ? filters.seats : null,
      transmission: filters.transmission ?? null,
      fuel_type: filters.fuelType ?? null,
      mileage_min: typeof filters.mileageMin === "number" ? filters.mileageMin : null,
      mileage_max: typeof filters.mileageMax === "number" ? filters.mileageMax : null,
      rating_min: typeof filters.ratingMin === "number" ? filters.ratingMin : null,
      sort: filters.sort ?? "newest",
      page,
      page_size: pageSize
    });

    if (error) {
      console.warn("RPC search failed, falling back:", error.message);
    } else {
      const vehicles = (available ?? []) as VehicleCard[];
      if (vehicles.length === 0) return [];

      const ids = vehicles.map((vehicle) => vehicle.id);
      const { data: images } = await supabase
        .from("vehicle_images")
        .select("vehicle_id, url")
        .in("vehicle_id", ids);

      const imageMap = new Map<string, { url: string }[]>();
      (images ?? []).forEach((img) => {
        if (!imageMap.has(img.vehicle_id)) {
          imageMap.set(img.vehicle_id, []);
        }
        imageMap.get(img.vehicle_id)?.push({ url: img.url });
      });

      return vehicles.map((vehicle) => ({
        ...vehicle,
        images: imageMap.get(vehicle.id) ?? null
      })) as VehicleCard[];
    }
  }

  let allowedIds: string[] | null = null;
  if (typeof filters.ratingMin === "number") {
    const { data: ratingRows } = await supabase
      .from("vehicle_rating_summary")
      .select("vehicle_id")
      .gte("avg_rating", filters.ratingMin);

    allowedIds = (ratingRows ?? []).map((row) => row.vehicle_id);
    if (allowedIds.length === 0) {
      return [] as VehicleCard[];
    }
  }

  let query = supabase
    .from("vehicles")
    .select("id, title, location_city, location_state, daily_rate_cents, mileage_limit, transmission, fuel_type, vehicle_images(url)")
    .eq("status", "active");

  if (allowedIds) {
    query = query.in("id", allowedIds);
  }

  if (typeof filters.priceMin === "number") {
    query = query.gte("daily_rate_cents", filters.priceMin * 100);
  }
  if (typeof filters.priceMax === "number") {
    query = query.lte("daily_rate_cents", filters.priceMax * 100);
  }
  if (typeof filters.seats === "number") {
    query = query.eq("seats", filters.seats);
  }
  if (filters.transmission) {
    query = query.eq("transmission", filters.transmission);
  }
  if (filters.fuelType) {
    query = query.eq("fuel_type", filters.fuelType);
  }
  if (typeof filters.mileageMin === "number") {
    query = query.gte("mileage_limit", filters.mileageMin);
  }
  if (typeof filters.mileageMax === "number") {
    query = query.lte("mileage_limit", filters.mileageMax);
  }
  if (filters.location) {
    const raw = filters.location.trim();
    if (raw) {
      const parts = raw.split(",").map((part) => part.trim()).filter(Boolean);
      if (parts.length >= 2) {
        const city = parts[0];
        const state = parts[1];
        query = query
          .ilike("location_city", `%${city}%`)
          .ilike("location_state", `%${state}%`);
      } else {
        query = query.or(
          `location_city.ilike.%${raw}%,location_state.ilike.%${raw}%`
        );
      }
    }
  }

  if (filters.sort === "price_asc") {
    query = query.order("daily_rate_cents", { ascending: true });
  } else if (filters.sort === "price_desc") {
    query = query.order("daily_rate_cents", { ascending: false });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  const { data, error } = await query.range(offset, offset + pageSize - 1);

  if (!error && data) {
    return (data ?? []).map((vehicle) => ({
      ...vehicle,
      images: (vehicle as { vehicle_images?: { url: string }[] }).vehicle_images ?? null
    })) as VehicleCard[];
  }

  if (error) {
    console.warn("Vehicle join query failed, falling back:", error.message);
  }

  const { data: vehicles, error: vehiclesError } = await supabase
    .from("vehicles")
    .select("id, title, location_city, location_state, daily_rate_cents")
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .range(offset, offset + pageSize - 1);

  if (vehiclesError || !vehicles) {
    if (vehiclesError) {
      console.error("Vehicle fetch failed:", vehiclesError.message);
    }
    return [] as VehicleCard[];
  }

  const ids = vehicles.map((vehicle) => vehicle.id);
  const { data: images } = await supabase
    .from("vehicle_images")
    .select("vehicle_id, url")
    .in("vehicle_id", ids);

  const imageMap = new Map<string, { url: string }[]>();
  (images ?? []).forEach((img) => {
    if (!imageMap.has(img.vehicle_id)) {
      imageMap.set(img.vehicle_id, []);
    }
    imageMap.get(img.vehicle_id)?.push({ url: img.url });
  });

  return vehicles.map((vehicle) => ({
    ...vehicle,
    images: imageMap.get(vehicle.id) ?? null
  })) as VehicleCard[];
}

export async function getVehicleById(id: string) {
  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase
    .from("vehicles")
    .select(
      "id, title, host_id, location_city, location_state, daily_rate_cents, description, seats, transmission, fuel_type, vehicle_images(id, url), profiles(full_name)"
    )
    .eq("id", id)
    .single();

  if (error) {
    return null;
  }

  return {
    ...data,
    host: (data as { profiles?: { full_name?: string } }).profiles ?? null,
    images: (data as { vehicle_images?: { id: string; url: string }[] }).vehicle_images ?? []
  };
}
