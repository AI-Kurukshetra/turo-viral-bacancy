import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import UserMenu from "@/components/UserMenu";

const navItems = [
  { href: "/search", label: "Explore" },
  { href: "/bookings", label: "Trips" },
  { href: "/messages/inbox", label: "Inbox" },
  { href: "/host/dashboard", label: "Host" }
];

const adminNavItems = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/bookings", label: "Bookings" },
  { href: "/admin/hosts", label: "Hosts" },
  { href: "/admin/payouts", label: "Payouts" }
];

export default async function NavBar() {
  const supabase = createServerSupabaseClient();
  const { data: authData } = await supabase.auth.getUser();
  const user = authData.user;

  const profile = user
    ? await supabase
        .from("profiles")
        .select("full_name, avatar_url, role")
        .eq("id", user.id)
        .single()
    : null;

  const displayName = profile?.data?.full_name ?? user?.email ?? "Account";
  const avatarUrl = profile?.data?.avatar_url ?? null;
  const role = profile?.data?.role ?? "renter";
  const items = role === "admin" ? adminNavItems : navItems;

  return (
    <header className="sticky top-0 z-40 border-b border-breeze-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-ink-900 text-sm font-semibold text-white">
            RG
          </div>
          <div>
            <div className="text-base font-semibold text-ink-900">RideGrid</div>
            <div className="text-xs uppercase tracking-[0.2em] text-breeze-400">mobility</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-ink-700 md:flex">
          {items.map((item) => (
            <Link key={item.href} href={item.href} className="transition hover:text-ink-900">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <UserMenu displayName={displayName} avatarUrl={avatarUrl} />
          ) : (
            <>
              <Link
                href="/sign-in"
                className="rounded-full border border-breeze-200 px-4 py-2 text-xs font-semibold text-ink-900"
              >
                Sign in
              </Link>
              <Link
                href="/sign-up"
                className="rounded-full bg-ink-900 px-4 py-2 text-xs font-semibold text-white"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
