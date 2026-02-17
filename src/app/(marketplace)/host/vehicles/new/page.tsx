"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { driverLicenseSchema } from "@/lib/validation";
import StatusBanner from "@/components/StatusBanner";

const transmissionOptions = ["Automatic", "Manual"];
const fuelOptions = ["Gas", "EV", "Hybrid", "Diesel"];

export default function NewVehiclePage() {
  const supabase = useMemo(() => createClient(), []);
  const [license, setLicense] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");
  const [loading, setLoading] = useState(false);
  const [imageUrls, setImageUrls] = useState<string[]>([]);

  const handleValidate = () => {
    const parsed = driverLicenseSchema.safeParse(license);
    if (!parsed.success) {
      setMessage(parsed.error.errors[0]?.message ?? "Invalid license");
      setMessageType("error");
      return;
    }
    setMessage("License verified for onboarding.");
    setMessageType("success");
  };

  const handleImageUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) {
      setMessage("Please sign in before uploading images.");
      setMessageType("error");
      return;
    }

    const uploads = Array.from(files);
    const newUrls: string[] = [];

    for (const file of uploads) {
      const path = `${authData.user.id}/${Date.now()}-${file.name}`;
      const { error } = await supabase.storage
        .from("vehicle-images")
        .upload(path, file, { upsert: true });

      if (error) {
        setMessage(error.message);
        setMessageType("error");
        return;
      }

      const { data } = supabase.storage.from("vehicle-images").getPublicUrl(path);
      if (data?.publicUrl) {
        newUrls.push(data.publicUrl);
      }
    }

    setImageUrls((prev) => [...prev, ...newUrls]);
    setMessage("Images uploaded.");
    setMessageType("success");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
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
      description: formData.get("description"),
      imageUrls
    };

    const response = await fetch("/api/vehicles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    if (data?.id) {
      setMessage("Vehicle published successfully.");
      setMessageType("success");
      form.reset();
    } else {
      setMessage(data?.error ?? "Something went wrong.");
      setMessageType("error");
    }
    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-breeze-50 px-6 py-12">
      <div className="mx-auto w-full max-w-4xl">
        <h1 className="text-3xl font-semibold text-ink-900">List your vehicle</h1>
        <p className="mt-2 text-sm text-ink-700">
          Add details, upload photos, and publish your car in minutes.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 grid gap-6 rounded-3xl border border-breeze-200 bg-white p-6"
        >
          <StatusBanner message={message} type={messageType} />
          <div className="grid gap-3">
            <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
              Driver license
            </label>
            <input
              className="rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
              placeholder="bacancy-12345"
              value={license}
              onChange={(event) => setLicense(event.target.value)}
            />
            <button
              type="button"
              onClick={handleValidate}
              className="w-fit rounded-2xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white"
            >
              Validate license
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <input
              name="title"
              className="rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
              placeholder="Vehicle title"
              required
            />
            <input
              name="make"
              className="rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
              placeholder="Make"
              required
            />
            <input
              name="model"
              className="rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
              placeholder="Model"
              required
            />
            <input
              name="year"
              type="number"
              className="rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
              placeholder="Year"
              required
            />
            <input
              name="dailyRate"
              type="number"
              className="rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
              placeholder="Daily rate (USD)"
              required
            />
            <input
              name="locationCity"
              className="rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
              placeholder="City"
              required
            />
            <input
              name="locationState"
              className="rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
              placeholder="State"
              required
            />
            <input
              name="seats"
              type="number"
              className="rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
              placeholder="Seats"
            />
          <select
            name="transmission"
            className="rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
          >
            <option value="">Select transmission</option>
            {transmissionOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <select
            name="fuelType"
            className="rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
          >
            <option value="">Select fuel</option>
            {fuelOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          </div>

          <textarea
            name="description"
            className="min-h-[120px] rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
            placeholder="Describe your vehicle"
          />

          <div className="grid gap-3">
            <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
              Photos
            </label>
            <input
              type="file"
              multiple
              onChange={(event) => handleImageUpload(event.target.files)}
            />
            {imageUrls.length > 0 ? (
              <p className="text-xs text-ink-700">
                Uploaded {imageUrls.length} image(s).
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-fit rounded-2xl bg-ember-500 px-6 py-3 text-sm font-semibold text-white"
          >
            {loading ? "Publishing..." : "Publish vehicle"}
          </button>
        </form>
      </div>
    </main>
  );
}
