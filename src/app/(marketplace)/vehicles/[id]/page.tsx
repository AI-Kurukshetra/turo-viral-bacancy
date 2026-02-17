import Link from "next/link";
import { notFound } from "next/navigation";
import { getVehicleById } from "@/lib/vehicles";
import { getPolicies } from "@/lib/bookings";
import { getVehicleReviews } from "@/lib/reviews";
import { getHostProfile } from "@/lib/hosts";
import InstantBookCard from "@/components/InstantBookCard";

export default async function VehicleDetailsPage({
  params
}: {
  params: { id: string };
}) {
  const vehicle = await getVehicleById(params.id);
  const policies = await getPolicies();
  const reviews = await getVehicleReviews(params.id);

  if (!vehicle) {
    notFound();
  }

  const hostProfile = vehicle.host_id ? await getHostProfile(vehicle.host_id) : null;
  const heroImage = vehicle.images?.[0]?.url;
  const hostName = hostProfile?.full_name ?? "Host";
  const hostRating = hostProfile?.avgRating ?? null;
  const fallbackAvatar = "/avatars/default-avatar.svg";

  return (
    <main className="min-h-screen bg-white px-6 py-12">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="flex flex-col gap-6">
            <div className="rounded-3xl bg-breeze-50 p-6">
              <div
                className="aspect-[16/10] rounded-2xl bg-cover bg-center"
                style={{ backgroundImage: heroImage ? `url(${heroImage})` : undefined }}
              />
            </div>
            <div className="flex flex-col gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ember-600">
                Instant book
              </p>
              <h1 className="text-3xl font-semibold text-ink-900 md:text-4xl">
                {vehicle.title}
              </h1>
              <p className="text-sm text-ink-700">
                {vehicle.location_city}, {vehicle.location_state}
              </p>
            </div>
            <div className="grid gap-4 rounded-3xl border border-breeze-200 bg-breeze-50 p-6 md:grid-cols-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
                  Location
                </p>
                <p className="mt-2 text-sm font-semibold text-ink-900">
                  {vehicle.location_city}, {vehicle.location_state}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
                  Seats
                </p>
                <p className="mt-2 text-sm font-semibold text-ink-900">
                  {vehicle.seats ?? "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
                  Transmission
                </p>
                <p className="mt-2 text-sm font-semibold text-ink-900">
                  {vehicle.transmission ?? "—"}
                </p>
              </div>
            </div>

            <div className="rounded-3xl border border-breeze-200 bg-white p-6">
              <h2 className="text-lg font-semibold text-ink-900">Host</h2>
              <div className="mt-3 flex items-center gap-4">
                <div className="h-12 w-12 overflow-hidden rounded-full border border-breeze-200 bg-breeze-50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={hostProfile?.avatar_url ?? fallbackAvatar}
                    alt={hostName}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink-900">{hostName}</p>
                  <p className="text-xs text-ink-600">
                    {hostRating ? `${hostRating.toFixed(2)} ★` : "New host"}
                  </p>
                </div>
              </div>
              {vehicle.host_id ? (
                <Link
                  href={`/hosts/${vehicle.host_id}`}
                  className="mt-4 inline-flex rounded-2xl border border-ink-900 px-4 py-2 text-xs font-semibold text-ink-900"
                >
                  View host profile
                </Link>
              ) : null}
            </div>

            <div className="rounded-3xl border border-breeze-200 bg-white p-6">
              <h2 className="text-lg font-semibold text-ink-900">Recent reviews</h2>
              <div className="mt-4 grid gap-4">
                {reviews.length === 0 ? (
                  <p className="text-sm text-ink-700">No reviews yet.</p>
                ) : (
                  reviews.map((review) => (
                    <div key={review.id} className="rounded-2xl border border-breeze-200 p-4">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 overflow-hidden rounded-full border border-breeze-200 bg-breeze-50">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={(review as { reviewer?: { avatar_url?: string } }).reviewer?.avatar_url ?? fallbackAvatar}
                            alt="Reviewer"
                            className="h-full w-full object-cover"
                          />
                          </div>
                          <div>
                            <span className="font-semibold text-ink-900">
                              {(review as { reviewer?: { full_name?: string } }).reviewer?.full_name ?? "Guest"}
                            </span>
                            <div className="text-xs text-ink-500">
                              {review.rating} ★
                            </div>
                          </div>
                        </div>
                        <span className="text-xs text-ink-600">
                          {new Date(review.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="mt-3 text-sm text-ink-700">
                        {review.comment ?? ""}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>

          <InstantBookCard
            vehicleId={vehicle.id}
            dailyRateCents={vehicle.daily_rate_cents}
            policies={policies}
          />
        </div>
      </div>
    </main>
  );
}
