// file: app/settings/page.tsx

"use client";

import type React from "react";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  FaBriefcase,
  FaEnvelope,
  FaFacebook,
  FaGithub,
  FaGlobe,
  FaInstagram,
  FaLinkedin,
  FaLocationDot,
  FaPhone,
  FaTelegram,
  FaTiktok,
  FaUpload,
  FaWhatsapp,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import { SiLine } from "react-icons/si";

import { useI18n } from "@/components/providers";

type Major = "" | "Computer Science" | "Computer Technology";

type Experience = {
  company?: string;
  position?: string;
  employmentType?: string;
  location?: string;
  phone?: string;
  email?: string;
  salary?: string;
  website?: string;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
  description?: string;
};

type ProfileData = {
  _id?: string;
  name?: string;
  email?: string;
  image?: string;
  bio?: string;
  graduatedYear?: number | "";
  department?: Major;

  contactInfo?: {
    phone?: string;
    email?: string;
    address?: string;
    company?: string;
    position?: string;
  };

  experiences?: Experience[];

  socialLinks?: {
    facebook?: string;
    telegram?: string;
    instagram?: string;
    youtube?: string;
    linkedin?: string;
    github?: string;
    tiktok?: string;
    viber?: string;
    line?: string;
    x?: string;
    whatsapp?: string;
  };
};

const text = {
  en: {
    title: "Profile Settings",
    subtitle: "Update your public alumni profile information.",
    loading: "Loading profile...",
    saveSuccess: "Profile updated successfully.",
    saveFailed: "Failed to save profile.",
    photoUploadFailed: "Photo upload failed.",
    saving: "Saving...",
    saveChanges: "Save Changes",
    uploadPhoto: "Upload Photo",

    profileInfo: "Profile Information",
    contactInfo: "Contact Information",
    workExperience: "Work Experience",
    socialLinks: "Social Links",

    fullName: "Full Name",
    email: "Email",
    graduatedYear: "Graduated Year",
    department: "Department",
    selectDepartment: "Select department",
    bio: "Bio",
    bioPlaceholder: "Tell alumni about yourself...",

    phone: "Phone",
    address: "Address",
    company: "Company",
    position: "Position",

    addExperience: "Add Experience",
    remove: "Remove",
    employmentType: "Employment Type",
    location: "Location",
    salary: "Salary",
    website: "Website",
    startDate: "Start Date",
    endDate: "End Date",
    currentJob: "I currently work here",
    description: "Description",

    facebook: "Facebook",
    telegram: "Telegram",
    instagram: "Instagram",
    youtube: "YouTube",
    linkedin: "LinkedIn",
    github: "GitHub",
    tiktok: "TikTok",
    viber: "Viber",
    line: "Line",
    x: "X",
    whatsapp: "WhatsApp",
  },

  mm: {
    title: "ပရိုဖိုင် ဆက်တင်များ",
    subtitle: "သင့် public alumni profile အချက်အလက်များကို ပြင်ဆင်ပါ။",
    loading: "ပရိုဖိုင် ဖွင့်နေသည်...",
    saveSuccess: "ပရိုဖိုင် ပြင်ဆင်ပြီးပါပြီ။",
    saveFailed: "ပရိုဖိုင် သိမ်းဆည်းမှု မအောင်မြင်ပါ။",
    photoUploadFailed: "ပရိုဖိုင်ပုံ တင်၍မရပါ။",
    saving: "သိမ်းနေသည်...",
    saveChanges: "ပြောင်းလဲမှု သိမ်းမည်",
    uploadPhoto: "ပုံတင်မည်",

    profileInfo: "ပရိုဖိုင် အချက်အလက်",
    contactInfo: "ဆက်သွယ်ရန် အချက်အလက်",
    workExperience: "အလုပ်အတွေ့အကြုံ",
    socialLinks: "Social Links",

    fullName: "အမည်",
    email: "Email",
    graduatedYear: "ဘွဲ့ရနှစ်",
    department: "ဌာန",
    selectDepartment: "ဌာန ရွေးမည်",
    bio: "Bio",
    bioPlaceholder: "သင့်အကြောင်း ရေးပါ...",

    phone: "ဖုန်း",
    address: "လိပ်စာ",
    company: "ကုမ္ပဏီ",
    position: "ရာထူး",

    addExperience: "အတွေ့အကြုံ ထည့်မည်",
    remove: "ဖယ်မည်",
    employmentType: "အလုပ်အမျိုးအစား",
    location: "တည်နေရာ",
    salary: "လစာ",
    website: "Website",
    startDate: "စတင်သည့်ရက်",
    endDate: "ပြီးဆုံးသည့်ရက်",
    currentJob: "လက်ရှိ အလုပ်လုပ်နေသည်",
    description: "ဖော်ပြချက်",

    facebook: "Facebook",
    telegram: "Telegram",
    instagram: "Instagram",
    youtube: "YouTube",
    linkedin: "LinkedIn",
    github: "GitHub",
    tiktok: "TikTok",
    viber: "Viber",
    line: "Line",
    x: "X",
    whatsapp: "WhatsApp",
  },
};

