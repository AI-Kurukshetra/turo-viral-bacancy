import { notFound } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import HostAvailabilityManager from "@/components/HostAvailabilityManager";
import AvailabilityCalendar from "@/components/AvailabilityCalendar";
import HostVehicleEditor from "@/components/HostVehicleEditor";
import HostVehicleActions from "@/components/HostVehicleActions";

export default async function HostVehiclePage({
  params
}: {
  params: { id: string };
}) {
  const supabase = createServerSupabaseClient();
  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) {
    notFound();
  }

  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("id, title, location_city, location_state, make, model, year, daily_rate_cents, seats, transmission, fuel_type, description, vehicle_images(id, url, sort_order)")
    .eq("id", params.id)
    .eq("host_id", authData.user.id)
    .single();

  if (!vehicle) {
    notFound();
  }

  const { data: blocks } = await supabase
    .from("availability_blocks")
    .select("id, start_at, end_at, reason")
    .eq("vehicle_id", params.id)
    .order("start_at", { ascending: true });

  const { data: bookings } = await supabase
    .from("bookings")
    .select("id, start_at, end_at")
    .eq("vehicle_id", params.id)
    .order("start_at", { ascending: true });

  const images = [...(vehicle.vehicle_images ?? [])].sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
  );

  return (
    <main className="min-h-screen bg-breeze-50 px-6 py-12">
      <div className="mx-auto w-full max-w-5xl space-y-8">
        <header>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ember-600">
            Host vehicle
          </p>
          <h1 className="text-3xl font-semibold text-ink-900">{vehicle.title}</h1>
          <p className="text-sm text-ink-700">
            {vehicle.location_city}, {vehicle.location_state}
          </p>
        </header>

        <section className="space-y-6">
          <HostVehicleEditor vehicle={vehicle} images={images} />
          <AvailabilityCalendar blocks={blocks ?? []} bookings={bookings ?? []} />
          <HostAvailabilityManager vehicleId={vehicle.id} blocks={blocks ?? []} />
          <HostVehicleActions vehicleId={vehicle.id} formId="vehicle-editor" />
        </section>
      </div>
    </main>
  );
}
