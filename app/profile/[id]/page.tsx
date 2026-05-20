// file: app/profile/[id]/page.tsx

import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  FaBriefcase,
  FaBuilding,
  FaChevronDown,
  FaEnvelope,
  FaFacebook,
  FaGithub,
  FaGlobe,
  FaGraduationCap,
  FaLinkedin,
  FaLocationDot,
  FaPhone,
  FaTelegram,
  FaUserTie,
  FaXTwitter,
} from "react-icons/fa6";
import { SiLine } from "react-icons/si";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import FriendRequest from "@/models/FriendRequest";

type Props = {
  params: {
    id: string;
  };
};

type Lang = "en" | "mm";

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

const text = {
  en: {
    alumniProfile: "Alumni Profile",
    unknownAlumni: "Unknown Alumni",
    classOf: "Class of",
    editProfile: "Edit Profile",
    connect: "Connect",
    cancelRequest: "Cancel Request",
    acceptRequest: "Accept Request",

    about: "About",
    noBio: "No bio added yet.",
    personalContact: "Personal Contact",
    professionalContact: "Professional Contact",
    workExperience: "Work Experience",
    noWorkExperience: "No work experience added yet.",
    quickContact: "Quick Contact",
    socialLinks: "Social Links",

    phone: "Phone",
    email: "Email",
    address: "Address",
    company: "Company",
    position: "Position",
    workEmail: "Work Email",
    workPhone: "Work Phone",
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
    connect: "ချိတ်ဆက်မည်",
    cancelRequest: "တောင်းဆိုမှု ပယ်ဖျက်မည်",
    acceptRequest: "တောင်းဆိုမှု လက်ခံမည်",

    about: "အကြောင်းအရာ",
    noBio: "Bio မထည့်ရသေးပါ။",
    personalContact: "ကိုယ်ရေးကိုယ်တာ ဆက်သွယ်ရန်",
    professionalContact: "လုပ်ငန်းဆိုင်ရာ ဆက်သွယ်ရန်",
    workExperience: "လုပ်ငန်း အတွေ့အကြုံ",
    noWorkExperience: "လုပ်ငန်းအတွေ့အကြုံ မထည့်ရသေးပါ။",
    quickContact: "အမြန် ဆက်သွယ်ရန်",
    socialLinks: "Social Links များ",

    phone: "ဖုန်း",
    email: "အီးမေးလ်",
    address: "လိပ်စာ",
    company: "ကုမ္ပဏီ",
    position: "ရာထူး",
    workEmail: "လုပ်ငန်း အီးမေးလ်",
    workPhone: "လုပ်ငန်း ဖုန်း",
    sendEmail: "အီးမေးလ် ပို့မည်",
    callPhone: "ဖုန်းခေါ်မည်",
    notProvided: "မထည့်ရသေးပါ",

    current: "လက်ရှိ",
    unknown: "မသိရှိပါ",
  },
};

