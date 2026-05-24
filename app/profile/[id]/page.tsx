// file: app/profile/[id]/page.tsx

import type React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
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
  FaUserTie,
  FaWhatsapp,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import { SiLine } from "react-icons/si";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

type Props = {
  params: Promise<{ id: string }>;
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
    contactInfo: "Contact",
    workExperience: "Experience",
    noWorkExperience: "No work experience added yet.",
    quickContact: "Quick Contact",
    socialLinks: "Social Links",
    phone: "Phone",
    email: "Email",
    address: "Address",
    company: "Company",
    position: "Position",
    employmentType: "Type",
    location: "Location",
    salary: "Salary",
    website: "Website",
    duration: "Duration",
    description: "Description",
    sendEmail: "Send Email",
    callPhone: "Call",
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
    contactInfo: "ဆက်သွယ်ရန်",
    workExperience: "အတွေ့အကြုံ",
    noWorkExperience: "လုပ်ငန်းအတွေ့အကြုံ မထည့်ရသေးပါ။",
    quickContact: "အမြန် ဆက်သွယ်ရန်",
    socialLinks: "Social Links",
    phone: "ဖုန်း",
    email: "အီးမေးလ်",
    address: "လိပ်စာ",
    company: "ကုမ္ပဏီ",
    position: "ရာထူး",
    employmentType: "အမျိုးအစား",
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

  if (!user) notFound();

  const lang: Lang = currentUser?.languagePreference === "mm" ? "mm" : "en";
  const t = text[lang];

  const isOwnProfile =
    currentUser && String(currentUser._id) === String(user._id);

  const experiences: Experience[] = Array.isArray(user.experiences)
    ? user.experiences
    : [];

  const profileImage = getUserImage(user);

  return (
    <section className="mm relative min-h-screen overflow-hidden bg-[#94EFEE] px-3 py-5 text-slate-950 sm:px-4 sm:py-8">
      <GradientBackground />

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .profile-animate {
          animation: fadeUp 0.45s ease-out both;
        }
      `}</style>

      <div className="profile-animate relative z-10 mx-auto w-full max-w-7xl">
        <div className="overflow-hidden rounded-[2rem] border border-white/70 bg-white/90 shadow-2xl backdrop-blur-xl">
          <div className="relative min-h-[260px] overflow-hidden bg-gradient-to-br from-[#00BFC4] via-[#25C9C8] to-[#008B8B] p-5 sm:p-8">
            <div className="absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/20 blur-3xl" />
            <div className="absolute -bottom-20 right-0 h-72 w-72 rounded-full bg-white/20 blur-3xl" />

            <div className="relative flex flex-col items-center gap-5 text-center lg:flex-row lg:items-end lg:justify-between lg:text-left">
              <div className="flex flex-col items-center gap-5 sm:flex-row sm:text-left">
                <Image
                  src={profileImage}
                  alt={user.name || t.unknownAlumni}
                  width={150}
                  height={150}
                  className="h-28 w-28 rounded-[2rem] border-4 border-white object-cover shadow-2xl sm:h-36 sm:w-36"
                />

                <div className="min-w-0">
                  <span className="inline-flex rounded-full border border-white/50 bg-white/20 px-4 py-2 text-xs font-black uppercase tracking-widest text-white backdrop-blur">
                    {t.alumniProfile}
                  </span>

                  <h1 className="mt-4 break-words text-3xl font-black tracking-tight text-white sm:text-5xl">
                    {user.name || t.unknownAlumni}
                  </h1>

                  <p className="mt-2 break-all text-sm font-bold text-white/85 sm:text-base">
                    {user.email}
                  </p>

                  <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                    {user.department && (
                      <Badge
                        light
                        icon={<FaGraduationCap />}
                        text={user.department}
                      />
                    )}

                    {user.graduatedYear && (
                      <Badge light text={`${t.classOf} ${user.graduatedYear}`} />
                    )}
                  </div>
                </div>
              </div>

              {isOwnProfile && (
                <Link
                  href="/settings"
                  className="w-full rounded-2xl bg-white px-5 py-3 text-center text-sm font-black text-[#008B8B] shadow-xl transition hover:-translate-y-1 hover:shadow-2xl sm:w-auto"
                >
                  {t.editProfile}
                </Link>
              )}
            </div>
          </div>

          <div className="grid gap-5 p-4 sm:p-6 lg:grid-cols-[1.8fr_1fr]">
            <main className="space-y-5">
              <Card title={t.about}>
                <p className="whitespace-pre-line break-words text-sm font-bold leading-8 text-slate-600 sm:text-base">
                  {user.bio || t.noBio}
                </p>
              </Card>

              <Card title={t.contactInfo}>
                <div className="grid gap-3 sm:grid-cols-2">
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

                  <InfoBox
                    icon={<FaLocationDot />}
                    label={t.address}
                    value={user.contactInfo?.address}
                    emptyText={t.notProvided}
                  />

                  <InfoBox
                    icon={<FaBuilding />}
                    label={t.company}
                    value={user.contactInfo?.company}
                    emptyText={t.notProvided}
                  />

                  <InfoBox
                    icon={<FaUserTie />}
                    label={t.position}
                    value={user.contactInfo?.position}
                    emptyText={t.notProvided}
                  />
                </div>
              </Card>

              <Card title={t.workExperience}>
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
              </Card>
            </main>

            <aside className="space-y-5">
              <Card title={t.quickContact}>
                <div className="space-y-3">
                  <ActionLink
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

                  <ActionLink
                    icon={<FaPhone />}
                    label={t.callPhone}
                    href={
                      user.contactInfo?.phone
                        ? `tel:${user.contactInfo.phone}`
                        : ""
                    }
                  />
                </div>
              </Card>

              <Card title={t.socialLinks}>
                <div className="grid grid-cols-2 gap-3">
                  <SocialLink
                    href={user.socialLinks?.facebook}
                    icon={<FaFacebook />}
                    label="Facebook"
                    type="facebook"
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
                    href={user.socialLinks?.youtube}
                    icon={<FaYoutube />}
                    label="YouTube"
                    type="youtube"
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
              </Card>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[1.5rem] border border-[#25C9C8]/20 bg-white/95 p-4 shadow-xl backdrop-blur-xl transition hover:-translate-y-0.5 hover:shadow-2xl sm:rounded-[2rem] sm:p-5">
      <h2 className="mb-4 text-xl font-black text-slate-950 sm:text-2xl">
        {title}
      </h2>
      {children}
    </section>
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
    <article className="rounded-[1.5rem] border border-[#25C9C8]/20 bg-[#F8FFFF] p-4 shadow-sm transition hover:bg-white hover:shadow-lg">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-lg">
          <FaBriefcase />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="break-words text-lg font-black text-slate-950">
            {experience.position || t.notProvided}
          </h3>

          <p className="mt-1 break-words text-sm font-bold text-slate-500">
            {experience.company || t.notProvided}
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <MiniInfo
              label={t.company}
              value={experience.company || t.notProvided}
            />

            <MiniInfo
              label={t.position}
              value={experience.position || t.notProvided}
            />

            <MiniInfo
              label={t.employmentType}
              value={experience.employmentType || t.notProvided}
            />

            <MiniInfo
              label={t.location}
              value={experience.location || t.notProvided}
            />

            <MiniInfo
              label={t.salary}
              value={experience.salary || t.notProvided}
            />

            <MiniInfo label={t.duration} value={dateText} />

            <MiniContact
              icon={<FaPhone />}
              label={t.phone}
              value={experience.phone}
              href={experience.phone ? `tel:${experience.phone}` : ""}
              emptyText={t.notProvided}
            />

            <MiniContact
              icon={<FaEnvelope />}
              label={t.email}
              value={experience.email}
              href={experience.email ? `mailto:${experience.email}` : ""}
              emptyText={t.notProvided}
            />

            <MiniContact
              icon={<FaGlobe />}
              label={t.website}
              value={experience.website}
              href={experience.website || ""}
              emptyText={t.notProvided}
            />
          </div>

          
        </div>
      </div>
    </article>
  );
}

function MiniInfo({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white px-4 py-3">
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-black text-slate-700">
        {value}
      </p>
    </div>
  );
}

function MiniContact({
  icon,
  label,
  value,
  href,
  emptyText,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string | null;
  href: string;
  emptyText: string;
}) {
  if (!value || !href) {
    return <MiniInfo label={label} value={emptyText} />;
  }

  return (
    <a
      href={normalizeUrl(href)}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel={href.startsWith("http") ? "noreferrer" : undefined}
      className="rounded-2xl bg-white px-4 py-3 transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 shrink-0 text-[#008B8B]">{icon}</span>

        <div className="min-w-0">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
            {label}
          </p>

          <p className="mt-1 break-all text-sm font-black text-[#008B8B]">
            {value}
          </p>
        </div>
      </div>
    </a>
  );
}

function InfoBox({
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
    <div className="rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] p-4">
      <div className="flex gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#008B8B] shadow-sm">
          {icon}
        </span>

        <div className="min-w-0">
          <p className="text-xs font-black uppercase tracking-widest text-slate-400">
            {label}
          </p>

          <p className="mt-1 break-words text-sm font-black text-slate-700">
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
      <InfoBox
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
      className="rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] p-4 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-lg"
    >
      <div className="flex gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#008B8B] shadow-sm">
          {icon}
        </span>

        <div className="min-w-0">
          <p className="text-xs font-black uppercase tracking-widest text-slate-400">
            {label}
          </p>

          <p className="mt-1 break-all text-sm font-black text-[#008B8B]">
            {value}
          </p>
        </div>
      </div>
    </a>
  );
}

function ActionLink({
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
      <div className="flex items-center gap-3 rounded-2xl bg-slate-100 px-4 py-3 font-black text-slate-400">
        {icon}
        {label}
      </div>
    );
  }

  return (
    <a
      href={href}
      className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-4 py-3 font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
    >
      {icon}
      {label}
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
  if (!href) {
    return (
      <div className="flex items-center gap-2 rounded-2xl bg-slate-100 px-3 py-3 text-sm font-black text-slate-300">
        {icon}
        {label}
      </div>
    );
  }

  return (
    <a
      href={socialUrl(type, href)}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-2 rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] px-3 py-3 text-sm font-black text-slate-700 transition hover:-translate-y-0.5 hover:bg-white hover:text-[#008B8B] hover:shadow-md"
    >
      <span className="text-[#008B8B]">{icon}</span>
      <span className="truncate">{label}</span>
    </a>
  );
}

function Badge({
  icon,
  text,
  light,
}: {
  icon?: React.ReactNode;
  text: string;
  light?: boolean;
}) {
  return (
    <span
      className={`inline-flex max-w-full items-center gap-2 rounded-full px-3 py-1 text-xs font-black ring-1 ${
        light
          ? "bg-white/20 text-white ring-white/40"
          : "bg-[#F8FFFF] text-[#008B8B] ring-[#25C9C8]/30"
      }`}
    >
      {icon}
      <span className="break-words">{text}</span>
    </span>
  );
}

function getUserImage(user: any) {
  return (
    user.profileImage ||
    user.image ||
    user.googleImage ||
    user.googleProfileImage ||
    "/avatar.png"
  );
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

function socialUrl(type: SocialType, value: string) {
  const username = cleanUsername(value);

  if (!username) return "#";

  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }

  if (type === "whatsapp") {
    return `https://wa.me/${username.replace(/[^\d+]/g, "")}`;
  }

  return `https://${socialPrefixes[type]}${username}`;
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
      <div className="absolute left-0 top-0 -z-10 h-64 w-64 rounded-full bg-white/45 blur-3xl sm:h-80 sm:w-80" />
      <div className="absolute bottom-0 right-0 -z-10 h-72 w-72 rounded-full bg-[#25C9C8]/40 blur-3xl sm:h-96 sm:w-96" />
      <div className="absolute left-1/2 top-1/3 -z-10 h-80 w-80 -translate-x-1/2 rounded-full bg-white/25 blur-3xl sm:h-[500px] sm:w-[500px]" />
      <div className="absolute inset-x-0 top-0 -z-10 h-3 bg-[#25C9C8]" />
    </>
  );
}