const emptyProfile: ProfileData = {
  name: "",
  email: "",
  image: "",
  bio: "",
  graduatedYear: "",
  department: "",
  contactInfo: {
    phone: "",
    email: "",
    address: "",
    company: "",
    position: "",
  },
  experiences: [],
  socialLinks: {
    facebook: "",
    telegram: "",
    instagram: "",
    youtube: "",
    linkedin: "",
    github: "",
    tiktok: "",
    viber: "",
    line: "",
    x: "",
    whatsapp: "",
  },
};

export default function SettingsPage() {
  const { lang } = useI18n();
  const currentLang = lang === "mm" ? "mm" : "en";
  const t = text[currentLang];

  const fileRef = useRef<HTMLInputElement | null>(null);

  const [form, setForm] = useState<ProfileData>(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    setLoading(true);

    try {
      const res = await fetch("/api/me", {
        cache: "no-store",
      });

      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }

      if (!res.ok) throw new Error("Failed");

      const data = await res.json();

      setForm({
        ...emptyProfile,
        ...data,
        graduatedYear: data.graduatedYear || "",
        contactInfo: {
          ...emptyProfile.contactInfo,
          ...data.contactInfo,
        },
        experiences: Array.isArray(data.experiences) ? data.experiences : [],
        socialLinks: {
          ...emptyProfile.socialLinks,
          ...data.socialLinks,
        },
      });
    } catch {
      setError(t.saveFailed);
    } finally {
      setLoading(false);
    }
  }

  function updateField<K extends keyof ProfileData>(
    key: K,
    value: ProfileData[K]
  ) {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  }

  function updateContactField(
    key: keyof NonNullable<ProfileData["contactInfo"]>,
    value: string
  ) {
    setForm((prev) => ({
      ...prev,
      contactInfo: {
        ...prev.contactInfo,
        [key]: value,
      },
    }));
  }

  function updateSocialField(
    key: keyof NonNullable<ProfileData["socialLinks"]>,
    value: string
  ) {
    setForm((prev) => ({
      ...prev,
      socialLinks: {
        ...prev.socialLinks,
        [key]: value,
      },
    }));
  }

  function addExperience() {
    setForm((prev) => ({
      ...prev,
      experiences: [
        ...(prev.experiences || []),
        {
          company: "",
          position: "",
          employmentType: "",
          location: "",
          phone: "",
          email: "",
          salary: "",
          website: "",
          startDate: "",
          endDate: "",
          isCurrent: false,
          description: "",
        },
      ],
    }));
  }

  function removeExperience(index: number) {
    setForm((prev) => ({
      ...prev,
      experiences: (prev.experiences || []).filter((_, item) => item !== index),
    }));
  }

  function updateExperience(
    index: number,
    key: keyof Experience,
    value: string | boolean
  ) {
    setForm((prev) => {
      const experiences = [...(prev.experiences || [])];

      experiences[index] = {
        ...experiences[index],
        [key]: value,
      };

      if (key === "isCurrent" && value === true) {
        experiences[index].endDate = "";
      }

      return {
        ...prev,
        experiences,
      };
    });
  }

  async function uploadPhoto(file?: File) {
    if (!file) return;

    setUploading(true);
    setMessage("");
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload/profile-photo", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");

      const data = await res.json();

      updateField("image", data.image || data.url || "");
    } catch {
      setError(t.photoUploadFailed);
    } finally {
      setUploading(false);

      if (fileRef.current) {
        fileRef.current.value = "";
      }
    }
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const payload = {
        name: form.name || "",
        image: form.image || "",
        bio: form.bio || "",
        graduatedYear:
          form.graduatedYear === "" ? null : Number(form.graduatedYear),
        department: form.department || "",

        contactInfo: {
          phone: form.contactInfo?.phone || "",
          email: form.contactInfo?.email || "",
          address: form.contactInfo?.address || "",
          company: form.contactInfo?.company || "",
          position: form.contactInfo?.position || "",
        },

        experiences: (form.experiences || []).map((item) => ({
          company: item.company || "",
          position: item.position || "",
          employmentType: item.employmentType || "",
          location: item.location || "",
          phone: item.phone || "",
          email: item.email || "",
          salary: item.salary || "",
          website: item.website || "",
          startDate: item.startDate || "",
          endDate: item.isCurrent ? "" : item.endDate || "",
          isCurrent: Boolean(item.isCurrent),
          description: item.description || "",
        })),

        socialLinks: {
          facebook: form.socialLinks?.facebook || "",
          telegram: form.socialLinks?.telegram || "",
          instagram: form.socialLinks?.instagram || "",
          youtube: form.socialLinks?.youtube || "",
          linkedin: form.socialLinks?.linkedin || "",
          github: form.socialLinks?.github || "",
          tiktok: form.socialLinks?.tiktok || "",
          viber: form.socialLinks?.viber || "",
          line: form.socialLinks?.line || "",
          x: form.socialLinks?.x || "",
          whatsapp: form.socialLinks?.whatsapp || "",
        },

        isProfilePublic: true,
        profileVisibility: "public",
      };

      const res = await fetch("/api/me", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed");

      const updated = await res.json();

      setForm({
        ...emptyProfile,
        ...updated,
        graduatedYear: updated.graduatedYear || "",
        contactInfo: {
          ...emptyProfile.contactInfo,
          ...updated.contactInfo,
        },
        experiences: Array.isArray(updated.experiences)
          ? updated.experiences
          : [],
        socialLinks: {
          ...emptyProfile.socialLinks,
          ...updated.socialLinks,
        },
      });

      setMessage(t.saveSuccess);
    } catch {
      setError(t.saveFailed);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <section className="mm relative flex min-h-screen items-center justify-center overflow-hidden bg-[#94EFEE] px-4 py-10">
        <GradientBackground />

        <div className="relative z-10 rounded-[2rem] border border-white/60 bg-white/85 p-8 text-center shadow-xl backdrop-blur-xl">
          <p className="text-xl font-black text-[#008B8B]">{t.loading}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="mm relative min-h-screen overflow-hidden bg-[#94EFEE] px-3 py-6 text-slate-950 sm:px-4 sm:py-10">
      <GradientBackground />

      <form
        onSubmit={saveProfile}
        className="relative z-10 mx-auto w-full max-w-6xl"
      >
        <div className="mb-6 overflow-hidden rounded-[1.5rem] border border-white/70 bg-white/85 shadow-2xl backdrop-blur-xl sm:rounded-[2.5rem]">
          <div className="grid lg:grid-cols-[0.8fr_1.2fr]">
            <div className="flex items-center justify-center bg-gradient-to-br from-[#00BFC4] via-[#25C9C8] to-[#008B8B] p-6">
              <div className="text-center">
                <Image
                  src={form.image || "/avatar.png"}
                  alt={form.name || "Profile"}
                  width={150}
                  height={150}
                  className="mx-auto h-[130px] w-[130px] rounded-[2rem] border-4 border-white object-cover shadow-2xl sm:h-[150px] sm:w-[150px]"
                />

                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(event) => uploadPhoto(event.target.files?.[0])}
                />

                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 font-black text-[#008B8B] shadow-lg transition hover:-translate-y-1 disabled:opacity-60"
                >
                  <FaUpload />
                  {uploading ? t.loading : t.uploadPhoto}
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-8 lg:p-10">
              <span className="inline-flex rounded-full border border-[#25C9C8]/40 bg-[#F8FFFF] px-4 py-2 text-[10px] font-black uppercase tracking-widest text-[#008B8B] shadow-md sm:text-xs">
                UCSH Alumni Network
              </span>

              <h1 className="mt-5 break-words text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
                {t.title}
              </h1>

              <p className="mt-4 text-sm font-bold leading-7 text-slate-700 sm:text-base">
                {t.subtitle}
              </p>

              {message && (
                <p className="mt-5 rounded-2xl bg-emerald-100 px-4 py-3 font-bold text-emerald-700">
                  {message}
                </p>
              )}

              {error && (
                <p className="mt-5 rounded-2xl bg-red-100 px-4 py-3 font-bold text-red-700">
                  {error}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Section title={t.profileInfo}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label={t.fullName}
                  value={form.name || ""}
                  onChange={(value) => updateField("name", value)}
                />

                <Input label={t.email} value={form.email || ""} disabled />

                <Input
                  label={t.graduatedYear}
                  type="number"
                  value={String(form.graduatedYear || "")}
                  onChange={(value) =>
                    updateField("graduatedYear", value ? Number(value) : "")
                  }
                />

                <div>
                  <Label>{t.department}</Label>

                  <select
                    value={form.department || ""}
                    onChange={(event) =>
                      updateField("department", event.target.value as Major)
                    }
                    className="w-full rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-3 font-bold outline-none focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10"
                  >
                    <option value="">{t.selectDepartment}</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Computer Technology">
                      Computer Technology
                    </option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <Label>{t.bio}</Label>

                  <textarea
                    value={form.bio || ""}
                    onChange={(event) => updateField("bio", event.target.value)}
                    placeholder={t.bioPlaceholder}
                    rows={5}
                    className="w-full resize-none rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-3 font-bold outline-none focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10"
                  />
                </div>
              </div>
            </Section>

            <Section title={t.contactInfo}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  icon={<FaPhone />}
                  label={t.phone}
                  value={form.contactInfo?.phone || ""}
                  onChange={(value) => updateContactField("phone", value)}
                />

                <Input
                  icon={<FaEnvelope />}
                  label={t.email}
                  value={form.contactInfo?.email || ""}
                  onChange={(value) => updateContactField("email", value)}
                />

                <Input
                  icon={<FaLocationDot />}
                  label={t.address}
                  value={form.contactInfo?.address || ""}
                  onChange={(value) => updateContactField("address", value)}
                />

                <Input
                  icon={<FaBriefcase />}
                  label={t.company}
                  value={form.contactInfo?.company || ""}
                  onChange={(value) => updateContactField("company", value)}
                />

                <Input
                  icon={<FaBriefcase />}
                  label={t.position}
                  value={form.contactInfo?.position || ""}
                  onChange={(value) => updateContactField("position", value)}
                />
              </div>
            </Section>

            <Section title={t.workExperience}>
              <div className="space-y-5">
                {(form.experiences || []).map((experience, index) => (
                  <div
                    key={index}
                    className="rounded-[2rem] border border-[#25C9C8]/20 bg-[#F8FFFF] p-4 shadow-sm"
                  >
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <h3 className="font-black text-slate-900">
                        {t.workExperience} {index + 1}
                      </h3>

                      <button
                        type="button"
                        onClick={() => removeExperience(index)}
                        className="rounded-xl bg-red-100 px-3 py-2 text-sm font-black text-red-600"
                      >
                        {t.remove}
                      </button>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        label={t.company}
                        value={experience.company || ""}
                        onChange={(value) =>
                          updateExperience(index, "company", value)
                        }
                      />

                      <Input
                        label={t.position}
                        value={experience.position || ""}
                        onChange={(value) =>
                          updateExperience(index, "position", value)
                        }
                      />

                      <Input
                        label={t.employmentType}
                        value={experience.employmentType || ""}
                        onChange={(value) =>
                          updateExperience(index, "employmentType", value)
                        }
                      />

                      <Input
                        label={t.location}
                        value={experience.location || ""}
                        onChange={(value) =>
                          updateExperience(index, "location", value)
                        }
                      />

                      <Input
                        icon={<FaPhone />}
                        label={t.phone}
                        value={experience.phone || ""}
                        onChange={(value) =>
                          updateExperience(index, "phone", value)
                        }
                      />

                      <Input
                        icon={<FaEnvelope />}
                        label={t.email}
                        value={experience.email || ""}
                        onChange={(value) =>
                          updateExperience(index, "email", value)
                        }
                      />

                      <Input
                        label={t.salary}
                        value={experience.salary || ""}
                        onChange={(value) =>
                          updateExperience(index, "salary", value)
                        }
                      />

                      <Input
                        icon={<FaGlobe />}
                        label={t.website}
                        value={experience.website || ""}
                        onChange={(value) =>
                          updateExperience(index, "website", value)
                        }
                      />

                      <Input
                        label={t.startDate}
                        type="month"
                        value={experience.startDate || ""}
                        onChange={(value) =>
                          updateExperience(index, "startDate", value)
                        }
                      />

                      <Input
                        label={t.endDate}
                        type="month"
                        value={experience.endDate || ""}
                        disabled={Boolean(experience.isCurrent)}
                        onChange={(value) =>
                          updateExperience(index, "endDate", value)
                        }
                      />

                      <label className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 font-bold text-slate-700 sm:col-span-2">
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
                        />
                        {t.currentJob}
                      </label>

                      <div className="sm:col-span-2">
                        <Label>{t.description}</Label>

                        <textarea
                          value={experience.description || ""}
                          onChange={(event) =>
                            updateExperience(
                              index,
                              "description",
                              event.target.value
                            )
                          }
                          rows={4}
                          className="w-full resize-none rounded-2xl border border-[#25C9C8]/30 bg-white px-4 py-3 font-bold outline-none focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10"
                        />
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addExperience}
                  className="w-full rounded-2xl border border-[#25C9C8]/30 bg-white px-5 py-3 font-black text-[#008B8B] shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  + {t.addExperience}
                </button>
              </div>
            </Section>
          </div>

          <aside className="space-y-6">
            <Section title={t.socialLinks}>
              <div className="space-y-4">
                <Input
                  icon={<FaFacebook />}
                  label={t.facebook}
                  value={form.socialLinks?.facebook || ""}
                  onChange={(value) => updateSocialField("facebook", value)}
                />

                <Input
                  icon={<FaTelegram />}
                  label={t.telegram}
                  value={form.socialLinks?.telegram || ""}
                  onChange={(value) => updateSocialField("telegram", value)}
                />

                <Input
                  icon={<FaInstagram />}
                  label={t.instagram}
                  value={form.socialLinks?.instagram || ""}
                  onChange={(value) => updateSocialField("instagram", value)}
                />

                <Input
                  icon={<FaYoutube />}
                  label={t.youtube}
                  value={form.socialLinks?.youtube || ""}
                  onChange={(value) => updateSocialField("youtube", value)}
                />

                <Input
                  icon={<FaLinkedin />}
                  label={t.linkedin}
                  value={form.socialLinks?.linkedin || ""}
                  onChange={(value) => updateSocialField("linkedin", value)}
                />

                <Input
                  icon={<FaGithub />}
                  label={t.github}
                  value={form.socialLinks?.github || ""}
                  onChange={(value) => updateSocialField("github", value)}
                />

                <Input
                  icon={<FaTiktok />}
                  label={t.tiktok}
                  value={form.socialLinks?.tiktok || ""}
                  onChange={(value) => updateSocialField("tiktok", value)}
                />

                <Input
                  icon={<FaPhone />}
                  label={t.viber}
                  value={form.socialLinks?.viber || ""}
                  onChange={(value) => updateSocialField("viber", value)}
                />

                <Input
                  icon={<SiLine />}
                  label={t.line}
                  value={form.socialLinks?.line || ""}
                  onChange={(value) => updateSocialField("line", value)}
                />

                <Input
                  icon={<FaXTwitter />}
                  label={t.x}
                  value={form.socialLinks?.x || ""}
                  onChange={(value) => updateSocialField("x", value)}
                />

                <Input
                  icon={<FaWhatsapp />}
                  label={t.whatsapp}
                  value={form.socialLinks?.whatsapp || ""}
                  onChange={(value) => updateSocialField("whatsapp", value)}
                />
              </div>
            </Section>

            <button
              type="submit"
              disabled={saving}
              className="sticky bottom-4 w-full rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-6 py-4 text-lg font-black text-white shadow-2xl transition hover:-translate-y-1 disabled:opacity-60"
            >
              {saving ? t.saving : t.saveChanges}
            </button>
          </aside>
        </div>
      </form>
    </section>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[1.5rem] border border-white/60 bg-white/90 p-5 shadow-xl backdrop-blur-xl sm:rounded-[2rem] sm:p-6">
      <h2 className="mb-5 break-words text-2xl font-black text-slate-950">
        {title}
      </h2>

      {children}
    </section>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="mb-2 block text-sm font-black uppercase tracking-wider text-slate-500">
      {children}
    </label>
  );
}

function Input({
  label,
  value,
  onChange,
  type = "text",
  disabled = false,
  icon,
}: {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  type?: string;
  disabled?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <div>
      <Label>{label}</Label>

      <div className="relative">
        {icon && (
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#008B8B]">
            {icon}
          </span>
        )}

        <input
          type={type}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange?.(event.target.value)}
          className={`w-full rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-3 font-bold outline-none transition focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 ${
            icon ? "pl-11" : ""
          }`}
        />
      </div>
    </div>
  );
}

function GradientBackground() {
  return (
    <>
      <div className="absolute inset-0 -z-10 bg-[#94EFEE]" />
      <div className="absolute left-0 top-0 -z-10 h-64 w-64 rounded-full bg-white/45 blur-3xl sm:h-80 sm:w-80" />
      <div className="absolute bottom-0 right-0 -z-10 h-72 w-72 rounded-full bg-[#25C9C8]/40 blur-3xl sm:h-96 sm:w-96" />
      <div className="absolute left-1/3 top-1/3 -z-10 h-80 w-80 rounded-full bg-white/25 blur-3xl sm:h-[500px] sm:w-[500px]" />
      <div className="absolute inset-x-0 top-0 -z-10 h-3 bg-[#25C9C8] sm:h-4" />
    </>
  );
}