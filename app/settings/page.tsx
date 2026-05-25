// file: app/settings/page.tsx

"use client";

import type React from "react";
import { useEffect, useMemo, useState } from "react";
import {
  Briefcase,
  Check,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Plus,
  Save,
  Shield,
  Trash2,
  User,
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

type Degree =
  | ""
  | "B.C.Sc"
  | "B.C.Tech"
  | "M.C.Sc"
  | "M.C.Tech"
  | "D.C.Sc"
  | "M.I.Sc"
  | "Ph.D";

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

type FormType = {
  name: string;
  image: string;
  bio: string;
  department: Degree;
  graduatedYear: number | "";
  isProfilePublic: boolean;

  contactInfo: {
    phone: string;
    email: string;
    address: string;
    company: string;
    position: string;
  };

  experiences: Experience[];

  socialLinks: {
    facebook: string;
    telegram: string;
    instagram: string;
    youtube: string;
    linkedin: string;
    github: string;
    tiktok: string;
    line: string;
    x: string;
    whatsapp: string;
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

const defaultForm: FormType = {
  name: "",
  image: "",
  bio: "",
  department: "",
  graduatedYear: "",
  isProfilePublic: true,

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
    line: "",
    x: "",
    whatsapp: "",
  },
};

export default function SettingsPage() {
  const salaryOptions = useMemo(() => buildSalaryOptions(), []);

  const [form, setForm] = useState<FormType>(defaultForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      const res = await fetch("/api/me", {
        cache: "no-store",
      });

      if (!res.ok) return;

      const data = await res.json();

      setForm({
        name: data.name || "",
        image: data.image || "",
        bio: data.bio || "",
        department: data.department || "",
        graduatedYear: data.graduatedYear || "",
        isProfilePublic:
          typeof data.isProfilePublic === "boolean"
            ? data.isProfilePublic
            : true,

        contactInfo: {
          phone:
            data.contactInfo?.phone ||
            data.personalContact?.phone ||
            "",
          email:
            data.contactInfo?.email ||
            data.personalContact?.email ||
            data.email ||
            "",
          address:
            data.contactInfo?.address ||
            data.personalContact?.address ||
            "",
          company:
            data.contactInfo?.company ||
            data.professionalContact?.company ||
            "",
          position:
            data.contactInfo?.position ||
            data.professionalContact?.position ||
            "",
        },

        experiences: Array.isArray(data.experiences) ? data.experiences : [],

        socialLinks: {
          facebook: data.socialLinks?.facebook || "",
          telegram: data.socialLinks?.telegram || "",
          instagram: data.socialLinks?.instagram || "",
          youtube: data.socialLinks?.youtube || "",
          linkedin: data.socialLinks?.linkedin || "",
          github: data.socialLinks?.github || "",
          tiktok: data.socialLinks?.tiktok || "",
          line: data.socialLinks?.line || "",
          x: data.socialLinks?.x || "",
          whatsapp: data.socialLinks?.whatsapp || "",
        },
      });
    } finally {
      setLoading(false);
    }
  }

  async function saveProfile() {
    try {
      setSaving(true);
      setMessage("");

      const res = await fetch("/api/me", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          graduatedYear: form.graduatedYear
            ? Number(form.graduatedYear)
            : null,
        }),
      });

      if (!res.ok) throw new Error("Failed");

      setMessage("Profile updated successfully.");
    } catch {
      setMessage("Failed to save profile.");
    } finally {
      setSaving(false);
    }
  }

  function updateExperience(
    index: number,
    key: keyof Experience,
    value: string | boolean
  ) {
    setForm((prev) => ({
      ...prev,
      experiences: prev.experiences.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              [key]: value,
            }
          : item
      ),
    }));
  }

  function addExperience() {
    setForm((prev) => ({
      ...prev,
      experiences: [
        ...prev.experiences,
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
      experiences: prev.experiences.filter((_, itemIndex) => itemIndex !== index),
    }));
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#eef2f7] dark:bg-slate-950">
        <div className="flex items-center gap-3 rounded-3xl bg-white px-6 py-5 shadow-xl dark:bg-slate-900">
          <Loader2 className="animate-spin text-indigo-600" />
          <p className="font-black">Loading profile...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#eef2f7] p-4 text-slate-950 dark:bg-slate-950 dark:text-white">
      <div className="mx-auto max-w-7xl space-y-5">
        <section className="overflow-hidden rounded-[34px] border border-slate-200 bg-white shadow-2xl shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/30">
          <div className="bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 px-6 py-8 text-white">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm font-bold text-white/70">
                  Alumni Profile
                </p>

                <h1 className="mt-1 text-3xl font-black">Profile Settings</h1>

                <p className="mt-2 text-sm font-semibold text-white/75">
                  Update your profile photo, contact info, work experience and social links.
                </p>
              </div>

              <button
                type="button"
                onClick={saveProfile}
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-6 py-4 text-sm font-black text-indigo-700 transition hover:bg-indigo-50 disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : message.includes("success") ? (
                  <Check size={18} />
                ) : (
                  <Save size={18} />
                )}
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>

            {message && (
              <p className="mt-5 rounded-2xl bg-white/15 px-4 py-3 text-sm font-bold">
                {message}
              </p>
            )}
          </div>
        </section>

        <div className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
          <div className="space-y-5">
            <ImageUploadEditor
              image={form.image}
              onChange={(url) =>
                setForm((prev) => ({
                  ...prev,
                  image: url,
                }))
              }
            />

            <Card icon={<Shield />} title="Privacy Settings">
              <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-4 dark:bg-slate-950">
                <div>
                  <p className="font-black">Public Profile</p>
                  <p className="text-sm font-semibold text-slate-400">
                    Other alumni can view your profile.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      isProfilePublic: !prev.isProfilePublic,
                    }))
                  }
                  className={`relative h-8 w-16 rounded-full transition ${
                    form.isProfilePublic
                      ? "bg-emerald-500"
                      : "bg-slate-300 dark:bg-slate-700"
                  }`}
                >
                  <span
                    className={`absolute top-1 h-6 w-6 rounded-full bg-white transition ${
                      form.isProfilePublic ? "left-9" : "left-1"
                    }`}
                  />
                </button>
              </div>
            </Card>
          </div>

          <div className="space-y-5">
            <Card icon={<User />} title="Profile Information">
              <div className="grid gap-5 md:grid-cols-2">
                <Input
                  label="Full Name"
                  value={form.name}
                  onChange={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      name: value,
                    }))
                  }
                />

                <Select
                  label="Degree"
                  value={form.department}
                  onChange={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      department: value as Degree,
                    }))
                  }
                  options={degrees}
                />

                <Input
                  label="Graduated Year"
                  type="number"
                  value={String(form.graduatedYear)}
                  onChange={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      graduatedYear: value ? Number(value) : "",
                    }))
                  }
                />

                <Input
                  label="Email"
                  value={form.contactInfo.email}
                  onChange={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      contactInfo: {
                        ...prev.contactInfo,
                        email: value,
                      },
                    }))
                  }
                />
              </div>

              <div className="mt-5">
                <TextArea
                  label="Bio"
                  value={form.bio}
                  onChange={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      bio: value,
                    }))
                  }
                />
              </div>
            </Card>

            <Card icon={<Phone />} title="Contact Information">
              <div className="grid gap-5 md:grid-cols-2">
                <Input
                  icon={<Phone size={16} />}
                  label="Phone"
                  value={form.contactInfo.phone}
                  onChange={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      contactInfo: {
                        ...prev.contactInfo,
                        phone: value,
                      },
                    }))
                  }
                />

                <Input
                  icon={<Mail size={16} />}
                  label="Contact Email"
                  value={form.contactInfo.email}
                  onChange={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      contactInfo: {
                        ...prev.contactInfo,
                        email: value,
                      },
                    }))
                  }
                />
              </div>

              <div className="mt-5">
                <TextArea
                  icon={<MapPin size={16} />}
                  label="Address"
                  value={form.contactInfo.address}
                  onChange={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      contactInfo: {
                        ...prev.contactInfo,
                        address: value,
                      },
                    }))
                  }
                />
              </div>
            </Card>

            <Card icon={<Briefcase />} title="Current Work">
              <div className="grid gap-5 md:grid-cols-2">
                <Input
                  label="Company"
                  value={form.contactInfo.company}
                  onChange={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      contactInfo: {
                        ...prev.contactInfo,
                        company: value,
                      },
                    }))
                  }
                />

                <Input
                  label="Position"
                  value={form.contactInfo.position}
                  onChange={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      contactInfo: {
                        ...prev.contactInfo,
                        position: value,
                      },
                    }))
                  }
                />
              </div>
            </Card>
          </div>
        </div>

        <Card
          icon={<Briefcase />}
          title="Work Experience"
          action={
            <button
              type="button"
              onClick={addExperience}
              className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-black text-white transition hover:bg-indigo-700"
            >
              <Plus size={16} />
              Add Experience
            </button>
          }
        >
          <div className="space-y-5">
            {form.experiences.length === 0 && (
              <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 p-8 text-center dark:border-slate-700 dark:bg-slate-950">
                <p className="font-black text-slate-700 dark:text-slate-200">
                  No work experience added yet.
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-400">
                  Add company, position, salary, duration and job description.
                </p>
              </div>
            )}

            {form.experiences.map((item, index) => (
              <div
                key={index}
                className="rounded-[28px] border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950"
              >
                <div className="mb-5 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-black">
                      Experience #{index + 1}
                    </h3>

                    <p className="text-sm font-semibold text-slate-400">
                      Company career history details
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeExperience(index)}
                    className="inline-flex items-center gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-black text-red-600 transition hover:bg-red-100 dark:bg-red-500/10 dark:text-red-300"
                  >
                    <Trash2 size={16} />
                    Remove
                  </button>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <Input
                    label="Company"
                    value={item.company || ""}
                    onChange={(value) =>
                      updateExperience(index, "company", value)
                    }
                  />

                  <Input
                    label="Position"
                    value={item.position || ""}
                    onChange={(value) =>
                      updateExperience(index, "position", value)
                    }
                  />

                  <Select
                    label="Employment Type"
                    value={item.employmentType || ""}
                    onChange={(value) =>
                      updateExperience(index, "employmentType", value)
                    }
                    options={employmentTypes}
                  />

                  <Input
                    label="Location"
                    value={item.location || ""}
                    onChange={(value) =>
                      updateExperience(index, "location", value)
                    }
                  />

                  <Input
                    label="Company Phone"
                    value={item.phone || ""}
                    onChange={(value) => updateExperience(index, "phone", value)}
                  />

                  <Input
                    label="Company Mail"
                    value={item.email || ""}
                    onChange={(value) => updateExperience(index, "email", value)}
                  />

                  <Select
                    label="Salary"
                    value={item.salary || ""}
                    onChange={(value) => updateExperience(index, "salary", value)}
                    options={salaryOptions}
                  />

                  <Input
                    label="Website"
                    value={item.website || ""}
                    onChange={(value) =>
                      updateExperience(index, "website", value)
                    }
                  />

                  <Input
                    label="Start Date"
                    type="date"
                    value={item.startDate || ""}
                    onChange={(value) =>
                      updateExperience(index, "startDate", value)
                    }
                  />

                  <Input
                    label="End Date"
                    type="date"
                    value={item.endDate || ""}
                    disabled={Boolean(item.isCurrent)}
                    onChange={(value) =>
                      updateExperience(index, "endDate", value)
                    }
                  />
                </div>

                <label className="mt-5 flex items-center gap-3 rounded-2xl bg-white p-4 text-sm font-black dark:bg-slate-900">
                  <input
                    type="checkbox"
                    checked={Boolean(item.isCurrent)}
                    onChange={(e) => {
                      updateExperience(index, "isCurrent", e.target.checked);
                      if (e.target.checked) {
                        updateExperience(index, "endDate", "");
                      }
                    }}
                    className="h-5 w-5"
                  />
                  I currently work here
                </label>

                <div className="mt-5">
                  <TextArea
                    label="Description"
                    value={item.description || ""}
                    onChange={(value) =>
                      updateExperience(index, "description", value)
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card icon={<Globe />} title="Social Links">
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            <SocialInput icon={<FaFacebook />} label="Facebook" field="facebook" form={form} setForm={setForm} />
            <SocialInput icon={<FaTelegram />} label="Telegram" field="telegram" form={form} setForm={setForm} />
            <SocialInput icon={<FaInstagram />} label="Instagram" field="instagram" form={form} setForm={setForm} />
            <SocialInput icon={<FaYoutube />} label="YouTube" field="youtube" form={form} setForm={setForm} />
            <SocialInput icon={<FaLinkedin />} label="LinkedIn" field="linkedin" form={form} setForm={setForm} />
            <SocialInput icon={<FaGithub />} label="GitHub" field="github" form={form} setForm={setForm} />
            <SocialInput icon={<FaTiktok />} label="TikTok" field="tiktok" form={form} setForm={setForm} />
            <SocialInput icon={<SiLine />} label="Line" field="line" form={form} setForm={setForm} />
            <SocialInput icon={<FaXTwitter />} label="X" field="x" form={form} setForm={setForm} />
            <SocialInput icon={<FaWhatsapp />} label="WhatsApp" field="whatsapp" form={form} setForm={setForm} />
          </div>
        </Card>
      </div>
    </main>
  );
}

function Card({
  icon,
  title,
  children,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
            {icon}
          </div>

          <h2 className="text-2xl font-black">{title}</h2>
        </div>

        {action}
      </div>

      {children}
    </section>
  );
}

function Input({
  label,
  value,
  onChange,
  type = "text",
  icon,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <div>
      <label className="mb-2 flex items-center gap-2 text-sm font-black text-slate-700 dark:text-slate-200">
        {icon}
        {label}
      </label>

      <input
        type={type}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="h-14 w-full rounded-2xl border border-slate-200 bg-white px-5 text-sm font-bold outline-none transition focus:border-indigo-500 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-800 dark:bg-slate-950"
      />
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-black text-slate-700 dark:text-slate-200">
        {label}
      </label>

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-14 w-full rounded-2xl border border-slate-200 bg-white px-5 text-sm font-bold outline-none transition focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option || "Select"}
          </option>
        ))}
      </select>
    </div>
  );
}

function TextArea({
  label,
  value,
  onChange,
  icon,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  icon?: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 flex items-center gap-2 text-sm font-black text-slate-700 dark:text-slate-200">
        {icon}
        {label}
      </label>

      <textarea
        rows={5}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-bold outline-none transition focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
      />
    </div>
  );
}

function SocialInput({
  icon,
  label,
  field,
  form,
  setForm,
}: {
  icon: React.ReactNode;
  label: string;
  field: keyof FormType["socialLinks"];
  form: FormType;
  setForm: React.Dispatch<React.SetStateAction<FormType>>;
}) {
  return (
    <Input
      icon={icon}
      label={label}
      value={form.socialLinks[field]}
      onChange={(value) =>
        setForm((prev) => ({
          ...prev,
          socialLinks: {
            ...prev.socialLinks,
            [field]: value,
          },
        }))
      }
    />
  );
}