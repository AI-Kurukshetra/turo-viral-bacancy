"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import StatusBanner from "@/components/StatusBanner";

type Block = {
  id: string;
  start_at: string;
  end_at: string;
  reason: string | null;
};

type Props = {
  vehicleId: string;
  blocks: Block[];
};

export default function HostAvailabilityManager({ vehicleId, blocks }: Props) {
  const router = useRouter();
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [reason, setReason] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");
  const [loading, setLoading] = useState(false);
  const startRef = useRef<HTMLInputElement | null>(null);
  const endRef = useRef<HTMLInputElement | null>(null);
  const formatter = useState(
    () =>
      new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit"
      })
  )[0];

  const resetForm = () => {
    setStartAt("");
    setEndAt("");
    setReason("");
    setEditingId(null);
  };

  const formatDateTime = (value: string) => {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return formatter.format(date);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    const startDate = new Date(startAt);
    const endDate = new Date(endAt);
    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      setMessage("Select valid start and end times.");
      setMessageType("error");
      setLoading(false);
      return;
    }
    if (endDate.getTime() - startDate.getTime() < 60 * 60 * 1000) {
      setMessage("Blocks must be at least 1 hour.");
      setMessageType("error");
      setLoading(false);
      return;
    }

    const response = await fetch("/api/availability-blocks", {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        blockId: editingId,
        vehicleId,
        startAt,
        endAt,
        reason
      })
    });

    const data = await response.json();
    if (data?.id) {
      setMessage(editingId ? "Block updated." : "Block added.");
      setMessageType("success");
      resetForm();
      router.refresh();
    } else {
      setMessage(data?.error ?? "Unable to save block.");
      setMessageType("error");
    }

    setLoading(false);
  };

  const handleEdit = (block: Block) => {
    setEditingId(block.id);
    setStartAt(block.start_at.slice(0, 16));
    setEndAt(block.end_at.slice(0, 16));
    setReason(block.reason ?? "");
  };

  const handleDelete = async (blockId: string) => {
    const response = await fetch(
      `/api/availability-blocks?vehicleId=${vehicleId}&blockId=${blockId}`,
      { method: "DELETE" }
    );

    const data = await response.json();
    if (data?.success) {
      setMessage("Block deleted.");
      setMessageType("success");
      router.refresh();
    } else {
      setMessage(data?.error ?? "Unable to delete block.");
      setMessageType("error");
    }
  };

  return (
    <div className="grid gap-6">
      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-3xl border border-breeze-200 bg-white p-6 shadow-sm shadow-breeze-200/40"
      >
        <div>
          <h2 className="text-lg font-semibold text-ink-900">
            {editingId ? "Edit block" : "Block availability"}
          </h2>
          <p className="text-sm text-ink-600">Block dates when the vehicle is unavailable.</p>
        </div>
        <StatusBanner message={message} type={messageType} />
        <div className="grid gap-3 md:grid-cols-2">
          <div
            className="relative cursor-pointer"
            onClick={() => startRef.current?.showPicker?.()}
          >
            <input
              type="datetime-local"
              value={startAt}
              onChange={(event) => setStartAt(event.target.value)}
              ref={startRef}
              className="absolute inset-0 h-11 w-full cursor-pointer opacity-0"
              required
              step={60}
            />
            <div className="flex h-11 items-center rounded-2xl border border-breeze-200 px-4 text-sm text-ink-900">
              {startAt ? (
                <span>{formatDateTime(startAt)}</span>
              ) : (
                <span className="text-ink-400">Select start date and time</span>
              )}
            </div>
          </div>
          <div
            className="relative cursor-pointer"
            onClick={() => endRef.current?.showPicker?.()}
          >
            <input
              type="datetime-local"
              value={endAt}
              onChange={(event) => setEndAt(event.target.value)}
              ref={endRef}
              className="absolute inset-0 h-11 w-full cursor-pointer opacity-0"
              required
              step={60}
            />
            <div className="flex h-11 items-center rounded-2xl border border-breeze-200 px-4 text-sm text-ink-900">
              {endAt ? (
                <span>{formatDateTime(endAt)}</span>
              ) : (
                <span className="text-ink-400">Select end date and time</span>
              )}
            </div>
          </div>
        </div>
        <input
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          className="rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
          placeholder="Reason (optional)"
        />
        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={loading}
            className="w-fit rounded-2xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white"
          >
            {loading ? "Saving..." : editingId ? "Update block" : "Add block"}
          </button>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="w-fit rounded-2xl border border-breeze-200 px-4 py-2 text-sm font-semibold text-ink-900"
            >
              Cancel
            </button>
          ) : null}
        </div>
      </form>

      <div className="rounded-3xl border border-breeze-200 bg-white p-6 shadow-sm shadow-breeze-200/40">
        <h2 className="text-lg font-semibold text-ink-900">Upcoming blocks</h2>
        {blocks.length === 0 ? (
          <p className="mt-2 text-sm text-ink-700">No blocks yet.</p>
        ) : (
          <div className="mt-4 grid gap-3 text-sm text-ink-700">
            {blocks.map((block) => (
              <div key={block.id} className="rounded-2xl border border-breeze-200 px-4 py-3">
                <div className="font-semibold text-ink-900">
                  {new Date(block.start_at).toLocaleString()} to {new Date(block.end_at).toLocaleString()}
                </div>
                {block.reason ? <div className="text-xs text-ink-600">{block.reason}</div> : null}
                <div className="mt-3 flex gap-3">
                  <button
                    type="button"
                    onClick={() => handleEdit(block)}
                    className="rounded-full border border-breeze-200 px-3 py-1 text-xs font-semibold"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(block.id)}
                    className="rounded-full border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
