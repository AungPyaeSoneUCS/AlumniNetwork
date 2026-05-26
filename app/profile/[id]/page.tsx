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
  FaEllipsis,
  FaPen,
  FaTrash,
  FaThumbsUp,
  FaComment,
  FaShare,
} from "react-icons/fa6";
import { SiLine } from "react-icons/si";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Post from "@/models/Post"; 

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
    sendEmail: "Mail",
    callPhone: "Call",
    notProvided: "Not provided",
    current: "Current",
    unknown: "Unknown",
    intro: "Intro",
    overview: "Overview",
    degree: "Degree",
    editPost: "Edit Post",
    deletePost: "Delete Post",
    noPosts: "No posts found on this timeline.",
    like: "Like",
    comment: "Comment",
    share: "Share"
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
    sendEmail: "Mail",
    callPhone: "ဖုန်းခေါ်မည်",
    notProvided: "မထည့်ရသေးပါ",
    current: "လက်ရှိ",
    unknown: "မသိရှိပါ",
    intro: "အကျဉ်းချုပ်",
    overview: "Overview",
    degree: "ဘွဲ့",
    editPost: "ပို့စ်ပြင်ဆင်ရန်",
    deletePost: "ပို့စ်ဖျက်ရန်",
    noPosts: "ယခု အချိန်ထိ ပို့စ်များ မရှိသေးပါ။",
    like: "သဘောကျတယ်",
    comment: "မှတ်ချက်",
    share: "မျှဝေမည်"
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

  const posts: any[] = await Post.find({ authorId: id })
    .sort("-createdAt")
    .lean() || [];

  const lang: Lang = currentUser?.languagePreference === "mm" ? "mm" : "en";
  const t = text[lang];

  const isOwnProfile = currentUser && String(currentUser._id) === String(user._id);
  const experiences: Experience[] = Array.isArray(user.experiences) ? user.experiences : [];
  const profileImage = getUserImage(user);

  return (
    <section className="mm min-h-screen bg-white text-slate-950 w-full px-0 sm:px-4 py-4">
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .profile-animate {
          animation: fadeUp 0.3s ease-out both;
        }
      `}</style>

      <div className="profile-animate mx-auto w-full max-w-5xl space-y-4">
        
        {/* Header Block */}
        <div className="overflow-hidden bg-white shadow-sm rounded-xl border border-slate-200">
          <div className="relative h-32 bg-gradient-to-br from-[#00BFC4] via-[#25C9C8] to-[#008B8B] sm:h-44">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.25),transparent_32%)]" />
          </div>

          <div className="relative px-4 pb-4 sm:px-6">
            <div className="-mt-12 flex flex-col gap-3 sm:-mt-16 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:items-end sm:text-left">
                <Image
                  src={profileImage}
                  alt={user.name || t.unknownAlumni}
                  width={120}
                  height={120}
                  priority
                  className="h-24 w-24 rounded-full border-4 border-white bg-white object-cover shadow-sm sm:h-28 sm:w-28 md:h-32 md:w-32"
                />

                <div className="pb-1">
                  <h1 className="break-words text-xl font-black tracking-tight text-slate-950 sm:text-2xl">
                    {user.name || t.unknownAlumni}
                  </h1>
                  <p className="break-all text-xs font-semibold text-slate-500">
                    {user.email}
                  </p>
                  <div className="mt-1.5 flex flex-wrap justify-center gap-1 sm:justify-start">
                    {user.department && (
                      <Badge icon={<FaGraduationCap />} text={user.department} />
                    )}
                    {user.graduatedYear && (
                      <Badge text={`${t.classOf} ${user.graduatedYear}`} />
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-1.5 sm:justify-end pb-1 w-full sm:w-auto">
                <ActionLink
                  icon={<FaEnvelope />}
                  label={t.sendEmail}
                  href={user.contactInfo?.email ? `mailto:${user.contactInfo.email}` : user.email ? `mailto:${user.email}` : ""}
                  primary
                />

                <ActionLink
                  icon={<FaPhone />}
                  label={t.callPhone}
                  href={user.contactInfo?.phone ? `tel:${user.contactInfo.phone}` : ""}
                />

                {isOwnProfile && (
                  <Link
                    href="/settings"
                    className="inline-flex items-center justify-center rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-black text-slate-800 transition hover:bg-slate-200"
                  >
                    {t.editProfile}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Dual Grid Column Structure */}
        <div className="grid gap-4 md:grid-cols-12">
          
          {/* Information Side Panel */}
          <div className="space-y-4 md:col-span-5">
            <Card title={t.about}>
              <p className="whitespace-pre-line break-words text-xs font-semibold leading-6 text-slate-700">
                {user.bio || t.noBio}
              </p>
            </Card>

            <Card title={t.overview}>
              <div className="space-y-2">
                <InfoBox icon={<FaBuilding />} label={t.company} value={user.contactInfo?.company} emptyText={t.notProvided} />
                <InfoBox icon={<FaUserTie />} label={t.position} value={user.contactInfo?.position} emptyText={t.notProvided} />
                <InfoBox icon={<FaLocationDot />} label={t.address} value={user.contactInfo?.address} emptyText={t.notProvided} />
                <InfoBox icon={<FaGraduationCap />} label={t.degree} value={user.department} emptyText={t.notProvided} />
              </div>
            </Card>

            <Card title={t.contactInfo}>
              <div className="space-y-2">
                <ContactLink icon={<FaPhone />} label={t.phone} value={user.contactInfo?.phone} href={user.contactInfo?.phone ? `tel:${user.contactInfo.phone}` : ""} emptyText={t.notProvided} />
                <ContactLink icon={<FaEnvelope />} label={t.email} value={user.contactInfo?.email || user.email} href={user.contactInfo?.email ? `mailto:${user.contactInfo.email}` : user.email ? `mailto:${user.email}` : ""} emptyText={t.notProvided} />
              </div>
            </Card>

            <Card title={t.socialLinks}>
              <div className="grid grid-cols-2 gap-1.5">
                <SocialLink href={user.socialLinks?.facebook} icon={<FaFacebook />} label="Facebook" type="facebook" />
                <SocialLink href={user.socialLinks?.linkedin} icon={<FaLinkedin />} label="LinkedIn" type="linkedin" />
                <SocialLink href={user.socialLinks?.github} icon={<FaGithub />} label="GitHub" type="github" />
                <SocialLink href={user.socialLinks?.telegram} icon={<FaTelegram />} label="Telegram" type="telegram" />
                <SocialLink href={user.socialLinks?.instagram} icon={<FaInstagram />} label="Instagram" type="instagram" />
              </div>
            </Card>
          </div>

          {/* Timelines Feed Column */}
          <div className="space-y-4 md:col-span-7">
            
            <div className="space-y-3">
              {posts.length === 0 ? (
                <div className="rounded-xl bg-white p-6 text-center shadow-sm border border-slate-200">
                  <p className="text-xs font-bold text-slate-400">{t.noPosts}</p>
                </div>
              ) : (
                posts.map((post) => (
                  <div key={post._id.toString()} className="rounded-xl bg-white p-3.5 shadow-sm border border-slate-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <Image
                          src={profileImage}
                          alt={user.name}
                          width={36}
                          height={36}
                          className="h-9 w-9 rounded-full object-cover"
                        />
                        <div>
                          <h4 className="text-xs font-black text-slate-900 transition hover:underline">
                            <Link href={`/profile/${user._id}`}>{user.name}</Link>
                          </h4>
                          <p className="text-[10px] font-semibold text-slate-400">
                            {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : ""}
                          </p>
                        </div>
                      </div>

                      {isOwnProfile && (
                        <div className="relative group">
                          <button className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100">
                            <FaEllipsis className="text-xs" />
                          </button>
                          <div className="absolute right-0 top-6 z-10 hidden w-32 rounded-xl bg-white p-1 shadow-md ring-1 ring-black/5 group-hover:block hover:block">
                            <button className="flex w-full items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-bold text-slate-700 transition hover:bg-slate-50">
                              <FaPen className="text-slate-400 text-[10px]" />
                              {t.editPost}
                            </button>
                            <button className="flex w-full items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-bold text-red-600 transition hover:bg-red-50">
                              <FaTrash className="text-red-400 text-[10px]" />
                              {t.deletePost}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mt-2.5">
                      <p className="whitespace-pre-line break-words text-xs font-medium leading-5 text-slate-800">
                        {post.content}
                      </p>
                      {post.image && (
                        <div className="relative mt-2 overflow-hidden rounded-lg bg-slate-50 border border-slate-100">
                          <img src={post.image} alt="Post Attachment" className="w-full object-cover max-h-72" />
                        </div>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-1.5 text-[11px] font-bold text-slate-500">
                      <button className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 transition hover:bg-slate-50">
                        <FaThumbsUp className="text-xs" /> {t.like}
                      </button>
                      <button className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 transition hover:bg-slate-50">
                        <FaComment className="text-xs" /> {t.comment}
                      </button>
                      <button className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 transition hover:bg-slate-50">
                        <FaShare className="text-xs" /> {t.share}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Career History Section */}
            <Card title={t.workExperience}>
              {experiences.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-4 text-center text-xs font-bold text-slate-400">
                  {t.noWorkExperience}
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {experiences.map((experience, index) => (
                    <ExperienceCard key={index} experience={experience} t={t} />
                  ))}
                </div>
              )}
            </Card>

          </div>
        </div>
      </div>
    </section>
  );
}

function Card({
  title,
  children,
  className = "",
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-xl bg-white p-4 shadow-sm border border-slate-200/80 ${className}`}>
      <h2 className="mb-2.5 text-xs font-black text-slate-950 uppercase tracking-wider">{title}</h2>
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
    : `${formatDate(experience.startDate, t)} - ${formatDate(experience.endDate, t)}`;

  return (
    <article className="rounded-xl border border-slate-150 bg-white p-3 transition hover:bg-slate-50/50">
      <div className="flex gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E7F3FF] text-xs text-[#1877F2]">
          <FaBriefcase />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="break-words text-xs font-black text-slate-950">
            {experience.position || t.notProvided}
          </h3>
          <p className="break-words text-[11px] font-bold text-slate-500">
            {experience.company || t.notProvided}
          </p>
          <p className="text-[10px] font-semibold text-slate-400">
            {dateText}
          </p>

          {experience.description && (
            <p className="mt-1.5 whitespace-pre-line break-words text-[11px] font-semibold leading-4 text-slate-600">
              {experience.description}
            </p>
          )}

          <div className="mt-2.5 grid gap-1 grid-cols-2">
            <MiniInfo label={t.employmentType} value={experience.employmentType || t.notProvided} />
            <MiniInfo label={t.location} value={experience.location || t.notProvided} />
            <MiniInfo label={t.salary} value={experience.salary || t.notProvided} />
            <MiniContact icon={<FaGlobe />} label={t.website} value={experience.website} href={experience.website || ""} emptyText={t.notProvided} />
          </div>
        </div>
      </div>
    </article>
  );
}

