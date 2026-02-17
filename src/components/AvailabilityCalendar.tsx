"use client";

import { useMemo, useState } from "react";

type Block = {
  id: string;
  start_at: string;
  end_at: string;
};

type Booking = {
  id: string;
  start_at: string;
  end_at: string;
};

type Props = {
  blocks: Block[];
  bookings: Booking[];
};

function rangeIncludes(day: Date, start: Date, end: Date) {
  const d = day.getTime();
  return d >= start.getTime() && d <= end.getTime();
}

export default function AvailabilityCalendar({ blocks, bookings }: Props) {
  const [monthOffset, setMonthOffset] = useState(0);

  const { days, label } = useMemo(() => {
    const today = new Date();
    const current = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
    const end = new Date(current.getFullYear(), current.getMonth() + 1, 0);

    const list: Date[] = [];
    for (let d = 1; d <= end.getDate(); d += 1) {
      list.push(new Date(current.getFullYear(), current.getMonth(), d));
    }

    const labelText = current.toLocaleString("default", { month: "long", year: "numeric" });

    return { days: list, label: labelText };
  }, [monthOffset]);

  const blockedDays = days.map((day) => {
    const isBlocked = blocks.some((block) =>
      rangeIncludes(day, new Date(block.start_at), new Date(block.end_at))
    );
    const isBooked = bookings.some((booking) =>
      rangeIncludes(day, new Date(booking.start_at), new Date(booking.end_at))
    );
    return { day, isBlocked, isBooked };
  });

  return (
    <section className="rounded-3xl border border-breeze-200 bg-white p-6 shadow-sm shadow-breeze-200/40">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-ink-900">Availability</h2>
          <p className="mt-1 text-sm text-ink-700">Blocks shown in amber, bookings in ink.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMonthOffset((prev) => prev - 1)}
            className="rounded-full border border-breeze-200 px-3 py-1 text-xs font-semibold"
          >
            Prev
          </button>
          <button
            type="button"
            onClick={() => setMonthOffset((prev) => prev + 1)}
            className="rounded-full border border-breeze-200 px-3 py-1 text-xs font-semibold"
          >
            Next
          </button>
        </div>
      </div>

      <div className="mt-3 text-xs font-semibold text-ink-700">{label}</div>

      <div className="mt-4 grid grid-cols-7 gap-2 text-xs">
        {blockedDays.map(({ day, isBlocked, isBooked }) => (
          <div
            key={day.toISOString()}
            className={`rounded-xl border px-2 py-3 text-center ${
              isBooked
                ? "border-ink-900 bg-ink-900 text-white"
                : isBlocked
                  ? "border-ember-500 bg-ember-500/15 text-ember-600"
                  : "border-breeze-200 text-ink-700"
            }`}
          >
            {day.getDate()}
          </div>
        ))}
      </div>
    </section>
  );
}
