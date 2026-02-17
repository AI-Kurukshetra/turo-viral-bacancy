import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getHostMetrics } from "@/lib/host-metrics";

export default async function HostDashboardPage() {
  const profile = await requireUser();
  const metrics = await getHostMetrics(profile.id);

  return (
    <main className="min-h-screen bg-breeze-50 px-6 py-12">
      <div className="mx-auto w-full max-w-5xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ember-600">
              Host dashboard
            </p>
            <h1 className="text-3xl font-semibold text-ink-900">Your performance</h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/host/vehicles"
              className="rounded-2xl border border-ink-900 px-4 py-2 text-xs font-semibold text-ink-900"
            >
              Manage vehicles
            </Link>
            <Link
              href="/host/vehicles/new"
              className="rounded-2xl bg-ink-900 px-4 py-2 text-xs font-semibold text-white"
            >
              Add vehicle
            </Link>
          </div>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-3xl border border-breeze-200 bg-white p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
              Revenue
            </p>
            <h2 className="mt-4 text-3xl font-semibold text-ink-900">
              ${(metrics.revenue / 100).toFixed(0)}
            </h2>
            <p className="text-sm text-ink-700">Completed bookings only</p>
          </section>
          <section className="rounded-3xl border border-breeze-200 bg-white p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
              Bookings
            </p>
            <h2 className="mt-4 text-3xl font-semibold text-ink-900">
              {metrics.totalBookings}
            </h2>
            <p className="text-sm text-ink-700">All trip statuses</p>
          </section>
          <Link
            href="/host/vehicles"
            className="rounded-3xl border border-breeze-200 bg-white p-6 transition hover:-translate-y-1"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
              Fleet size
            </p>
            <h2 className="mt-4 text-3xl font-semibold text-ink-900">
              {metrics.totalVehicles}
            </h2>
            <p className="text-sm text-ink-700">Active vehicles</p>
          </Link>
          <section className="rounded-3xl border border-breeze-200 bg-white p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
              Utilization days
            </p>
            <h2 className="mt-4 text-3xl font-semibold text-ink-900">
              {metrics.utilizationDays}
            </h2>
            <p className="text-sm text-ink-700">Booked days</p>
          </section>
        </div>
      </div>
    </main>
  );
}
