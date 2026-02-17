"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import StatusBanner from "@/components/StatusBanner";

type Image = {
  id: string;
  url: string;
  sort_order?: number | null;
};

type Props = {
  vehicleId: string;
  images: Image[];
};

export default function HostVehicleImages({ vehicleId, images }: Props) {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");
  const [loading, setLoading] = useState(false);
  const [localImages, setLocalImages] = useState<Image[]>(images);

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) {
      setMessage("Please sign in before uploading images.");
      setMessageType("error");
      return;
    }

    setLoading(true);
    setMessage(null);

    const uploads = Array.from(files);

    for (const file of uploads) {
      const path = `${authData.user.id}/${Date.now()}-${file.name}`;
      const { error } = await supabase.storage
        .from("vehicle-images")
        .upload(path, file, { upsert: true });

      if (error) {
        setMessage(error.message);
        setMessageType("error");
        setLoading(false);
        return;
      }

      const { data } = supabase.storage.from("vehicle-images").getPublicUrl(path);
      if (data?.publicUrl) {
        const response = await fetch("/api/vehicle-images", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ vehicleId, url: data.publicUrl })
        });
        const result = await response.json();
        if (!response.ok) {
          setMessage(result?.error ?? "Unable to save image metadata.");
          setMessageType("error");
          setLoading(false);
          return;
        }
      }
    }

    setMessage("Images uploaded.");
    setMessageType("success");
    setLoading(false);
    router.refresh();
  };

  const handleDelete = async (imageId: string) => {
    const response = await fetch(
      `/api/vehicle-images?vehicleId=${vehicleId}&imageId=${imageId}`,
      { method: "DELETE" }
    );
    const data = await response.json();
    if (data?.success) {
      setMessage("Image deleted.");
      setMessageType("success");
      router.refresh();
    } else {
      setMessage(data?.error ?? "Unable to delete image.");
      setMessageType("error");
    }
  };

  const handleDragStart = (event: React.DragEvent<HTMLDivElement>, index: number) => {
    event.dataTransfer.setData("text/plain", String(index));
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>, dropIndex: number) => {
    event.preventDefault();
    const fromIndex = Number(event.dataTransfer.getData("text/plain"));
    if (Number.isNaN(fromIndex) || fromIndex === dropIndex) return;

    const updated = [...localImages];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(dropIndex, 0, moved);
    setLocalImages(updated);
  };

  const handleSaveOrder = async () => {
    setLoading(true);
    for (let i = 0; i < localImages.length; i += 1) {
      const image = localImages[i];
      await fetch("/api/vehicle-images", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageId: image.id, vehicleId, sortOrder: i })
      });
    }
    setMessage("Order saved.");
    setMessageType("success");
    setLoading(false);
    router.refresh();
  };

  return (
    <section className="rounded-3xl border border-breeze-200 bg-white p-6 shadow-sm shadow-breeze-200/40">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-ink-900">Vehicle images</h2>
          <p className="mt-2 text-sm text-ink-700">Add, remove, or reorder gallery images.</p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-breeze-200 px-4 py-2 text-sm font-semibold text-ink-900">
          Add photos
          <input
            type="file"
            multiple
            disabled={loading}
            onChange={(event) => handleUpload(event.target.files)}
            className="hidden"
          />
        </label>
      </div>
      <StatusBanner message={message} type={messageType} />

      <div className="mt-6 flex gap-3 overflow-x-auto pb-2">
        <label className="flex h-36 min-w-[220px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-breeze-200 bg-white text-sm font-semibold text-ink-700">
          <span>Add photos</span>
          <span className="text-xs text-ink-500">JPG, PNG, WebP</span>
          <input
            type="file"
            multiple
            disabled={loading}
            onChange={(event) => handleUpload(event.target.files)}
            className="hidden"
          />
        </label>
        {localImages.map((image, index) => (
          <div
            key={image.id}
            className="group relative h-36 min-w-[220px] overflow-hidden rounded-2xl border border-breeze-200 bg-breeze-50"
            draggable
            onDragStart={(event) => handleDragStart(event, index)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => handleDrop(event, index)}
          >
            <div
              className="h-full bg-cover bg-center"
              style={{ backgroundImage: `url(${image.url})` }}
            />
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/60 to-transparent px-3 py-2">
              <span className="text-[11px] font-semibold text-white">
                {index === 0 ? "Cover" : `Photo ${index + 1}`}
              </span>
              <button
                type="button"
                onClick={() => handleDelete(image.id)}
                className="rounded-full bg-white/90 px-2 py-1 text-[10px] font-semibold text-rose-600 opacity-0 transition group-hover:opacity-100"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
        {localImages.length === 0 ? (
          <div className="flex h-36 min-w-[220px] items-center justify-center rounded-2xl border border-breeze-200 text-sm text-ink-600">
            No photos yet
          </div>
        ) : null}
      </div>

      {localImages.length > 1 ? (
        <button
          type="button"
          onClick={handleSaveOrder}
          disabled={loading}
          className="mt-4 rounded-2xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white"
        >
          {loading ? "Saving..." : "Save order"}
        </button>
      ) : null}
    </section>
  );
}
