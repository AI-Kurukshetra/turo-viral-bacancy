import Link from "next/link";

export default function BookingSuccessPage({
  searchParams
}: {
  searchParams: { bookingId?: string };
}) {
  const bookingId = searchParams.bookingId;

  return (
    <main className="min-h-screen bg-white px-6 py-16">
      <div className="mx-auto w-full max-w-3xl rounded-3xl border border-breeze-200 bg-breeze-50 p-10 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ember-600">
          Booking confirmed
        </p>
        <h1 className="mt-4 text-3xl font-semibold text-ink-900">
          You are all set for your RideGrid trip.
        </h1>
        <p className="mt-3 text-sm text-ink-700">
          Check your email for trip details and host contact info.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {bookingId ? (
            <Link
              href={`/bookings/${bookingId}`}
              className="inline-flex rounded-2xl bg-ink-900 px-6 py-3 text-sm font-semibold text-white"
            >
              View booking
            </Link>
          ) : null}
          <Link
            href="/"
            className="inline-flex rounded-2xl border border-ink-900 px-6 py-3 text-sm font-semibold text-ink-900"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
