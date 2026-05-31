// file: components/image-upload-editor.tsx

"use client";

import Image from "next/image";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import {
  Camera,
  Check,
  ImagePlus,
  Loader2,
  Minus,
  Move,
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
  compact?: boolean;
};

type Point = { x: number; y: number };

export default function ImageUploadEditor({
  image,
  onChange,
  uploadUrl = "/api/upload/profile-photo",
  title = "Profile photo",
  description = "Upload, move, crop, rotate and preview your profile image before saving.",
  rounded = "full",
  compact = false,
}: ImageUploadEditorProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const cropRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<Point | null>(null);
  const positionStartRef = useRef<Point>({ x: 0, y: 0 });

  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState("");
  const [fileName, setFileName] = useState("profile-image.jpg");
  const [zoom, setZoom] = useState(1);
  const [rotate, setRotate] = useState(0);
  const [flip, setFlip] = useState(false);
  const [position, setPosition] = useState<Point>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [croppedPreview, setCroppedPreview] = useState("");

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
      if (croppedPreview) URL.revokeObjectURL(croppedPreview);
    };
  }, [preview, croppedPreview]);

  function selectImage(file?: File) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (preview) URL.revokeObjectURL(preview);

    setError("");
    setFileName(file.name || "profile-image.jpg");
    setPreview(URL.createObjectURL(file));
    setZoom(1);
    setRotate(0);
    setFlip(false);
    setPosition({ x: 0, y: 0 });
    setCroppedPreview("");
    setOpen(true);

    if (inputRef.current) inputRef.current.value = "";
  }

  function startDrag(event: React.PointerEvent<HTMLDivElement>) {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStartRef.current = { x: event.clientX, y: event.clientY };
    positionStartRef.current = position;
    setDragging(true);
  }

  function moveDrag(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragStartRef.current) return;

    const dx = event.clientX - dragStartRef.current.x;
    const dy = event.clientY - dragStartRef.current.y;

    setPosition({
      x: positionStartRef.current.x + dx,
      y: positionStartRef.current.y + dy,
    });
  }

  function stopDrag(event: React.PointerEvent<HTMLDivElement>) {
    dragStartRef.current = null;
    setDragging(false);
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Pointer capture may already be released on some browsers.
    }
  }

  function resetEditor() {
    setZoom(1);
    setRotate(0);
    setFlip(false);
    setPosition({ x: 0, y: 0 });
    setCroppedPreview("");
  }

  async function createEditedImage(): Promise<File> {
    const img = imageRef.current;
    const cropBox = cropRef.current;
    if (!img || !cropBox) throw new Error("Image not ready");

    const displaySize = cropBox.getBoundingClientRect().width;
    const outputSize = 900;
    const scaleToCanvas = outputSize / displaySize;

    const canvas = document.createElement("canvas");
    canvas.width = outputSize;
    canvas.height = outputSize;

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas not supported");

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const baseWidth = imgRatio > 1 ? displaySize * imgRatio : displaySize;
    const baseHeight = imgRatio > 1 ? displaySize : displaySize / imgRatio;

    ctx.clearRect(0, 0, outputSize, outputSize);
    ctx.save();
    ctx.translate(outputSize / 2 + position.x * scaleToCanvas, outputSize / 2 + position.y * scaleToCanvas);
    ctx.rotate((rotate * Math.PI) / 180);
    ctx.scale(flip ? -zoom : zoom, zoom);
    ctx.drawImage(
      img,
      (-baseWidth * scaleToCanvas) / 2,
      (-baseHeight * scaleToCanvas) / 2,
      baseWidth * scaleToCanvas,
      baseHeight * scaleToCanvas,
    );
    ctx.restore();

    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (!blob) return reject(new Error("Failed to create image"));
          resolve(
            new File([blob], fileName.replace(/\.[^/.]+$/, "") + "-cropped.jpg", {
              type: "image/jpeg",
            }),
          );
        },
        "image/jpeg",
        0.92,
      );
    });
  }

  async function updateCroppedPreview() {
    try {
      const file = await createEditedImage();
      if (croppedPreview) URL.revokeObjectURL(croppedPreview);
      setCroppedPreview(URL.createObjectURL(file));
    } catch {
      setError("Preview failed. Please try again.");
    }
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
      const uploadedUrl = data.image || data.url || data.secure_url || "";
      if (!uploadedUrl) throw new Error("Upload URL missing");

      onChange(uploadedUrl);
      setOpen(false);
    } catch {
      setError("Image upload failed. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      {compact ? (
        <div className="group relative h-20 w-20 overflow-hidden rounded-2xl border-4 border-white bg-slate-50 shadow-sm sm:h-24 sm:w-24">
          {image ? (
            <Image src={image} alt={title} fill priority className="object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-400">
              <ImagePlus size={28} />
            </div>
          )}

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="absolute inset-0 flex items-center justify-center bg-black/45 text-white opacity-0 transition group-hover:opacity-100"
            aria-label="Upload profile photo"
          >
            <Camera size={20} />
          </button>
        </div>
      ) : (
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
              <h3 className="text-lg font-black text-slate-950 dark:text-white">{title}</h3>
              <p className="mt-1 text-sm font-semibold leading-6 text-slate-500 dark:text-slate-400">
                {description}
              </p>

              {error && <p className="mt-2 text-sm font-bold text-red-600">{error}</p>}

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
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => selectImage(event.target.files?.[0])}
      />

      {open && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/70 p-3 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-5xl overflow-hidden rounded-[32px] bg-white shadow-2xl dark:bg-slate-950">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <div>
                <h2 className="text-xl font-black text-slate-950 dark:text-white">Edit profile photo</h2>
                <p className="text-xs font-bold text-slate-400">
                  Drag the image to move the needed part into the crop box.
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

            {error && <p className="mx-5 mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600">{error}</p>}

            <div className="grid gap-5 p-5 lg:grid-cols-[1fr_300px]">
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <PreviewPanel title="Original photo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={preview} alt="Original preview" className="h-full w-full object-contain" />
                  </PreviewPanel>

                  <PreviewPanel title="Crop area">
                    <div
                      ref={cropRef}
                      onPointerDown={startDrag}
                      onPointerMove={moveDrag}
                      onPointerUp={stopDrag}
                      onPointerCancel={stopDrag}
                      className={`relative aspect-square w-full max-w-[420px] touch-none overflow-hidden bg-slate-200 ring-4 ring-white dark:bg-slate-800 dark:ring-slate-950 ${
                        rounded === "full" ? "rounded-full" : "rounded-[28px]"
                      } ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        ref={imageRef}
                        src={preview}
                        alt="Crop preview"
                        draggable={false}
                        className="pointer-events-none h-full w-full select-none object-cover"
                        style={{
                          transform: `translate(${position.x}px, ${position.y}px) scale(${zoom}) rotate(${rotate}deg) scaleX(${flip ? -1 : 1})`,
                        }}
                      />

                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0">
                        <div className="flex items-center gap-1 rounded-full bg-black/45 px-3 py-1.5 text-[11px] font-black text-white opacity-90">
                          <Move size={13} /> Drag to move
                        </div>
                      </div>
                    </div>
                  </PreviewPanel>
                </div>

                {croppedPreview && (
                  <PreviewPanel title="Final cropped preview">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={croppedPreview} alt="Final cropped preview" className="h-full w-full object-cover" />
                  </PreviewPanel>
                )}
              </div>

              <div className="space-y-4">
                <ControlBox title="Zoom">
                  <button
                    type="button"
                    onClick={() => setZoom((v) => Math.max(1, Number((v - 0.1).toFixed(2))))}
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
                    onClick={() => setZoom((v) => Math.min(3, Number((v + 0.1).toFixed(2))))}
                    className="rounded-xl bg-slate-100 p-3 dark:bg-slate-900"
                  >
                    <Plus size={16} />
                  </button>
                </ControlBox>

                <ControlBox title="Move crop position">
                  <div className="grid w-full grid-cols-3 gap-2">
                    <span />
                    <MoveButton label="↑" onClick={() => setPosition((p) => ({ ...p, y: p.y - 12 }))} />
                    <span />
                    <MoveButton label="←" onClick={() => setPosition((p) => ({ ...p, x: p.x - 12 }))} />
                    <MoveButton label="Center" onClick={() => setPosition({ x: 0, y: 0 })} />
                    <MoveButton label="→" onClick={() => setPosition((p) => ({ ...p, x: p.x + 12 }))} />
                    <span />
                    <MoveButton label="↓" onClick={() => setPosition((p) => ({ ...p, y: p.y + 12 }))} />
                    <span />
                  </div>
                </ControlBox>

                <div className="grid grid-cols-2 gap-3">
                  <ToolButton onClick={() => setRotate((v) => v - 90)} icon={<RotateCcw size={16} />} label="Left" />
                  <ToolButton onClick={() => setRotate((v) => v + 90)} icon={<RotateCw size={16} />} label="Right" />
                  <ToolButton onClick={() => setFlip((v) => !v)} label="Flip" />
                  <ToolButton onClick={resetEditor} label="Reset" />
                </div>

                <button
                  type="button"
                  onClick={updateCroppedPreview}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-100 px-5 py-4 text-sm font-black text-slate-700 transition hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-200"
                >
                  Preview Crop
                </button>

                <button
                  type="button"
                  onClick={saveImage}
                  disabled={saving}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#008B8B] px-5 py-4 text-sm font-black text-white shadow-lg transition hover:bg-[#007777] disabled:opacity-60"
                >
                  {saving ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
                  {saving ? "Uploading..." : "Save Cropped Image"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function PreviewPanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[28px] bg-slate-100 p-4 dark:bg-slate-900">
      <p className="mb-3 text-xs font-black uppercase tracking-widest text-slate-400">{title}</p>
      <div className="flex min-h-[260px] items-center justify-center overflow-hidden rounded-[24px] bg-white dark:bg-slate-950">
        {children}
      </div>
    </div>
  );
}

function ControlBox({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-900">
      <p className="mb-3 text-xs font-black uppercase tracking-widest text-slate-400">{title}</p>
      <div className="flex items-center gap-3">{children}</div>
    </div>
  );
}

function ToolButton({ onClick, icon, label }: { onClick: () => void; icon?: React.ReactNode; label: string }) {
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

function MoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-xl bg-white px-2 py-2 text-xs font-black text-slate-700 shadow-sm transition hover:bg-slate-100 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
    >
      {label}
    </button>
  );
}
