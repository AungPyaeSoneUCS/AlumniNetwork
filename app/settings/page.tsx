// file: app/settings/page.tsx
"use client";

import type React from "react";
import { useEffect, useMemo, useState } from "react";
import {
  FaBriefcase,
  FaBuilding,
  FaEnvelope,
  FaFacebook,
  FaGithub,
  FaInstagram,
  FaLinkedin,
  FaLocationDot,
  FaPhone,
  FaPlus,
  FaFloppyDisk as FaSave,
  FaTelegram,
  FaTiktok,
  FaTrash,
  FaWhatsapp,
  FaYoutube,
} from "react-icons/fa6";
import { SiLine, SiViber } from "react-icons/si";

import ImageUploadEditor from "@/components/image-upload-editor";
import { useI18n } from "@/components/providers";

type Degree =
  | ""
  | "B.C.Sc"
  | "B.C.Tech"
  | "M.C.Sc"
  | "M.C.Tech"
  | "D.C.Sc"
  | "M.I.Sc"
  | "Ph.D";

type TabKey = "personal" | "experience" | "social";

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
  experienceYear?: string;
};

type ProfileData = {
  _id?: string;
  name?: string;
  email?: string;
  image?: string;
  bio?: string;
  graduatedYear?: number | "";
  degree?: Degree;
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

const text = {
  en: {
    title: "Profile Settings",
    subtitle: "Edit your alumni profile information.",
    loading: "Loading profile...",
    saveSuccess: "Profile updated successfully.",
    saveFailed: "Failed to save profile.",
    saving: "Saving...",
    saveChanges: "Save Changes",
    profileInfo: "Profile Information",
    contactInfo: "Contact Information",
    workExperience: "Work Experience",
    socialLinks: "Social Links",
    fullName: "Full Name",
    email: "Email",
    graduatedYear: "Graduated Year",
    degree: "Degree",
    selectDegree: "Select degree",
    bio: "Bio",
    bioPlaceholder: "Tell alumni about yourself...",
    phone: "Phone",
    address: "Address",
    company: "Company",
    position: "Position",
    addExperience: "Add Experience",
    employmentType: "Type",
    location: "Location",
    companyPhone: "Company Phone",
    companyMail: "Company Email",
    salary: "Salary",
    website: "Website",
    startDate: "Start Date",
    endDate: "End Date",
    currentJob: "I currently work here",
    experienceYear: "Experience Year",
    professionalInfo: "Professional Information",
    tabs: {
      personal: "Personal",
      experience: "Experience",
      social: "Social",
    },
  },
  mm: {
    title: "ပရိုဖိုင် ဆက်တင်များ",
    subtitle: "သင့် alumni profile အချက်အလက်များကို ပြင်ဆင်ပါ။",
    loading: "ပရိုဖိုင် ဖွင့်နေသည်...",
    saveSuccess: "ပရိုဖိုင် ပြင်ဆင်ပြီးပါပြီ။",
    saveFailed: "ပရိုဖိုင် သိမ်းဆည်းမှု မအောင်မြင်ပါ။",
    saving: "သိမ်းနေသည်...",
    saveChanges: "သိမ်းမည်",
    profileInfo: "ပရိုဖိုင် အချက်အလက်",
    contactInfo: "ဆက်သွယ်ရန် အချက်အလက်",
    workExperience: "လုပ်ငန်းအတွေ့အကြုံ",
    socialLinks: "Social Links",
    fullName: "အမည်",
    email: "အီးမေးလ်",
    graduatedYear: "ဘွဲ့ရနှစ်",
    degree: "Degree",
    selectDegree: "Degree ရွေးမည်",
    bio: "Bio",
    bioPlaceholder: "သင့်အကြောင်း ရေးပါ...",
    phone: "ဖုန်း",
    address: "လိပ်စာ",
    company: "ကုမ္ပဏီ",
    position: "ရာထူး",
    addExperience: "အတွေ့အကြုံ ထည့်မည်",
    employmentType: "အမျိုးအစား",
    location: "တည်နေရာ",
    companyPhone: "ကုမ္ပဏီ ဖုန်း",
    companyMail: "ကုမ္ပဏီ အီးမေးလ်",
    salary: "လစာ",
    website: "Website",
    startDate: "စတင်ရက်",
    endDate: "ပြီးဆုံးရက်",
    currentJob: "လက်ရှိ အလုပ်လုပ်နေသည်",
    experienceYear: "လုပ်သက် အတွေ့အကြုံ",
    professionalInfo: "လုပ်ငန်းဆိုင်ရာ အချက်အလက်",
    tabs: {
      personal: "အခြေခံ",
      experience: "အတွေ့အကြုံ",
      social: "Social",
    },
  },
};

const emptyProfile: ProfileData = {
  name: "",
  email: "",
  image: "",
  bio: "",
  graduatedYear: "",
  degree: "",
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

function buildSalaryOptions() {
  const options = ["", "Under 300,000"];

  for (let start = 300000; start < 1500000; start += 200000) {
    const end = start + 200000;
    options.push(`${start.toLocaleString()} - ${end.toLocaleString()}`);
  }

  options.push("Upper 1,500,000");
  return options;
}

export default function SettingsPage() {
  const { lang } = useI18n();
  const currentLang = lang === "mm" ? "mm" : "en";
  const t = text[currentLang];

  const salaryOptions = useMemo(() => buildSalaryOptions(), []);
  const currentYear = new Date().getFullYear();

  const yearOptions = useMemo(() => {
    const years = [];
    for (let year = currentYear; year >= 2015; year--) years.push(year);
    return years;
  }, [currentYear]);

  const [activeTab, setActiveTab] = useState<TabKey>("personal");
  const [form, setForm] = useState<ProfileData>(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
        degree: data.degree || data.department || "",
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

  function updateField<K extends keyof ProfileData>(
    key: K,
    value: ProfileData[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function updateContactField(
    key: keyof NonNullable<ProfileData["contactInfo"]>,
    value: string,
  ) {
    setForm((prev) => ({
      ...prev,
      contactInfo: { ...prev.contactInfo, [key]: value },
    }));
  }

  function updateSocialField(
    key: keyof NonNullable<ProfileData["socialLinks"]>,
    value: string,
  ) {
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
          experienceYear: "",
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
    value: string | boolean,
  ) {
    setForm((prev) => {
      const experiences = [...(prev.experiences || [])];
      experiences[index] = { ...experiences[index], [key]: value };

      if (key === "isCurrent" && value === true) {
        experiences[index].endDate = "";
      }

      return { ...prev, experiences };
    });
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
        degree: form.degree || "",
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
          experienceYear: item.experienceYear || "",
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
        degree: updated.degree || updated.department || "",
        graduatedYear: updated.graduatedYear || "",
        contactInfo: { ...emptyProfile.contactInfo, ...updated.contactInfo },
        experiences: Array.isArray(updated.experiences)
          ? updated.experiences
          : [],
        socialLinks: { ...emptyProfile.socialLinks, ...updated.socialLinks },
      });

      setMessage(t.saveSuccess);
      setTimeout(() => setMessage(""), 4000);
    } catch {
      setError(t.saveFailed);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="mm page-wrapper relative grid min-h-screen place-items-center text-[var(--ucsh-text)]">
        <BackgroundDecor />
        <div className="relative z-10 text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[var(--ucsh-primary)] border-t-transparent" />
          <p className="mt-4 text-sm font-bold text-[var(--ucsh-muted)]">
            {t.loading}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="mm page-wrapper relative overflow-hidden text-[var(--ucsh-text)]">
      <BackgroundDecor />

      <form
        onSubmit={saveProfile}
        className="ucsh-container relative z-10 max-w-5xl space-y-5"
      >
        <header className="ucsh-card ucsh-animate overflow-hidden p-0">
          <div className="relative h-32 bg-gradient-to-r from-[var(--ucsh-primary)] via-[var(--ucsh-secondary)] to-[var(--ucsh-accent)] sm:h-44">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.35),transparent_36%)]" />
            <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/25 blur-3xl" />
          </div>

          <div className="relative px-4 pb-4 sm:px-6">
            <div className="-mt-12 flex flex-col gap-4 border-b border-[var(--ucsh-border)] pb-5 sm:-mt-16 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:items-end sm:text-left">
                <div className="rounded-[var(--ucsh-radius-xl)] border-4 border-white bg-white shadow-[var(--ucsh-shadow-md)]">
                  <ImageUploadEditor
                    image={form.image || ""}
                    title={form.name || t.title}
                    description={form.email || t.subtitle}
                    compact
                    rounded="square"
                    onChange={(url) => updateField("image", url)}
                  />
                </div>

                <div className="pb-1">
                  <h1 className="break-words text-xl font-black tracking-tight text-[var(--ucsh-text)] sm:text-2xl">
                    {form.name || t.title}
                  </h1>

                  <p className="break-all text-xs font-bold text-[var(--ucsh-muted)]">
                    {form.email || t.subtitle}
                  </p>

                  <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                    {form.degree && <Badge text={form.degree} />}
                    {form.graduatedYear && (
                      <Badge text={`${t.graduatedYear} ${form.graduatedYear}`} />
                    )}
                    <Badge text={`${form.experiences?.length || 0} ${t.workExperience}`} />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="ucsh-btn px-5 py-2.5 text-xs disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FaSave />
                {saving ? t.saving : t.saveChanges}
              </button>
            </div>

            {(message || error) && (
              <div
                className={`mt-4 rounded-[var(--ucsh-radius-md)] px-4 py-3 text-xs font-black ${
                  message
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-300 dark:ring-emerald-900"
                    : "bg-red-50 text-red-700 ring-1 ring-red-100 dark:bg-red-950/30 dark:text-red-300 dark:ring-red-900"
                }`}
              >
                {message || error}
              </div>
            )}

            <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto">
              {(["personal", "experience", "social"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`whitespace-nowrap rounded-[var(--ucsh-radius-md)] px-4 py-2 text-xs font-black transition ${
                    activeTab === tab
                      ? "bg-gradient-to-r from-[var(--ucsh-primary)] to-[var(--ucsh-secondary)] text-white shadow-md"
                      : "bg-white/65 text-[var(--ucsh-primary-dark)] ring-1 ring-cyan-200 hover:bg-white dark:bg-slate-950/70 dark:ring-slate-700"
                  }`}
                >
                  {t.tabs[tab]}
                </button>
              ))}
            </div>
          </div>
        </header>

        {activeTab === "personal" && (
          <div className="grid gap-4 md:grid-cols-12">
            <div className="space-y-4 md:col-span-5">
              <Card title={t.profileInfo}>
                <div className="space-y-3">
                  <Input
                    label={t.fullName}
                    value={form.name || ""}
                    onChange={(value) => updateField("name", value)}
                  />

                  <Input
                    label={t.email}
                    type="email"
                    value={form.email || ""}
                    disabled
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>{t.degree}</Label>
                      <Select
                        value={form.degree || ""}
                        onChange={(value) =>
                          updateField("degree", value as Degree)
                        }
                      >
                        <option value="">{t.selectDegree}</option>
                        {degrees.filter(Boolean).map((degree) => (
                          <option key={degree} value={degree}>
                            {degree}
                          </option>
                        ))}
                      </Select>
                    </div>

                    <div>
                      <Label>{t.graduatedYear}</Label>
                      <Select
                        value={form.graduatedYear || ""}
                        onChange={(value) =>
                          updateField(
                            "graduatedYear",
                            value ? Number(value) : "",
                          )
                        }
                      >
                        <option value="">{t.graduatedYear}</option>
                        {yearOptions.map((year) => (
                          <option key={year} value={year}>
                            {year}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label>{t.bio}</Label>
                    <textarea
                      value={form.bio || ""}
                      onChange={(event) =>
                        updateField("bio", event.target.value)
                      }
                      placeholder={t.bioPlaceholder}
                      rows={5}
                      className="ucsh-input resize-none text-sm font-bold leading-7"
                    />
                  </div>
                </div>
              </Card>
            </div>

            <div className="space-y-4 md:col-span-7">
              <Card title={t.contactInfo}>
                <div className="space-y-3">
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

                  <div>
                    <Label>{t.address}</Label>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-4 top-4 z-10 text-xs text-[var(--ucsh-primary-dark)]">
                        <FaLocationDot />
                      </span>

                      <textarea
                        value={form.contactInfo?.address || ""}
                        onChange={(event) =>
                          updateContactField("address", event.target.value)
                        }
                        rows={3}
                        className="ucsh-input resize-none pl-11 text-sm font-bold leading-7"
                      />
                    </div>
                  </div>
                </div>
              </Card>

              <Card title={t.professionalInfo}>
                <div className="space-y-3">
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
        )}

        {activeTab === "experience" && (
          <Card
            title={t.workExperience}
            action={
              <button
                type="button"
                onClick={addExperience}
                className="ucsh-btn px-4 py-2 text-xs"
              >
                <FaPlus size={11} />
                {t.addExperience}
              </button>
            }
          >
            <div className="space-y-4">
              {(form.experiences || []).map((exp, index) => (
                <div
                  key={index}
                  className="rounded-[var(--ucsh-radius-lg)] border border-[var(--ucsh-border)] bg-white/65 p-4 shadow-sm dark:bg-slate-950/70"
                >
                  <div className="mb-4 flex items-center justify-between gap-3 border-b border-[var(--ucsh-border)] pb-3">
                    <p className="text-xs font-black uppercase tracking-widest text-[var(--ucsh-muted)]">
                      {t.workExperience} {index + 1}
                    </p>

                    <button
                      type="button"
                      onClick={() => removeExperience(index)}
                      className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-500 shadow-sm transition hover:-translate-y-0.5 hover:bg-red-100 hover:shadow-md dark:bg-red-950/30"
                    >
                      <FaTrash size={13} />
                    </button>
                  </div>

                  <div className="grid gap-3 md:grid-cols-2">
                    <Input
                      label={t.position}
                      value={exp.position || ""}
                      onChange={(value) =>
                        updateExperience(index, "position", value)
                      }
                    />

                    <Input
                      label={t.company}
                      value={exp.company || ""}
                      onChange={(value) =>
                        updateExperience(index, "company", value)
                      }
                    />

                    <div>
                      <Label>{t.employmentType}</Label>
                      <Select
                        value={exp.employmentType || ""}
                        onChange={(value) =>
                          updateExperience(index, "employmentType", value)
                        }
                      >
                        {employmentTypes.map((type) => (
                          <option key={type || "empty"} value={type}>
                            {type || t.employmentType}
                          </option>
                        ))}
                      </Select>
                    </div>

                    <Input
                      label={t.location}
                      value={exp.location || ""}
                      onChange={(value) =>
                        updateExperience(index, "location", value)
                      }
                    />

                    <Input
                      label={t.startDate}
                      type="month"
                      value={exp.startDate || ""}
                      onChange={(value) =>
                        updateExperience(index, "startDate", value)
                      }
                    />

                    <Input
                      label={t.endDate}
                      type="month"
                      value={exp.endDate || ""}
                      disabled={Boolean(exp.isCurrent)}
                      onChange={(value) =>
                        updateExperience(index, "endDate", value)
                      }
                    />

                    <label className="flex items-center gap-2 rounded-[var(--ucsh-radius-md)] border border-[var(--ucsh-border)] bg-white/65 px-4 py-3 text-xs font-black text-slate-700 dark:bg-slate-950/70 dark:text-slate-200 md:col-span-2">
                      <input
                        type="checkbox"
                        checked={Boolean(exp.isCurrent)}
                        onChange={(event) =>
                          updateExperience(
                            index,
                            "isCurrent",
                            event.target.checked,
                          )
                        }
                        className="h-4 w-4 accent-[var(--ucsh-primary)]"
                      />
                      {t.currentJob}
                    </label>

                    <div>
                      <Label>{t.salary}</Label>
                      <Select
                        value={exp.salary || ""}
                        onChange={(value) =>
                          updateExperience(index, "salary", value)
                        }
                      >
                        {salaryOptions.map((salary) => (
                          <option key={salary || "empty"} value={salary}>
                            {salary || t.salary}
                          </option>
                        ))}
                      </Select>
                    </div>

                    <Input
                      label={t.companyPhone}
                      value={exp.phone || ""}
                      onChange={(value) => updateExperience(index, "phone", value)}
                    />

                    <Input
                      label={t.companyMail}
                      type="email"
                      value={exp.email || ""}
                      onChange={(value) => updateExperience(index, "email", value)}
                    />

                    <Input
                      label={t.website}
                      type="url"
                      value={exp.website || ""}
                      onChange={(value) =>
                        updateExperience(index, "website", value)
                      }
                    />

                    <Input
                      label={t.experienceYear}
                      value={exp.experienceYear || ""}
                      onChange={(value) =>
                        updateExperience(index, "experienceYear", value)
                      }
                      placeholder="e.g. 2 years"
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {activeTab === "social" && (
          <Card title={t.socialLinks}>
            <div className="grid gap-3 sm:grid-cols-2">
              <SocialInput
                icon={<FaFacebook />}
                label="Facebook"
                value={form.socialLinks?.facebook || ""}
                onChange={(value) => updateSocialField("facebook", value)}
              />

              <SocialInput
                icon={<FaLinkedin />}
                label="LinkedIn"
                value={form.socialLinks?.linkedin || ""}
                onChange={(value) => updateSocialField("linkedin", value)}
              />

              <SocialInput
                icon={<FaGithub />}
                label="GitHub"
                value={form.socialLinks?.github || ""}
                onChange={(value) => updateSocialField("github", value)}
              />

              <SocialInput
                icon={<FaTelegram />}
                label="Telegram"
                value={form.socialLinks?.telegram || ""}
                onChange={(value) => updateSocialField("telegram", value)}
              />

              <SocialInput
                icon={<FaInstagram />}
                label="Instagram"
                value={form.socialLinks?.instagram || ""}
                onChange={(value) => updateSocialField("instagram", value)}
              />

              <SocialInput
                icon={<FaYoutube />}
                label="YouTube"
                value={form.socialLinks?.youtube || ""}
                onChange={(value) => updateSocialField("youtube", value)}
              />

              <SocialInput
                icon={<FaTiktok />}
                label="TikTok"
                value={form.socialLinks?.tiktok || ""}
                onChange={(value) => updateSocialField("tiktok", value)}
              />

              <SocialInput
                icon={<SiLine />}
                label="Line"
                value={form.socialLinks?.line || ""}
                onChange={(value) => updateSocialField("line", value)}
              />

              <SocialInput
                icon={<SiViber />}
                label="Viber"
                value={form.socialLinks?.viber || ""}
                placeholder="Phone number"
                onChange={(value) => updateSocialField("viber", value)}
              />

              <SocialInput
                icon={<FaWhatsapp />}
                label="WhatsApp"
                value={form.socialLinks?.whatsapp || ""}
                placeholder="Phone number"
                onChange={(value) => updateSocialField("whatsapp", value)}
              />
            </div>
          </Card>
        )}

        <div className="flex justify-end pb-8">
          <button
            type="submit"
            disabled={saving}
            className="ucsh-btn w-full px-5 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            <FaSave />
            {saving ? t.saving : t.saveChanges}
          </button>
        </div>
      </form>
    </main>
  );
}

function Card({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="ucsh-card ucsh-animate p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3 border-b border-[var(--ucsh-border)] pb-3">
        <h2 className="text-xs font-black uppercase tracking-widest text-[var(--ucsh-text)]">
          {title}
        </h2>
        {action}
      </div>

      {children}
    </section>
  );
}

function Badge({ text }: { text: string }) {
  return (
    <span className="rounded-full bg-cyan-50 px-3 py-1 text-[10px] font-black text-[var(--ucsh-primary-dark)] ring-1 ring-cyan-200 dark:bg-cyan-950/40 dark:ring-cyan-900">
      {text}
    </span>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="mb-1.5 block text-[10px] font-black uppercase tracking-widest text-[var(--ucsh-muted)]">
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
  placeholder,
}: {
  label?: string;
  value: string;
  onChange?: (value: string) => void;
  type?: string;
  disabled?: boolean;
  icon?: React.ReactNode;
  placeholder?: string;
}) {
  return (
    <div>
      {label && <Label>{label}</Label>}

      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-xs text-[var(--ucsh-primary-dark)]">
            {icon}
          </span>
        )}

        <input
          type={type}
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(event) => onChange?.(event.target.value)}
          className={`ucsh-input h-12 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60 ${
            icon ? "pl-11" : "px-4"
          }`}
        />
      </div>
    </div>
  );
}

function Select({
  value,
  onChange,
  children,
}: {
  value: string | number;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="ucsh-input h-12 px-4 text-sm font-bold"
    >
      {children}
    </select>
  );
}

function SocialInput({
  label,
  value,
  onChange,
  icon,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  icon: React.ReactNode;
  placeholder?: string;
}) {
  return (
    <div>
      <Label>{label}</Label>

      <div className="flex h-12 items-center overflow-hidden rounded-[var(--ucsh-radius-md)] border border-[var(--ucsh-border)] bg-white/65 shadow-sm transition focus-within:border-[var(--ucsh-primary)] focus-within:bg-white focus-within:ring-4 focus-within:ring-cyan-500/10 dark:bg-slate-950/70">
        <span className="flex w-11 shrink-0 justify-center text-sm text-[var(--ucsh-primary-dark)]">
          {icon}
        </span>

        <input
          type="text"
          value={value || ""}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder || "username"}
          className="min-w-0 flex-1 bg-transparent px-2 text-sm font-bold text-[var(--ucsh-text)] outline-none placeholder:text-xs placeholder:font-medium placeholder:text-slate-400"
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
    .replace(/^telegram\.me\//i, "")
    .replace(/^instagram\.com\//i, "")
    .replace(/^youtube\.com\/@?/i, "")
    .replace(/^linkedin\.com\/in\//i, "")
    .replace(/^github\.com\//i, "")
    .replace(/^tiktok\.com\/@?/i, "")
    .replace(/^x\.com\//i, "")
    .replace(/^twitter\.com\//i, "")
    .replace(/^wa\.me\//i, "")
    .replace(/^line\.me\/R\/ti\/p\/@?/i, "")
    .replace(/^viber:\/\/chat\?number=/i, "")
    .replace(/^@/, "");
}

function BackgroundDecor() {
  return (
    <>
      <div className="pointer-events-none absolute left-0 top-0 h-72 w-72 rounded-full bg-white/45 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-[var(--ucsh-primary)]/25 blur-3xl" />
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-white/25 blur-3xl" />
    </>
  );
}