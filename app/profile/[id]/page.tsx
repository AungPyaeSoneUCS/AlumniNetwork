// file: app/profile/[id]/page.tsx

import type React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  FaBriefcase,
  FaBuilding,
  FaChevronDown,
  FaEnvelope,
  FaFacebook,
  FaGithub,
  FaGraduationCap,
  FaInstagram,
  FaLinkedin,
  FaLocationDot,
  FaPhone,
  FaTiktok,
  FaWhatsapp,
  FaXTwitter,
  FaYoutube,
  FaGlobe,
  FaTelegram,
  FaUserTie,
} from "react-icons/fa6";
import { SiLine } from "react-icons/si";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

type Lang = "en" | "mm";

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
    alumniProfile: "Alumni Profile",
    unknownAlumni: "Unknown Alumni",
    classOf: "Class of",
    editProfile: "Edit Profile",
    about: "About",
    noBio: "No bio added yet.",
    contactInfo: "Contact Information",
    workExperience: "Work Experience",
    noWorkExperience: "No work experience added yet.",
    quickContact: "Quick Contact",
    socialLinks: "Social Links",
    phone: "Phone",
    email: "Email",
    address: "Address",
    company: "Company",
    position: "Position",
    employmentType: "Employment Type",
    location: "Location",
    salary: "Salary",
    website: "Website",
    duration: "Duration",
    description: "Description",
    sendEmail: "Send Email",
    callPhone: "Call Phone",
    notProvided: "Not provided",
    current: "Current",
    unknown: "Unknown",
  },

  mm: {
    alumniProfile: "ကျောင်းသားဟောင်း ပရိုဖိုင်",
    unknownAlumni: "အမည်မသိ ကျောင်းသားဟောင်း",
    classOf: "ဘွဲ့ရနှစ်",
    editProfile: "ပရိုဖိုင် ပြင်မည်",
    about: "အကြောင်းအရာ",
    noBio: "Bio မထည့်ရသေးပါ။",
    contactInfo: "ဆက်သွယ်ရန် အချက်အလက်",
    workExperience: "လုပ်ငန်း အတွေ့အကြုံ",
    noWorkExperience: "လုပ်ငန်းအတွေ့အကြုံ မထည့်ရသေးပါ။",
    quickContact: "အမြန် ဆက်သွယ်ရန်",
    socialLinks: "Social Links များ",
    phone: "ဖုန်း",
    email: "အီးမေးလ်",
    address: "လိပ်စာ",
    company: "ကုမ္ပဏီ",
    position: "ရာထူး",
    employmentType: "အလုပ်အမျိုးအစား",
    location: "တည်နေရာ",
    salary: "လစာ",
    website: "Website",
    duration: "ကာလ",
    description: "ဖော်ပြချက်",
    sendEmail: "အီးမေးလ် ပို့မည်",
    callPhone: "ဖုန်းခေါ်မည်",
    notProvided: "မထည့်ရသေးပါ",
    current: "လက်ရှိ",
    unknown: "မသိရှိပါ",
  },
};

