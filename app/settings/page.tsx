// file: app/settings/page.tsx

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Cropper from "react-easy-crop";
import {
  FaCheck,
  FaFacebook,
  FaGithub,
  FaGlobe,
  FaLinkedin,
  FaRotateLeft,
  FaRotateRight,
  FaTelegram,
  FaUpload,
  FaXmark,
  FaXTwitter,
} from "react-icons/fa6";
import { SiLine } from "react-icons/si";

import { useI18n } from "@/components/providers";

type Major = "" | "Computer Science" | "Computer Technology";

type ProfileData = {
  name?: string;
  email?: string;
  image?: string;
  bio?: string;
  graduatedYear?: number | "";
  department?: Major;

  personalContact?: {
    phone?: string;
    email?: string;
    address?: string;
  };

  professionalContact?: {
    company?: string;
    position?: string;
    email?: string;
    phone?: string;
  };

  socialLinks?: {
    facebook?: string;
    telegram?: string;
    twitter?: string;
    line?: string;
    linkedin?: string;
    github?: string;
    website?: string;
  };
};

const text = {
  en: {
    loadingProfile: "Loading profile...",
    loadingText: "Please wait while we prepare your settings.",
    saveSuccess: "Profile updated successfully.",
    saveFailed: "Failed to save profile.",
    loadFailed: "Failed to load profile.",
    photoUploadFailed: "Photo upload failed.",
    saving: "Saving...",
    uploading: "Uploading...",
    saveChanges: "Save Changes",
    uploadPhoto: "Upload Photo",
    removePhoto: "Remove Photo",
    editPhoto: "Edit Profile Photo",
    savePhoto: "Save Photo",
    zoom: "Zoom",

    accountInfo: "Account Information",
    yourProfile: "Your Profile",
    fullName: "Full Name",
    email: "Email",
    graduatedYear: "Graduated Year",
    selectYear: "Select graduated year",
    major: "Major",
    selectMajor: "Select major",
    computerScience: "Computer Science",
    computerTechnology: "Computer Technology",
    bio: "Bio",
    bioPlaceholder: "Tell alumni about yourself...",

    personalContact: "Personal Contact",
    personalContactDesc: "Add your personal contact information.",
    professionalContact: "Professional Contact",
    professionalContactDesc: "Add your work and career information.",
    socialLinks: "Social Media Links",
    socialLinksDesc: "Add your official social media and website links.",

    phone: "Phone",
    address: "Address",
    company: "Company",
    position: "Position",
    workEmail: "Work Email",
    workPhone: "Work Phone",

    facebook: "Facebook",
    telegram: "Telegram",
    twitter: "X / Twitter",
    line: "Line",
    linkedin: "LinkedIn",
    github: "GitHub",
    website: "Custom Website",
  },

  mm: {
    loadingProfile: "ပရိုဖိုင် ဖွင့်နေသည်...",
    loadingText: "သင့်ဆက်တင်များ ပြင်ဆင်နေပါသည်။ ခဏစောင့်ပါ။",
    saveSuccess: "ပရိုဖိုင် ပြင်ဆင်ပြီးပါပြီ။",
    saveFailed: "ပရိုဖိုင် သိမ်းဆည်းမှု မအောင်မြင်ပါ။",
    loadFailed: "ပရိုဖိုင် ဖွင့်၍မရပါ။",
    photoUploadFailed: "ပရိုဖိုင်ပုံ တင်၍မရပါ။",
    saving: "သိမ်းနေသည်...",
    uploading: "တင်နေသည်...",
    saveChanges: "ပြောင်းလဲမှု သိမ်းမည်",
    uploadPhoto: "ပုံတင်မည်",
    removePhoto: "ပုံဖယ်မည်",
    editPhoto: "ပရိုဖိုင်ပုံ ပြင်မည်",
    savePhoto: "ပုံ သိမ်းမည်",
    zoom: "ချဲ့ / ချုံ့",

    accountInfo: "အကောင့် အချက်အလက်",
    yourProfile: "သင့်ပရိုဖိုင်",
    fullName: "အမည်အပြည့်အစုံ",
    email: "Email",
    graduatedYear: "ဘွဲ့ရနှစ်",
    selectYear: "ဘွဲ့ရနှစ် ရွေးမည်",
    major: "မေဂျာ",
    selectMajor: "မေဂျာ ရွေးမည်",
    computerScience: "Computer Science",
    computerTechnology: "Computer Technology",
    bio: "Bio",
    bioPlaceholder: "သင့်အကြောင်းကို ကျောင်းသားဟောင်းများသိအောင် ရေးပါ...",

    personalContact: "ကိုယ်ရေးကိုယ်တာ ဆက်သွယ်ရန်",
    personalContactDesc: "သင့်ကို ဆက်သွယ်နိုင်သော ကိုယ်ရေးအချက်အလက်များ ထည့်ပါ။",
    professionalContact: "အလုပ်ဆိုင်ရာ ဆက်သွယ်ရန်",
    professionalContactDesc: "လုပ်ငန်းနှင့် အသက်မွေးဝမ်းကြောင်း အချက်အလက်များ ထည့်ပါ။",
    socialLinks: "လူမှုကွန်ယက် လင့်များ",
    socialLinksDesc: "သင့်၏ တရားဝင် Social Media နှင့် Website လင့်များ ထည့်ပါ။",

    phone: "ဖုန်း",
    address: "လိပ်စာ",
    company: "ကုမ္ပဏီ",
    position: "ရာထူး",
    workEmail: "အလုပ် Email",
    workPhone: "အလုပ်ဖုန်း",

    facebook: "Facebook",
    telegram: "Telegram",
    twitter: "X / Twitter",
    line: "Line",
    linkedin: "LinkedIn",
    github: "GitHub",
    website: "Custom Website",
  },
};

