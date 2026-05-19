// file: app/connections/page.tsx

"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import {
  FaEnvelope,
  FaFacebook,
  FaGithub,
  FaGraduationCap,
  FaLinkedin,
  FaPhone,
  FaTelegram,
} from "react-icons/fa6";

import { useI18n } from "@/components/providers";

type ContactInfo = {
  phone?: string;
  email?: string;
  address?: string;
  telegram?: string;
  viber?: string;
  company?: string;
  position?: string;
};

type ConnectionUser = {
  _id: string;
  name?: string;
  email?: string;
  image?: string;
  bio?: string;
  department?: string;
  batch?: string;
  graduatedYear?: number | null;

  contactInfo?: ContactInfo;
  personalContact?: ContactInfo;
  professionalContact?: ContactInfo;

  socialLinks?: {
    facebook?: string;
    telegram?: string;
    twitter?: string;
    line?: string;
    linkedin?: string;
    github?: string;
    website?: string;
  };
};

const text = {
  en: {
    noConnections: "No connections yet",
    noConnectionsText: "Connect with alumni to build your network.",
    findAlumni: "Find Alumni",
    unknownAlumni: "Unknown Alumni",
    classOf: "Class of",
    viewProfile: "View Profile",
    loading: "Loading connections...",
  },

  mm: {
    noConnections: "ချိတ်ဆက်ထားသူ မရှိသေးပါ",
    noConnectionsText:
      "ကျောင်းသားဟောင်းများနှင့် ချိတ်ဆက်ပြီး Network တည်ဆောက်ပါ။",
    findAlumni: "ကျောင်းသားဟောင်း ရှာမည်",
    unknownAlumni: "အမည်မသိ ကျောင်းသားဟောင်း",
    classOf: "ဘွဲ့ရနှစ်",
    viewProfile: "ပရိုဖိုင် ကြည့်မည်",
    loading: "ချိတ်ဆက်မှုများ ဖွင့်နေသည်...",
  },
};

export default function ConnectionsPage() {
  const { lang } = useI18n();
  const t = text[lang];

  const [users, setUsers] = useState<ConnectionUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadConnections() {
      try {
        setLoading(true);

        const res = await fetch("/api/connections/list", {
          cache: "no-store",
        });

        if (res.status === 401) {
          window.location.href = "/login";
          return;
        }

        const data = await res.json();
        setUsers(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error(error);
        setUsers([]);
      } finally {
        setLoading(false);
      }
    }

    loadConnections();
  }, []);

  return (
    <section className="mm relative min-h-screen overflow-hidden bg-[#94EFEE] px-4 py-10 text-slate-950">
      <GradientBackground />

      <div className="relative z-10 mx-auto max-w-7xl">
        {loading ? (
          <div className="rounded-[2rem] border border-white/60 bg-white/80 p-10 text-center shadow-xl backdrop-blur-xl">
            <p className="text-xl font-black text-[#008B8B]">
              {t.loading}
            </p>
          </div>
        ) : users.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-[2rem] border border-white/60 bg-white/80 p-10 text-center shadow-xl backdrop-blur-xl">
            <h2 className="text-2xl font-black text-slate-950">
              {t.noConnections}
            </h2>

            <p className="mt-3 font-bold text-slate-500">
              {t.noConnectionsText}
            </p>

            <Link
              href="/directory"
              className="mt-6 inline-flex h-12 items-center justify-center rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-6 text-sm font-black text-white shadow-lg transition hover:scale-[1.02] hover:shadow-xl"
            >
              {t.findAlumni}
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {users.map((user) => (
              <ConnectionCard key={user._id} user={user} t={t} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function ConnectionCard({
  user,
  t,
}: {
  user: ConnectionUser;
  t: (typeof text)["en"];
}) {
  const phone = user.personalContact?.phone || user.contactInfo?.phone || "";

  const personalEmail =
    user.personalContact?.email || user.contactInfo?.email || user.email || "";

  const profileImage =
    user.image && typeof user.image === "string" && user.image.trim() !== ""
      ? user.image
      : "/avatar.png";

  return (
    <div className="group overflow-hidden rounded-[2rem] border border-white/60 bg-white/80 shadow-xl backdrop-blur-xl transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl">
      <div className="relative h-24 overflow-hidden bg-gradient-to-r from-[#00BFC4] via-[#25C9C8] to-[#42D3E2]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.35),transparent_35%)]" />
      </div>

      <div className="relative px-6 pb-6">
        <div className="flex justify-center">
          <div className="-mt-14 rounded-full border-[6px] border-white bg-white shadow-2xl">
            <div className="relative h-32 w-32 overflow-hidden rounded-full">
              <Image
                src={profileImage}
                alt={user.name || t.unknownAlumni}
                fill
                priority
                unoptimized
                sizes="128px"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-5 text-center">
          <h2 className="text-2xl font-black tracking-tight text-slate-950">
            {user.name || t.unknownAlumni}
          </h2>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {user.department && (
              <Badge icon={<FaGraduationCap />} text={user.department} />
            )}

            {user.graduatedYear && (
              <Badge text={`${t.classOf} ${user.graduatedYear}`} />
            )}
          </div>

          {(phone || personalEmail) && (
            <div className="mt-5 space-y-3">
              {phone && (
                <a
                  href={`tel:${phone.replace(/\s+/g, "")}`}
                  className="flex items-center justify-center gap-2 rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] px-4 py-3 text-sm font-black text-slate-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#00BFC4] hover:text-[#008B8B] hover:shadow-md"
                >
                  <FaPhone className="text-[#008B8B]" />
                  <span>{phone}</span>
                </a>
              )}

              {personalEmail && (
                <a
                  href={`mailto:${personalEmail}`}
                  className="flex items-center justify-center gap-2 rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] px-4 py-3 text-sm font-black text-slate-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#00BFC4] hover:text-[#008B8B] hover:shadow-md"
                >
                  <FaEnvelope className="text-[#008B8B]" />

                  <span className="truncate">{personalEmail}</span>
                </a>
              )}
            </div>
          )}

          <SocialIcons links={user.socialLinks} />
        </div>

        <Link
          href={`/profile/${user._id}`}
          className="mt-6 flex h-12 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-sm font-black tracking-wide text-white shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl"
        >
          {t.viewProfile}
        </Link>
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
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8FFFF] px-3 py-1 text-xs font-black text-[#008B8B] ring-1 ring-[#25C9C8]/30">
      {icon}
      {text}
    </span>
  );
}

function SocialIcons({
  links,
}: {
  links?: ConnectionUser["socialLinks"];
}) {
  const items = [
    {
      href: links?.facebook,
      icon: <FaFacebook />,
      label: "Facebook",
    },
    {
      href: links?.telegram,
      icon: <FaTelegram />,
      label: "Telegram",
    },
    {
      href: links?.linkedin,
      icon: <FaLinkedin />,
      label: "LinkedIn",
    },
    {
      href: links?.github,
      icon: <FaGithub />,
      label: "GitHub",
    },
  ].filter((item) => item.href);

  if (items.length === 0) return null;

  return (
    <div className="mt-5 flex flex-wrap justify-center gap-3">
      {items.map((item) => (
        <a
          key={item.label}
          href={normalizeUrl(String(item.href))}
          target="_blank"
          rel="noreferrer"
          aria-label={item.label}
          className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] text-xl text-[#008B8B] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#00BFC4] hover:bg-white hover:shadow-lg"
        >
          {item.icon}
        </a>
      ))}
    </div>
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