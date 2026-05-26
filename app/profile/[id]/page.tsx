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
    sendEmail: "Message",
    callPhone: "Call",
    notProvided: "Not provided",
    current: "Current",
    unknown: "Unknown",
    intro: "Intro",
    timeline: "Timeline",
    photos: "Photos",
    friends: "Connections",
    overview: "Overview",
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
    sendEmail: "Message",
    callPhone: "ဖုန်းခေါ်မည်",
    notProvided: "မထည့်ရသေးပါ",
    current: "လက်ရှိ",
    unknown: "မသိရှိပါ",
    intro: "အကျဉ်းချုပ်",
    timeline: "Timeline",
    photos: "ဓာတ်ပုံများ",
    friends: "Connections",
    overview: "Overview",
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
    <section className="mm min-h-screen bg-[#F0F2F5] text-slate-950">
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .profile-animate {
          animation: fadeUp 0.45s ease-out both;
        }
      `}</style>

      <div className="profile-animate mx-auto w-full max-w-6xl">
        <div className="overflow-hidden bg-white shadow-sm">
          <div className="relative h-56 bg-gradient-to-br from-[#00BFC4] via-[#25C9C8] to-[#008B8B] sm:h-72 lg:h-80">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.35),transparent_32%),radial-gradient(circle_at_80%_10%,rgba(255,255,255,0.24),transparent_28%),radial-gradient(circle_at_50%_90%,rgba(255,255,255,0.28),transparent_35%)]" />
          </div>

          <div className="relative px-4 pb-4 sm:px-6 lg:px-8">
            <div className="-mt-20 flex flex-col gap-4 sm:-mt-24 lg:flex-row lg:items-end lg:justify-between">
              <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-end sm:text-left">
                <Image
                  src={profileImage}
                  alt={user.name || t.unknownAlumni}
                  width={180}
                  height={180}
                  priority
                  className="h-36 w-36 rounded-full border-4 border-white bg-white object-cover shadow-lg sm:h-44 sm:w-44"
                />

                <div className="pb-2">
                  <h1 className="break-words text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                    {user.name || t.unknownAlumni}
                  </h1>

                  <p className="mt-1 break-all text-sm font-semibold text-slate-500">
                    {user.email}
                  </p>

                  <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                    {user.department && (
                      <Badge icon={<FaGraduationCap />} text={user.department} />
                    )}

                    {user.graduatedYear && (
                      <Badge text={`${t.classOf} ${user.graduatedYear}`} />
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row lg:pb-3">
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
                  primary
                />

                <ActionLink
                  icon={<FaPhone />}
                  label={t.callPhone}
                  href={
                    user.contactInfo?.phone ? `tel:${user.contactInfo.phone}` : ""
                  }
                />

                {isOwnProfile && (
                  <Link
                    href="/settings"
                    className="inline-flex items-center justify-center rounded-xl bg-slate-100 px-5 py-3 text-sm font-black text-slate-800 transition hover:bg-slate-200"
                  >
                    {t.editProfile}
                  </Link>
                )}
              </div>
            </div>

            <div className="mt-5 border-t border-slate-200">
              <nav className="flex gap-1 overflow-x-auto pt-1">
                {[t.timeline, t.about, t.friends, t.photos].map((item, index) => (
                  <span
                    key={item}
                    className={`whitespace-nowrap border-b-4 px-5 py-4 text-sm font-black ${
                      index === 0
                        ? "border-[#008B8B] text-[#008B8B]"
                        : "border-transparent text-slate-500"
                    }`}
                  >
                    {item}
                  </span>
                ))}
              </nav>
            </div>
          </div>
        </div>

        <div className="grid gap-4 px-3 py-4 sm:px-4 lg:grid-cols-[380px_1fr]">
          <aside className="space-y-4 lg:sticky lg:top-4 lg:self-start">
            <Card title={t.intro}>
              <p className="whitespace-pre-line break-words text-center text-sm font-semibold leading-7 text-slate-700">
                {user.bio || t.noBio}
              </p>

              <div className="mt-5 space-y-3">
                <IntroRow icon={<FaGraduationCap />} text={user.department} />
                <IntroRow
                  icon={<FaGraduationCap />}
                  text={
                    user.graduatedYear
                      ? `${t.classOf} ${user.graduatedYear}`
                      : ""
                  }
                />
                <IntroRow
                  icon={<FaBriefcase />}
                  text={user.contactInfo?.position}
                />
                <IntroRow
                  icon={<FaBuilding />}
                  text={user.contactInfo?.company}
                />
                <IntroRow
                  icon={<FaLocationDot />}
                  text={user.contactInfo?.address}
                />
              </div>
            </Card>

            <Card title={t.contactInfo}>
              <div className="space-y-3">
                <ContactLink
                  icon={<FaPhone />}
                  label={t.phone}
                  value={user.contactInfo?.phone}
                  href={
                    user.contactInfo?.phone ? `tel:${user.contactInfo.phone}` : ""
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
              </div>
            </Card>

            <Card title={t.socialLinks}>
              <div className="grid grid-cols-2 gap-2">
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
                  href={user.socialLinks?.tiktok}
                  icon={<FaTiktok />}
                  label="TikTok"
                  type="tiktok"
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

          <main className="space-y-4">
            <Card title={t.about}>
              <p className="whitespace-pre-line break-words text-sm font-semibold leading-8 text-slate-700 sm:text-base">
                {user.bio || t.noBio}
              </p>
            </Card>

            <Card title={t.overview}>
              <div className="grid gap-3 sm:grid-cols-2">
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

                <InfoBox
                  icon={<FaGraduationCap />}
                  label={t.classOf}
                  value={user.graduatedYear}
                  emptyText={t.notProvided}
                />

                <InfoBox
                  icon={<FaGraduationCap />}
                  label="Department"
                  value={user.department}
                  emptyText={t.notProvided}
                />
              </div>
            </Card>

            <Card title={t.workExperience}>
              {experiences.length === 0 ? (
                <p className="rounded-2xl bg-slate-50 p-5 text-center font-bold text-slate-500">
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
    <section className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 sm:p-5">
      <h2 className="mb-4 text-xl font-black text-slate-950">{title}</h2>
      {children}
    </section>
  );
}

function IntroRow({
  icon,
  text,
}: {
  icon: React.ReactNode;
  text?: string | number | null;
}) {
  if (!text) return null;

  return (
    <div className="flex items-center gap-3 text-sm font-semibold text-slate-700">
      <span className="text-xl text-slate-500">{icon}</span>
      <span className="break-words">{text}</span>
    </div>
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
    <article className="rounded-xl border border-slate-200 bg-white p-4 transition hover:bg-slate-50">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E7F3FF] text-xl text-[#1877F2]">
          <FaBriefcase />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="break-words text-lg font-black text-slate-950">
            {experience.position || t.notProvided}
          </h3>

          <p className="mt-1 break-words text-sm font-bold text-slate-600">
            {experience.company || t.notProvided}
          </p>

          <p className="mt-1 text-sm font-semibold text-slate-500">
            {dateText}
          </p>

          {experience.description && (
            <p className="mt-3 whitespace-pre-line break-words text-sm font-semibold leading-7 text-slate-700">
              {experience.description}
            </p>
          )}

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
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

            <MiniContact
              icon={<FaGlobe />}
              label={t.website}
              value={experience.website}
              href={experience.website || ""}
              emptyText={t.notProvided}
            />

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
          </div>
        </div>
      </div>
    </article>
  );
}

function MiniInfo({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 px-4 py-3">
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
      className="rounded-xl bg-slate-50 px-4 py-3 transition hover:bg-slate-100"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 shrink-0 text-[#1877F2]">{icon}</span>

        <div className="min-w-0">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
            {label}
          </p>

          <p className="mt-1 break-all text-sm font-black text-[#1877F2]">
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
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#1877F2] shadow-sm">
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
      className="block rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:bg-slate-100"
    >
      <div className="flex gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#1877F2] shadow-sm">
          {icon}
        </span>

        <div className="min-w-0">
          <p className="text-xs font-black uppercase tracking-widest text-slate-400">
            {label}
          </p>

          <p className="mt-1 break-all text-sm font-black text-[#1877F2]">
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
  primary,
}: {
  icon: React.ReactNode;
  label: string;
  href: string;
  primary?: boolean;
}) {
  if (!href) {
    return (
      <div className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-100 px-5 py-3 text-sm font-black text-slate-400">
        {icon}
        {label}
      </div>
    );
  }

  return (
    <a
      href={href}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-black transition ${
        primary
          ? "bg-[#1877F2] text-white hover:bg-[#166FE5]"
          : "bg-slate-100 text-slate-800 hover:bg-slate-200"
      }`}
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
      <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-3 text-sm font-black text-slate-300">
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
      className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-3 text-sm font-black text-slate-700 transition hover:bg-slate-100 hover:text-[#1877F2]"
    >
      <span className="text-[#1877F2]">{icon}</span>
      <span className="truncate">{label}</span>
    </a>
  );
}

function Badge({ icon, text }: { icon?: React.ReactNode; text: string }) {
  return (
    <span className="inline-flex max-w-full items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-700">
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