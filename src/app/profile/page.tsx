import { requireUser } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import ProfileForm from "@/components/ProfileForm";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function ProfilePage() {
  const profile = await requireUser();
  const supabase = createServerSupabaseClient();

  const { data: authData } = await supabase.auth.getUser();

  const { data } = await supabase
    .from("profiles")
    .select("full_name, phone, avatar_url")
    .eq("id", profile.id)
    .single();

  const { count: tripsBooked } = await supabase
    .from("bookings")
    .select("id", { count: "exact", head: true })
    .eq("renter_id", profile.id)
    .eq("status", "completed");

  const { count: tripsHosted } = await supabase
    .from("bookings")
    .select("id", { count: "exact", head: true })
    .eq("host_id", profile.id)
    .eq("status", "completed");

  const { count: activeListings } = await supabase
    .from("vehicles")
    .select("id", { count: "exact", head: true })
    .eq("host_id", profile.id)
    .eq("status", "active");

  const { data: ratingRows } = await supabase
    .from("reviews")
    .select("rating")
    .eq("reviewee_id", profile.id);

  const ratingCount = ratingRows?.length ?? 0;
  const averageRating = ratingCount
    ? ratingRows!.reduce((sum, row) => sum + row.rating, 0) / ratingCount
    : null;

  return (
    <main className="min-h-screen bg-breeze-50 px-6 py-12">
      <div className="mx-auto w-full max-w-4xl space-y-6">
        <header>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ember-600">
            Profile
          </p>
          <h1 className="text-3xl font-semibold text-ink-900">Account profile</h1>
        </header>

        <section className="grid gap-4 md:grid-cols-4">
          <div className="rounded-3xl border border-breeze-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
              Trips booked
            </p>
            <p className="mt-2 text-2xl font-semibold text-ink-900">{tripsBooked ?? 0}</p>
          </div>
          <div className="rounded-3xl border border-breeze-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
              Trips hosted
            </p>
            <p className="mt-2 text-2xl font-semibold text-ink-900">{tripsHosted ?? 0}</p>
          </div>
          <div className="rounded-3xl border border-breeze-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
              Active listings
            </p>
            <p className="mt-2 text-2xl font-semibold text-ink-900">{activeListings ?? 0}</p>
          </div>
          <div className="rounded-3xl border border-breeze-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
              Rating
            </p>
            <p className="mt-2 text-2xl font-semibold text-ink-900">
              {averageRating ? averageRating.toFixed(1) : "—"}
            </p>
            <p className="text-xs text-ink-500">{ratingCount} reviews</p>
          </div>
        </section>

        <ProfileForm
          fullName={data?.full_name ?? null}
          phone={data?.phone ?? null}
          avatarUrl={data?.avatar_url ?? null}
          email={authData.user?.email ?? ""}
        />
      </div>
    </main>
  );
}
