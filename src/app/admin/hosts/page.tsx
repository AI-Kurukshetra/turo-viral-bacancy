import { requireAdmin } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function AdminHostsPage() {
  await requireAdmin();
  const supabase = createServerSupabaseClient();

  const { data: hosts } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role, created_at")
    .eq("role", "host")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <main className="min-h-screen bg-ink-950 px-6 py-12 text-white">
      <div className="mx-auto w-full max-w-6xl">
        <header className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/60">
            Hosts
          </p>
          <h1 className="text-3xl font-semibold">Host directory</h1>
          <p className="mt-2 text-sm text-white/60">Most recent 50 hosts.</p>
        </header>

        <div className="grid gap-4">
          {hosts && hosts.length > 0 ? (
            hosts.map((host) => (
              <div key={host.id} className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-white">{host.full_name ?? "Host"}</p>
                    <p className="text-xs text-white/60">{host.phone ?? "No phone on file"}</p>
                  </div>
                  <div className="text-right text-xs text-white/60">
                    Member since {new Date(host.created_at).toLocaleDateString()}
                  </div>
                </div>
                <p className="mt-2 text-xs text-white/50">
                  Host ID {host.id.slice(0, 8).toUpperCase()}
                </p>
              </div>
            ))
          ) : (
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-sm text-white/70">
              No hosts found.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