function MiniInfo({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-slate-50 p-1.5">
      <p className="text-[8px] font-black uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className="mt-0.5 truncate text-[10px] font-black text-slate-600">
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
      className="rounded-md bg-slate-50 p-1.5 transition hover:bg-slate-100 block"
    >
      <p className="text-[8px] font-black uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <div className="mt-0.5 flex items-center gap-1 text-[10px] font-black text-[#1877F2] min-w-0">
        <span className="shrink-0 text-[9px]">{icon}</span>
        <span className="truncate">{value}</span>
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
    <div className="rounded-xl border border-slate-150 bg-slate-50/60 p-2 flex items-center gap-2.5">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[#1877F2] shadow-2xs text-xs">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[9px] font-black uppercase tracking-wider text-slate-400">
          {label}
        </p>
        <p className="break-words text-xs font-black text-slate-700">
          {value || emptyText}
        </p>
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
      <InfoBox icon={icon} label={label} value={value} emptyText={emptyText} />
    );
  }

  return (
    <a
      href={normalizeUrl(href)}
      className="flex items-center gap-2.5 rounded-xl border border-slate-150 bg-slate-50/60 p-2 transition hover:bg-slate-100"
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[#1877F2] shadow-2xs text-xs">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[9px] font-black uppercase tracking-wider text-slate-400">
          {label}
        </p>
        <p className="break-all text-xs font-black text-[#1877F2]">
          {value}
        </p>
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
      <div className="inline-flex items-center justify-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-black text-slate-400 w-full sm:w-auto">
        {icon}
        {label}
      </div>
    );
  }

  return (
    <a
      href={href}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black transition w-full sm:w-auto ${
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
      <div className="flex items-center gap-1 rounded-xl bg-slate-100 px-2 py-1.5 text-xs font-black text-slate-300">
        {icon}
        <span className="truncate">{label}</span>
      </div>
    );
  }

  return (
    <a
      href={socialUrl(type, href)}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-1.5 rounded-xl bg-slate-50 px-2 py-1.5 text-xs font-black text-slate-600 transition hover:bg-slate-100 hover:text-[#1877F2]"
    >
      <span className="text-[#1877F2] text-xs">{icon}</span>
      <span className="truncate">{label}</span>
    </a>
  );
}

function Badge({ icon, text }: { icon?: React.ReactNode; text: string }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-black text-slate-600">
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