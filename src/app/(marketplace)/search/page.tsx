import Link from "next/link";
import { getActiveVehicles, type VehicleFilters } from "@/lib/vehicles";
import { getVehicleReviewSummaries } from "@/lib/reviews";
import AnalyticsBeacon from "@/components/AnalyticsBeacon";
import StatusBanner from "@/components/StatusBanner";
import SearchFiltersClient from "@/app/(marketplace)/search/SearchFiltersClient";

export const dynamic = "force-dynamic";

const transmissionOptions = ["Automatic", "Manual"];
const fuelOptions = ["Gas", "EV", "Hybrid", "Diesel"];
const sortOptions = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" }
];

function toNumber(value: string | string[] | undefined) {
  if (!value || Array.isArray(value)) return undefined;
  const num = Number(value);
  return Number.isNaN(num) ? undefined : num;
}

function toString(value: string | string[] | undefined) {
  if (!value || Array.isArray(value)) return "";
  return value;
}

export default async function SearchPage({
  searchParams
}: {
  searchParams?: Record<string, string | string[]>;
}) {
  const filters: VehicleFilters = {
    location: toString(searchParams?.location),
    startAt: toString(searchParams?.startAt),
    endAt: toString(searchParams?.endAt),
    priceMin: toNumber(searchParams?.priceMin),
    priceMax: toNumber(searchParams?.priceMax),
    seats: toNumber(searchParams?.seats),
    transmission: typeof searchParams?.transmission === "string" ? searchParams?.transmission : undefined,
    fuelType: typeof searchParams?.fuelType === "string" ? searchParams?.fuelType : undefined,
    mileageMin: toNumber(searchParams?.mileageMin),
    mileageMax: toNumber(searchParams?.mileageMax),
    ratingMin: toNumber(searchParams?.ratingMin),
    sort: typeof searchParams?.sort === "string" ? (searchParams?.sort as VehicleFilters["sort"]) : "newest",
    page: toNumber(searchParams?.page) ?? 1,
    pageSize: 24
  };

  const vehicles = await getActiveVehicles(filters);
  const summaries = await getVehicleReviewSummaries(vehicles.map((v) => v.id));

  const defaultParams = {
    location: toString(searchParams?.location),
    priceMin: toString(searchParams?.priceMin),
    priceMax: toString(searchParams?.priceMax),
    seats: toString(searchParams?.seats),
    transmission: toString(searchParams?.transmission),
    fuelType: toString(searchParams?.fuelType),
    ratingMin: toString(searchParams?.ratingMin),
    mileageMin: toString(searchParams?.mileageMin),
    mileageMax: toString(searchParams?.mileageMax),
    sort: toString(searchParams?.sort) || "newest",
    page: toString(searchParams?.page)
  };

  const hasQuery = Object.values(defaultParams).some((value) => value);
  const currentPage = filters.page ?? 1;
  const pageSize = filters.pageSize ?? 24;
  const hasNextPage = vehicles.length === pageSize;

  const chipParams = new URLSearchParams();
  Object.entries(defaultParams).forEach(([key, value]) => {
    if (value) chipParams.set(key, value);
  });

  const sortLabelMap: Record<string, string> = {
    newest: "Newest",
    price_asc: "Price: Low to High",
    price_desc: "Price: High to Low"
  };

  const chips = Array.from(chipParams.entries()).map(([key, value]) => {
    const clone = new URLSearchParams(chipParams);
    clone.delete(key);
    const labelMap: Record<string, string> = {
      location: "Location",
      priceMin: "Price min",
      priceMax: "Price max",
      seats: "Seats",
      transmission: "Transmission",
      fuelType: "Fuel",
      ratingMin: "Rating",
      mileageMin: "Mileage min",
      mileageMax: "Mileage max",
      sort: "Sort"
    };
    const displayValue = key === "sort" ? sortLabelMap[value] ?? value : value;
    return {
      key,
      label: `${labelMap[key] ?? key}: ${displayValue}`,
      href: `/search?${clone.toString()}`
    };
  });

  return (
    <main className="min-h-screen bg-breeze-50 px-6 py-10">
      <AnalyticsBeacon eventType="search" />
      <div className="w-full">
        <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
          <aside className="h-fit rounded-3xl border border-breeze-200 bg-white p-5 shadow-sm shadow-breeze-200/40">
            <SearchFiltersClient
              hasQuery={hasQuery}
              defaultParams={defaultParams}
              transmissionOptions={transmissionOptions}
              fuelOptions={fuelOptions}
              sortOptions={sortOptions}
            />
          </aside>

          <div className="flex flex-col gap-8">
            <header className="flex flex-col gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ember-600">
                RideGrid search
              </p>
              <h1 className="text-3xl font-semibold text-ink-900 md:text-4xl">
                Find the right car, fast.
              </h1>
              <p className="text-sm text-ink-700">
                Filter by availability, amenities, and host reputation to lock in instant
                bookings.
              </p>
            </header>

            {chips.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {chips.map((chip) => (
                  <Link
                    key={chip.key}
                    href={chip.href}
                    className="rounded-full border border-breeze-200 bg-white px-4 py-2 text-xs font-semibold text-ink-700"
                  >
                    {chip.label} ✕
                  </Link>
                ))}
              </div>
            ) : null}

            {vehicles.length === 0 ? (
              <StatusBanner
                message="No vehicles match your filters. Try widening your search."
                type="info"
              />
            ) : null}

            <section className="flex flex-wrap gap-6">
              {vehicles.map((vehicle) => {
                const imageUrl = vehicle.images?.[0]?.url;
                const summary = summaries.get(vehicle.id);
                return (
                  <Link
                    key={vehicle.id}
                    href={`/vehicles/${vehicle.id}`}
                    className="group flex h-[360px] w-full min-w-[260px] flex-1 flex-col overflow-hidden rounded-3xl border border-breeze-200 bg-white shadow-md shadow-breeze-200/40 transition hover:-translate-y-1 sm:max-w-[calc(50%-12px)] xl:max-w-[calc(25%-18px)] 2xl:max-w-[calc(20%-19.2px)]"
                  >
                    <div className="relative">
                      <div
                        className="h-48 bg-breeze-50 bg-cover bg-center"
                        style={{ backgroundImage: imageUrl ? `url(${imageUrl})` : undefined }}
                      />
                      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/60 to-transparent" />
                      <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink-900">
                        Instant book
                      </div>
                      <div className="absolute bottom-4 left-4 text-sm font-semibold text-white">
                        ${ (vehicle.daily_rate_cents / 100).toFixed(0) }/day
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col justify-between px-4 pb-4 pt-3">
                      <div className="flex min-h-[56px] items-start justify-between gap-3">
                        <div>
                          <h3 className="text-base font-semibold text-ink-900">
                            {vehicle.title}
                          </h3>
                          <p className="text-xs text-ink-500">
                            {vehicle.location_city}, {vehicle.location_state}
                          </p>
                        </div>
                        <div className="rounded-full border border-breeze-200 px-2 py-1 text-xs font-semibold text-ink-900">
                          {summary ? `${summary.avg.toFixed(1)} ★` : "New"}
                        </div>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-xs text-ink-600">
                        <span className="rounded-full bg-breeze-50 px-3 py-1">Top host</span>
                        <span>{summary ? `${summary.count} reviews` : "0 reviews"}</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </section>

            <div className="flex items-center justify-between text-sm text-ink-600">
              <span>Page {currentPage}</span>
              <div className="flex items-center gap-2">
                {currentPage > 1 ? (
                  <Link
                    href={`/search?${(() => {
                      const params = new URLSearchParams();
                      Object.entries(defaultParams).forEach(([key, value]) => {
                        if (value && key !== "page") params.set(key, value);
                      });
                      params.set("page", String(currentPage - 1));
                      return params.toString();
                    })()}`}
                    className="rounded-2xl border border-breeze-200 px-4 py-2 text-xs font-semibold text-ink-900"
                  >
                    Previous
                  </Link>
                ) : null}
                {hasNextPage ? (
                  <Link
                    href={`/search?${(() => {
                      const params = new URLSearchParams();
                      Object.entries(defaultParams).forEach(([key, value]) => {
                        if (value && key !== "page") params.set(key, value);
                      });
                      params.set("page", String(currentPage + 1));
                      return params.toString();
                    })()}`}
                    className="rounded-2xl bg-ink-900 px-4 py-2 text-xs font-semibold text-white"
                  >
                    Next
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
