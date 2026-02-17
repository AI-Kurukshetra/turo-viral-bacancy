"use client";

import { useMemo, useState } from "react";
import StatusBanner from "@/components/StatusBanner";
import { createClient } from "@/lib/supabase/client";
import { driverLicenseSchema } from "@/lib/validation";

type Props = {
  licenseNumber: string;
  verified: boolean;
  documentPath: string | null;
  status: string;
  reviewNotes: string | null;
};

export default function VerificationForm({
  licenseNumber,
  verified,
  documentPath,
  status,
  reviewNotes
}: Props) {
  const supabase = useMemo(() => createClient(), []);
  const [license, setLicense] = useState(licenseNumber);
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    const parsed = driverLicenseSchema.safeParse(license.trim());
    if (!parsed.success) {
      setMessage(parsed.error.issues[0]?.message ?? "Invalid license number.");
      setMessageType("error");
      setLoading(false);
      return;
    }

    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) {
      setMessage("Please sign in to update verification.");
      setMessageType("error");
      setLoading(false);
      return;
    }

    let documentPathNext = documentPath ?? null;
    if (file) {
      const ext = file.name.split(".").pop() || "pdf";
      const filename = `${authData.user.id}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("verification-docs")
        .upload(filename, file, { upsert: true });

      if (uploadError) {
        setMessage(uploadError.message);
        setMessageType("error");
        setLoading(false);
        return;
      }

      documentPathNext = filename;
    }

    const { error } = await supabase.from("verifications").upsert(
      {
        user_id: authData.user.id,
        license_number: parsed.data,
        verified: false,
        document_path: documentPathNext,
        status: "pending",
        review_notes: null
      },
      { onConflict: "user_id" }
    );

    if (error) {
      setMessage(error.message);
      setMessageType("error");
    } else {
      setMessage("Verification submitted. We will review your details.");
      setMessageType("success");
      setFile(null);
    }

    setLoading(false);
  };

  const badgeLabel =
    status === "approved" || verified
      ? "Verified"
      : status === "rejected"
        ? "Rejected"
        : "Pending review";

  const badgeClass =
    status === "approved" || verified
      ? "bg-emerald-100 text-emerald-800"
      : status === "rejected"
        ? "bg-rose-100 text-rose-800"
        : "bg-amber-100 text-amber-800";

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-ink-900">Verification</h2>
          <p className="text-sm text-ink-600">Submit your driver license details for host access.</p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${badgeClass}`}
        >
          {badgeLabel}
        </span>
      </div>

      <StatusBanner message={message} type={messageType} />

      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
            License number
          </label>
          <input
            value={license}
            onChange={(event) => setLicense(event.target.value)}
            className="rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
            placeholder="bacancy-xxxxxx"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-xs font-semibold uppercase tracking-[0.3em] text-breeze-400">
            Verification document
          </label>
          <input
            type="file"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            className="rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
            accept="image/*,application/pdf"
          />
        </div>
      </div>

      <div className="text-xs text-ink-500">
        {documentPath ? `Document on file: ${documentPath.split("/").pop()}` : "No document uploaded yet."}
      </div>
      {reviewNotes ? <div className="text-xs text-ink-500">Review note: {reviewNotes}</div> : null}

      <button
        type="submit"
        disabled={loading}
        className="w-fit rounded-2xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white"
      >
        {loading ? "Submitting..." : "Submit verification"}
      </button>
    </form>
  );
}
