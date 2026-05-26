// file: app/settings/page.tsx

"use client";

import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  FaBriefcase,
  FaBuilding,
  FaEnvelope,
  FaFacebook,
  FaGithub,
  FaGlobe,
  FaGraduationCap,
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
  FaTrash,
  FaPlus,
} from "react-icons/fa6";
import { SiLine, SiViber } from "react-icons/si";

import { useI18n } from "@/components/providers";

type Degree = "" | "B.C.Sc" | "B.C.Tech" | "M.C.Sc" | "M.C.Tech" | "D.C.Sc" | "M.I.Sc" | "Ph.D";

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
  department?: Degree;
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
    twitter?: string;
    x?: string;
    whatsapp?: string;
    website?: string;
  };
};

const degrees: Degree[] = [
  "",
  "B.C.Sc",
  "B.C.Tech",
  "M.C.Sc",
  "M.C.Tech",
  "D.C.Sc",
  "M.I.Sc",
  "Ph.D",
];

const employmentTypes = [
  "",
  "Full-Time",
  "Part-Time",
  "Freelance",
  "Internship",
  "Contract",
  "Remote",
  "Hybrid",
  "Temporary",
  "Volunteer",
  "Self-Employed",
];

function buildSalaryOptions() {
  const options = ["", "Under 300,000"];

  for (let start = 300000; start < 10000000; start += 200000) {
    const end = start + 200000;
    options.push(`${start.toLocaleString()} - ${end.toLocaleString()}`);
  }

  options.push("Upper 10,000,000");
  return options;
}

const socialPrefixes = {
  facebook: "facebook.com/",
  telegram: "t.me/",
  instagram: "instagram.com/",
  youtube: "youtube.com/@",
  linkedin: "linkedin.com/in/",
  github: "github.com/",
  tiktok: "tiktok.com/@",
  viber: "viber://chat?number=",
  line: "line.me/R/ti/p/@",
  x: "x.com/",
  whatsapp: "wa.me/",
};

type SocialType = keyof typeof socialPrefixes;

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
    email: "Email Address",
    graduatedYear: "Graduated Year",
    degree: "Degree",
    selectDegree: "Select degree",
    bio: "Biography",
    bioPlaceholder: "Tell alumni about yourself...",
    phone: "Phone Number",
    address: "Physical Address",
    company: "Current Company",
    position: "Current Position",
    addExperience: "Add Experience",
    remove: "Remove",
    employmentType: "Employment Type",
    location: "Location",
    companyPhone: "Company Phone",
    companyMail: "Company Email",
    salary: "Salary",
    website: "Website URL",
    startDate: "Start Date",
    endDate: "End Date",
    currentJob: "I currently work here",
    description: "Job Description",
    facebook: "Facebook",
    telegram: "Telegram",
    instagram: "Instagram",
    youtube: "YouTube",
    linkedin: "LinkedIn",
    github: "GitHub",
    tiktok: "TikTok",
    viber: "Viber",
    line: "Line",
    x: "X (Twitter)",
    whatsapp: "WhatsApp",
    tabs: {
      personal: "Personal Info",
      experience: "Experience",
      social: "Social Media",
    },
    validation: {
      invalidEmail: "Please enter a valid email address.",
      invalidUrl: "Please enter a valid URL (must start with http:// or https://).",
      invalidPhone: "Please enter a valid phone number (digits and standard symbols only).",
    }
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
    fullName: "အမည်အပြည့်အစုံ",
    email: "အီးမေးလ် လိပ်စာ",
    graduatedYear: "ဘွဲ့ရနှစ်",
    degree: "Degree",
    selectDegree: "Degree ရွေးမည်",
    bio: "အတ္ထုပ္ပတ္တိ",
    bioPlaceholder: "သင့်အကြောင်း ရေးပါ...",
    phone: "ဖုန်းနံပါတ်",
    address: "နေရပ်လိပ်စာ",
    company: "လက်ရှိ ကုမ္ပဏီ",
    position: "လက်ရှိ ရာထူး",
    addExperience: "အတွေ့အကြုံ ထည့်မည်",
    remove: "ဖယ်မည်",
    employmentType: "အလုပ်အမျိုးအစား",
    location: "တည်နေရာ",
    companyPhone: "ကုမ္ပဏီ ဖုန်းနံပါတ်",
    companyMail: "ကုမ္ပဏီ အီးမေးလ်",
    salary: "လစာ",
    website: "ဝဘ်ဆိုဒ် လင့်ခ်",
    startDate: "စတင်သည့်ရက်",
    endDate: "ပြီးဆုံးသည့်ရက်",
    currentJob: "လက်ရှိ အလုပ်လုပ်နေသည်",
    description: "အလုပ်ဖော်ပြချက်",
    facebook: "Facebook",
    telegram: "Telegram",
    instagram: "Instagram",
    youtube: "YouTube",
    linkedin: "LinkedIn",
    github: "GitHub",
    tiktok: "TikTok",
    viber: "Viber",
    line: "Line",
    x: "X (Twitter)",
    whatsapp: "WhatsApp",
    tabs: {
      personal: "အခြေခံ အချက်အလက်",
      experience: "လုပ်ငန်းအတွေ့အကြုံ",
      social: "လူမှုကွန်ရက်",
    },
    validation: {
      invalidEmail: "မှန်ကန်သော အီးမေးလ်လိပ်စာကို ထည့်ပါ။",
      invalidUrl: "မှန်ကန်သော ဝဘ်ဆိုဒ်လင့်ခ်ကို ထည့်ပါ (http:// သို့မဟုတ် https:// ဖြင့်စရမည်)။",
      invalidPhone: "မှန်ကန်သော ဖုန်းနံပါတ်ကို ထည့်ပါ။",
    }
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
    website: "",
  },
};

