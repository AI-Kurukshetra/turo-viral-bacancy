"use client";

import { useState } from "react";

type VerificationItem = {
  id: string;
  userId: string;
  name: string;
  phone: string | null;
  licenseNumber: string;
  createdAt: string;
  documentUrl: string | null;
  status: string;
};

type Props = {
  items: VerificationItem[];
};

export default function VerificationQueue({ items }: Props) {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");
  const [notes, setNotes] = useState<Record<string, string>>({});

  const updateStatus = async (id: string, status: "approved" | "rejected") => {
    setLoadingId(id);
    setMessage(null);

    const response = await fetch("/api/admin/verifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, notes: notes[id] ?? null })
    });

    const data = await response.json();
    if (data?.success) {
      setMessage(`Verification ${status}. Refresh to see updates.`);
      setMessageType("success");
    } else {
      setMessage(data?.error ?? "Unable to update verification.");
      setMessageType("error");
    }

    setLoadingId(null);
  };

  if (items.length === 0) {
    return (
      <section className="rounded-3xl border border-white/10 bg-white/5 p-6 text-sm text-white/70">
        <h2 className="text-lg font-semibold text-white">Verification queue</h2>
        <p className="mt-2">No pending verifications.</p>
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Verification queue</h2>
          <p className="text-sm text-white/60">Review driver license submissions.</p>
        </div>
        {message ? (
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              messageType === "success"
                ? "bg-emerald-500/20 text-emerald-200"
                : "bg-rose-500/20 text-rose-200"
            }`}
          >
            {message}
          </span>
        ) : null}
      </div>

      <div className="mt-6 grid gap-4">
        {items.map((item) => (
          <div key={item.id} className="rounded-3xl border border-white/10 bg-ink-900/40 p-5 text-sm text-white/80">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-base font-semibold text-white">{item.name}</p>
                <p className="text-xs text-white/50">{item.phone ?? "No phone"}</p>
              </div>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
                {item.status}
              </span>
            </div>
            <div className="mt-4 grid gap-2 text-xs text-white/60">
              <div>License: {item.licenseNumber}</div>
              <div>Submitted: {new Date(item.createdAt).toLocaleDateString()}</div>
              {item.documentUrl ? (
                <a
                  href={item.documentUrl}
                  className="w-fit rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white hover:bg-white/20"
                  target="_blank"
                  rel="noreferrer"
                >
                  View document
                </a>
              ) : (
                <span>No document uploaded.</span>
              )}
            </div>
            <textarea
              value={notes[item.id] ?? ""}
              onChange={(event) => setNotes((prev) => ({ ...prev, [item.id]: event.target.value }))}
              placeholder="Review notes (optional)"
              className="mt-4 w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white placeholder:text-white/40"
              rows={2}
            />
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => updateStatus(item.id, "approved")}
                disabled={loadingId === item.id}
                className="rounded-full bg-emerald-500/80 px-4 py-2 text-xs font-semibold text-white"
              >
                {loadingId === item.id ? "Updating..." : "Approve"}
              </button>
              <button
                type="button"
                onClick={() => updateStatus(item.id, "rejected")}
                disabled={loadingId === item.id}
                className="rounded-full bg-rose-500/80 px-4 py-2 text-xs font-semibold text-white"
              >
                {loadingId === item.id ? "Updating..." : "Reject"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
