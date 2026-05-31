// file: components/image-upload-editor.tsx

"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  Camera,
  Check,
  ImagePlus,
  Loader2,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
  Trash2,
  Upload,
  X,
} from "lucide-react";

type ImageUploadEditorProps = {
  image?: string;
  onChange: (url: string) => void;
  uploadUrl?: string;
  title?: string;
  description?: string;
  rounded?: "full" | "square";
};

export default function ImageUploadEditor({
  image,
  onChange,
  uploadUrl = "/api/upload/profile-photo",
  title = "Profile photo",
  description = "Upload, crop, rotate and polish your profile image before saving.",
  rounded = "full",
}: ImageUploadEditorProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState("");
  const [fileName, setFileName] = useState("profile-image.jpg");
  const [zoom, setZoom] = useState(1);
  const [rotate, setRotate] = useState(0);
  const [flip, setFlip] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function selectImage(file?: File) {
    if (!file) return;
    setError("");
    setFileName(file.name || "profile-image.jpg");
    setPreview(URL.createObjectURL(file));
    setZoom(1);
    setRotate(0);
    setFlip(false);
    setOpen(true);
  }

  async function createEditedImage(): Promise<File> {
    const img = imageRef.current;
    if (!img) throw new Error("Image not ready");

    const size = 900;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas not supported");

    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.rotate((rotate * Math.PI) / 180);
    ctx.scale(flip ? -zoom : zoom, zoom);

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const drawWidth = imgRatio > 1 ? size * imgRatio : size;
    const drawHeight = imgRatio > 1 ? size : size / imgRatio;

    ctx.drawImage(img, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
    ctx.restore();

    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (!blob) return reject(new Error("Failed to create image"));
          resolve(
            new File(
              [blob],
              fileName.replace(/\.[^/.]+$/, "") + "-edited.jpg",
              {
                type: "image/jpeg",
              },
            ),
          );
        },
        "image/jpeg",
        0.92,
      );
    });
  }

  async function saveImage() {
    try {
      setSaving(true);
      setError("");

      const editedFile = await createEditedImage();
      const formData = new FormData();
      formData.append("file", editedFile);

      const res = await fetch(uploadUrl, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");

      const data = await res.json();
      onChange(data.image || data.url || data.secure_url || "");
      setOpen(false);
    } catch {
      setError("Image upload failed. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="h-20 bg-gradient-to-r from-[#00BFC4] via-[#25C9C8] to-[#008B8B]" />

        <div className="-mt-12 flex flex-col items-center gap-4 px-5 pb-5 sm:flex-row sm:items-end">
          <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-full border-4 border-white bg-slate-100 shadow-xl dark:border-slate-950 dark:bg-slate-900">
            {image ? (
              <Image src={image} alt={title} fill className="object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-slate-400">
                <ImagePlus size={34} />
              </div>
            )}

            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="absolute bottom-1 right-1 flex h-9 w-9 items-center justify-center rounded-full bg-[#008B8B] text-white shadow-lg transition hover:scale-105"
              aria-label="Upload image"
            >
              <Camera size={17} />
            </button>
          </div>

          <div className="flex-1 text-center sm:text-left">
            <h3 className="text-lg font-black text-slate-950 dark:text-white">
              {title}
            </h3>
            <p className="mt-1 text-sm font-semibold leading-6 text-slate-500 dark:text-slate-400">
              {description}
            </p>

            {error && (
              <p className="mt-2 text-sm font-bold text-red-600">{error}</p>
            )}

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#008B8B] px-5 py-3 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[#007777]"
              >
                <Upload size={17} />
                Upload Image
              </button>

              {image && (
                <button
                  type="button"
                  onClick={() => onChange("")}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-red-50 px-5 py-3 text-sm font-black text-red-600 transition hover:bg-red-100 dark:bg-red-950/30 dark:text-red-300"
                >
                  <Trash2 size={17} />
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(event) => selectImage(event.target.files?.[0])}
        />
      </div>

      {open && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/70 p-3 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-4xl overflow-hidden rounded-[32px] bg-white shadow-2xl dark:bg-slate-950">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <div>
                <h2 className="text-xl font-black text-slate-950 dark:text-white">
                  Edit image
                </h2>
                <p className="text-xs font-bold text-slate-400">
                  Crop, zoom, rotate and preview before upload.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-2xl bg-slate-100 p-3 text-slate-600 dark:bg-slate-900 dark:text-slate-300"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid gap-5 p-5 lg:grid-cols-[1fr_280px]">
              <div className="flex items-center justify-center rounded-[28px] bg-slate-100 p-4 dark:bg-slate-900">
                <div
                  className={`relative aspect-square w-full max-w-[460px] overflow-hidden bg-slate-200 ring-4 ring-white dark:bg-slate-800 dark:ring-slate-950 ${
                    rounded === "full" ? "rounded-full" : "rounded-[28px]"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    ref={imageRef}
                    src={preview}
                    alt="Preview"
                    className="h-full w-full object-cover"
                    style={{
                      transform: `scale(${zoom}) rotate(${rotate}deg) scaleX(${flip ? -1 : 1})`,
                    }}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <ControlBox title="Zoom">
                  <button
                    type="button"
                    onClick={() => setZoom((v) => Math.max(1, v - 0.1))}
                    className="rounded-xl bg-slate-100 p-3 dark:bg-slate-900"
                  >
                    <Minus size={16} />
                  </button>
                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="0.05"
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-full accent-[#008B8B]"
                  />
                  <button
                    type="button"
                    onClick={() => setZoom((v) => Math.min(3, v + 0.1))}
                    className="rounded-xl bg-slate-100 p-3 dark:bg-slate-900"
                  >
                    <Plus size={16} />
                  </button>
                </ControlBox>

                <div className="grid grid-cols-2 gap-3">
                  <ToolButton
                    onClick={() => setRotate((v) => v - 90)}
                    icon={<RotateCcw size={16} />}
                    label="Left"
                  />
                  <ToolButton
                    onClick={() => setRotate((v) => v + 90)}
                    icon={<RotateCw size={16} />}
                    label="Right"
                  />
                  <ToolButton onClick={() => setFlip((v) => !v)} label="Flip" />
                  <ToolButton
                    onClick={() => {
                      setZoom(1);
                      setRotate(0);
                      setFlip(false);
                    }}
                    label="Reset"
                  />
                </div>

                <button
                  type="button"
                  onClick={saveImage}
                  disabled={saving}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#008B8B] px-5 py-4 text-sm font-black text-white shadow-lg transition hover:bg-[#007777] disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Check size={18} />
                  )}
                  {saving ? "Uploading..." : "Save Edited Image"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ControlBox({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-900">
      <p className="mb-3 text-xs font-black uppercase tracking-widest text-slate-400">
        {title}
      </p>
      <div className="flex items-center gap-3">{children}</div>
    </div>
  );
}

function ToolButton({
  onClick,
  icon,
  label,
}: {
  onClick: () => void;
  icon?: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center justify-center gap-2 rounded-2xl bg-slate-100 px-4 py-3 text-sm font-black text-slate-700 transition hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
    >
      {icon}
      {label}
    </button>
  );
}
