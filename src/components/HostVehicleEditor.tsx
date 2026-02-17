"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import StatusBanner from "@/components/StatusBanner";
import HostVehicleImages from "@/components/HostVehicleImages";

type Vehicle = {
  id: string;
  title: string;
  make: string;
  model: string;
  year: number;
  daily_rate_cents: number;
  location_city: string;
  location_state: string;
  seats: number | null;
  transmission: string | null;
  fuel_type: string | null;
  description: string | null;
};

type Props = {
  vehicle: Vehicle;
  images: { id: string; url: string; sort_order?: number | null }[];
};

const transmissionOptions = ["Automatic", "Manual"];
const fuelOptions = ["Gas", "EV", "Hybrid", "Diesel"];

export default function HostVehicleEditor({ vehicle, images }: Props) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);
    window.dispatchEvent(new CustomEvent("vehicle-save-start"));

    const formData = new FormData(event.currentTarget);

    const payload = {
      id: vehicle.id,
      title: formData.get("title"),
      make: formData.get("make"),
      model: formData.get("model"),
      year: Number(formData.get("year")),
      dailyRateCents: Number(formData.get("dailyRate")) * 100,
      locationCity: formData.get("locationCity"),
      locationState: formData.get("locationState"),
      seats: Number(formData.get("seats")) || null,
      transmission: formData.get("transmission"),
      fuelType: formData.get("fuelType"),
      description: formData.get("description")
    };

    const response = await fetch("/api/vehicles", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    if (data?.success) {
      const title = typeof payload.title === "string" ? payload.title : vehicle.title;
      const params = new URLSearchParams({
        updated: "1",
        title: title ?? "Vehicle"
      });
      router.push(`/host/vehicles?${params.toString()}`);
      router.refresh();
    } else {
      setMessage(data?.error ?? "Unable to update vehicle.");
      setMessageType("error");
      window.dispatchEvent(
        new CustomEvent("vehicle-save-error", {
          detail: data?.error ?? "Unable to update vehicle."
        })
      );
    }

    setLoading(false);
    window.dispatchEvent(new CustomEvent("vehicle-save-end"));
  };

  return (
    <section className="rounded-3xl border border-breeze-200 bg-white p-6 shadow-sm shadow-breeze-200/40">
      <div>
        <h2 className="text-lg font-semibold text-ink-900">Vehicle details</h2>
        <p className="text-sm text-ink-600">Keep your listing crisp and up to date.</p>
      </div>
      <StatusBanner message={message} type={messageType} />
      <form id="vehicle-editor" onSubmit={handleSubmit} className="mt-5 grid gap-5">
        <details open className="group overflow-hidden rounded-2xl border border-breeze-200">
          <summary className="flex cursor-pointer list-none items-center justify-between bg-breeze-50 px-4 py-3 text-sm font-semibold text-ink-900">
            Basics
            <span className="text-lg text-ink-700 transition group-open:rotate-180">▾</span>
          </summary>
          <div className="mt-4 grid gap-4 px-4 pb-4">
            <div className="grid gap-2 md:col-span-2">
              <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
                Listing title
              </label>
              <input
                name="title"
                defaultValue={vehicle.title}
                className="h-12 rounded-2xl border border-breeze-200 px-4 text-sm"
                placeholder="Vehicle title"
              />
            </div>
            <div className="grid gap-2">
              <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
                Make
              </label>
              <input
                name="make"
                defaultValue={vehicle.make}
                className="h-12 rounded-2xl border border-breeze-200 px-4 text-sm"
                placeholder="Make"
              />
            </div>
            <div className="grid gap-2">
              <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
                Model
              </label>
              <input
                name="model"
                defaultValue={vehicle.model}
                className="h-12 rounded-2xl border border-breeze-200 px-4 text-sm"
                placeholder="Model"
              />
            </div>
            <div className="grid gap-2">
              <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
                Year
              </label>
              <input
                name="year"
                type="number"
                defaultValue={vehicle.year}
                className="h-12 rounded-2xl border border-breeze-200 px-4 text-sm"
                placeholder="Year"
              />
            </div>
          </div>
        </details>

        <HostVehicleImages vehicleId={vehicle.id} images={images} />

        <details open className="group overflow-hidden rounded-2xl border border-breeze-200">
          <summary className="flex cursor-pointer list-none items-center justify-between bg-breeze-50 px-4 py-3 text-sm font-semibold text-ink-900">
            Pricing & location
            <span className="text-lg text-ink-700 transition group-open:rotate-180">▾</span>
          </summary>
          <div className="mt-4 grid gap-4 px-4 pb-4">
            <div className="grid gap-2">
              <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
                Daily rate
              </label>
              <input
                name="dailyRate"
                type="number"
                defaultValue={(vehicle.daily_rate_cents / 100).toFixed(0)}
                className="h-12 rounded-2xl border border-breeze-200 px-4 text-sm"
                placeholder="Daily rate"
              />
            </div>
            <div className="grid gap-2">
              <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
                City
              </label>
              <input
                name="locationCity"
                defaultValue={vehicle.location_city}
                className="h-12 rounded-2xl border border-breeze-200 px-4 text-sm"
                placeholder="City"
              />
            </div>
            <div className="grid gap-2">
              <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
                State
              </label>
              <input
                name="locationState"
                defaultValue={vehicle.location_state}
                className="h-12 rounded-2xl border border-breeze-200 px-4 text-sm"
                placeholder="State"
              />
            </div>
          </div>
        </details>

        <details open className="group overflow-hidden rounded-2xl border border-breeze-200">
          <summary className="flex cursor-pointer list-none items-center justify-between bg-breeze-50 px-4 py-3 text-sm font-semibold text-ink-900">
            Specs
            <span className="text-lg text-ink-700 transition group-open:rotate-180">▾</span>
          </summary>
          <div className="mt-4 grid gap-4 px-4 pb-4">
            <div className="grid gap-2">
              <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
                Seats
              </label>
              <input
                name="seats"
                type="number"
                defaultValue={vehicle.seats ?? ""}
                className="h-12 rounded-2xl border border-breeze-200 px-4 text-sm"
                placeholder="Seats"
              />
            </div>
            <div className="grid gap-2">
              <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
                Transmission
              </label>
              <select
                name="transmission"
                defaultValue={vehicle.transmission ?? ""}
                className="h-12 rounded-2xl border border-breeze-200 px-4 text-sm"
              >
                <option value="">Select</option>
                {transmissionOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-2">
              <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
                Fuel type
              </label>
              <select
                name="fuelType"
                defaultValue={vehicle.fuel_type ?? ""}
                className="h-12 rounded-2xl border border-breeze-200 px-4 text-sm"
              >
                <option value="">Select</option>
                {fuelOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </details>

        <details open className="group overflow-hidden rounded-2xl border border-breeze-200">
          <summary className="flex cursor-pointer list-none items-center justify-between bg-breeze-50 px-4 py-3 text-sm font-semibold text-ink-900">
            Description
            <span className="text-lg text-ink-700 transition group-open:rotate-180">▾</span>
          </summary>
          <div className="mt-4 grid gap-2 px-4 pb-4">
            <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
              Listing description
            </label>
            <textarea
              name="description"
              defaultValue={vehicle.description ?? ""}
              className="min-h-[140px] rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
              placeholder="Describe features, specs, and extras"
            />
          </div>
        </details>

      </form>
    </section>
  );
}