export default function SettingsPage() {
  const { lang } = useI18n();
  const currentLang = lang === "mm" ? "mm" : "en";
  const t = text[currentLang];

  const fileRef = useRef<HTMLInputElement | null>(null);
  const salaryOptions = useMemo(() => buildSalaryOptions(), []);

  const currentYear = new Date().getFullYear();
  const yearOptions = useMemo(() => {
    const years = [];
    for (let year = currentYear; year >= 2000; year--) {
      years.push(year);
    }
    return years;
  }, [currentYear]);

  const [activeTab, setActiveTab] = useState<"personal" | "experience" | "social">("personal");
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
      const res = await fetch("/api/me", { cache: "no-store" });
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
        contactInfo: { ...emptyProfile.contactInfo, ...data.contactInfo },
        experiences: Array.isArray(data.experiences) ? data.experiences : [],
        socialLinks: { ...emptyProfile.socialLinks, ...data.socialLinks },
      });
    } catch {
      setError(t.saveFailed);
    } finally {
      setLoading(false);
    }
  }

  function updateField<K extends keyof ProfileData>(key: K, value: ProfileData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function updateContactField(key: keyof NonNullable<ProfileData["contactInfo"]>, value: string) {
    setForm((prev) => ({
      ...prev,
      contactInfo: { ...prev.contactInfo, [key]: value },
    }));
  }

  function updateSocialField(key: keyof NonNullable<ProfileData["socialLinks"]>, value: string) {
    setForm((prev) => ({
      ...prev,
      socialLinks: {
        ...prev.socialLinks,
        [key]: key === "website" ? value : cleanUsername(value),
      },
    }));
  }

  function addExperience() {
    setForm((prev) => ({
      ...prev,
      experiences: [
        ...(prev.experiences || []),
        {
          company: "", position: "", employmentType: "", location: "",
          phone: "", email: "", salary: "", website: "", startDate: "", endDate: "", isCurrent: false, description: "",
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

  function updateExperience(index: number, key: keyof Experience, value: string | boolean) {
    setForm((prev) => {
      const experiences = [...(prev.experiences || [])];
      experiences[index] = { ...experiences[index], [key]: value };
      if (key === "isCurrent" && value === true) {
        experiences[index].endDate = "";
      }
      return { ...prev, experiences };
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
      const res = await fetch("/api/upload/profile-photo", { method: "POST", body: formData });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      updateField("image", data.image || data.url || "");
    } catch {
      setError(t.photoUploadFailed);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function validateData(): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const urlRegex = /^https?:\/\/.+/i;
    const phoneRegex = /^[\d\s\-\+\(\)]+$/;

    if (form.contactInfo?.email && !emailRegex.test(form.contactInfo.email)) {
      setActiveTab("personal");
      setError(`Contact Info: ${t.validation.invalidEmail}`);
      return false;
    }
    if (form.contactInfo?.phone && !phoneRegex.test(form.contactInfo.phone)) {
      setActiveTab("personal");
      setError(`Contact Info: ${t.validation.invalidPhone}`);
      return false;
    }

    if (form.socialLinks?.website && !urlRegex.test(form.socialLinks.website)) {
      setActiveTab("social");
      setError(`Social Links: ${t.validation.invalidUrl}`);
      return false;
    }

    for (let i = 0; i < (form.experiences || []).length; i++) {
      const exp = form.experiences![i];
      if (exp.email && !emailRegex.test(exp.email)) {
        setActiveTab("experience");
        setError(`${t.workExperience} ${i + 1}: ${t.validation.invalidEmail}`);
        return false;
      }
      if (exp.phone && !phoneRegex.test(exp.phone)) {
        setActiveTab("experience");
        setError(`${t.workExperience} ${i + 1}: ${t.validation.invalidPhone}`);
        return false;
      }
      if (exp.website && !urlRegex.test(exp.website)) {
        setActiveTab("experience");
        setError(`${t.workExperience} ${i + 1}: ${t.validation.invalidUrl}`);
        return false;
      }
    }
    return true;
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    if (!validateData()) {
      setSaving(false);
      return;
    }

    try {
      const payload = {
        name: form.name || "",
        image: form.image || "",
        bio: form.bio || "",
        graduatedYear: form.graduatedYear === "" ? null : Number(form.graduatedYear),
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
          facebook: cleanUsername(form.socialLinks?.facebook || ""),
          telegram: cleanUsername(form.socialLinks?.telegram || ""),
          instagram: cleanUsername(form.socialLinks?.instagram || ""),
          youtube: cleanUsername(form.socialLinks?.youtube || ""),
          linkedin: cleanUsername(form.socialLinks?.linkedin || ""),
          github: cleanUsername(form.socialLinks?.github || ""),
          tiktok: cleanUsername(form.socialLinks?.tiktok || ""),
          viber: cleanUsername(form.socialLinks?.viber || ""),
          line: cleanUsername(form.socialLinks?.line || ""),
          x: cleanUsername(form.socialLinks?.x || form.socialLinks?.twitter || ""),
          whatsapp: cleanUsername(form.socialLinks?.whatsapp || ""),
          website: form.socialLinks?.website || "",
        },
      };

      const res = await fetch("/api/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed");

      const updated = await res.json();
      setForm({
        ...emptyProfile,
        ...updated,
        graduatedYear: updated.graduatedYear || "",
        contactInfo: { ...emptyProfile.contactInfo, ...updated.contactInfo },
        experiences: Array.isArray(updated.experiences) ? updated.experiences : [],
        socialLinks: { ...emptyProfile.socialLinks, ...updated.socialLinks },
      });

      setMessage(t.saveSuccess);
      setTimeout(() => setMessage(""), 5000);
    } catch {
      setError(t.saveFailed);
    } finally {
      setSaving(false);
    }
  }

  const premiumInputClass = "w-full rounded-2xl border-2 border-slate-100 bg-slate-50/50 px-4 py-3 text-sm font-bold text-slate-800 outline-none transition-all duration-300 placeholder:text-slate-400 placeholder:font-medium hover:border-slate-200 focus:border-[#25C9C8] focus:bg-white focus:ring-4 focus:ring-[#25C9C8]/10 disabled:cursor-not-allowed disabled:opacity-60";

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F0F2F5]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#25C9C8] border-t-transparent" />
      </div>
    );
  }

  return (
    <section className="mm min-h-screen bg-[#F0F2F5] text-slate-950 w-full px-4 py-8">
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .settings-animate { animation: fadeUp 0.4s ease-out both; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <form onSubmit={saveProfile} className="settings-animate mx-auto w-full max-w-5xl space-y-6">
        
        {/* Header Block & Navigation Tabs */}
        <div className="overflow-hidden bg-white shadow-sm ring-1 ring-slate-100 rounded-3xl transition-all duration-300 hover:shadow-md">
          <div className="relative h-40 bg-gradient-to-br from-[#00BFC4] via-[#25C9C8] to-[#008B8B] sm:h-52">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.25),transparent_32%)]" />
          </div>

          <div className="relative px-6 pb-4 sm:px-10">
            <div className="-mt-16 flex flex-col gap-4 sm:-mt-20 sm:flex-row sm:items-end sm:justify-between border-b-2 border-slate-50 pb-6">
              <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-end sm:text-left">
                <div className="relative group shrink-0">
                  <Image
                    src={form.image || "/avatar.png"}
                    alt={form.name || "Profile"}
                    width={140}
                    height={140}
                    priority
                    className="h-32 w-32 rounded-3xl border-[6px] border-white bg-slate-50 object-cover shadow-lg transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="absolute inset-0 bg-black/50 rounded-3xl flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all duration-300 backdrop-blur-sm"
                  >
                    <div className="flex flex-col items-center gap-1.5">
                      <FaUpload size={22} className="text-white" />
                      <span className="text-xs font-bold text-white">Update</span>
                    </div>
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(event) => uploadPhoto(event.target.files?.[0])}
                  />
                </div>

                <div className="pb-2">
                  <h1 className="break-words text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
                    {form.name || t.title}
                  </h1>
                  <p className="mt-1 break-all text-sm font-semibold text-slate-500">
                    {form.email || t.subtitle}
                  </p>
                </div>
              </div>
            </div>

            {/* Error / Success Alerts */}
            {message && (
              <div className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 border-2 border-emerald-100 text-sm font-bold text-emerald-600 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                {message}
              </div>
            )}
            {error && (
              <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 border-2 border-red-100 text-sm font-bold text-red-600 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                {error}
              </div>
            )}

            {/* View Switching Tabs */}
            <div className="mt-2 flex items-center overflow-x-auto gap-2 pt-2 no-scrollbar">
              {(["personal", "experience", "social"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`whitespace-nowrap rounded-xl px-5 py-2.5 text-sm font-black transition-all ${
                    activeTab === tab
                      ? "bg-[#25C9C8]/15 text-[#008B8B]"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  {t.tabs[tab]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* --- TAB CONTENT: PERSONAL INFO --- */}
        <div className={activeTab === "personal" ? "block" : "hidden"}>
          <div className="grid gap-6 md:grid-cols-2">
            <Card title={t.profileInfo}>
              <div className="space-y-4">
                <Input
                  label={t.fullName}
                  value={form.name || ""}
                  onChange={(value) => updateField("name", value)}
                />
                <Input label={t.email} type="email" value={form.email || ""} disabled />

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>{t.degree}</Label>
                    <select
                      value={form.department || ""}
                      onChange={(event) => updateField("department", event.target.value as Degree)}
                      className={premiumInputClass}
                    >
                      <option value="">{t.selectDegree}</option>
                      {degrees.map((degree) => (
                        <option key={degree || "empty"} value={degree}>
                          {degree || t.selectDegree}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <Label>{t.graduatedYear}</Label>
                    <select
                      value={form.graduatedYear || ""}
                      onChange={(event) =>
                        updateField("graduatedYear", event.target.value ? Number(event.target.value) : "")
                      }
                      className={premiumInputClass}
                    >
                      <option value="">{t.graduatedYear}</option>
                      {yearOptions.map((year) => (
                        <option key={year} value={year}>{year}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <Label>{t.bio}</Label>
                  <textarea
                    value={form.bio || ""}
                    onChange={(event) => updateField("bio", event.target.value)}
                    placeholder={t.bioPlaceholder}
                    rows={4}
                    className={`${premiumInputClass} resize-none`}
                  />
                </div>
              </div>
            </Card>

            <div className="space-y-6">
              <Card title={t.contactInfo}>
                <div className="space-y-4">
                  <Input
                    type="tel"
                    icon={<FaPhone />}
                    label={t.phone}
                    value={form.contactInfo?.phone || ""}
                    onChange={(value) => updateContactField("phone", value)}
                  />
                  <Input
                    type="email"
                    icon={<FaEnvelope />}
                    label={t.email}
                    value={form.contactInfo?.email || ""}
                    onChange={(value) => updateContactField("email", value)}
                  />
                  <div>
                    <Label>{t.address}</Label>
                    <div className="relative">
                      <FaLocationDot className="absolute left-4 top-[1.1rem] text-slate-400 text-sm" />
                      <textarea
                        value={form.contactInfo?.address || ""}
                        onChange={(e) => updateContactField("address", e.target.value)}
                        rows={3}
                        className={`${premiumInputClass} pl-11 resize-none`}
                      />
                    </div>
                  </div>
                </div>
              </Card>

              <Card title="Professional Overview">
                <div className="space-y-4">
                  <Input
                    icon={<FaBriefcase />}
                    label={t.company}
                    value={form.contactInfo?.company || ""}
                    onChange={(value) => updateContactField("company", value)}
                  />
                  <Input
                    icon={<FaBuilding />}
                    label={t.position}
                    value={form.contactInfo?.position || ""}
                    onChange={(value) => updateContactField("position", value)}
                  />
                </div>
              </Card>
            </div>
          </div>
        </div>

        {/* --- TAB CONTENT: EXPERIENCE --- */}
        <div className={activeTab === "experience" ? "block" : "hidden"}>
          <Card
            title={t.workExperience}
            action={
              <button
                type="button"
                onClick={addExperience}
                className="inline-flex items-center gap-1.5 text-xs font-black text-[#1877F2] bg-[#1877F2]/10 px-4 py-2 rounded-xl transition-all hover:bg-[#1877F2]/20"
              >
                <FaPlus size={12} /> {t.addExperience}
              </button>
            }
          >
            <div className="space-y-6">
              {(form.experiences || []).map((exp, idx) => (
                <div key={idx} className="rounded-2xl border-2 border-slate-100 bg-slate-50/40 p-5 relative transition-all duration-300 hover:border-slate-200">
                  <button
                    type="button"
                    onClick={() => removeExperience(idx)}
                    className="absolute right-4 top-4 text-slate-400 hover:text-red-500 p-2 rounded-xl bg-white shadow-sm border border-slate-100 transition-all hover:bg-red-50"
                  >
                    <FaTrash size={14} />
                  </button>

                  <div className="mb-5 pb-3 border-b-2 border-slate-100">
                    <span className="text-sm font-black text-slate-400 uppercase tracking-widest">
                      {t.workExperience} {idx + 1}
                    </span>
                  </div>

                  <div className="grid gap-5 md:grid-cols-2">
                    <Input label={t.position} value={exp.position || ""} onChange={(v) => updateExperience(idx, "position", v)} bgWhite />
                    <Input label={t.company} value={exp.company || ""} onChange={(v) => updateExperience(idx, "company", v)} bgWhite />
                    
                    <div>
                      <Label>{t.employmentType}</Label>
                      <select
                        value={exp.employmentType || "Full-Time"}
                        onChange={(e) => updateExperience(idx, "employmentType", e.target.value)}
                        className={`${premiumInputClass} bg-white`}
                      >
                        {employmentTypes.map((type) => (
                          <option key={type || "empty"} value={type}>{type || t.employmentType}</option>
                        ))}
                      </select>
                    </div>

                    <Input label={t.location} value={exp.location || ""} onChange={(v) => updateExperience(idx, "location", v)} bgWhite />

                    <div className="md:col-span-2 grid gap-4 grid-cols-2">
                      <Input label={t.startDate} type="month" value={exp.startDate || ""} onChange={(v) => updateExperience(idx, "startDate", v)} bgWhite />
                      <Input label={t.endDate} type="month" value={exp.endDate || ""} disabled={Boolean(exp.isCurrent)} onChange={(v) => updateExperience(idx, "endDate", v)} bgWhite />
                    </div>

                    <div className="md:col-span-2 flex items-center gap-3 py-1">
                      <div className="relative flex items-center">
                        <input
                          type="checkbox"
                          id={`currentJob-${idx}`}
                          checked={Boolean(exp.isCurrent)}
                          onChange={(e) => updateExperience(idx, "isCurrent", e.target.checked)}
                          className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border-2 border-slate-300 transition-all checked:border-[#1877F2] checked:bg-[#1877F2] hover:border-[#1877F2]"
                        />
                        <svg className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none w-3.5 h-3.5 text-white opacity-0 transition-opacity peer-checked:opacity-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <label htmlFor={`currentJob-${idx}`} className="text-sm font-bold text-slate-700 select-none cursor-pointer">
                        {t.currentJob}
                      </label>
                    </div>

                    <div>
                      <Label>{t.salary}</Label>
                      <select
                        value={exp.salary || ""}
                        onChange={(e) => updateExperience(idx, "salary", e.target.value)}
                        className={`${premiumInputClass} bg-white`}
                      >
                        {salaryOptions.map((salary) => (
                          <option key={salary || "empty"} value={salary}>{salary || t.salary}</option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-2 mt-2 p-5 bg-white rounded-2xl border-2 border-slate-100 space-y-4">
                      <span className="text-xs font-black uppercase tracking-widest text-slate-500 block">Company Contacts info</span>
                      <div className="grid gap-4 sm:grid-cols-3">
                        <Input label={t.companyPhone} type="tel" placeholder="+00 000 0000" value={exp.phone || ""} onChange={(v) => updateExperience(idx, "phone", v)} />
                        <Input label={t.companyMail} type="email" placeholder="mail@company.com" value={exp.email || ""} onChange={(v) => updateExperience(idx, "email", v)} />
                        <Input label={t.website} type="url" placeholder="https://..." value={exp.website || ""} onChange={(v) => updateExperience(idx, "website", v)} />
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <Label>{t.description}</Label>
                      <textarea
                        value={exp.description || ""}
                        onChange={(e) => updateExperience(idx, "description", e.target.value)}
                        rows={4}
                        className={`${premiumInputClass} bg-white resize-none`}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* --- TAB CONTENT: SOCIAL MEDIA --- */}
        <div className={activeTab === "social" ? "block" : "hidden"}>
          <Card title={t.socialLinks}>
            <div className="grid gap-5 sm:grid-cols-2">
              <SocialInput icon={<FaFacebook className="text-[#1877F2]" />} label={t.facebook} prefix={socialPrefixes.facebook} value={form.socialLinks?.facebook || ""} onChange={(v) => updateSocialField("facebook", v)} />
              <SocialInput icon={<FaLinkedin className="text-[#0A66C2]" />} label={t.linkedin} prefix={socialPrefixes.linkedin} value={form.socialLinks?.linkedin || ""} onChange={(v) => updateSocialField("linkedin", v)} />
              <SocialInput icon={<FaGithub className="text-[#181717]" />} label={t.github} prefix={socialPrefixes.github} value={form.socialLinks?.github || ""} onChange={(v) => updateSocialField("github", v)} />
              <SocialInput icon={<FaTelegram className="text-[#26A5E4]" />} label={t.telegram} prefix={socialPrefixes.telegram} value={form.socialLinks?.telegram || ""} onChange={(v) => updateSocialField("telegram", v)} />
              <SocialInput icon={<FaInstagram className="text-[#E4405F]" />} label={t.instagram} prefix={socialPrefixes.instagram} value={form.socialLinks?.instagram || ""} onChange={(v) => updateSocialField("instagram", v)} />
              <SocialInput icon={<FaYoutube className="text-[#FF0000]" />} label={t.youtube} prefix={socialPrefixes.youtube} value={form.socialLinks?.youtube || ""} onChange={(v) => updateSocialField("youtube", v)} />
              <SocialInput icon={<FaTiktok className="text-[#000000]" />} label={t.tiktok} prefix={socialPrefixes.tiktok} value={form.socialLinks?.tiktok || ""} onChange={(v) => updateSocialField("tiktok", v)} />
              <SocialInput icon={<SiLine className="text-[#00C300]" />} label={t.line} prefix={socialPrefixes.line} value={form.socialLinks?.line || ""} onChange={(v) => updateSocialField("line", v)} />
              <SocialInput icon={<SiViber className="text-[#7360F2]" />} label={t.viber} prefix={socialPrefixes.viber} value={form.socialLinks?.viber || ""} onChange={(v) => updateSocialField("viber", v)} />
              <SocialInput icon={<FaWhatsapp className="text-[#25D366]" />} label={t.whatsapp} prefix={socialPrefixes.whatsapp} value={form.socialLinks?.whatsapp || ""} onChange={(v) => updateSocialField("whatsapp", v)} />
              <SocialInput icon={<FaXTwitter className="text-[#000000]" />} label={t.x} prefix={socialPrefixes.x} value={form.socialLinks?.x || form.socialLinks?.twitter || ""} onChange={(v) => updateSocialField("x", v)} />
              
              <div className="sm:col-span-2 mt-2">
                <Input
                  type="url"
                  icon={<FaGlobe />}
                  label={t.website}
                  placeholder="https://example.com"
                  value={form.socialLinks?.website || ""}
                  onChange={(v) => updateSocialField("website", v)}
                  bgWhite={false}
                />
              </div>
            </div>
          </Card>
        </div>

        {/* Sticky Global Action Bar */}
        <div className="sticky bottom-6 z-50 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] py-4 text-base font-black tracking-wide text-white shadow-xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-2xl disabled:translate-y-0 disabled:opacity-50 disabled:shadow-none"
          >
            {saving ? t.saving : t.saveChanges}
          </button>
        </div>

      </form>
    </section>
  );
}

/* =========================================================================
   PREMIUM COMPONENTS DEFINITIONS
========================================================================= */

function Card({
  title,
  children,
  action,
  className = "",
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100 transition-all duration-300 hover:shadow-md ${className}`}>
      <div className="flex items-center justify-between mb-6 border-b-2 border-slate-50 pb-3">
        <h2 className="text-[13px] font-black text-slate-900 uppercase tracking-widest">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="mb-2 block text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">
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
  bgWhite = false,
  placeholder,
}: {
  label?: string;
  value: string;
  onChange?: (value: string) => void;
  type?: string;
  disabled?: boolean;
  icon?: React.ReactNode;
  bgWhite?: boolean;
  placeholder?: string;
}) {
  const baseInputClass = `w-full rounded-2xl border-2 border-slate-100 px-4 py-3 text-sm font-bold text-slate-800 outline-none transition-all duration-300 placeholder:text-slate-400 placeholder:font-medium hover:border-slate-200 focus:border-[#25C9C8] focus:bg-white focus:ring-4 focus:ring-[#25C9C8]/10 disabled:cursor-not-allowed disabled:opacity-60 ${bgWhite ? "bg-white" : "bg-slate-50/50"}`;

  return (
    <div>
      {label && <Label>{label}</Label>}
      <div className="relative">
        {icon && (
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
            {icon}
          </span>
        )}
        <input
          type={type}
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(event) => onChange?.(event.target.value)}
          className={`${baseInputClass} ${icon ? "pl-11" : ""}`}
        />
      </div>
    </div>
  );
}

function SocialInput({
  label,
  prefix,
  value,
  onChange,
  icon,
}: {
  label: string;
  prefix: string;
  value: string;
  onChange: (value: string) => void;
  icon: React.ReactNode;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <div className="relative flex items-center rounded-2xl border-2 border-slate-100 bg-slate-50/50 focus-within:bg-white focus-within:border-[#25C9C8] focus-within:ring-4 focus-within:ring-[#25C9C8]/10 hover:border-slate-200 overflow-hidden transition-all duration-300 h-[52px]">
        <span className="pl-4 text-base shrink-0 flex items-center justify-center">
          {icon}
        </span>
        <input
          type="text"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={`${prefix}username`}
          className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm font-bold outline-none text-slate-800 border-none placeholder:text-slate-400 placeholder:font-medium"
        />
      </div>
    </div>
  );
}

function cleanUsername(value: string) {
  return value
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/^facebook\.com\//i, "")
    .replace(/^t\.me\//i, "")
    .replace(/^instagram\.com\//i, "")
    .replace(/^youtube\.com\/@?/i, "")
    .replace(/^linkedin\.com\/in\//i, "")
    .replace(/^github\.com\//i, "")
    .replace(/^tiktok\.com\/@?/i, "")
    .replace(/^x\.com\//i, "")
    .replace(/^twitter\.com\//i, "")
    .replace(/^wa\.me\//i, "")
    .replace(/^line\.me\/R\/ti\/p\/@?/i, "")
    .replace(/^@/, "")
    .replace(/\/$/, "");
}