// file: app/settings/page.tsx

"use client";

import type React from "react";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Briefcase,
  CheckCircle2,
  Eye,
  GraduationCap,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Plus,
  Save,
  Sparkles,
  Trash2,
  UserRound,
} from "lucide-react";
import {
  FaFacebook,
  FaGithub,
  FaInstagram,
  FaLinkedin,
  FaTelegram,
  FaTiktok,
  FaWhatsapp,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import { SiLine } from "react-icons/si";

import ImageUploadEditor from "@/components/image-upload-editor";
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
    x?: string;
    whatsapp?: string;
  };
};

const degrees: Degree[] = ["", "B.C.Sc", "B.C.Tech", "M.C.Sc", "M.C.Tech", "D.C.Sc", "M.I.Sc", "Ph.D"];
const employmentTypes = ["", "Full-Time", "Part-Time", "Freelance", "Internship", "Contract", "Remote", "Hybrid", "Temporary", "Volunteer", "Self-Employed"];

function buildSalaryOptions() {
  const options = ["", "Under 300,000"];
  for (let start = 300000; start < 10000000; start += 200000) options.push(`${start.toLocaleString()} - ${(start + 200000).toLocaleString()}`);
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

const text = {
  en: {
    title: "Edit Profile",
    subtitle: "Build a Facebook-style alumni profile that looks good for visitors and connections.",
    loading: "Loading profile...",
    saveSuccess: "Profile updated successfully.",
    saveFailed: "Failed to save profile.",
    saving: "Saving...",
    saveChanges: "Save Profile",
    viewProfile: "View Profile",
    publicPreview: "Public preview",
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
    bioPlaceholder: "Tell alumni about your story, current work, and goals...",
    phone: "Phone",
    address: "Address",
    company: "Company",
    position: "Position",
    addExperience: "Add Experience",
    remove: "Remove",
    employmentType: "Employment Type",
    location: "Location",
    companyPhone: "Company Phone",
    companyMail: "Company Mail",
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
    title: "ပရိုဖိုင် ပြင်ဆင်မည်",
    subtitle: "Facebook profile ပုံစံနဲ့ ကြည့်လို့ကောင်းတဲ့ alumni profile တစ်ခု ပြင်ဆင်ပါ။",
    loading: "ပရိုဖိုင် ဖွင့်နေသည်...",
    saveSuccess: "ပရိုဖိုင် ပြင်ဆင်ပြီးပါပြီ။",
    saveFailed: "ပရိုဖိုင် သိမ်းဆည်းမှု မအောင်မြင်ပါ။",
    saving: "သိမ်းနေသည်...",
    saveChanges: "ပရိုဖိုင် သိမ်းမည်",
    viewProfile: "ပရိုဖိုင် ကြည့်မည်",
    publicPreview: "Public preview",
    profileInfo: "ပရိုဖိုင် အချက်အလက်",
    contactInfo: "ဆက်သွယ်ရန် အချက်အလက်",
    workExperience: "အလုပ်အတွေ့အကြုံ",
    socialLinks: "Social Links",
    fullName: "အမည်",
    email: "Email",
    graduatedYear: "ဘွဲ့ရနှစ်",
    degree: "Degree",
    selectDegree: "Degree ရွေးမည်",
    bio: "Bio",
    bioPlaceholder: "သင့်အကြောင်း၊ လက်ရှိအလုပ်နဲ့ ရည်မှန်းချက်များ ရေးပါ...",
    phone: "ဖုန်း",
    address: "လိပ်စာ",
    company: "ကုမ္ပဏီ",
    position: "ရာထူး",
    addExperience: "အတွေ့အကြုံ ထည့်မည်",
    remove: "ဖယ်မည်",
    employmentType: "အလုပ်အမျိုးအစား",
    location: "တည်နေရာ",
    companyPhone: "Company Phone",
    companyMail: "Company Mail",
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
  contactInfo: { phone: "", email: "", address: "", company: "", position: "" },
  experiences: [],
  socialLinks: { facebook: "", telegram: "", instagram: "", youtube: "", linkedin: "", github: "", tiktok: "", viber: "", line: "", x: "", whatsapp: "" },
};

export default function SettingsPage() {
  const { lang } = useI18n();
  const t = text[lang === "mm" ? "mm" : "en"];
  const salaryOptions = useMemo(() => buildSalaryOptions(), []);
  const currentYear = new Date().getFullYear();
  const yearOptions = useMemo(() => Array.from({ length: currentYear - 1999 }, (_, i) => currentYear - i), [currentYear]);

  const [form, setForm] = useState<ProfileData>(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => { loadProfile(); }, []);

  async function loadProfile() {
    setLoading(true);
    try {
      const res = await fetch("/api/me", { cache: "no-store" });
      if (res.status === 401) { window.location.href = "/login"; return; }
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
    } catch { setError(t.saveFailed); } finally { setLoading(false); }
  }

  function updateField<K extends keyof ProfileData>(key: K, value: ProfileData[K]) { setForm((prev) => ({ ...prev, [key]: value })); }
  function updateContactField(key: keyof NonNullable<ProfileData["contactInfo"]>, value: string) { setForm((prev) => ({ ...prev, contactInfo: { ...prev.contactInfo, [key]: value } })); }
  function updateSocialField(key: keyof NonNullable<ProfileData["socialLinks"]>, value: string) { setForm((prev) => ({ ...prev, socialLinks: { ...prev.socialLinks, [key]: cleanUsername(value) } })); }
  function addExperience() { setForm((prev) => ({ ...prev, experiences: [...(prev.experiences || []), { company: "", position: "", employmentType: "", location: "", phone: "", email: "", salary: "", website: "", startDate: "", endDate: "", isCurrent: false, description: "" }] })); }
  function removeExperience(index: number) { setForm((prev) => ({ ...prev, experiences: (prev.experiences || []).filter((_, item) => item !== index) })); }
  function updateExperience(index: number, key: keyof Experience, value: string | boolean) {
    setForm((prev) => {
      const experiences = [...(prev.experiences || [])];
      experiences[index] = { ...experiences[index], [key]: value };
      if (key === "isCurrent" && value === true) experiences[index].endDate = "";
      return { ...prev, experiences };
    });
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true); setMessage(""); setError("");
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
        socialLinks: Object.fromEntries(Object.entries(form.socialLinks || {}).map(([key, value]) => [key, cleanUsername(String(value || ""))])),
        isProfilePublic: true,
        profileVisibility: "public",
      };

      const res = await fetch("/api/me", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error("Failed");
      const updated = await res.json();
      setForm({ ...emptyProfile, ...updated, graduatedYear: updated.graduatedYear || "", contactInfo: { ...emptyProfile.contactInfo, ...updated.contactInfo }, experiences: Array.isArray(updated.experiences) ? updated.experiences : [], socialLinks: { ...emptyProfile.socialLinks, ...updated.socialLinks } });
      setMessage(t.saveSuccess);
    } catch { setError(t.saveFailed); } finally { setSaving(false); }
  }

  if (loading) {
    return <section className="mm flex min-h-screen items-center justify-center bg-[#94EFEE] px-4"><div className="rounded-[2rem] bg-white/90 p-8 shadow-xl"><Loader2 className="mx-auto mb-3 animate-spin text-[#008B8B]" /><p className="font-black text-[#008B8B]">{t.loading}</p></div></section>;
  }

  return (
    <section className="mm min-h-screen bg-[#94EFEE] px-3 py-5 text-slate-950 sm:px-5 lg:px-8">
      <form onSubmit={saveProfile} className="mx-auto max-w-6xl">
        <div className="overflow-hidden rounded-[28px] border border-white/70 bg-white shadow-2xl">
          <div className="relative h-44 bg-gradient-to-br from-[#00BFC4] via-[#25C9C8] to-[#008B8B] sm:h-56">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.55),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(255,255,255,0.28),transparent_30%)]" />
            <div className="absolute right-5 top-5 rounded-full bg-white/20 px-4 py-2 text-xs font-black uppercase tracking-widest text-white backdrop-blur">UCSH Alumni</div>
          </div>

          <div className="px-4 pb-5 sm:px-7">
            <div className="-mt-16 flex flex-col gap-4 sm:-mt-20 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                <Image src={form.image || "/avatar.png"} alt={form.name || "Profile"} width={168} height={168} className="h-36 w-36 rounded-full border-4 border-white bg-slate-100 object-cover shadow-2xl sm:h-40 sm:w-40" />
                <div className="pb-2">
                  <h1 className="break-words text-3xl font-black tracking-tight sm:text-5xl">{form.name || t.title}</h1>
                  <p className="mt-2 flex flex-wrap items-center gap-2 text-sm font-bold text-slate-500">
                    <span>{form.department || t.selectDegree}</span><span>•</span><span>{form.graduatedYear || t.graduatedYear}</span><span>•</span><span>{form.contactInfo?.position || t.position}</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <Link href={form._id ? `/profile/${form._id}` : "/profile"} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-100 px-5 py-3 text-sm font-black text-slate-800 transition hover:bg-slate-200"><Eye size={17} />{t.viewProfile}</Link>
                <button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#008B8B] px-5 py-3 text-sm font-black text-white shadow-lg transition hover:bg-[#007777] disabled:opacity-60">{saving ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}{saving ? t.saving : t.saveChanges}</button>
              </div>
            </div>

            {(message || error) && <div className={`mt-5 flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-black ${message ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>{message ? <CheckCircle2 size={18} /> : <Sparkles size={18} />}{message || error}</div>}
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[360px_1fr]">
          <aside className="space-y-6">
            <ImageUploadEditor image={form.image || ""} onChange={(url) => updateField("image", url)} uploadUrl="/api/upload/profile-photo" />
            <PreviewCard t={t} form={form} />
            <button type="submit" disabled={saving} className="sticky bottom-4 hidden w-full items-center justify-center gap-2 rounded-2xl bg-[#008B8B] px-6 py-4 text-lg font-black text-white shadow-2xl transition hover:-translate-y-0.5 hover:bg-[#007777] disabled:opacity-60 lg:flex">{saving ? <Loader2 className="animate-spin" /> : <Save />}{saving ? t.saving : t.saveChanges}</button>
          </aside>

          <main className="space-y-6">
            <Section title={t.profileInfo} icon={<UserRound />}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label={t.fullName} value={form.name || ""} onChange={(value) => updateField("name", value)} />
                <Input label={t.email} value={form.email || ""} disabled />
                <Select label={t.graduatedYear} value={String(form.graduatedYear || "")} onChange={(value) => updateField("graduatedYear", value ? Number(value) : "")} options={["", ...yearOptions.map(String)]} placeholder={t.graduatedYear} />
                <Select label={t.degree} value={form.department || ""} onChange={(value) => updateField("department", value as Degree)} options={degrees} placeholder={t.selectDegree} />
                <div className="sm:col-span-2"><Label>{t.bio}</Label><textarea value={form.bio || ""} onChange={(event) => updateField("bio", event.target.value)} placeholder={t.bioPlaceholder} rows={5} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-bold outline-none transition focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 resize-none" /></div>
              </div>
            </Section>

            <Section title={t.contactInfo} icon={<Phone />}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input icon={<Phone size={17} />} label={t.phone} value={form.contactInfo?.phone || ""} onChange={(value) => updateContactField("phone", value)} />
                <Input icon={<Mail size={17} />} label={t.email} value={form.contactInfo?.email || ""} onChange={(value) => updateContactField("email", value)} />
                <Input icon={<MapPin size={17} />} label={t.address} value={form.contactInfo?.address || ""} onChange={(value) => updateContactField("address", value)} />
                <Input icon={<Briefcase size={17} />} label={t.company} value={form.contactInfo?.company || ""} onChange={(value) => updateContactField("company", value)} />
                <Input icon={<GraduationCap size={17} />} label={t.position} value={form.contactInfo?.position || ""} onChange={(value) => updateContactField("position", value)} />
              </div>
            </Section>

            <Section title={t.workExperience} icon={<Briefcase />} action={<button type="button" onClick={addExperience} className="inline-flex items-center gap-2 rounded-2xl bg-[#008B8B] px-4 py-2 text-sm font-black text-white"><Plus size={16} />{t.addExperience}</button>}>
              <div className="space-y-5">
                {(form.experiences || []).map((experience, index) => (
                  <div key={index} className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                    <div className="mb-4 flex items-center justify-between gap-3"><h3 className="font-black">{t.workExperience} {index + 1}</h3><button type="button" onClick={() => removeExperience(index)} className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-sm font-black text-red-600"><Trash2 size={15} />{t.remove}</button></div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input label={t.company} value={experience.company || ""} onChange={(value) => updateExperience(index, "company", value)} />
                      <Input label={t.position} value={experience.position || ""} onChange={(value) => updateExperience(index, "position", value)} />
                      <Select label={t.employmentType} value={experience.employmentType || ""} onChange={(value) => updateExperience(index, "employmentType", value)} options={employmentTypes} placeholder={t.employmentType} />
                      <Input label={t.location} value={experience.location || ""} onChange={(value) => updateExperience(index, "location", value)} />
                      <Input label={t.companyPhone} value={experience.phone || ""} onChange={(value) => updateExperience(index, "phone", value)} />
                      <Input label={t.companyMail} value={experience.email || ""} onChange={(value) => updateExperience(index, "email", value)} />
                      <Select label={t.salary} value={experience.salary || ""} onChange={(value) => updateExperience(index, "salary", value)} options={salaryOptions} placeholder={t.salary} />
                      <Input label={t.website} value={experience.website || ""} onChange={(value) => updateExperience(index, "website", value)} />
                      <Input label={t.startDate} type="month" value={experience.startDate || ""} onChange={(value) => updateExperience(index, "startDate", value)} />
                      <Input label={t.endDate} type="month" value={experience.endDate || ""} disabled={Boolean(experience.isCurrent)} onChange={(value) => updateExperience(index, "endDate", value)} />
                      <label className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 font-bold text-slate-700 sm:col-span-2"><input type="checkbox" checked={Boolean(experience.isCurrent)} onChange={(event) => updateExperience(index, "isCurrent", event.target.checked)} className="h-4 w-4 accent-[#008B8B]" />{t.currentJob}</label>
                      <div className="sm:col-span-2"><Label>{t.description}</Label><textarea value={experience.description || ""} onChange={(event) => updateExperience(index, "description", event.target.value)} rows={4} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-bold outline-none transition focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 resize-none bg-white" /></div>
                    </div>
                  </div>
                ))}
                {(form.experiences || []).length === 0 && <button type="button" onClick={addExperience} className="w-full rounded-2xl border-2 border-dashed border-[#25C9C8]/50 bg-[#F8FFFF] px-5 py-8 font-black text-[#008B8B]">+ {t.addExperience}</button>}
              </div>
            </Section>

            <Section title={t.socialLinks} icon={<Sparkles />}>
              <div className="grid gap-4 sm:grid-cols-2">
                <SocialInput icon={<FaFacebook />} label={t.facebook} prefix={socialPrefixes.facebook} value={form.socialLinks?.facebook || ""} onChange={(v) => updateSocialField("facebook", v)} />
                <SocialInput icon={<FaTelegram />} label={t.telegram} prefix={socialPrefixes.telegram} value={form.socialLinks?.telegram || ""} onChange={(v) => updateSocialField("telegram", v)} />
                <SocialInput icon={<FaLinkedin />} label={t.linkedin} prefix={socialPrefixes.linkedin} value={form.socialLinks?.linkedin || ""} onChange={(v) => updateSocialField("linkedin", v)} />
                <SocialInput icon={<FaGithub />} label={t.github} prefix={socialPrefixes.github} value={form.socialLinks?.github || ""} onChange={(v) => updateSocialField("github", v)} />
                <SocialInput icon={<FaInstagram />} label={t.instagram} prefix={socialPrefixes.instagram} value={form.socialLinks?.instagram || ""} onChange={(v) => updateSocialField("instagram", v)} />
                <SocialInput icon={<FaYoutube />} label={t.youtube} prefix={socialPrefixes.youtube} value={form.socialLinks?.youtube || ""} onChange={(v) => updateSocialField("youtube", v)} />
                <SocialInput icon={<FaTiktok />} label={t.tiktok} prefix={socialPrefixes.tiktok} value={form.socialLinks?.tiktok || ""} onChange={(v) => updateSocialField("tiktok", v)} />
                <SocialInput icon={<SiLine />} label={t.line} prefix={socialPrefixes.line} value={form.socialLinks?.line || ""} onChange={(v) => updateSocialField("line", v)} />
                <SocialInput icon={<FaXTwitter />} label={t.x} prefix={socialPrefixes.x} value={form.socialLinks?.x || ""} onChange={(v) => updateSocialField("x", v)} />
                <SocialInput icon={<FaWhatsapp />} label={t.whatsapp} prefix={socialPrefixes.whatsapp} value={form.socialLinks?.whatsapp || ""} onChange={(v) => updateSocialField("whatsapp", v)} />
              </div>
            </Section>
          </main>
        </div>
      </form>
    </section>
  );
}

function PreviewCard({ t, form }: { t: (typeof text)["en"]; form: ProfileData }) {
  return <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm"><p className="mb-4 text-xs font-black uppercase tracking-widest text-[#008B8B]">{t.publicPreview}</p><div className="flex gap-3"><Image src={form.image || "/avatar.png"} alt="Preview" width={56} height={56} className="h-14 w-14 rounded-full object-cover" /><div><h3 className="font-black">{form.name || t.fullName}</h3><p className="text-sm font-bold text-slate-500">{form.contactInfo?.position || t.position}</p></div></div><p className="mt-4 line-clamp-4 text-sm font-semibold leading-6 text-slate-600">{form.bio || t.bioPlaceholder}</p></div>;
}

function Section({ title, icon, action, children }: { title: string; icon: React.ReactNode; action?: React.ReactNode; children: React.ReactNode }) {
  return <section className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#94EFEE]/60 text-[#008B8B]">{icon}</span><h2 className="text-xl font-black sm:text-2xl">{title}</h2></div>{action}</div>{children}</section>;
}
function Label({ children }: { children: React.ReactNode }) { return <label className="mb-2 block text-xs font-black uppercase tracking-wider text-slate-500">{children}</label>; }
function Input({ label, value, onChange, type = "text", disabled = false, icon }: { label: string; value: string; onChange?: (value: string) => void; type?: string; disabled?: boolean; icon?: React.ReactNode }) { return <div><Label>{label}</Label><div className="relative">{icon && <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#008B8B]">{icon}</span>}<input type={type} value={value} disabled={disabled} onChange={(event) => onChange?.(event.target.value)} className={`w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-bold outline-none transition focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 ${icon ? "pl-11" : ""}`} /></div></div>; }
function Select({ label, value, onChange, options, placeholder }: { label: string; value: string; onChange: (value: string) => void; options: string[]; placeholder: string }) { return <div><Label>{label}</Label><select value={value} onChange={(event) => onChange(event.target.value)} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 font-bold outline-none transition focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"><option value="">{placeholder}</option>{options.filter(Boolean).map((option) => <option key={option} value={option}>{option}</option>)}</select></div>; }
function SocialInput({ label, prefix, value, onChange, icon }: { label: string; prefix: string; value: string; onChange: (value: string) => void; icon: React.ReactNode }) { return <div><Label>{label}</Label><div className="flex overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 focus-within:border-[#00BFC4] focus-within:ring-4 focus-within:ring-[#00BFC4]/10"><span className="flex items-center gap-2 border-r border-slate-200 bg-white px-3 text-xs font-black text-[#008B8B]">{icon}<span className="hidden lg:inline">{prefix}</span></span><input type="text" value={value} onChange={(event) => onChange(event.target.value)} placeholder="username only" className="min-w-0 flex-1 bg-transparent px-4 py-3 font-bold outline-none" /></div></div>; }

function cleanUsername(value: string) {
  return value.trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/^facebook\.com\//i, "").replace(/^t\.me\//i, "").replace(/^instagram\.com\//i, "").replace(/^youtube\.com\/@?/i, "").replace(/^linkedin\.com\/in\//i, "").replace(/^github\.com\//i, "").replace(/^tiktok\.com\/@?/i, "").replace(/^x\.com\//i, "").replace(/^twitter\.com\//i, "").replace(/^wa\.me\//i, "").replace(/^line\.me\/R\/ti\/p\/@?/i, "").replace(/^@/, "").replace(/\/$/, "");
}