export default async function ProfilePage({ params }: Props) {
  const { id } = await params;

  const session = await auth();

  await connectDB();

  const currentUser: any = session?.user?.email
    ? await User.findOne({ email: session.user.email }).lean()
    : null;

  const user: any = await User.findOne({
    _id: id,
    $or: [{ isProfilePublic: true }, { isProfilePublic: { $exists: false } }],
  })
    .select(
      "-password -batch -personalContact -professionalContact -skills -projects"
    )
    .lean();

  if (!user) {
    notFound();
  }

  const lang: Lang = currentUser?.languagePreference === "mm" ? "mm" : "en";
  const t = text[lang];

  const isOwnProfile =
    currentUser && String(currentUser._id) === String(user._id);

  const experiences: Experience[] = Array.isArray(user.experiences)
    ? user.experiences
    : [];

  return (
    <section className="mm relative min-h-screen overflow-hidden bg-[#94EFEE] px-3 py-6 text-slate-950 sm:px-4 sm:py-10">
      <GradientBackground />

      <style>{`
        @keyframes profileFadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes sectionSlide {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .profile-animate {
          animation: profileFadeUp 0.55s ease-out both;
        }

        details[open] .profile-section-body {
          animation: sectionSlide 0.25s ease-out both;
        }
      `}</style>

      <div className="profile-animate relative z-10 mx-auto w-full max-w-6xl">
        <div className="overflow-hidden rounded-[1.5rem] border border-white/60 bg-white/80 shadow-xl backdrop-blur-xl sm:rounded-[2rem]">
          <div className="h-36 bg-gradient-to-r from-[#00BFC4] via-[#25C9C8] to-[#42D3E2] sm:h-52" />

          <div className="px-4 pb-6 sm:px-6 sm:pb-8">
            <div className="-mt-16 flex flex-col items-center gap-5 text-center sm:-mt-20 lg:flex-row lg:items-end lg:justify-between lg:text-left">
              <div className="flex w-full flex-col items-center gap-4 sm:flex-row sm:items-end sm:text-left">
                <Image
                  src={user.image || "/avatar.png"}
                  alt={user.name || t.unknownAlumni}
                  width={150}
                  height={150}
                  className="h-[112px] w-[112px] rounded-3xl border-4 border-white object-cover shadow-2xl transition duration-500 hover:scale-105 sm:h-[150px] sm:w-[150px]"
                />

                <div className="min-w-0 flex-1">
                  <span className="inline-flex rounded-full border border-[#25C9C8]/40 bg-white/90 px-3 py-2 text-[10px] font-black uppercase tracking-widest text-[#008B8B] shadow-md sm:px-4 sm:text-xs">
                    {t.alumniProfile}
                  </span>

                  <h1 className="mt-4 break-words text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
                    {user.name || t.unknownAlumni}
                  </h1>

                  <p className="mt-2 break-all text-sm font-bold text-slate-500 sm:text-base">
                    {user.email}
                  </p>

                  <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                    {user.department && (
                      <Badge
                        icon={<FaGraduationCap />}
                        text={user.department}
                      />
                    )}

                    {user.graduatedYear && (
                      <Badge text={`${t.classOf} ${user.graduatedYear}`} />
                    )}
                  </div>
                </div>
              </div>

              {isOwnProfile && (
                <Link
                  href="/settings"
                  className="w-full rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-5 py-3 text-center font-black text-white shadow-lg transition hover:-translate-y-1 hover:shadow-xl sm:w-auto"
                >
                  {t.editProfile}
                </Link>
              )}
            </div>

            <div className="mt-8 grid gap-5 lg:mt-10 lg:grid-cols-3 lg:gap-6">
              <div className="space-y-5 lg:col-span-2 lg:space-y-6">
                <SectionCard title={t.about}>
                  <p className="break-words text-sm font-bold leading-8 text-slate-600 sm:text-base">
                    {user.bio || t.noBio}
                  </p>
                </SectionCard>

                <SectionCard title={t.contactInfo}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <ContactLink
                      icon={<FaPhone />}
                      label={t.phone}
                      value={user.contactInfo?.phone}
                      href={
                        user.contactInfo?.phone
                          ? `tel:${user.contactInfo.phone}`
                          : ""
                      }
                      emptyText={t.notProvided}
                    />

                    <ContactLink
                      icon={<FaEnvelope />}
                      label={t.email}
                      value={user.contactInfo?.email || user.email}
                      href={
                        user.contactInfo?.email
                          ? `mailto:${user.contactInfo.email}`
                          : user.email
                            ? `mailto:${user.email}`
                            : ""
                      }
                      emptyText={t.notProvided}
                    />

                    <ContactInfo
                      icon={<FaLocationDot />}
                      label={t.address}
                      value={user.contactInfo?.address}
                      emptyText={t.notProvided}
                    />

                    <ContactInfo
                      icon={<FaBuilding />}
                      label={t.company}
                      value={user.contactInfo?.company}
                      emptyText={t.notProvided}
                    />

                    <ContactInfo
                      icon={<FaUserTie />}
                      label={t.position}
                      value={user.contactInfo?.position}
                      emptyText={t.notProvided}
                    />
                  </div>
                </SectionCard>

                <SectionCard title={t.workExperience}>
                  {experiences.length === 0 ? (
                    <p className="font-bold text-slate-500">
                      {t.noWorkExperience}
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {experiences.map((experience, index) => (
                        <ExperienceCard
                          key={index}
                          experience={experience}
                          t={t}
                        />
                      ))}
                    </div>
                  )}
                </SectionCard>
              </div>

              <aside className="space-y-5 lg:col-span-1 lg:space-y-6">
                <SectionCard title={t.quickContact}>
                  <div className="space-y-3">
                    <ContactAction
                      icon={<FaEnvelope />}
                      label={t.sendEmail}
                      href={
                        user.contactInfo?.email
                          ? `mailto:${user.contactInfo.email}`
                          : user.email
                            ? `mailto:${user.email}`
                            : ""
                      }
                    />

                    <ContactAction
                      icon={<FaPhone />}
                      label={t.callPhone}
                      href={
                        user.contactInfo?.phone
                          ? `tel:${user.contactInfo.phone}`
                          : ""
                      }
                    />
                  </div>
                </SectionCard>

                <SectionCard title={t.socialLinks}>
                  <div className="space-y-3">
                    <SocialLink
                      href={user.socialLinks?.facebook}
                      icon={<FaFacebook />}
                      label="Facebook"
                      type="facebook"
                    />

                    <SocialLink
                      href={user.socialLinks?.telegram}
                      icon={<FaTelegram />}
                      label="Telegram"
                      type="telegram"
                    />

                    <SocialLink
                      href={user.socialLinks?.instagram}
                      icon={<FaInstagram />}
                      label="Instagram"
                      type="instagram"
                    />

                    <SocialLink
                      href={user.socialLinks?.youtube}
                      icon={<FaYoutube />}
                      label="YouTube"
                      type="youtube"
                    />

                    <SocialLink
                      href={user.socialLinks?.linkedin}
                      icon={<FaLinkedin />}
                      label="LinkedIn"
                      type="linkedin"
                    />

                    <SocialLink
                      href={user.socialLinks?.github}
                      icon={<FaGithub />}
                      label="GitHub"
                      type="github"
                    />

                    <SocialLink
                      href={user.socialLinks?.tiktok}
                      icon={<FaTiktok />}
                      label="TikTok"
                      type="tiktok"
                    />

                    <SocialLink
                      href={user.socialLinks?.viber}
                      icon={<FaPhone />}
                      label="Viber"
                      type="viber"
                    />

                    <SocialLink
                      href={user.socialLinks?.line}
                      icon={<SiLine />}
                      label="Line"
                      type="line"
                    />

                    <SocialLink
                      href={user.socialLinks?.x}
                      icon={<FaXTwitter />}
                      label="X"
                      type="x"
                    />

                    <SocialLink
                      href={user.socialLinks?.whatsapp}
                      icon={<FaWhatsapp />}
                      label="WhatsApp"
                      type="whatsapp"
                    />
                  </div>
                </SectionCard>
              </aside>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SectionCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <details className="group rounded-[1.5rem] border border-white/60 bg-white/85 p-4 shadow-xl backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-2xl sm:rounded-[2rem] sm:p-6">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
        <h2 className="break-words text-xl font-black text-slate-950 sm:text-2xl">
          {title}
        </h2>

        <span className="shrink-0 rounded-2xl bg-[#94EFEE]/70 p-3 text-[#008B8B] transition duration-300 group-open:rotate-180">
          <FaChevronDown />
        </span>
      </summary>

      <div className="profile-section-body mt-5">{children}</div>
    </details>
  );
}

