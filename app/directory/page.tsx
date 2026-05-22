// file: app/directory/page.tsx

"use client";

import type React from "react";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FaFacebook,
  FaGithub,
  FaLinkedin,
  FaMagnifyingGlass,
  FaTelegram,
} from "react-icons/fa6";

import { useI18n } from "@/components/providers";

type User = {
  _id: string;
  name: string;
  email: string;
  image?: string;
  bio?: string;
  graduatedYear?: number | null;
  department?: string;
  contactInfo?: {
    company?: string;
    position?: string;
  };
  socialLinks?: {
    facebook?: string;
    telegram?: string;
    linkedin?: string;
    github?: string;
  };
};

const text = {
  en: {
    badge: "Alumni Directory",
    title: "Explore Alumni",
    subtitle:
      "Browse all public alumni profiles freely. Search by name, email, department, company, or position.",
    search: "Search name, email, company...",
    allMajors: "All Majors",
    allYears: "All Years",
    cs: "Computer Science",
    ct: "Computer Technology",
    loading: "Loading alumni directory...",
    empty: "No alumni found",
    emptyText: "Try another search or filter.",
    classOf: "Class of",
    noBio: "No bio added yet.",
    viewProfile: "View Profile",
    clear: "Clear Filters",
    publicProfile: "Public Profile",
    department: "Department",
    graduatedYear: "Graduated Year",
    totalAlumni: "Total Alumni",
    notProvided: "Not provided",
  },

  mm: {
    badge: "ကျောင်းသားဟောင်း စာရင်း",
    title: "ကျောင်းသားဟောင်းများ ရှာဖွေမည်",
    subtitle:
      "Public alumni profiles များကို လွတ်လပ်စွာ ကြည့်ရှုနိုင်ပါသည်။ အမည်၊ email၊ ဌာန၊ company သို့မဟုတ် position ဖြင့် ရှာနိုင်ပါသည်။",
    search: "အမည်၊ Email၊ Company ဖြင့် ရှာမည်...",
    allMajors: "မေဂျာ အားလုံး",
    allYears: "ဘွဲ့ရနှစ် အားလုံး",
    cs: "Computer Science",
    ct: "Computer Technology",
    loading: "ကျောင်းသားဟောင်းစာရင်း ဖွင့်နေသည်...",
    empty: "ကျောင်းသားဟောင်း မတွေ့ပါ",
    emptyText: "အခြားရှာဖွေမှု သို့မဟုတ် Filter ဖြင့် ထပ်စမ်းပါ။",
    classOf: "ဘွဲ့ရနှစ်",
    noBio: "Bio မထည့်ရသေးပါ။",
    viewProfile: "ပရိုဖိုင် ကြည့်မည်",
    clear: "Filter ရှင်းမည်",
    publicProfile: "Public Profile",
    department: "ဌာန",
    graduatedYear: "ဘွဲ့ရနှစ်",
    totalAlumni: "စုစုပေါင်း",
    notProvided: "မထည့်ရသေးပါ",
  },
};

