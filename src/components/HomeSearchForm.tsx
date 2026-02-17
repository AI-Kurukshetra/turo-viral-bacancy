"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import StatusBanner from "@/components/StatusBanner";

export default function HomeSearchForm() {
  const router = useRouter();
  const [location, setLocation] = useState("");
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const startRef = useRef<HTMLInputElement | null>(null);
  const endRef = useRef<HTMLInputElement | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");

  const minEndDateTime = useMemo(() => (startAt ? startAt : undefined), [startAt]);
  const formatter = useMemo(
    () =>
      new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit"
      }),
    []
  );

  const formatDateTime = (value: string) => {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return formatter.format(date);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);

    if (!location.trim()) {
      setMessage("Enter a pickup location.");
      setMessageType("error");
      return;
    }
    if (!startAt || !endAt) {
      setMessage("Select start and end dates.");
      setMessageType("error");
      return;
    }

    const startDate = new Date(startAt);
    const endDate = new Date(endAt);
    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      setMessage("Select valid start and end times.");
      setMessageType("error");
      return;
    }
    const diffMs = endDate.getTime() - startDate.getTime();
    if (diffMs < 60 * 60 * 1000) {
      setMessage("Minimum booking is 1 hour.");
      setMessageType("error");
      return;
    }

    const params = new URLSearchParams();
    params.set("location", location.trim());
    params.set("startAt", startAt);
    params.set("endAt", endAt);

    router.push(`/search?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-breeze-400">
          Search rentals
        </p>
        <h2 className="mt-3 text-2xl font-semibold text-ink-900">Where are you headed?</h2>
      </div>

      <StatusBanner message={message} type={messageType} />

      <div className="grid gap-5">
        <div className="grid gap-2">
          <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
            Pickup location
          </label>
          <input
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="City or airport"
            className="h-12 rounded-2xl border border-breeze-200 px-4 text-sm"
            data-testid="home-location"
          />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="grid gap-2">
            <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
              Start date & time
            </label>
            <div
              className="relative cursor-pointer"
              onClick={() => startRef.current?.showPicker?.()}
            >
              <input
                type="datetime-local"
                value={startAt}
                onChange={(event) => setStartAt(event.target.value)}
                ref={startRef}
                className="absolute inset-0 h-12 w-full cursor-pointer opacity-0"
                step={60}
                data-testid="home-start"
              />
              <div className="flex h-12 items-center rounded-2xl border border-breeze-200 px-4 text-sm text-ink-900">
                {startAt ? (
                  <span>{formatDateTime(startAt)}</span>
                ) : (
                  <span className="text-ink-400">Select date and time</span>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-2">
            <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
              End date & time
            </label>
            <div
              className="relative cursor-pointer"
              onClick={() => endRef.current?.showPicker?.()}
            >
              <input
                type="datetime-local"
                value={endAt}
                onChange={(event) => setEndAt(event.target.value)}
                min={minEndDateTime}
                ref={endRef}
                className="absolute inset-0 h-12 w-full cursor-pointer opacity-0"
                step={60}
                data-testid="home-end"
              />
              <div className="flex h-12 items-center rounded-2xl border border-breeze-200 px-4 text-sm text-ink-900">
                {endAt ? (
                  <span>{formatDateTime(endAt)}</span>
                ) : (
                  <span className="text-ink-400">Select date and time</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <button
        type="submit"
        className="w-full rounded-2xl bg-ink-900 px-4 py-3 text-center text-sm font-semibold text-white"
      >
        Search availability
      </button>
    </form>
  );
}
