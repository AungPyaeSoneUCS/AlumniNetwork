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
  RefreshCcw,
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

type Point = {
  x: number;
  y: number;
};

export default function ImageUploadEditor({
  image,
  onChange,
  uploadUrl = "/api/upload/profile-photo",
  title = "Profile photo",
  description = "Upload your photo, move it into position, crop, rotate, and save.",
  rounded = "full",
  compact = false,
}: ImageUploadEditorProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const cropRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<Point | null>(null);
  const startPositionRef = useRef<Point>({ x: 0, y: 0 });

  const [modalOpen, setModalOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const [fileName, setFileName] = useState("profile-photo.jpg");

  const [zoom, setZoom] = useState(1.15);
  const [rotate, setRotate] = useState(0);
  const [flip, setFlip] = useState(false);
  const [position, setPosition] = useState<Point>({ x: 0, y: 0 });

  const [dragging, setDragging] = useState(false);
  const [finalPreview, setFinalPreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (finalPreview) URL.revokeObjectURL(finalPreview);
    };
  }, [previewUrl, finalPreview]);

  function openFilePicker() {
    inputRef.current?.click();
  }

  function handleSelect(file?: File) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please choose a valid image file.");
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (finalPreview) URL.revokeObjectURL(finalPreview);

    const url = URL.createObjectURL(file);

    setPreviewUrl(url);
    setFileName(file.name || "profile-photo.jpg");
    setZoom(1.15);
    setRotate(0);
    setFlip(false);
    setPosition({ x: 0, y: 0 });
    setFinalPreview("");
    setError("");
    setModalOpen(true);

    if (inputRef.current) inputRef.current.value = "";
  }

  function startDrag(event: React.PointerEvent<HTMLDivElement>) {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);

    dragStartRef.current = {
      x: event.clientX,
      y: event.clientY,
    };

    startPositionRef.current = position;
    setDragging(true);
  }

  function moveDrag(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragStartRef.current) return;

    const dx = event.clientX - dragStartRef.current.x;
    const dy = event.clientY - dragStartRef.current.y;

    setPosition({
      x: startPositionRef.current.x + dx,
      y: startPositionRef.current.y + dy,
    });
  }

  function stopDrag(event: React.PointerEvent<HTMLDivElement>) {
    dragStartRef.current = null;
    setDragging(false);

    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // ignored
    }
  }

  function resetEditor() {
    setZoom(1.15);
    setRotate(0);
    setFlip(false);
    setPosition({ x: 0, y: 0 });
    setFinalPreview("");
    setError("");
  }

  async function createCroppedFile(): Promise<File> {
    const img = imgRef.current;
    const cropBox = cropRef.current;

    if (!img || !cropBox) {
      throw new Error("Image is not ready.");
    }

    const cropSize = cropBox.getBoundingClientRect().width;
    const outputSize = 900;

    const canvas = document.createElement("canvas");
    canvas.width = outputSize;
    canvas.height = outputSize;

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas is not supported.");

    const naturalW = img.naturalWidth;
    const naturalH = img.naturalHeight;

    const imageRatio = naturalW / naturalH;
    const cropRatio = 1;

    let baseW = cropSize;
    let baseH = cropSize;

    if (imageRatio > cropRatio) {
      baseH = cropSize;
      baseW = cropSize * imageRatio;
    } else {
      baseW = cropSize;
      baseH = cropSize / imageRatio;
    }

    const scale = outputSize / cropSize;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, outputSize, outputSize);

    ctx.save();

    ctx.translate(
      outputSize / 2 + position.x * scale,
      outputSize / 2 + position.y * scale,
    );

    ctx.rotate((rotate * Math.PI) / 180);
    ctx.scale(flip ? -zoom : zoom, zoom);

    ctx.drawImage(
      img,
      (-baseW * scale) / 2,
      (-baseH * scale) / 2,
      baseW * scale,
      baseH * scale,
    );

    ctx.restore();

    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error("Could not create cropped image."));
            return;
          }

          const cleanName = fileName.replace(/\.[^/.]+$/, "");
          resolve(
            new File([blob], `${cleanName}-cropped.jpg`, {
              type: "image/jpeg",
            }),
          );
        },
        "image/jpeg",
        0.92,
      );
    });
  }

  async function generateFinalPreview() {
    try {
      setError("");

      const file = await createCroppedFile();

      if (finalPreview) URL.revokeObjectURL(finalPreview);
      setFinalPreview(URL.createObjectURL(file));
    } catch {
      setError("Preview failed. Please adjust the image and try again.");
    }
  }

  async function saveImage() {
    try {
      setSaving(true);
      setError("");

      const file = await createCroppedFile();

      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(uploadUrl, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Upload failed.");
      }

      const data = await res.json();
      const uploadedUrl = data.image || data.url || data.secure_url || "";

      if (!uploadedUrl) {
        throw new Error("Upload URL missing.");
      }

      onChange(uploadedUrl);
      setModalOpen(false);
      setFinalPreview("");
    } catch {
      setError("Image upload failed. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      {compact ? (
        <div className="group relative h-24 w-24 overflow-hidden rounded-3xl border-4 border-white bg-slate-100 shadow-xl dark:border-slate-950 dark:bg-slate-900">
          {image ? (
            <Image src={image} alt={title} fill priority className="object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-400">
              <ImagePlus size={30} />
            </div>
          )}

          <button
            type="button"
            onClick={openFilePicker}
            className="absolute inset-0 flex items-center justify-center bg-slate-950/55 text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100"
          >
            <Camera size={22} />
          </button>
        </div>
      ) : (
        <section className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="relative h-28 bg-gradient-to-br from-teal-500 via-cyan-500 to-indigo-500">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.45),transparent_30%)]" />
          </div>

          <div className="-mt-14 px-5 pb-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
              <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-[36px] border-4 border-white bg-slate-100 shadow-2xl dark:border-slate-950 dark:bg-slate-900">
                {image ? (
                  <Image src={image} alt={title} fill priority className="object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-400">
                    <ImagePlus size={40} />
                  </div>
                )}

                <button
                  type="button"
                  onClick={openFilePicker}
                  className="absolute bottom-2 right-2 flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-lg transition hover:scale-105 hover:bg-teal-700"
                >
                  <Camera size={18} />
                </button>
              </div>

              <div className="flex-1">
                <h3 className="text-xl font-black text-slate-950 dark:text-white">
                  {title}
                </h3>
                <p className="mt-1 max-w-xl text-sm font-medium leading-6 text-slate-500 dark:text-slate-400">
                  {description}
                </p>

                {error && (
                  <p className="mt-3 rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600 dark:bg-red-950/30 dark:text-red-300">
                    {error}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={openFilePicker}
                    className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5 dark:bg-white dark:text-slate-950"
                  >
                    <Upload size={17} />
                    Upload New Photo
                  </button>

                  {image && (
                    <button
                      type="button"
                      onClick={() => onChange("")}
                      className="inline-flex items-center gap-2 rounded-2xl bg-red-50 px-5 py-3 text-sm font-black text-red-600 transition hover:bg-red-100 dark:bg-red-950/30 dark:text-red-300"
                    >
                      <Trash2 size={17} />
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <input
        ref={inputRef}
        hidden
        type="file"
        accept="image/*"
        onChange={(event) => handleSelect(event.target.files?.[0])}
      />

      {modalOpen && previewUrl && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/75 p-3 backdrop-blur-md sm:items-center">
          <div className="max-h-[95vh] w-full max-w-6xl overflow-y-auto rounded-[34px] border border-white/10 bg-white shadow-2xl dark:bg-slate-950">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/90 px-5 py-4 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/90">
              <div>
                <h2 className="text-lg font-black text-slate-950 dark:text-white">
                  Edit profile photo
                </h2>
                <p className="text-xs font-bold text-slate-400">
                  Move the photo until the needed part is inside the crop area.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-2xl bg-slate-100 p-3 text-slate-600 transition hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid gap-5 p-5 lg:grid-cols-[1fr_340px]">
              <div className="space-y-5">
                <div className="grid gap-5 md:grid-cols-2">
                  <EditorCard title="Original photo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewUrl}
                      alt="Original photo"
                      className="max-h-[360px] w-full object-contain"
                    />
                  </EditorCard>

                  <EditorCard title="Move and crop">
                    <div
                      ref={cropRef}
                      onPointerDown={startDrag}
                      onPointerMove={moveDrag}
                      onPointerUp={stopDrag}
                      onPointerCancel={stopDrag}
                      className={`relative aspect-square w-full max-w-[420px] touch-none overflow-hidden bg-slate-200 shadow-inner dark:bg-slate-800 ${
                        rounded === "full" ? "rounded-full" : "rounded-[32px]"
                      } ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        ref={imgRef}
                        src={previewUrl}
                        alt="Crop area"
                        draggable={false}
                        className="pointer-events-none h-full w-full select-none object-cover"
                        style={{
                          transform: `translate(${position.x}px, ${position.y}px) rotate(${rotate}deg) scaleX(${
                            flip ? -1 : 1
                          }) scale(${zoom})`,
                          transformOrigin: "center",
                        }}
                      />

                      <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/60" />

                      <div className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 rounded-full bg-slate-950/60 px-3 py-1.5 text-xs font-black text-white backdrop-blur">
                        <span className="inline-flex items-center gap-1">
                          <Move size={13} />
                          Drag photo
                        </span>
                      </div>
                    </div>
                  </EditorCard>
                </div>

                {finalPreview && (
                  <EditorCard title="Final preview">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={finalPreview}
                      alt="Final cropped preview"
                      className={`h-44 w-44 object-cover shadow-xl ${
                        rounded === "full" ? "rounded-full" : "rounded-[32px]"
                      }`}
                    />
                  </EditorCard>
                )}
              </div>

              <aside className="space-y-4">
                {error && (
                  <div className="rounded-3xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600 dark:bg-red-950/30 dark:text-red-300">
                    {error}
                  </div>
                )}

                <Panel title="Zoom">
                  <div className="flex items-center gap-3">
                    <IconButton
                      onClick={() =>
                        setZoom((value) => Math.max(1, Number((value - 0.1).toFixed(2))))
                      }
                    >
                      <Minus size={16} />
                    </IconButton>

                    <input
                      type="range"
                      min="1"
                      max="3"
                      step="0.05"
                      value={zoom}
                      onChange={(event) => setZoom(Number(event.target.value))}
                      className="w-full accent-teal-600"
                    />

                    <IconButton
                      onClick={() =>
                        setZoom((value) => Math.min(3, Number((value + 0.1).toFixed(2))))
                      }
                    >
                      <Plus size={16} />
                    </IconButton>
                  </div>
                </Panel>

                <Panel title="Position">
                  <div className="grid grid-cols-3 gap-2">
                    <span />
                    <SmallButton onClick={() => setPosition((p) => ({ ...p, y: p.y - 16 }))}>
                      ↑
                    </SmallButton>
                    <span />

                    <SmallButton onClick={() => setPosition((p) => ({ ...p, x: p.x - 16 }))}>
                      ←
                    </SmallButton>
                    <SmallButton onClick={() => setPosition({ x: 0, y: 0 })}>
                      Center
                    </SmallButton>
                    <SmallButton onClick={() => setPosition((p) => ({ ...p, x: p.x + 16 }))}>
                      →
                    </SmallButton>

                    <span />
                    <SmallButton onClick={() => setPosition((p) => ({ ...p, y: p.y + 16 }))}>
                      ↓
                    </SmallButton>
                    <span />
                  </div>
                </Panel>

                <div className="grid grid-cols-2 gap-3">
                  <ActionButton onClick={() => setRotate((value) => value - 90)}>
                    <RotateCcw size={16} />
                    Left
                  </ActionButton>

                  <ActionButton onClick={() => setRotate((value) => value + 90)}>
                    <RotateCw size={16} />
                    Right
                  </ActionButton>

                  <ActionButton onClick={() => setFlip((value) => !value)}>
                    Flip
                  </ActionButton>

                  <ActionButton onClick={resetEditor}>
                    <RefreshCcw size={16} />
                    Reset
                  </ActionButton>
                </div>

                <button
                  type="button"
                  onClick={generateFinalPreview}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-100 px-5 py-4 text-sm font-black text-slate-800 transition hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  Preview Crop
                </button>

                <button
                  type="button"
                  onClick={saveImage}
                  disabled={saving}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-teal-600 px-5 py-4 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
                  {saving ? "Uploading..." : "Save Profile Photo"}
                </button>
              </aside>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function EditorCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[30px] border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
      <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-slate-400">
        {title}
      </p>
      <div className="flex min-h-[320px] items-center justify-center overflow-hidden rounded-[26px] bg-white p-3 dark:bg-slate-950">
        {children}
      </div>
    </div>
  );
}

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
      <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-slate-400">
        {title}
      </p>
      {children}
    </div>
  );
}

function IconButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 transition hover:bg-slate-200 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
    >
      {children}
    </button>
  );
}

function ActionButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
    >
      {children}
    </button>
  );
}

function SmallButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-2xl bg-slate-100 px-3 py-3 text-xs font-black text-slate-700 transition hover:bg-slate-200 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
    >
      {children}
    </button>
  );
}