import Link from "next/link";
import HomeSearchForm from "@/components/HomeSearchForm";

export default function HomePage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-breeze-50 px-6 py-12">
      <div className="pointer-events-none absolute -left-24 top-[-120px] h-[320px] w-[320px] rounded-full bg-ember-200/40 blur-3xl" />
      <div className="pointer-events-none absolute right-[-120px] top-[120px] h-[360px] w-[360px] rounded-full bg-sky-200/40 blur-3xl" />
      <div className="pointer-events-none absolute bottom-[-160px] left-[25%] h-[420px] w-[420px] rounded-full bg-emerald-100/60 blur-3xl" />
      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-12">
        <section className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="flex flex-col gap-6">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-ember-600">
              Premium mobility
            </p>
            <h1 className="text-balance font-display text-4xl font-semibold text-ink-900 md:text-5xl lg:text-6xl">
              Book standout cars. Host with confidence. Track everything.
            </h1>
            <p className="max-w-xl text-base text-ink-700 md:text-lg">
              RideGrid is the marketplace for elevated vehicle rentals with trusted hosts,
              concierge-grade service, and fleet intelligence built in.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/search"
                className="rounded-full bg-ember-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-ember-500/20 transition hover:bg-ember-600"
              >
                Find a ride
              </Link>
              <Link
                href="/host/vehicles/new"
                className="rounded-full border border-breeze-200 bg-white px-6 py-3 text-sm font-semibold text-ink-900"
              >
                Become a host
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-breeze-200 bg-white p-6 shadow-xl shadow-breeze-200/40">
            <HomeSearchForm />
          </div>
        </section>
      </div>
    </main>
  );
}
