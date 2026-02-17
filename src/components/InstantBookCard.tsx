"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import StatusBanner from "@/components/StatusBanner";

let availabilityTimer: NodeJS.Timeout | null = null;

type Policy = {
  id: string;
  tier: string;
  name: string;
  description: string;
  price_multiplier: number;
};

type Props = {
  vehicleId: string;
  dailyRateCents: number;
  policies: Policy[];
};

const hourOptions = [
  "06:00",
  "07:00",
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
  "21:00"
];

function toIso(dateValue: string, hourValue: string) {
  if (!dateValue || !hourValue) return "";
  const date = new Date(`${dateValue}T${hourValue}:00`);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString();
}

function CombinedDateTimeField({
  label,
  dateValue,
  hourValue,
  onDateChange,
  onHourChange
}: {
  label: string;
  dateValue: string;
  hourValue: string;
  onDateChange: (value: string) => void;
  onHourChange: (value: string) => void;
}) {
  return (
    <div className="grid gap-2">
      <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
        {label}
      </label>
      <div className="flex items-center gap-2 rounded-2xl border border-breeze-200 px-4 py-3 text-sm">
        <input
          type="date"
          value={dateValue}
          onChange={(event) => onDateChange(event.target.value)}
          className="flex-1 bg-transparent text-ink-900 outline-none"
        />
        <span className="text-ink-400">@</span>
        <select
          value={hourValue}
          onChange={(event) => onHourChange(event.target.value)}
          className="bg-transparent text-ink-900 outline-none"
        >
          {hourOptions.map((hour) => (
            <option key={hour} value={hour}>
              {hour}
            </option>
          ))}
        </select>
      </div>
      <p className="text-xs text-ink-500">Select a date, then choose an hour. Minutes are fixed to :00.</p>
    </div>
  );
}

export default function InstantBookCard({ vehicleId, dailyRateCents, policies }: Props) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [startHour, setStartHour] = useState("09:00");
  const [endHour, setEndHour] = useState("17:00");
  const [policyId, setPolicyId] = useState(policies[0]?.id ?? "");
  const [availability, setAvailability] = useState<
    { status: "idle" } | { status: "checking" } | { status: "available" } | { status: "unavailable"; reason: string }
  >({ status: "idle" });

  const startAt = toIso(startDate, startHour);
  const endAt = toIso(endDate, endHour);

  const banner = useMemo(() => {
    if (availability.status === "checking") {
      return { message: "Checking availability...", type: "info" as const };
    }
    if (availability.status === "unavailable") {
      return { message: availability.reason, type: "error" as const };
    }
    if (availability.status === "available") {
      return { message: "Available for instant book", type: "success" as const };
    }
    return { message: null, type: "info" as const };
  }, [availability]);

  const query = useMemo(() => {
    return new URLSearchParams({
      vehicleId,
      startAt,
      endAt,
      policyId
    });
  }, [vehicleId, startAt, endAt, policyId]);

  useEffect(() => {
    if (!startAt || !endAt) {
      setAvailability({ status: "idle" });
      return;
    }

    if (availabilityTimer) {
      clearTimeout(availabilityTimer);
    }

    availabilityTimer = setTimeout(async () => {
      setAvailability({ status: "checking" });
      const response = await fetch("/api/availability-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vehicleId, startAt, endAt })
      });
      const data = await response.json();

      if (data?.available) {
        setAvailability({ status: "available" });
      } else {
        setAvailability({
          status: "unavailable",
          reason: data?.reason ?? "Unavailable"
        });
      }
    }, 400);

    return () => {
      if (availabilityTimer) {
        clearTimeout(availabilityTimer);
      }
    };
  }, [vehicleId, startAt, endAt]);

  const isReady = startAt && endAt && availability.status === "available";

  return (
    <section className="rounded-3xl border border-breeze-200 bg-white p-6 shadow-xl shadow-breeze-200/40">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-ink-900">
            ${(dailyRateCents / 100).toFixed(0)}/day
          </p>
          <p className="text-xs text-ink-700">All fees included</p>
        </div>
        <span className="rounded-full bg-ink-900 px-3 py-1 text-xs font-semibold text-white">
          Instant book
        </span>
      </div>

      <div className="mt-4">
        <StatusBanner message={banner.message} type={banner.type} />
      </div>

      <div className="mt-6 grid gap-4">
        <CombinedDateTimeField
          label="Start date & time"
          dateValue={startDate}
          hourValue={startHour}
          onDateChange={setStartDate}
          onHourChange={setStartHour}
        />
        <CombinedDateTimeField
          label="End date & time"
          dateValue={endDate}
          hourValue={endHour}
          onDateChange={setEndDate}
          onHourChange={setEndHour}
        />
      </div>

      <div className="mt-6">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
          Protection plan
        </p>
        <div className="mt-4 grid gap-3">
          {policies.map((policy) => (
            <label
              key={policy.id}
              className="flex cursor-pointer flex-col gap-2 rounded-2xl border border-breeze-200 px-4 py-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="policy"
                    value={policy.id}
                    checked={policyId === policy.id}
                    onChange={() => setPolicyId(policy.id)}
                  />
                  <p className="text-sm font-semibold text-ink-900">
                    {policy.name}
                  </p>
                </div>
                <p className="text-sm font-semibold text-ink-900">
                  x{policy.price_multiplier.toFixed(2)}
                </p>
              </div>
              <p className="text-xs text-ink-700">{policy.description}</p>
            </label>
          ))}
        </div>
      </div>

      <Link
        href={`/bookings/checkout?${query.toString()}`}
        className={`mt-6 block w-full rounded-2xl px-4 py-3 text-center text-sm font-semibold text-white ${
          isReady ? "bg-ember-500" : "bg-ink-900/40 pointer-events-none"
        }`}
      >
        {isReady ? "Instant book now" : "Select dates to continue"}
      </Link>
    </section>
  );
}
