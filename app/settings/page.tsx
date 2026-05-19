// file: app/settings/page.tsx
// Complete version with show/hide sections + multiple LinkedIn-style work experiences

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import Cropper from "react-easy-crop";
import {
  FaBriefcase,
  FaCheck,
  FaChevronDown,
  FaChevronUp,
  FaFacebook,
  FaGithub,
  FaGlobe,
  FaLinkedin,
  FaPlus,
  FaRotateLeft,
  FaRotateRight,
  FaTelegram,
  FaTrash,
  FaUpload,
  FaXmark,
  FaXTwitter,
} from "react-icons/fa6";
import { SiLine } from "react-icons/si";

import { useI18n } from "@/components/providers";

type Major = "" | "Computer Science" | "Computer Technology";

type Experience = {
  company?: string;
  position?: string;
  employmentType?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
  description?: string;
};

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

  experiences?: Experience[];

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
    professionalContactDesc: "Add your current work contact information.",
    workExperience: "Work Experience",
    workExperienceDesc:
      "Add multiple jobs like LinkedIn with start date, end date, and current job status.",
    addExperience: "Add Experience",
    remove: "Remove",
    company: "Company",
    position: "Position",
    employmentType: "Employment Type",
    location: "Location",
    startDate: "Start Date",
    endDate: "End Date",
    currentJob: "I currently work here",
    description: "Description",
    descriptionPlaceholder: "Describe your role, projects, and achievements...",
    workEmail: "Work Email",
    workPhone: "Work Phone",

    personalPhone: "Phone",
    address: "Address",

    socialLinks: "Social Media Links",
    socialLinksDesc: "Add your official social media and website links.",
    facebook: "Facebook",
    telegram: "Telegram",
    twitter: "X / Twitter",
    line: "Line",
    linkedin: "LinkedIn",
    github: "GitHub",
    website: "Custom Website",

    show: "Show",
    hide: "Hide",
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
    professionalContactDesc: "လက်ရှိ အလုပ်ဆက်သွယ်ရန် အချက်အလက်များ ထည့်ပါ။",
    workExperience: "အလုပ်အတွေ့အကြုံများ",
    workExperienceDesc:
      "LinkedIn ပုံစံအတိုင်း အလုပ်များကို Start Date, End Date, Current Job ဖြင့် ထည့်နိုင်သည်။",
    addExperience: "အလုပ်အတွေ့အကြုံ ထည့်မည်",
    remove: "ဖယ်ရှားမည်",
    company: "ကုမ္ပဏီ",
    position: "ရာထူး",
    employmentType: "အလုပ်အမျိုးအစား",
    location: "တည်နေရာ",
    startDate: "စတင်သည့်နေ့",
    endDate: "ပြီးဆုံးသည့်နေ့",
    currentJob: "လက်ရှိ ဒီနေရာတွင် အလုပ်လုပ်နေသည်",
    description: "ဖော်ပြချက်",
    descriptionPlaceholder: "တာဝန်များ၊ Project များနှင့် အောင်မြင်မှုများ ရေးပါ...",
    workEmail: "အလုပ် Email",
    workPhone: "အလုပ်ဖုန်း",

    personalPhone: "ဖုန်း",
    address: "လိပ်စာ",

    socialLinks: "လူမှုကွန်ယက် လင့်များ",
    socialLinksDesc: "သင့်၏ တရားဝင် Social Media နှင့် Website လင့်များ ထည့်ပါ။",
    facebook: "Facebook",
    telegram: "Telegram",
    twitter: "X / Twitter",
    line: "Line",
    linkedin: "LinkedIn",
    github: "GitHub",
    website: "Custom Website",

    show: "ပြမည်",
    hide: "ဖျောက်မည်",
  },
};

