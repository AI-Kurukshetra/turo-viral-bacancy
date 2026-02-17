"use client";

import { useState } from "react";
import StatusBanner from "@/components/StatusBanner";

type Props = {
  bookingId: string;
};

export default function ReviewForm({ bookingId }: Props) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage(null);

    const formData = new FormData();
    formData.append("bookingId", bookingId);
    formData.append("rating", String(rating));
    formData.append("comment", comment);

    const response = await fetch("/api/reviews", {
      method: "POST",
      body: formData
    });

    const data = await response.json();
    if (data?.success) {
      setMessage("Thanks for your review.");
      setMessageType("success");
      setComment("");
    } else {
      setMessage(data?.error ?? "Unable to submit review.");
      setMessageType("error");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-4 grid gap-3">
      <StatusBanner message={message} type={messageType} />
      <input
        type="number"
        min={1}
        max={5}
        value={rating}
        onChange={(event) => setRating(Number(event.target.value))}
        className="rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
        placeholder="Rating (1-5)"
        required
      />
      <textarea
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        className="min-h-[120px] rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
        placeholder="Share your experience"
      />
      <button
        type="submit"
        className="w-fit rounded-2xl bg-ember-500 px-4 py-2 text-sm font-semibold text-white"
      >
        Submit review
      </button>
    </form>
  );
}
