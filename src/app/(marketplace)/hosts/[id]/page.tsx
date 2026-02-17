import { notFound } from "next/navigation";
import { getHostProfile, getHostReviews, getHostVehicles } from "@/lib/hosts";

export default async function HostProfilePage({
  params
}: {
  params: { id: string };
}) {
  const profile = await getHostProfile(params.id);
  const reviews = await getHostReviews(params.id);
  const vehicles = await getHostVehicles(params.id);
  const fallbackAvatar = "/avatars/default-avatar.svg";

  if (!profile) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-breeze-50 px-6 py-12">
      <div className="mx-auto w-full max-w-4xl space-y-8">
        <header className="rounded-3xl border border-breeze-200 bg-white p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ember-600">
            Host profile
          </p>
          <div className="mt-3 flex items-center gap-4">
            <div className="h-14 w-14 overflow-hidden rounded-full border border-breeze-200 bg-breeze-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={profile.avatar_url ?? fallbackAvatar}
                alt={profile.full_name ?? "Host"}
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <h1 className="text-3xl font-semibold text-ink-900">
                {profile.full_name ?? "Host"}
              </h1>
              <p className="text-sm text-ink-700">Trusted RideGrid host</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-ink-700">
            <span>{profile.listingCount} listings</span>
            <span>
              {profile.avgRating ? profile.avgRating.toFixed(2) : "—"} ★ average rating
            </span>
          </div>
        </header>

        <section className="rounded-3xl border border-breeze-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-ink-900">Host vehicles</h2>
          <div className="mt-4 grid gap-4">
            {vehicles.length === 0 ? (
              <p className="text-sm text-ink-700">No vehicles yet.</p>
            ) : (
              vehicles.map((vehicle) => (
                <div key={vehicle.id} className="rounded-2xl border border-breeze-200 p-4">
                  <div className="text-sm font-semibold text-ink-900">{vehicle.title}</div>
                  <div className="mt-2 text-xs text-ink-600">
                    {vehicle.location_city}, {vehicle.location_state}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-3xl border border-breeze-200 bg-white p-6">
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
                        <div className="text-xs text-ink-500">{review.rating} ★</div>
                      </div>
                    </div>
                    <span className="text-xs text-ink-600">
                      {new Date(review.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-ink-700">{review.comment ?? ""}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
