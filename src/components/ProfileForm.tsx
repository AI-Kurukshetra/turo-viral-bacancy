"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import StatusBanner from "@/components/StatusBanner";
import { createClient } from "@/lib/supabase/client";

type Props = {
  fullName: string | null;
  phone: string | null;
  avatarUrl: string | null;
  email: string;
};

export default function ProfileForm({ fullName, phone, avatarUrl, email }: Props) {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const [name, setName] = useState(fullName ?? "");
  const [phoneValue, setPhoneValue] = useState(phone ?? "");
  const [avatar, setAvatar] = useState(avatarUrl ?? "");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");
  const [loading, setLoading] = useState(false);

  const handleAvatarUpload = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    setMessage(null);

    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) {
      setMessage("Please sign in before uploading.");
      setMessageType("error");
      setUploading(false);
      return;
    }

    const ext = file.name.split(".").pop() || "jpg";
    const path = `${authData.user.id}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from("profile-avatars")
      .upload(path, file, { upsert: true });

    if (error) {
      setMessage(error.message);
      setMessageType("error");
      setUploading(false);
      return;
    }

    const { data } = supabase.storage.from("profile-avatars").getPublicUrl(path);
    if (data?.publicUrl) {
      setAvatar(data.publicUrl);
      setMessage("Avatar uploaded. Save changes to apply.");
      setMessageType("success");
    }

    setUploading(false);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    const response = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: name,
        phone: phoneValue,
        avatarUrl: avatar
      })
    });

    const data = await response.json();
    if (data?.success) {
      setMessage("Profile updated.");
      setMessageType("success");
      router.refresh();
    } else {
      setMessage(data?.error ?? "Unable to update profile.");
      setMessageType("error");
    }

    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 rounded-3xl border border-breeze-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-ink-900">Profile details</h2>
      <StatusBanner message={message} type={messageType} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
            Full name
          </label>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
            Phone
          </label>
          <input
            value={phoneValue}
            onChange={(event) => setPhoneValue(event.target.value)}
            className="rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
          />
        </div>
        <div className="grid gap-2 md:col-span-2">
          <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
            Avatar
          </label>
          <div className="flex flex-wrap items-center gap-4">
            <div className="h-14 w-14 overflow-hidden rounded-full border border-breeze-200 bg-breeze-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={avatar || "/avatars/default-avatar.svg"}
                alt="Avatar"
                className="h-full w-full object-cover"
                onError={(event) => {
                  const target = event.currentTarget;
                  target.src = "/avatars/default-avatar.svg";
                }}
              />
            </div>
            <label className="rounded-2xl border border-breeze-200 px-4 py-2 text-sm font-semibold text-ink-900">
              {uploading ? "Uploading..." : "Upload photo"}
              <input
                type="file"
                accept="image/*"
                onChange={(event) => handleAvatarUpload(event.target.files?.[0] ?? null)}
                className="hidden"
                disabled={uploading}
              />
            </label>
            <input type="hidden" value={avatar} readOnly />
          </div>
        </div>
        <div className="grid gap-2 md:col-span-2">
          <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
            Email
          </label>
          <input
            value={email}
            disabled
            className="rounded-2xl border border-breeze-200 bg-breeze-50 px-4 py-3 text-sm text-ink-600"
          />
        </div>
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-fit rounded-2xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white"
      >
        {loading ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}