export default function SettingsPage() {
  const { lang } = useI18n();
  const t = text[lang];

  const fileRef = useRef<HTMLInputElement | null>(null);

  const years = useMemo(() => {
    const currentYear = new Date().getFullYear();
    return Array.from(
      { length: currentYear - 2001 + 1 },
      (_, index) => currentYear - index
    );
  }, []);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState("");
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedPixels, setCroppedPixels] = useState<any>(null);

  const [form, setForm] = useState<ProfileData>({
    personalContact: {},
    professionalContact: {},
    socialLinks: {},
  });

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch("/api/me", { cache: "no-store" });

        if (res.status === 401) {
          window.location.href = "/login";
          return;
        }

        if (!res.ok) throw new Error("Failed");

        const data = await res.json();

        setForm({
          ...data,
          graduatedYear: data.graduatedYear || "",
          department: data.department || "",
          personalContact: {
            phone: data.personalContact?.phone || "",
            email: data.personalContact?.email || "",
            address: data.personalContact?.address || "",
          },
          professionalContact: {
            company: data.professionalContact?.company || "",
            position: data.professionalContact?.position || "",
            email: data.professionalContact?.email || "",
            phone: data.professionalContact?.phone || "",
          },
          socialLinks: {
            facebook: data.socialLinks?.facebook || "",
            telegram: data.socialLinks?.telegram || "",
            twitter: data.socialLinks?.twitter || "",
            line: data.socialLinks?.line || "",
            linkedin: data.socialLinks?.linkedin || "",
            github: data.socialLinks?.github || "",
            website: data.socialLinks?.website || "",
          },
        });
      } catch {
        setError(t.loadFailed);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [t.loadFailed]);

  function updateField(field: keyof ProfileData, value: any) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  function updateNested(
    section: "personalContact" | "professionalContact" | "socialLinks",
    field: string,
    value: string
  ) {
    setForm((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  }

  function uploadPhoto(file?: File) {
    if (!file) return;

    setError("");
    setMessage("");

    const reader = new FileReader();

    reader.onload = () => {
      setSelectedImage(String(reader.result));
      setCropModalOpen(true);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setRotation(0);
      setCroppedPixels(null);
    };

    reader.readAsDataURL(file);

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  }

  async function saveCroppedImage() {
    if (!selectedImage || !croppedPixels) return;

    setPhotoUploading(true);
    setError("");
    setMessage("");

    try {
      const blob = await getCroppedImageBlob(
        selectedImage,
        croppedPixels,
        rotation
      );

      const formData = new FormData();
      formData.append("file", blob, "profile.webp");

      const res = await fetch("/api/upload/profile-photo", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");

      const data = await res.json();

      updateField("image", data.image);
      setCropModalOpen(false);
      setSelectedImage("");
      setMessage(t.saveSuccess);
    } catch {
      setError(t.photoUploadFailed);
    } finally {
      setPhotoUploading(false);
    }
  }

  function closeCropModal() {
    if (photoUploading) return;
    setCropModalOpen(false);
    setSelectedImage("");
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const payload = {
        ...form,
        graduatedYear:
          form.graduatedYear === "" ? undefined : Number(form.graduatedYear),
      };

      const res = await fetch("/api/me", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed");

      setMessage(t.saveSuccess);
    } catch {
      setError(t.saveFailed);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
        <GradientBackground />
        <div className="glass-card p-10 text-center">
          <p className="text-xl font-black">{t.loadingProfile}</p>
          <p className="mt-2 text-sm text-slate-500">{t.loadingText}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="relative min-h-screen overflow-hidden px-4 py-10">
      <GradientBackground />

      <div className="mx-auto max-w-6xl">
        <form onSubmit={saveProfile} className="space-y-8">
          <div className="glass-card overflow-hidden">
            <div className="h-36 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

            <div className="px-6 pb-8">
              <div className="-mt-16 flex flex-col items-center gap-4">
                <div className="relative">
                  <img
                    src={form.image || "/avatar.png"}
                    alt="Profile"
                    className="h-32 w-32 rounded-3xl border-4 border-white object-cover shadow-xl dark:border-slate-900"
                  />

                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="absolute -bottom-3 -right-3 rounded-2xl bg-gradient-to-r from-indigo-500 to-pink-500 p-3 text-white shadow-lg transition hover:scale-105"
                    aria-label={t.uploadPhoto}
                  >
                    <FaUpload />
                  </button>
                </div>

                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(event) => uploadPhoto(event.target.files?.[0])}
                />

                <div className="text-center">
                  <h2 className="text-3xl font-black">
                    {form.name || t.yourProfile}
                  </h2>

                  <p className="mt-1 text-slate-500">{form.email}</p>

                  <div className="mt-4 flex justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="rounded-2xl border border-slate-200 bg-white/80 px-4 py-2 text-sm font-bold shadow-sm transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/70 dark:hover:bg-slate-800"
                    >
                      {t.uploadPhoto}
                    </button>

                    {form.image && (
                      <button
                        type="button"
                        onClick={() => updateField("image", "")}
                        className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-bold text-red-600 transition hover:bg-red-100 dark:border-red-900/40 dark:bg-red-950/40 dark:text-red-300"
                      >
                        {t.removePhoto}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <SettingsBlock title={t.accountInfo}>
            <Input
              label={t.fullName}
              value={form.name}
              onChange={(value) => updateField("name", value)}
            />

            <Input
              label={t.email}
              value={form.email}
              disabled
              onChange={() => {}}
            />

            <Select
              label={t.graduatedYear}
              value={String(form.graduatedYear || "")}
              onChange={(value) =>
                updateField(
                  "graduatedYear",
                  value === "" ? "" : Number(value)
                )
              }
            >
              <option value="">{t.selectYear}</option>
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </Select>

            <Select
              label={t.major}
              value={form.department || ""}
              onChange={(value) => updateField("department", value as Major)}
            >
              <option value="">{t.selectMajor}</option>
              <option value="Computer Science">{t.computerScience}</option>
              <option value="Computer Technology">
                {t.computerTechnology}
              </option>
            </Select>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-bold">{t.bio}</label>
              <textarea
                rows={5}
                value={form.bio || ""}
                onChange={(event) => updateField("bio", event.target.value)}
                className="input"
                placeholder={t.bioPlaceholder}
              />
            </div>
          </SettingsBlock>

          <SettingsBlock
            title={t.personalContact}
            description={t.personalContactDesc}
          >
            <Input
              label={t.phone}
              value={form.personalContact?.phone}
              onChange={(value) =>
                updateNested("personalContact", "phone", value)
              }
            />

            <Input
              label={t.email}
              value={form.personalContact?.email}
              onChange={(value) =>
                updateNested("personalContact", "email", value)
              }
            />

            <Input
              label={t.address}
              value={form.personalContact?.address}
              onChange={(value) =>
                updateNested("personalContact", "address", value)
              }
            />
          </SettingsBlock>

          <SettingsBlock
            title={t.professionalContact}
            description={t.professionalContactDesc}
          >
            <Input
              label={t.company}
              value={form.professionalContact?.company}
              onChange={(value) =>
                updateNested("professionalContact", "company", value)
              }
            />

            <Input
              label={t.position}
              value={form.professionalContact?.position}
              onChange={(value) =>
                updateNested("professionalContact", "position", value)
              }
            />

            <Input
              label={t.workEmail}
              value={form.professionalContact?.email}
              onChange={(value) =>
                updateNested("professionalContact", "email", value)
              }
            />

            <Input
              label={t.workPhone}
              value={form.professionalContact?.phone}
              onChange={(value) =>
                updateNested("professionalContact", "phone", value)
              }
            />
          </SettingsBlock>

          <SettingsBlock title={t.socialLinks} description={t.socialLinksDesc}>
            <SocialInput
              icon={<FaFacebook />}
              label={t.facebook}
              value={form.socialLinks?.facebook}
              onChange={(value) =>
                updateNested("socialLinks", "facebook", value)
              }
            />

            <SocialInput
              icon={<FaTelegram />}
              label={t.telegram}
              value={form.socialLinks?.telegram}
              onChange={(value) =>
                updateNested("socialLinks", "telegram", value)
              }
            />

            <SocialInput
              icon={<FaXTwitter />}
              label={t.twitter}
              value={form.socialLinks?.twitter}
              onChange={(value) =>
                updateNested("socialLinks", "twitter", value)
              }
            />

            <SocialInput
              icon={<SiLine />}
              label={t.line}
              value={form.socialLinks?.line}
              onChange={(value) => updateNested("socialLinks", "line", value)}
            />

            <SocialInput
              icon={<FaLinkedin />}
              label={t.linkedin}
              value={form.socialLinks?.linkedin}
              onChange={(value) =>
                updateNested("socialLinks", "linkedin", value)
              }
            />

            <SocialInput
              icon={<FaGithub />}
              label={t.github}
              value={form.socialLinks?.github}
              onChange={(value) =>
                updateNested("socialLinks", "github", value)
              }
            />

            <SocialInput
              icon={<FaGlobe />}
              label={t.website}
              value={form.socialLinks?.website}
              onChange={(value) =>
                updateNested("socialLinks", "website", value)
              }
            />
          </SettingsBlock>

          {message && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-bold text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-950/40 dark:text-emerald-300">
              {message}
            </div>
          )}

          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold text-red-700 dark:border-red-900/40 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </div>
          )}

          <div className="sticky bottom-4 z-10 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="gradient-btn disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? t.saving : t.saveChanges}
            </button>
          </div>
        </form>
      </div>

      {cropModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 px-4 backdrop-blur">
          <div className="w-full max-w-lg rounded-3xl border border-white/20 bg-white p-5 shadow-2xl dark:bg-slate-950">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-black">{t.editPhoto}</h2>

              <button
                type="button"
                onClick={closeCropModal}
                disabled={photoUploading}
                className="rounded-xl border border-slate-200 p-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700"
                aria-label="Close"
              >
                <FaXmark />
              </button>
            </div>

            <div className="relative h-80 overflow-hidden rounded-3xl bg-slate-900">
              <Cropper
                image={selectedImage}
                crop={crop}
                zoom={zoom}
                rotation={rotation}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onRotationChange={setRotation}
                onCropComplete={(_, croppedAreaPixels) =>
                  setCroppedPixels(croppedAreaPixels)
                }
              />
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-bold">
                  {t.zoom}
                </label>

                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.1}
                  value={zoom}
                  disabled={photoUploading}
                  onChange={(event) => setZoom(Number(event.target.value))}
                  className="w-full"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  disabled={photoUploading}
                  onClick={() => setRotation((value) => value - 90)}
                  className="flex-1 rounded-2xl border border-slate-200 px-4 py-3 font-bold disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700"
                >
                  <FaRotateLeft className="mx-auto" />
                </button>

                <button
                  type="button"
                  disabled={photoUploading}
                  onClick={() => setRotation((value) => value + 90)}
                  className="flex-1 rounded-2xl border border-slate-200 px-4 py-3 font-bold disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700"
                >
                  <FaRotateRight className="mx-auto" />
                </button>
              </div>

              <button
                type="button"
                onClick={saveCroppedImage}
                disabled={photoUploading}
                className="gradient-btn w-full disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FaCheck />
                {photoUploading ? t.uploading : t.savePhoto}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function GradientBackground() {
  return (
    <>
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-indigo-100 via-white to-pink-100 dark:from-slate-950 dark:via-indigo-950 dark:to-slate-950" />
      <div className="absolute left-10 top-10 -z-10 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl" />
      <div className="absolute bottom-10 right-10 -z-10 h-72 w-72 rounded-full bg-pink-400/20 blur-3xl" />
    </>
  );
}

function SettingsBlock({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="glass-card p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-black">{title}</h2>
        {description && (
          <p className="mt-2 text-sm text-slate-500">{description}</p>
        )}
      </div>

      <div className="grid gap-5 md:grid-cols-2">{children}</div>
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  disabled = false,
  type = "text",
  placeholder,
}: {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-bold">{label}</label>

      <input
        type={type}
        value={value || ""}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="input disabled:cursor-not-allowed disabled:opacity-70"
      />
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-bold">{label}</label>

      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="input"
      >
        {children}
      </select>
    </div>
  );
}

function SocialInput({
  icon,
  label,
  value,
  onChange,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-bold">{label}</label>

      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/70 px-4 py-3 shadow-sm dark:border-slate-700 dark:bg-slate-900/70">
        <span className="text-xl text-indigo-500">{icon}</span>

        <input
          type="text"
          value={value || ""}
          onChange={(event) => onChange(event.target.value)}
          placeholder="https://..."
          className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
        />
      </div>
    </div>
  );
}

function createImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.addEventListener("load", () => resolve(image));
    image.addEventListener("error", reject);
    image.src = url;
  });
}

async function getCroppedImageBlob(
  imageSrc: string,
  pixelCrop: any,
  rotation = 0
): Promise<Blob> {
  const image = await createImage(imageSrc);

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Canvas is not supported");
  }

  const rotRad = (rotation * Math.PI) / 180;
  const safeArea = Math.max(image.width, image.height) * 2;

  canvas.width = safeArea;
  canvas.height = safeArea;

  ctx.translate(safeArea / 2, safeArea / 2);
  ctx.rotate(rotRad);
  ctx.translate(-image.width / 2, -image.height / 2);
  ctx.drawImage(image, 0, 0);

  const data = ctx.getImageData(
    safeArea / 2 - image.width / 2 + pixelCrop.x,
    safeArea / 2 - image.height / 2 + pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height
  );

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  ctx.putImageData(data, 0, 0);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error("Failed to create image blob"));
        else resolve(blob);
      },
      "image/webp",
      0.9
    );
  });
}