export default function DirectoryPage() {
  const { lang } = useI18n();
  const currentLang = lang === "mm" ? "mm" : "en";
  const t = text[currentLang];

  const [users, setUsers] = useState<User[]>([]);
  const [allYears, setAllYears] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [major, setMajor] = useState("");
  const [year, setYear] = useState("");

  const registeredYears = useMemo(() => {
    const yearsFromUsers = users
      .map((user) => user.graduatedYear)
      .filter(Boolean) as number[];

    const merged = [...allYears, ...yearsFromUsers];

    return [...new Set(merged)].sort((a, b) => b - a);
  }, [allYears, users]);

  async function loadUsers() {
    setLoading(true);

    try {
      const params = new URLSearchParams();

      if (search.trim()) params.set("q", search.trim());
      if (major) params.set("major", major);
      if (year) params.set("year", year);

      const res = await fetch(`/api/users?${params.toString()}`, {
        cache: "no-store",
      });

      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }

      const data = await res.json();

      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Load users failed:", error);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }

  async function loadRegisteredYears() {
    try {
      const res = await fetch("/api/users", {
        cache: "no-store",
      });

      if (!res.ok) return;

      const data = await res.json();

      if (!Array.isArray(data)) return;

      const years = data
        .map((user: User) => user.graduatedYear)
        .filter(Boolean) as number[];

      setAllYears([...new Set(years)].sort((a, b) => b - a));
    } catch (error) {
      console.error("Load years failed:", error);
      setAllYears([]);
    }
  }

  useEffect(() => {
    loadRegisteredYears();
  }, []);

  useEffect(() => {
    const timer = setTimeout(loadUsers, 300);

    return () => clearTimeout(timer);
  }, [search, major, year]);

  function clearFilters() {
    setSearch("");
    setMajor("");
    setYear("");
  }

  return (
    <section className="mm relative min-h-screen overflow-hidden bg-[#94EFEE] px-3 py-6 text-slate-950 sm:px-4 sm:py-10">
      <GradientBackground />

      <div className="relative z-10 mx-auto w-full max-w-7xl">
        <div className="mb-6 overflow-hidden rounded-[1.5rem] border border-white/70 bg-white/85 shadow-2xl backdrop-blur-xl sm:mb-8 sm:rounded-[2.5rem]">
          <div className="grid lg:grid-cols-[1.2fr_0.8fr]">
            <div className="p-5 sm:p-8 lg:p-10">
              <span className="inline-flex rounded-full border border-[#25C9C8]/40 bg-[#F8FFFF] px-4 py-2 text-[10px] font-black uppercase tracking-widest text-[#008B8B] shadow-md sm:text-xs">
                {t.badge}
              </span>

              <h1 className="mt-5 break-words text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
                {t.title}
              </h1>

              <p className="mt-4 max-w-3xl text-sm font-bold leading-7 text-slate-700 sm:text-base sm:leading-8">
                {t.subtitle}
              </p>
            </div>

            <div className="relative flex items-center justify-center bg-gradient-to-br from-[#00BFC4] via-[#25C9C8] to-[#008B8B] p-5 sm:p-8">
              <div className="absolute left-8 top-8 h-32 w-32 rounded-full bg-white/25 blur-3xl" />
              <div className="absolute bottom-8 right-8 h-44 w-44 rounded-full bg-white/20 blur-3xl" />

              <div className="relative w-full rounded-[1.5rem] border border-white/40 bg-white/95 p-5 shadow-2xl sm:rounded-[2rem] sm:p-6">
                <p className="text-xs font-black uppercase tracking-widest text-slate-500">
                  UCSH Alumni Network
                </p>

                <h2 className="mt-3 text-5xl font-black text-slate-950">
                  {users.length}
                </h2>

                <p className="mt-2 font-bold text-slate-700">
                  {t.totalAlumni}
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <MiniInfo label={t.department} value={major || t.allMajors} />
                  <MiniInfo label={t.graduatedYear} value={year || t.allYears} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6 rounded-[1.5rem] border border-white/60 bg-white/85 p-4 shadow-xl backdrop-blur-xl sm:mb-10 sm:rounded-[2rem] sm:p-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_auto] lg:gap-4">
            <div className="relative sm:col-span-2 lg:col-span-1">
              <FaMagnifyingGlass className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-[#008B8B]" />

              <input
                type="text"
                placeholder={t.search}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-3 pl-12 text-sm font-bold text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10 sm:text-base"
              />
            </div>

            <select
              value={major}
              onChange={(event) => setMajor(event.target.value)}
              className="w-full rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-3 text-sm font-bold text-slate-700 outline-none transition focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10 sm:text-base"
            >
              <option value="">{t.allMajors}</option>
              <option value="Computer Science">{t.cs}</option>
              <option value="Computer Technology">{t.ct}</option>
            </select>

            <select
              value={year}
              onChange={(event) => setYear(event.target.value)}
              className="w-full rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-3 text-sm font-bold text-slate-700 outline-none transition focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10 sm:text-base"
            >
              <option value="">{t.allYears}</option>

              {registeredYears.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={clearFilters}
              className="w-full rounded-2xl border border-[#25C9C8]/30 bg-white px-5 py-3 text-sm font-black text-[#008B8B] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#F8FFFF] hover:shadow-lg sm:text-base lg:w-auto"
            >
              {t.clear}
            </button>
          </div>
        </div>

        {loading ? (
          <div className="rounded-[1.5rem] border border-white/60 bg-white/85 p-8 text-center shadow-xl backdrop-blur-xl sm:rounded-[2rem] sm:p-10">
            <p className="text-lg font-black text-[#008B8B] sm:text-xl">
              {t.loading}
            </p>
          </div>
        ) : users.length === 0 ? (
          <div className="rounded-[1.5rem] border border-white/60 bg-white/85 p-8 text-center shadow-xl backdrop-blur-xl sm:rounded-[2rem] sm:p-10">
            <h2 className="text-xl font-black text-slate-950 sm:text-2xl">
              {t.empty}
            </h2>

            <p className="mt-3 text-sm font-bold text-slate-500 sm:text-base">
              {t.emptyText}
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
            {users.map((user) => (
              <div
                key={user._id}
                className="group overflow-hidden rounded-[1.5rem] border border-white/60 bg-white/85 shadow-xl backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-2xl sm:rounded-[2rem] sm:hover:-translate-y-2"
              >
                <div className="h-20 bg-gradient-to-r from-[#00BFC4] via-[#25C9C8] to-[#42D3E2] sm:h-24" />

                <div className="px-4 pb-5 sm:px-6 sm:pb-6">
                  <div className="-mt-10 flex justify-center sm:-mt-12">
                    <Image
                      src={user.image || "/avatar.png"}
                      alt={user.name || "Alumni"}
                      width={96}
                      height={96}
                      className="h-20 w-20 rounded-3xl border-4 border-white object-cover shadow-2xl sm:h-24 sm:w-24"
                    />
                  </div>

                  <div className="mt-4 text-center sm:mt-5">
                    <span className="inline-flex rounded-full bg-[#94EFEE]/60 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-[#008B8B] ring-1 ring-[#25C9C8]/30">
                      {t.publicProfile}
                    </span>

                    <h2 className="mt-3 break-words text-xl font-black text-slate-950 sm:text-2xl">
                      {user.name}
                    </h2>

                    <p className="mt-1 break-all text-xs font-bold text-slate-500 sm:text-sm">
                      {user.email}
                    </p>

                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      {user.department && <Tag>{user.department}</Tag>}

                      {user.graduatedYear && (
                        <Tag>
                          {t.classOf} {user.graduatedYear}
                        </Tag>
                      )}

                      {user.contactInfo?.position && (
                        <Tag>{user.contactInfo.position}</Tag>
                      )}
                    </div>

                    <SocialIcons links={user.socialLinks} />

                    <p className="mt-5 line-clamp-3 break-words text-sm font-bold leading-7 text-slate-600">
                      {user.bio || t.noBio}
                    </p>
                  </div>

                  <div className="mt-6">
                    <Link
                      href={`/profile/${user._id}`}
                      className="block w-full rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-4 py-3 text-center text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl sm:text-base"
                    >
                      {t.viewProfile}
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function MiniInfo({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] p-3 shadow-sm">
      <p className="truncate text-sm font-black text-slate-900">{value}</p>
      <p className="mt-1 text-xs font-bold text-slate-500">{label}</p>
    </div>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="max-w-full rounded-full bg-[#F8FFFF] px-3 py-1 text-xs font-black text-[#008B8B] ring-1 ring-[#25C9C8]/30">
      <span className="break-words">{children}</span>
    </span>
  );
}

function SocialIcons({ links }: { links?: User["socialLinks"] }) {
  const items = [
    { href: links?.facebook, icon: <FaFacebook />, label: "Facebook" },
    { href: links?.telegram, icon: <FaTelegram />, label: "Telegram" },
    { href: links?.linkedin, icon: <FaLinkedin />, label: "LinkedIn" },
    { href: links?.github, icon: <FaGithub />, label: "GitHub" },
  ].filter((item) => item.href);

  if (items.length === 0) return null;

  return (
    <div className="mt-4 flex flex-wrap justify-center gap-2 sm:gap-3">
      {items.map((item) => (
        <a
          key={item.label}
          href={normalizeUrl(item.href || "")}
          target="_blank"
          rel="noreferrer"
          aria-label={item.label}
          className="rounded-xl border border-[#25C9C8]/20 bg-[#F8FFFF] p-2 text-base text-[#008B8B] shadow-sm transition hover:-translate-y-0.5 hover:bg-white hover:shadow-md sm:text-lg"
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
      <div className="absolute left-0 top-0 -z-10 h-64 w-64 rounded-full bg-white/45 blur-3xl sm:h-80 sm:w-80" />
      <div className="absolute bottom-0 right-0 -z-10 h-72 w-72 rounded-full bg-[#25C9C8]/40 blur-3xl sm:h-96 sm:w-96" />
      <div className="absolute left-1/3 top-1/3 -z-10 h-80 w-80 rounded-full bg-white/25 blur-3xl sm:h-[500px] sm:w-[500px]" />
      <div className="absolute inset-x-0 top-0 -z-10 h-3 bg-[#25C9C8] sm:h-4" />
    </>
  );
}