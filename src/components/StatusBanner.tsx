"use client";

type Props = {
  message: string | null;
  type?: "success" | "error" | "info";
};

export default function StatusBanner({ message, type = "info" }: Props) {
  if (!message) return null;

  const styles = {
    success: "border-emerald-200 bg-emerald-50 text-emerald-700",
    error: "border-rose-200 bg-rose-50 text-rose-700",
    info: "border-breeze-200 bg-breeze-50 text-ink-700"
  };

  return (
    <div className={`rounded-2xl border px-4 py-3 text-sm ${styles[type]}`}>
      {message}
    </div>
  );
}
