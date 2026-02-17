import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function InboxPage() {
  const profile = await requireUser();
  const supabase = createServerSupabaseClient();

  const { data: conversations } = await supabase
    .from("conversations")
    .select("id, booking_id, created_at, bookings(id, start_at, end_at, status, vehicles(title, host_id))")
    .or(`host_id.eq.${profile.id},renter_id.eq.${profile.id}`)
    .order("created_at", { ascending: false });

  const hostIds = Array.from(
    new Set(
      (conversations ?? [])
        .map((conv) => (conv.bookings as { vehicles?: { host_id?: string } } | null)?.vehicles?.host_id)
        .filter(Boolean) as string[]
    )
  );
  const { data: hosts } = hostIds.length
    ? await supabase
        .from("profiles")
        .select("id, full_name, avatar_url")
        .in("id", hostIds)
    : { data: [] };

  const hostMap = new Map((hosts ?? []).map((host) => [host.id, host]));
  const fallbackAvatar = "/avatars/default-avatar.svg";

  return (
    <main className="min-h-screen bg-breeze-50 px-6 py-12">
      <div className="mx-auto w-full max-w-4xl">
        <h1 className="text-3xl font-semibold text-ink-900">Inbox</h1>
        <p className="mt-2 text-sm text-ink-700">
          All conversations with hosts and renters.
        </p>

        <div className="mt-6 grid gap-4">
          {conversations && conversations.length > 0 ? (
            conversations.map((conversation) => {
              const vehicle = (conversation.bookings as { vehicles?: { title?: string; host_id?: string } } | null)
                ?.vehicles;
              const hostProfile = vehicle?.host_id ? hostMap.get(vehicle.host_id) : null;
              const booking = conversation.bookings as {
                start_at?: string;
                end_at?: string;
                status?: string;
              } | null;
              let statusLabel: string | null = null;
              let statusTone: "upcoming" | "ongoing" | "completed" | "default" = "default";
              if (booking?.start_at && booking?.end_at) {
                const now = new Date();
                const start = new Date(booking.start_at);
                const end = new Date(booking.end_at);
                if (booking?.status === "cancelled" || booking?.status === "declined") {
                  statusLabel = booking.status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
                  statusTone = "default";
                } else if (now < start) {
                  statusLabel = "Upcoming";
                  statusTone = "upcoming";
                } else if (now > end) {
                  statusLabel = "Completed";
                  statusTone = "completed";
                } else {
                  statusLabel = "Ongoing";
                  statusTone = "ongoing";
                }
              } else if (booking?.status) {
                statusLabel = booking.status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
                statusTone = booking.status === "completed" ? "completed" : "default";
              }
              const statusClass =
                statusTone === "upcoming"
                  ? "border-amber-200 bg-amber-100 text-amber-800"
                  : statusTone === "ongoing"
                    ? "border-sky-200 bg-sky-100 text-sky-800"
                    : statusTone === "completed"
                      ? "border-emerald-200 bg-emerald-100 text-emerald-800"
                      : booking?.status === "cancelled" || booking?.status === "declined"
                        ? "border-rose-200 bg-rose-100 text-rose-800"
                        : "border-breeze-200 text-ink-700";
              return (
                <Link
                  key={conversation.id}
                  href={`/messages?conversation=${conversation.id}`}
                  className="rounded-3xl border border-breeze-200 bg-white p-5 transition hover:-translate-y-1"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 overflow-hidden rounded-full border border-breeze-200 bg-breeze-50">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={hostProfile?.avatar_url ?? fallbackAvatar}
                        alt={hostProfile?.full_name ?? "Host"}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-ink-900">
                        {vehicle?.title ?? "Trip conversation"}
                      </div>
                      <div className="text-xs text-ink-500">
                        {hostProfile?.full_name ?? "Host"}
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-ink-600">
                    Trip reference {conversation.booking_id.slice(0, 8).toUpperCase()}
                    {booking?.start_at && booking?.end_at ? (
                      <span className="ml-2 text-ink-500">
                        · {new Date(booking.start_at).toLocaleDateString()} –{" "}
                        {new Date(booking.end_at).toLocaleDateString()}
                      </span>
                    ) : null}
                    {statusLabel ? (
                      <span className={`ml-2 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusClass}`}>
                        {statusLabel}
                      </span>
                    ) : null}
                  </div>
                </Link>
              );
            })
          ) : (
            <div className="rounded-3xl border border-breeze-200 bg-white p-6 text-sm text-ink-700">
              No conversations yet.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