export default async function ProfilePage({ params }: Props) {
  const session = await auth();

  if (!session?.user?.email) {
    redirect("/login");
  }

  await connectDB();

  const currentUser: any = await User.findOne({
    email: session.user.email,
  });

  if (!currentUser) {
    redirect("/login");
  }

  const user: any = await User.findById(params.id).select("-password").lean();

  if (!user) {
    notFound();
  }

  const lang: Lang = currentUser.languagePreference === "mm" ? "mm" : "en";
  const t = text[lang];

  const isOwnProfile = String(currentUser._id) === String(user._id);

  let connectionStatus = "none";
  let requestId = "";

  if (!isOwnProfile) {
    const request: any = await FriendRequest.findOne({
      $or: [
        {
          sender: currentUser._id,
          receiver: user._id,
        },
        {
          sender: user._id,
          receiver: currentUser._id,
        },
      ],
    }).lean();

    if (request) {
      requestId = String(request._id);

      if (request.status === "accepted") {
        connectionStatus = "connected";
      } else if (String(request.sender) === String(currentUser._id)) {
        connectionStatus = "sent";
      } else {
        connectionStatus = "received";
      }
    }
  }

  const experiences: Experience[] = Array.isArray(user.experiences)
    ? user.experiences
    : [];

  return (
    <section className="mm relative min-h-screen overflow-hidden bg-[#94EFEE] px-4 py-10 text-slate-950">
      <GradientBackground />

      <style>{`
        @keyframes profileFadeUp {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes sectionSlide {
          from {
            opacity: 0;
            transform: translateY(-8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .profile-animate {
          animation: profileFadeUp 0.55s ease-out both;
        }

        details[open] .profile-section-body {
          animation: sectionSlide 0.25s ease-out both;
        }
      `}</style>

      <div className="profile-animate relative z-10 mx-auto max-w-6xl">
        <div className="overflow-hidden rounded-[2rem] border border-white/60 bg-white/80 shadow-xl backdrop-blur-xl">
          <div className="h-52 bg-gradient-to-r from-[#00BFC4] via-[#25C9C8] to-[#42D3E2]" />

          <div className="px-6 pb-8">
            <div className="-mt-20 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
                <Image
                  src={user.image || "/avatar.png"}
                  alt={user.name || t.unknownAlumni}
                  width={150}
                  height={150}
                  className="h-[150px] w-[150px] rounded-3xl border-4 border-white object-cover shadow-2xl transition duration-500 hover:scale-105"
                />

                <div>
                  <span className="inline-flex rounded-full border border-[#25C9C8]/40 bg-white/85 px-4 py-2 text-xs font-black uppercase tracking-widest text-[#008B8B] shadow-md">
                    {t.alumniProfile}
                  </span>

                  <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
                    {user.name || t.unknownAlumni}
                  </h1>

                  <p className="mt-2 break-all font-bold text-slate-500">
                    {user.email}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {user.department && (
                      <Badge icon={<FaGraduationCap />} text={user.department} />
                    )}

                    {user.graduatedYear && (
                      <Badge text={`${t.classOf} ${user.graduatedYear}`} />
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {isOwnProfile ? (
                  <Link
                    href="/settings"
                    className="rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-5 py-2.5 font-black text-white shadow-lg transition hover:-translate-y-1 hover:shadow-xl"
                  >
                    {t.editProfile}
                  </Link>
                ) : (
                  <ConnectionButton
                    status={connectionStatus}
                    requestId={requestId}
                    receiverId={String(user._id)}
                    t={t}
                  />
                )}
              </div>
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <SectionCard title={t.about}>
                  <p className="font-bold leading-8 text-slate-600">
                    {user.bio || t.noBio}
                  </p>
                </SectionCard>

                <SectionCard title={t.personalContact}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <ContactLink
                      icon={<FaPhone />}
                      label={t.phone}
                      value={user.personalContact?.phone}
                      href={
                        user.personalContact?.phone
                          ? `tel:${user.personalContact.phone}`
                          : ""
                      }
                      emptyText={t.notProvided}
                    />

                    <ContactLink
                      icon={<FaEnvelope />}
                      label={t.email}
                      value={user.personalContact?.email}
                      href={
                        user.personalContact?.email
                          ? `mailto:${user.personalContact.email}`
                          : ""
                      }
                      emptyText={t.notProvided}
                    />

                    <ContactInfo
                      icon={<FaLocationDot />}
                      label={t.address}
                      value={user.personalContact?.address}
                      emptyText={t.notProvided}
                    />
                  </div>
                </SectionCard>

                <SectionCard title={t.professionalContact}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <ContactInfo
                      icon={<FaBuilding />}
                      label={t.company}
                      value={user.professionalContact?.company}
                      emptyText={t.notProvided}
                    />

                    <ContactInfo
                      icon={<FaUserTie />}
                      label={t.position}
                      value={user.professionalContact?.position}
                      emptyText={t.notProvided}
                    />

                    <ContactLink
                      icon={<FaEnvelope />}
                      label={t.workEmail}
                      value={user.professionalContact?.email}
                      href={
                        user.professionalContact?.email
                          ? `mailto:${user.professionalContact.email}`
                          : ""
                      }
                      emptyText={t.notProvided}
                    />

                    <ContactLink
                      icon={<FaPhone />}
                      label={t.workPhone}
                      value={user.professionalContact?.phone}
                      href={
                        user.professionalContact?.phone
                          ? `tel:${user.professionalContact.phone}`
                          : ""
                      }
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

              <aside className="space-y-6 lg:col-span-1">
                <SectionCard title={t.quickContact}>
                  <div className="space-y-3">
                    <ContactAction
                      icon={<FaEnvelope />}
                      label={t.sendEmail}
                      href={
                        user.personalContact?.email
                          ? `mailto:${user.personalContact.email}`
                          : user.email
                            ? `mailto:${user.email}`
                            : ""
                      }
                    />

                    <ContactAction
                      icon={<FaPhone />}
                      label={t.callPhone}
                      href={
                        user.personalContact?.phone
                          ? `tel:${user.personalContact.phone}`
                          : ""
                      }
                    />
                  </div>
                </SectionCard>

                <SectionCard title={t.socialLinks}>
                  <div className="space-y-3">
                    <SocialLink href={user.socialLinks?.facebook} icon={<FaFacebook />} label="Facebook" />
                    <SocialLink href={user.socialLinks?.telegram} icon={<FaTelegram />} label="Telegram" />
                    <SocialLink href={user.socialLinks?.twitter} icon={<FaXTwitter />} label="X / Twitter" />
                    <SocialLink href={user.socialLinks?.line} icon={<SiLine />} label="Line" />
                    <SocialLink href={user.socialLinks?.linkedin} icon={<FaLinkedin />} label="LinkedIn" />
                    <SocialLink href={user.socialLinks?.github} icon={<FaGithub />} label="GitHub" />
                    <SocialLink href={user.socialLinks?.website} icon={<FaGlobe />} label="Website" />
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

function ConnectionButton({
  status,
  requestId,
  receiverId,
  t,
}: {
  status: string;
  requestId: string;
  receiverId: string;
  t: (typeof text)["en"];
}) {
  if (status === "connected") {
    return null;
  }

  if (status === "sent") {
    return (
      <form action="/api/friends/cancel" method="POST">
        <input type="hidden" name="requestId" value={requestId} />

        <button className="rounded-2xl bg-yellow-100 px-5 py-2.5 font-black text-yellow-700 transition hover:-translate-y-1 hover:bg-yellow-200">
          {t.cancelRequest}
        </button>
      </form>
    );
  }

  if (status === "received") {
    return (
      <form action="/api/friends/accept" method="POST">
        <input type="hidden" name="requestId" value={requestId} />

        <button className="rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-5 py-2.5 font-black text-white shadow-lg transition hover:-translate-y-1 hover:shadow-xl">
          {t.acceptRequest}
        </button>
      </form>
    );
  }

  return (
    <form action="/api/friends/request" method="POST">
      <input type="hidden" name="receiverId" value={receiverId} />

      <button className="rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-5 py-2.5 font-black text-white shadow-lg transition hover:-translate-y-1 hover:shadow-xl">
        {t.connect}
      </button>
    </form>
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
    <details className="group rounded-[2rem] border border-white/60 bg-white/80 p-6 shadow-xl backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-2xl">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
        <h2 className="text-2xl font-black text-slate-950">{title}</h2>

        <span className="rounded-2xl bg-[#94EFEE]/70 p-3 text-[#008B8B] transition duration-300 group-open:rotate-180">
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
    <div className="rounded-[2rem] border border-[#25C9C8]/20 bg-[#F8FFFF] p-5 shadow-sm transition hover:-translate-y-1 hover:bg-white hover:shadow-lg">
      <div className="flex gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-lg">
          <FaBriefcase />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-xl font-black text-slate-950">
            {experience.position || t.position}
          </h3>

          <p className="mt-1 font-black text-[#008B8B]">
            {experience.company || t.company}
          </p>

          <div className="mt-2 flex flex-wrap gap-2">
            {experience.employmentType && (
              <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-slate-600 ring-1 ring-[#25C9C8]/20">
                {experience.employmentType}
              </span>
            )}

            {experience.location && (
              <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-slate-600 ring-1 ring-[#25C9C8]/20">
                {experience.location}
              </span>
            )}

            <span className="rounded-full bg-[#94EFEE]/70 px-3 py-1 text-xs font-black text-[#008B8B]">
              {dateText}
            </span>
          </div>

          {experience.description && (
            <p className="mt-4 whitespace-pre-line font-bold leading-7 text-slate-600">
              {experience.description}
            </p>
          )}
        </div>
      </div>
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
    <span className="inline-flex items-center gap-2 rounded-full bg-[#F8FFFF] px-3 py-1 text-xs font-black text-[#008B8B] ring-1 ring-[#25C9C8]/30">
      {icon}
      {text}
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
        <span className="rounded-xl bg-[#94EFEE]/70 p-3 text-[#008B8B]">
          {icon}
        </span>

        <div>
          <p className="text-xs font-black uppercase tracking-wider text-slate-400">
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
      href={href}
      className="rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] p-4 shadow-sm transition hover:-translate-y-1 hover:bg-white hover:shadow-lg"
    >
      <div className="flex items-start gap-3">
        <span className="rounded-xl bg-[#94EFEE]/70 p-3 text-[#008B8B]">
          {icon}
        </span>

        <div>
          <p className="text-xs font-black uppercase tracking-wider text-slate-400">
            {label}
          </p>

          <p className="mt-2 break-words font-black text-[#008B8B]">
            {value}
          </p>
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
        <span className="text-xl">{icon}</span>
        <span className="font-black">{label}</span>
      </div>
    );
  }

  return (
    <a
      href={href}
      className="flex items-center gap-3 rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] px-4 py-3 font-black text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-white hover:text-[#008B8B] hover:shadow-md"
    >
      <span className="text-xl text-[#008B8B]">{icon}</span>
      <span>{label}</span>
    </a>
  );
}

function SocialLink({
  href,
  icon,
  label,
}: {
  href?: string | null;
  icon: React.ReactNode;
  label: string;
}) {
  if (!href) return null;

  return (
    <a
      href={normalizeUrl(href)}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-3 rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] px-4 py-3 font-black text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-white hover:text-[#008B8B] hover:shadow-md"
    >
      <span className="text-xl text-[#008B8B]">{icon}</span>
      <span>{label}</span>
    </a>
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