"use client";

type Props = {
  defaultParams: Record<string, string>;
  transmissionOptions: string[];
  fuelOptions: string[];
  sortOptions: { value: string; label: string }[];
  hasQuery?: boolean;
};

export default function SearchFiltersClient({
  defaultParams,
  transmissionOptions,
  fuelOptions,
  sortOptions,
  hasQuery
}: Props) {
  return (
    <form className="grid gap-4" method="get">
      <div className="grid gap-4">
        <div className="grid gap-2">
          <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
            Pickup location
          </label>
          <input
            name="location"
            defaultValue={defaultParams.location}
            placeholder="City or state"
            className="rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
            Price
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              name="priceMin"
              defaultValue={defaultParams.priceMin}
              type="number"
              placeholder="Min"
              className="rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
            />
            <input
              name="priceMax"
              defaultValue={defaultParams.priceMax}
              type="number"
              placeholder="Max"
              className="rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
            />
          </div>
        </div>
        <div className="grid gap-2">
          <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
            Seats
          </label>
          <input
            name="seats"
            defaultValue={defaultParams.seats}
            type="number"
            className="rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
            Sort
          </label>
          <div className="relative">
            <select
              name="sort"
              defaultValue={defaultParams.sort}
              className="h-12 w-full appearance-none rounded-2xl border border-breeze-200 px-4 pr-10 text-sm"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-lg text-ink-1200">
              ▾
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        <div className="grid gap-2">
          <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
            Transmission
          </label>
          <div className="relative">
            <select
              name="transmission"
              defaultValue={defaultParams.transmission}
              className="h-12 w-full appearance-none rounded-2xl border border-breeze-200 px-4 pr-10 text-sm"
            >
              <option value="">Any</option>
              {transmissionOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-lg text-ink-1200">
              ▾
            </span>
          </div>
        </div>
        <div className="grid gap-2">
          <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
            Fuel
          </label>
          <div className="relative">
            <select
              name="fuelType"
              defaultValue={defaultParams.fuelType}
              className="h-12 w-full appearance-none rounded-2xl border border-breeze-200 px-4 pr-10 text-sm"
            >
              <option value="">Any</option>
              {fuelOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-lg text-ink-1200">
              ▾
            </span>
          </div>
        </div>
        <div className="grid gap-2">
          <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
            Rating (min)
          </label>
          <input
            name="ratingMin"
            defaultValue={defaultParams.ratingMin}
            type="number"
            step="0.1"
            min={1}
            max={5}
            className="rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
            Mileage
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              name="mileageMin"
              defaultValue={defaultParams.mileageMin}
              type="number"
              placeholder="Min"
              className="rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
            />
            <input
              name="mileageMax"
              defaultValue={defaultParams.mileageMax}
              type="number"
              placeholder="Max"
              className="rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          className="rounded-2xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white"
        >
          Apply filters
        </button>
        {hasQuery ? (
          <a
            href="/search"
            className="rounded-2xl border border-breeze-200 px-4 py-2 text-sm font-semibold text-ink-900"
          >
            Reset
          </a>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-3" />
    </form>
  );
}