function ExperienceCard({
  experience,
  t,
}: {
  experience: Experience;
  t: (typeof text)["en"];
}) {
  const dateText = experience.isCurrent
    ? `${formatDate(experience.startDate, t)} - ${t.current}`
    : `${formatDate(experience.startDate, t)} - ${formatDate(
        experience.endDate,
        t
      )}`;

  return (
    <div className="rounded-[2rem] border border-[#25C9C8]/20 bg-[#F8FFFF] p-4 shadow-sm transition hover:-translate-y-1 hover:bg-white hover:shadow-lg sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-lg">
          <FaBriefcase />
        </div>

        <div className="grid min-w-0 flex-1 gap-4 sm:grid-cols-2">
          <WorkInfo
            label={t.position}
            value={experience.position}
            emptyText={t.notProvided}
          />

          <WorkInfo
            label={t.company}
            value={experience.company}
            emptyText={t.notProvided}
          />

          <WorkInfo
            label={t.employmentType}
            value={experience.employmentType}
            emptyText={t.notProvided}
          />

          <WorkInfo
            label={t.location}
            value={experience.location}
            emptyText={t.notProvided}
          />

          <ContactLink
            icon={<FaPhone />}
            label={t.phone}
            value={experience.phone}
            href={experience.phone ? `tel:${experience.phone}` : ""}
            emptyText={t.notProvided}
          />

          <ContactLink
            icon={<FaEnvelope />}
            label={t.email}
            value={experience.email}
            href={experience.email ? `mailto:${experience.email}` : ""}
            emptyText={t.notProvided}
          />

          <WorkInfo
            label={t.salary}
            value={experience.salary}
            emptyText={t.notProvided}
          />

          <ContactLink
            icon={<FaGlobe />}
            label={t.website}
            value={experience.website}
            href={experience.website || ""}
            emptyText={t.notProvided}
          />

          <WorkInfo
            label={t.duration}
            value={dateText}
            emptyText={t.notProvided}
          />

          <div className="rounded-2xl border border-[#25C9C8]/20 bg-white p-4 shadow-sm sm:col-span-2">
            <p className="text-xs font-black uppercase tracking-wider text-slate-400">
              {t.description}
            </p>

            <p className="mt-2 whitespace-pre-line break-words font-bold leading-7 text-slate-700">
              {experience.description || t.notProvided}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function WorkInfo({
  label,
  value,
  emptyText,
}: {
  label: string;
  value?: string | number | null;
  emptyText: string;
}) {
  return (
    <div className="rounded-2xl border border-[#25C9C8]/20 bg-white p-4 shadow-sm">
      <p className="text-xs font-black uppercase tracking-wider text-slate-400">
        {label}
      </p>

      <p className="mt-2 break-words font-black text-slate-800">
        {value || emptyText}
      </p>
    </div>
  );
}

function Badge({
  icon,
  text,
}: {
  icon?: React.ReactNode;
  text: string;
}) {
  return (
    <span className="inline-flex max-w-full items-center gap-2 rounded-full bg-[#F8FFFF] px-3 py-1 text-xs font-black text-[#008B8B] ring-1 ring-[#25C9C8]/30">
      {icon}
      <span className="break-words">{text}</span>
    </span>
  );
}

function ContactInfo({
  icon,
  label,
  value,
  emptyText,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string | number | null;
  emptyText: string;
}) {
  return (
    <div className="rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] p-4 shadow-sm transition hover:bg-white hover:shadow-md">
      <div className="flex items-start gap-3">
        <span className="shrink-0 rounded-xl bg-[#94EFEE]/70 p-3 text-[#008B8B]">
          {icon}
        </span>

        <div className="min-w-0">
          <p className="break-words text-xs font-black uppercase tracking-wider text-slate-400">
            {label}
          </p>

          <p className="mt-2 break-words font-black text-slate-700">
            {value || emptyText}
          </p>
        </div>
      </div>
    </div>
  );
}

function ContactLink({
  icon,
  label,
  value,
  href,
  emptyText,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string | number | null;
  href: string;
  emptyText: string;
}) {
  if (!value || !href) {
    return (
      <ContactInfo
        icon={icon}
        label={label}
        value={value}
        emptyText={emptyText}
      />
    );
  }

  return (
    <a
      href={normalizeUrl(href)}
      className="block rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] p-4 shadow-sm transition hover:-translate-y-1 hover:bg-white hover:shadow-lg"
      target={href.startsWith("http") ? "_blank" : undefined}
      rel={href.startsWith("http") ? "noreferrer" : undefined}
    >
      <div className="flex items-start gap-3">
        <span className="shrink-0 rounded-xl bg-[#94EFEE]/70 p-3 text-[#008B8B]">
          {icon}
        </span>

        <div className="min-w-0">
          <p className="break-words text-xs font-black uppercase tracking-wider text-slate-400">
            {label}
          </p>

          <p className="mt-2 break-all font-black text-[#008B8B]">{value}</p>
        </div>
      </div>
    </a>
  );
}

function ContactAction({
  icon,
  label,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  href: string;
}) {
  if (!href) {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-slate-100 px-4 py-3 text-slate-400">
        <span className="shrink-0 text-xl">{icon}</span>
        <span className="break-words font-black">{label}</span>
      </div>
    );
  }

  return (
    <a
      href={href}
      className="flex items-center gap-3 rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] px-4 py-3 font-black text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-white hover:text-[#008B8B] hover:shadow-md"
    >
      <span className="shrink-0 text-xl text-[#008B8B]">{icon}</span>
      <span className="break-words">{label}</span>
    </a>
  );
}

function SocialLink({
  href,
  icon,
  label,
  type,
}: {
  href?: string | null;
  icon: React.ReactNode;
  label: string;
  type: SocialType;
}) {
  if (!href) return null;

  const username = cleanUsername(href);
  const url = buildSocialUrl(type, username);

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-3 rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] px-4 py-3 font-black text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-white hover:text-[#008B8B] hover:shadow-md"
    >
      <span className="shrink-0 text-xl text-[#008B8B]">{icon}</span>

      <span className="min-w-0 break-all">
        {label}
        <span className="block text-xs font-bold text-slate-400">
          {socialPrefixes[type]}
          {username}
        </span>
      </span>
    </a>
  );
}

function buildSocialUrl(type: SocialType, value: string) {
  const cleanValue = cleanUsername(value);

  if (type === "viber") {
    return `viber://chat?number=${cleanPhone(cleanValue)}`;
  }

  if (type === "whatsapp") {
    return `https://wa.me/${cleanPhone(cleanValue)}`;
  }

  return `https://${socialPrefixes[type]}${cleanValue}`;
}

function cleanPhone(value: string) {
  return value.replace(/[^\d+]/g, "");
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
    .replace(/^@/, "")
    .replace(/\/$/, "");
}

function normalizeUrl(url: string) {
  if (
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("mailto:") ||
    url.startsWith("tel:")
  ) {
    return url;
  }

  return `https://${url}`;
}

function formatDate(value: string | undefined, t: (typeof text)["en"]) {
  if (!value) return t.unknown;

  const [year, month] = value.split("-");

  if (!year || !month) return value;

  const date = new Date(Number(year), Number(month) - 1);

  return date.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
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