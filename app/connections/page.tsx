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
    batch: "Batch",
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
    batch: "Batch",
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
    <section className="relative min-h-screen overflow-hidden px-4 py-10">
      <GradientBackground />

      <div className="mx-auto max-w-7xl">
        {loading ? (
          <div className="rounded-[32px] border border-white/20 bg-white/70 p-10 text-center shadow-2xl backdrop-blur-xl dark:border-slate-800/60 dark:bg-slate-950/70">
            <p className="text-xl font-black text-slate-900 dark:text-white">
              {t.loading}
            </p>
          </div>
        ) : users.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-[32px] border border-white/20 bg-white/70 p-10 text-center shadow-2xl backdrop-blur-xl dark:border-slate-800/60 dark:bg-slate-950/70">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">
              {t.noConnections}
            </h2>

            <p className="mt-3 text-slate-500 dark:text-slate-400">
              {t.noConnectionsText}
            </p>

            <Link
              href="/directory"
              className="mt-6 inline-flex h-12 items-center justify-center rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500 px-6 text-sm font-black text-white shadow-lg shadow-indigo-500/30 transition hover:scale-[1.02]"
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
    <div className="group overflow-hidden rounded-[34px] border border-white/20 bg-white/75 shadow-xl backdrop-blur-xl transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl dark:border-slate-800/60 dark:bg-slate-950/75">
      <div className="relative h-24 overflow-hidden bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.35),transparent_35%)]" />
      </div>

      <div className="relative px-6 pb-6">
        <div className="flex justify-center">
          <div className="-mt-14 rounded-full border-[6px] border-white bg-white shadow-2xl dark:border-slate-950 dark:bg-slate-950">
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
          <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            {user.name || t.unknownAlumni}
          </h2>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {user.department && (
              <Badge icon={<FaGraduationCap />} text={user.department} />
            )}

            {user.graduatedYear && (
              <Badge text={`${t.classOf} ${user.graduatedYear}`} />
            )}

            {user.batch && <Badge text={`${t.batch} ${user.batch}`} />}
          </div>

          {(phone || personalEmail) && (
            <div className="mt-5 space-y-3">
              {phone && (
                <a
                  href={`tel:${phone.replace(/\s+/g, "")}`}
                  className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm font-bold text-slate-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-300 hover:text-indigo-600 hover:shadow-md dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200"
                >
                  <FaPhone className="text-indigo-500" />
                  <span>{phone}</span>
                </a>
              )}

              {personalEmail && (
                <a
                  href={`mailto:${personalEmail}`}
                  className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm font-bold text-slate-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-300 hover:text-indigo-600 hover:shadow-md dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200"
                >
                  <FaEnvelope className="text-indigo-500" />
                  <span className="truncate">{personalEmail}</span>
                </a>
              )}
            </div>
          )}

          <SocialIcons links={user.socialLinks} />
        </div>

        <Link
          href={`/profile/${user._id}`}
          className="mt-6 flex h-12 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500 text-sm font-black tracking-wide text-white shadow-lg shadow-indigo-500/30 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl"
        >
          {t.viewProfile}
        </Link>
      </div>
    </div>
  );
}

function Badge({ icon, text }: { icon?: React.ReactNode; text: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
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
          className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white/80 text-xl text-slate-600 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-300 hover:bg-gradient-to-r hover:from-indigo-600 hover:via-violet-600 hover:to-pink-500 hover:text-white hover:shadow-lg dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300"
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
      <div className="absolute inset-0 -z-20 bg-gradient-to-br from-indigo-100 via-white to-pink-100 dark:from-slate-950 dark:via-indigo-950 dark:to-slate-950" />

      <div className="absolute left-10 top-10 -z-10 h-72 w-72 rounded-full bg-indigo-500/25 blur-3xl" />

      <div className="absolute bottom-10 right-10 -z-10 h-72 w-72 rounded-full bg-pink-500/25 blur-3xl" />

      <div className="absolute left-1/2 top-1/2 -z-10 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/15 blur-3xl" />
    </>
  );
}