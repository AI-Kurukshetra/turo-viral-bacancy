import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function HostVehiclesPage({
  searchParams
}: {
  searchParams?: { updated?: string; title?: string };
}) {
  const profile = await requireUser();
  const supabase = createServerSupabaseClient();

  const { data: vehicles } = await supabase
    .from("vehicles")
    .select("id, title, location_city, location_state, daily_rate_cents")
    .eq("host_id", profile.id)
    .order("created_at", { ascending: false });

  const showToast = searchParams?.updated === "1";
  const toastTitle = searchParams?.title ?? "Vehicle";

  return (
    <main className="min-h-screen bg-breeze-50 px-6 py-12">
      <div className="mx-auto w-full max-w-5xl">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ember-600">
              Host vehicles
            </p>
            <h1 className="text-3xl font-semibold text-ink-900">Your fleet</h1>
          </div>
          <Link
            href="/host/vehicles/new"
            className="rounded-2xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white"
          >
            Add vehicle
          </Link>
        </header>

        {showToast ? (
          <div className="mb-6 rounded-3xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-semibold text-emerald-800">
            {toastTitle} updated successfully.
          </div>
        ) : null}

        <div className="grid gap-4 md:grid-cols-2">
          {vehicles && vehicles.length > 0 ? (
            vehicles.map((vehicle) => (
              <Link
                key={vehicle.id}
                href={`/host/vehicles/${vehicle.id}`}
                className="rounded-3xl border border-breeze-200 bg-white p-5"
              >
                <div className="text-sm font-semibold text-ink-900">{vehicle.title}</div>
                <div className="mt-2 text-xs text-ink-600">
                  {vehicle.location_city}, {vehicle.location_state}
                </div>
                <div className="mt-3 text-xs font-semibold text-ink-900">
                  ${(vehicle.daily_rate_cents / 100).toFixed(0)}/day
                </div>
              </Link>
            ))
          ) : (
            <div className="rounded-3xl border border-breeze-200 bg-white p-6 text-sm text-ink-700">
              No vehicles yet.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
