"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Props = {
  displayName: string;
  avatarUrl?: string | null;
};

export default function UserMenu({ displayName, avatarUrl }: Props) {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const fallbackAvatar = "/avatars/default-avatar.svg";

  const handleSignOut = async () => {
    setLoading(true);
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (!menuRef.current) return;
      if (event.target instanceof Node && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener("mousedown", handleOutsideClick);
    }

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [open]);

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-3 rounded-full border border-breeze-200 px-3 py-2 text-xs font-semibold text-ink-900"
        data-testid="user-menu-toggle"
      >
        <span className="h-8 w-8 overflow-hidden rounded-full border border-breeze-200 bg-breeze-50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={avatarUrl || fallbackAvatar}
            alt={displayName}
            className="h-full w-full object-cover"
            onError={(event) => {
              const target = event.currentTarget;
              target.src = fallbackAvatar;
            }}
          />
        </span>
        <span className="hidden sm:inline">{displayName}</span>
        <span className="sm:hidden">{initials}</span>
      </button>
      {open ? (
        <div className="absolute right-0 mt-2 w-40 rounded-2xl border border-breeze-200 bg-white p-2 text-sm shadow-lg">
          <a href="/profile" className="block rounded-xl px-3 py-2 hover:bg-breeze-50">
            Profile
          </a>
          <a href="/settings" className="block rounded-xl px-3 py-2 hover:bg-breeze-50">
            Settings
          </a>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={loading}
            className="w-full rounded-xl px-3 py-2 text-left hover:bg-breeze-50"
          >
            {loading ? "Signing out..." : "Sign out"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
