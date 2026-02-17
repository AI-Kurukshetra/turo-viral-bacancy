import Link from "next/link";
import { notFound } from "next/navigation";
import { getBookingById } from "@/lib/bookings";
import ReviewForm from "@/components/ReviewForm";

const statusSteps = [
  { key: "approved", label: "Booked" },
  { key: "active", label: "Active" },
  { key: "completed", label: "Completed" }
];

export default async function BookingDetailPage({
  params
}: {
  params: { id: string };
}) {
  const booking = await getBookingById(params.id);

  if (!booking) {
    notFound();
  }

  const vehicle = (Array.isArray(booking.vehicles) ? booking.vehicles[0] : booking.vehicles) as {
    title: string;
    location_city: string;
    location_state: string;
  } | null;

  const conversationList = booking.conversations as { id?: string }[] | null;
  const conversationId = conversationList?.[0]?.id;
  const statusIndex = statusSteps.findIndex((step) => step.key === booking.status);
  const readableStatus = booking.status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c: string) => c.toUpperCase());
  const now = new Date();
  const tripStart = new Date(booking.start_at);
  const tripEnd = new Date(booking.end_at);
  const statusTone =
    booking.status === "cancelled" || booking.status === "declined"
      ? "cancelled"
      : now < tripStart
        ? "upcoming"
        : now > tripEnd
          ? "completed"
          : "ongoing";
  const statusClass =
    statusTone === "upcoming"
      ? "border-amber-200 bg-amber-100 text-amber-800"
      : statusTone === "ongoing"
        ? "border-sky-200 bg-sky-100 text-sky-800"
        : statusTone === "cancelled"
          ? "border-rose-200 bg-rose-100 text-rose-800"
          : "border-emerald-200 bg-emerald-100 text-emerald-800";

  return (
    <main className="min-h-screen bg-breeze-50 px-6 py-12">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <header className="flex flex-col gap-4 rounded-3xl border border-breeze-200 bg-white p-6 shadow-sm shadow-breeze-200/40">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ember-600">
            Booking
          </p>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-semibold text-ink-900">{vehicle?.title}</h1>
              <p className="text-sm text-ink-700">
                {vehicle?.location_city}, {vehicle?.location_state}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusClass}`}>
                {readableStatus}
              </span>
              <span className="rounded-full border border-breeze-200 px-3 py-1 text-xs font-semibold text-ink-900">
                ${(booking.total_cents / 100).toFixed(2)}
              </span>
            </div>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-3xl border border-breeze-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-ink-900">Trip details</h2>
            <div className="mt-4 grid gap-4 text-sm text-ink-700">
              <div className="grid gap-2 rounded-2xl border border-breeze-200 bg-breeze-50 px-4 py-3">
                <span className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
                  Start
                </span>
                <span className="text-sm font-semibold text-ink-900">
                  {new Date(booking.start_at).toLocaleString()}
                </span>
              </div>
              <div className="grid gap-2 rounded-2xl border border-breeze-200 bg-breeze-50 px-4 py-3">
                <span className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
                  End
                </span>
                <span className="text-sm font-semibold text-ink-900">
                  {new Date(booking.end_at).toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-breeze-200 px-4 py-3 text-sm">
                <span className="font-semibold text-ink-900">Total</span>
                <span className="font-semibold text-ink-900">
                  ${(booking.total_cents / 100).toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-breeze-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-ink-900">Trip status</h2>
            <div className="mt-4 grid gap-4">
              <div className="flex items-center justify-between text-xs text-ink-600">
                {statusSteps.map((step, index) => (
                  <span
                    key={step.key}
                    className={`rounded-full px-3 py-1 font-semibold ${
                      statusIndex >= 0 && index <= statusIndex
                        ? "bg-ink-900 text-white"
                        : "border border-breeze-200 text-ink-600"
                    }`}
                  >
                    {step.label}
                  </span>
                ))}
              </div>
              <div className="h-2 w-full rounded-full bg-breeze-100">
                <div
                  className="h-2 rounded-full bg-ink-900"
                  style={{
                    width:
                      statusIndex >= 0
                        ? `${((statusIndex + 1) / statusSteps.length) * 100}%`
                        : "0%"
                  }}
                />
              </div>
              <p className="text-sm text-ink-700">
                We’ll keep you updated as your trip progresses.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-breeze-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-ink-900">Messaging</h2>
              <p className="mt-2 text-sm text-ink-700">
                Keep communication in RideGrid for safety.
              </p>
            </div>
            <Link
              href={conversationId ? `/messages?conversation=${conversationId}` : "/messages/inbox"}
              className="inline-flex rounded-2xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white"
            >
              Open conversation
            </Link>
          </div>
        </section>

        {booking.status === "completed" ? (
          <section className="rounded-3xl border border-breeze-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-ink-900">Leave a review</h2>
            <p className="mt-2 text-sm text-ink-700">
              Reviews unlock after trips complete.
            </p>
            <ReviewForm bookingId={booking.id} />
          </section>
        ) : null}
      </div>
    </main>
  );
}