const emptyExperience: Experience = {
  company: "",
  position: "",
  employmentType: "",
  location: "",
  startDate: "",
  endDate: "",
  isCurrent: false,
  description: "",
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
    experiences: [],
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
          experiences: Array.isArray(data.experiences)
            ? data.experiences.map((item: Experience) => ({
                company: item.company || "",
                position: item.position || "",
                employmentType: item.employmentType || "",
                location: item.location || "",
                startDate: item.startDate || "",
                endDate: item.isCurrent ? "" : item.endDate || "",
                isCurrent: Boolean(item.isCurrent),
                description: item.description || "",
              }))
            : [],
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

  function addExperience() {
    setForm((prev) => ({
      ...prev,
      experiences: [...(prev.experiences || []), { ...emptyExperience }],
    }));
  }

  function removeExperience(index: number) {
    setForm((prev) => ({
      ...prev,
      experiences: (prev.experiences || []).filter((_, itemIndex) => {
        return itemIndex !== index;
      }),
    }));
  }

  function updateExperience(
    index: number,
    field: keyof Experience,
    value: string | boolean
  ) {
    setForm((prev) => {
      const experiences = [...(prev.experiences || [])];
      const current = {
        ...experiences[index],
        [field]: value,
      };

      if (field === "isCurrent" && value === true) {
        current.endDate = "";
      }

      experiences[index] = current;

      return {
        ...prev,
        experiences,
      };
    });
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

  async function saveProfile(e: FormEvent) {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const payload = {
        ...form,
        graduatedYear:
          form.graduatedYear === "" ? undefined : Number(form.graduatedYear),
        experiences: (form.experiences || []).map((item) => ({
          ...item,
          endDate: item.isCurrent ? "" : item.endDate || "",
        })),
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
      <section className="mm relative flex min-h-screen items-center justify-center overflow-hidden bg-[#94EFEE] px-4 py-10 text-slate-950">
        <GradientBackground />

        <div className="rounded-[2rem] border border-white/60 bg-white/80 p-10 text-center shadow-xl backdrop-blur-xl">
          <p className="text-xl font-black text-[#008B8B]">
            {t.loadingProfile}
          </p>
          <p className="mt-2 text-sm font-bold text-slate-500">
            {t.loadingText}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="mm relative min-h-screen overflow-hidden bg-[#94EFEE] px-4 py-10 text-slate-950">
      <GradientBackground />

      <div className="relative z-10 mx-auto max-w-6xl">
        <form onSubmit={saveProfile} className="space-y-8">
          <div className="overflow-hidden rounded-[2rem] border border-white/60 bg-white/80 shadow-xl backdrop-blur-xl">
            <div className="h-36 bg-gradient-to-r from-[#00BFC4] via-[#25C9C8] to-[#42D3E2]" />

            <div className="px-6 pb-8">
              <div className="-mt-16 flex flex-col items-center gap-4">
                <div className="relative">
                  <img
                    src={form.image || "/avatar.png"}
                    alt="Profile"
                    className="h-32 w-32 rounded-3xl border-4 border-white object-cover shadow-xl"
                  />

                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="absolute -bottom-3 -right-3 rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] p-3 text-white shadow-lg transition hover:scale-105"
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
                  <h2 className="text-3xl font-black text-slate-950">
                    {form.name || t.yourProfile}
                  </h2>

                  <p className="mt-1 font-bold text-slate-500">
                    {form.email}
                  </p>

                  <div className="mt-4 flex justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="rounded-2xl border border-[#25C9C8]/30 bg-white px-4 py-2 text-sm font-black text-[#008B8B] shadow-sm transition hover:bg-[#F8FFFF]"
                    >
                      {t.uploadPhoto}
                    </button>

                    {form.image && (
                      <button
                        type="button"
                        onClick={() => updateField("image", "")}
                        className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-black text-red-600 transition hover:bg-red-100"
                      >
                        {t.removePhoto}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <SettingsBlock title={t.accountInfo} showText={t.show} hideText={t.hide}>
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
              <label className="mb-2 block text-sm font-black text-slate-700">
                {t.bio}
              </label>

              <textarea
                rows={5}
                value={form.bio || ""}
                onChange={(event) => updateField("bio", event.target.value)}
                className="input font-bold"
                placeholder={t.bioPlaceholder}
              />
            </div>
          </SettingsBlock>

          <SettingsBlock
            title={t.personalContact}
            description={t.personalContactDesc}
            showText={t.show}
            hideText={t.hide}
          >
            <Input
              label={t.personalPhone}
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
            showText={t.show}
            hideText={t.hide}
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

          <SettingsBlock
            title={t.workExperience}
            description={t.workExperienceDesc}
            showText={t.show}
            hideText={t.hide}
          >
            <div className="md:col-span-2">
              <div className="space-y-5">
                {(form.experiences || []).map((experience, index) => (
                  <div
                    key={index}
                    className="rounded-[2rem] border border-[#25C9C8]/20 bg-[#F8FFFF] p-5 shadow-sm"
                  >
                    <div className="mb-5 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-lg">
                          <FaBriefcase />
                        </div>

                        <h3 className="text-lg font-black text-slate-950">
                          {experience.position || t.workExperience} #{index + 1}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeExperience(index)}
                        className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-black text-red-600 transition hover:bg-red-100"
                      >
                        <FaTrash className="inline-block" /> {t.remove}
                      </button>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                      <Input
                        label={t.company}
                        value={experience.company}
                        onChange={(value) =>
                          updateExperience(index, "company", value)
                        }
                      />

                      <Input
                        label={t.position}
                        value={experience.position}
                        onChange={(value) =>
                          updateExperience(index, "position", value)
                        }
                      />

                      <Input
                        label={t.employmentType}
                        value={experience.employmentType}
                        placeholder="Full-time / Part-time / Internship"
                        onChange={(value) =>
                          updateExperience(index, "employmentType", value)
                        }
                      />

                      <Input
                        label={t.location}
                        value={experience.location}
                        placeholder="Yangon, Myanmar"
                        onChange={(value) =>
                          updateExperience(index, "location", value)
                        }
                      />

                      <Input
                        label={t.startDate}
                        value={experience.startDate}
                        type="month"
                        onChange={(value) =>
                          updateExperience(index, "startDate", value)
                        }
                      />

                      <Input
                        label={t.endDate}
                        value={experience.endDate}
                        type="month"
                        disabled={experience.isCurrent}
                        onChange={(value) =>
                          updateExperience(index, "endDate", value)
                        }
                      />

                      <label className="flex items-center gap-3 rounded-2xl border border-[#25C9C8]/20 bg-white px-4 py-3 font-black text-slate-700 md:col-span-2">
                        <input
                          type="checkbox"
                          checked={Boolean(experience.isCurrent)}
                          onChange={(event) =>
                            updateExperience(
                              index,
                              "isCurrent",
                              event.target.checked
                            )
                          }
                          className="h-5 w-5 accent-[#008B8B]"
                        />
                        {t.currentJob}
                      </label>

                      <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-black text-slate-700">
                          {t.description}
                        </label>

                        <textarea
                          rows={4}
                          value={experience.description || ""}
                          onChange={(event) =>
                            updateExperience(
                              index,
                              "description",
                              event.target.value
                            )
                          }
                          className="input font-bold"
                          placeholder={t.descriptionPlaceholder}
                        />
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addExperience}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#25C9C8]/30 bg-white px-5 py-4 font-black text-[#008B8B] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#F8FFFF] hover:shadow-lg"
                >
                  <FaPlus />
                  {t.addExperience}
                </button>
              </div>
            </div>
          </SettingsBlock>

          <SettingsBlock
            title={t.socialLinks}
            description={t.socialLinksDesc}
            showText={t.show}
            hideText={t.hide}
          >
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
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-black text-emerald-700">
              {message}
            </div>
          )}

          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-black text-red-700">
              {error}
            </div>
          )}

          <div className="sticky bottom-4 z-10 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-6 py-3 font-black text-white shadow-xl transition hover:-translate-y-1 hover:shadow-2xl disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? t.saving : t.saveChanges}
            </button>
          </div>
        </form>
      </div>

      {cropModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 px-4 backdrop-blur">
          <div className="w-full max-w-lg rounded-3xl border border-white/20 bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-black">{t.editPhoto}</h2>

              <button
                type="button"
                onClick={closeCropModal}
                disabled={photoUploading}
                className="rounded-xl border border-slate-200 p-2 disabled:cursor-not-allowed disabled:opacity-50"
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
                <label className="mb-2 block text-sm font-black">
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
                  className="w-full accent-[#008B8B]"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  disabled={photoUploading}
                  onClick={() => setRotation((value) => value - 90)}
                  className="flex-1 rounded-2xl border border-slate-200 px-4 py-3 font-black disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <FaRotateLeft className="mx-auto" />
                </button>

                <button
                  type="button"
                  disabled={photoUploading}
                  onClick={() => setRotation((value) => value + 90)}
                  className="flex-1 rounded-2xl border border-slate-200 px-4 py-3 font-black disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <FaRotateRight className="mx-auto" />
                </button>
              </div>

              <button
                type="button"
                onClick={saveCroppedImage}
                disabled={photoUploading}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-6 py-3 font-black text-white shadow-xl transition hover:-translate-y-1 hover:shadow-2xl disabled:cursor-not-allowed disabled:opacity-60"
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

function SettingsBlock({
  title,
  description,
  children,
  showText,
  hideText,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  showText: string;
  hideText: string;
}) {
  const [open, setOpen] = useState(true);

  return (
    <div className="rounded-[2rem] border border-white/60 bg-white/80 p-6 shadow-xl backdrop-blur-xl">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between gap-4 text-left"
      >
        <div>
          <h2 className="text-2xl font-black text-slate-950">{title}</h2>

          {description && (
            <p className="mt-2 text-sm font-bold text-slate-500">
              {description}
            </p>
          )}
        </div>

        <span className="flex shrink-0 items-center gap-2 rounded-2xl bg-[#94EFEE]/70 px-4 py-2 text-sm font-black text-[#008B8B]">
          {open ? hideText : showText}
          {open ? <FaChevronUp /> : <FaChevronDown />}
        </span>
      </button>

      {open && <div className="mt-6 grid gap-5 md:grid-cols-2">{children}</div>}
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
      <label className="mb-2 block text-sm font-black text-slate-700">
        {label}
      </label>

      <input
        type={type}
        value={value || ""}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="input font-bold disabled:cursor-not-allowed disabled:opacity-70"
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
  children: ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-black text-slate-700">
        {label}
      </label>

      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="input font-bold"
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
  icon: ReactNode;
  label: string;
  value?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-black text-slate-700">
        {label}
      </label>

      <div className="flex items-center gap-3 rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] px-4 py-3 shadow-sm">
        <span className="text-xl text-[#008B8B]">{icon}</span>

        <input
          type="text"
          value={value || ""}
          onChange={(event) => onChange(event.target.value)}
          placeholder="https://..."
          className="w-full bg-transparent text-sm font-bold outline-none placeholder:text-slate-400"
        />
      </div>
    </div>
  );
}

function GradientBackground() {
  return (
    <>
      <div className="absolute inset-0 -z-10 bg-[#94EFEE]" />
      <div className="absolute left-0 top-0 -z-10 h-80 w-80 rounded-full bg-white/45 blur-3xl" />
      <div className="absolute bottom-0 right-0 -z-10 h-96 w-96 rounded-full bg-[#25C9C8]/40 blur-3xl" />
      <div className="absolute left-1/2 top-1/3 -z-10 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-white/25 blur-3xl" />
      <div className="absolute inset-x-0 top-0 -z-10 h-4 bg-[#25C9C8]" />
    </>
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