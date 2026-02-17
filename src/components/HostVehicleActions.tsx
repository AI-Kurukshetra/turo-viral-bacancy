"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import StatusBanner from "@/components/StatusBanner";

type Props = {
  vehicleId: string;
  formId: string;
};

export default function HostVehicleActions({ vehicleId, formId }: Props) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const onStart = () => setSaving(true);
    const onEnd = () => setSaving(false);
    const onError = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      setMessage(detail ?? "Unable to save changes.");
      setMessageType("error");
    };
    window.addEventListener("vehicle-save-start", onStart);
    window.addEventListener("vehicle-save-end", onEnd);
    window.addEventListener("vehicle-save-error", onError);
    return () => {
      window.removeEventListener("vehicle-save-start", onStart);
      window.removeEventListener("vehicle-save-end", onEnd);
      window.removeEventListener("vehicle-save-error", onError);
    };
  }, []);

  const handleDelete = async () => {
    setDeleting(true);
    setMessage(null);

    const response = await fetch(`/api/vehicles?id=${vehicleId}`, {
      method: "DELETE"
    });

    const data = await response.json();
    if (data?.success) {
      setMessage("Vehicle deleted.");
      setMessageType("success");
      router.push("/host/dashboard");
      router.refresh();
    } else {
      setMessage(data?.error ?? "Unable to delete vehicle.");
      setMessageType("error");
    }

    setDeleting(false);
  };

  return (
    <section className="rounded-3xl border border-breeze-200 bg-white p-6 shadow-sm shadow-breeze-200/40">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-ink-900">Actions</h2>
          <p className="text-sm text-ink-600">Save changes or remove this listing.</p>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="rounded-2xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white"
          >
            {deleting ? "Deleting..." : "Delete vehicle"}
          </button>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="reset"
              form={formId}
              disabled={deleting || saving}
              className="rounded-2xl border border-breeze-200 px-4 py-2 text-sm font-semibold text-ink-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              form={formId}
              disabled={deleting || saving}
              className="rounded-2xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white"
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </div>
      </div>
      <StatusBanner message={message} type={messageType} />
    </section>
  );
}
