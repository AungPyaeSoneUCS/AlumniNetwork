// file: app/directory/page.tsx

"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FaFacebook,
  FaGithub,
  FaGlobe,
  FaLinkedin,
  FaMagnifyingGlass,
  FaXTwitter,
} from "react-icons/fa6";

import { useI18n } from "@/components/providers";

type User = {
  _id: string;
  name: string;
  email: string;
  image?: string;
  bio?: string;
  graduatedYear?: number;
  department?: string;
  connectionStatus?: "none" | "sent" | "received" | "connected";
  requestId?: string | null;
  socialLinks?: {
    facebook?: string;
    linkedin?: string;
    github?: string;
    twitter?: string;
    website?: string;
  };
};

const text = {
  en: {
    search: "Search name or email...",
    allMajors: "All Majors",
    allYears: "All Years",
    allStatus: "All Status",
    cs: "Computer Science",
    ct: "Computer Technology",
    connected: "Connected",
    sent: "Pending",
    received: "Received",
    none: "Not Connected",
    loading: "Loading alumni directory...",
    empty: "No alumni found",
    emptyText: "Try another search or filter.",
    classOf: "Batch of",
    noBio: "No bio added yet.",
    viewProfile: "View Profile",
    connect: "Connect",
    sending: "Sending...",
    cancelRequest: "Cancel",
    cancelling: "Cancelling...",
    accept: "Accept",
    accepting: "Accepting...",
    clear: "Clear Filters",
  },
  mm: {
    search: "အမည် သို့မဟုတ် Email ဖြင့် ရှာမည်...",
    allMajors: "မေဂျာ အားလုံး",
    allYears: "ဘွဲ့ရနှစ် အားလုံး",
    allStatus: "အခြေအနေ အားလုံး",
    cs: "Computer Science",
    ct: "Computer Technology",
    connected: "ချိတ်ဆက်ပြီး",
    sent: "စောင့်ဆိုင်းနေသည်",
    received: "လက်ခံရန်ရှိသည်",
    none: "မချိတ်ဆက်ရသေး",
    loading: "ကျောင်းသားဟောင်းစာရင်း ဖွင့်နေသည်...",
    empty: "ကျောင်းသားဟောင်း မတွေ့ပါ",
    emptyText: "အခြားရှာဖွေမှု သို့မဟုတ် Filter ဖြင့် ထပ်စမ်းပါ။",
    classOf: "ဘွဲ့ရနှစ်",
    noBio: "Bio မထည့်ရသေးပါ။",
    viewProfile: "ပရိုဖိုင် ကြည့်မည်",
    connect: "ချိတ်ဆက်မည်",
    sending: "ပို့နေသည်...",
    cancelRequest: "ပယ်ဖျက်မည်",
    cancelling: "ပယ်ဖျက်နေသည်...",
    accept: "လက်ခံမည်",
    accepting: "လက်ခံနေသည်...",
    clear: "Filter ရှင်းမည်",
  },
};

export default function DirectoryPage() {
  const { lang } = useI18n();
  const t = text[lang];

  const [users, setUsers] = useState<User[]>([]);
  const [allYears, setAllYears] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  const [search, setSearch] = useState("");
  const [major, setMajor] = useState("");
  const [year, setYear] = useState("");
  const [status, setStatus] = useState("all");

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
      if (status !== "all") params.set("status", status);

      const res = await fetch(`/api/users?${params.toString()}`, {
        cache: "no-store",
      });

      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }

      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch {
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
    } catch {
      setAllYears([]);
    }
  }

  useEffect(() => {
    loadRegisteredYears();
  }, []);

  useEffect(() => {
    const timer = setTimeout(loadUsers, 300);
    return () => clearTimeout(timer);
  }, [search, major, year, status]);

  async function connectUser(userId: string) {
    setBusyId(userId);

    try {
      await fetch("/api/friends/request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          receiverId: userId,
        }),
      });

      await loadUsers();
    } finally {
      setBusyId("");
    }
  }

  async function cancelRequest(requestId?: string | null) {
    if (!requestId) return;

    setBusyId(requestId);

    try {
      await fetch("/api/friends/cancel", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          requestId,
        }),
      });

      await loadUsers();
    } finally {
      setBusyId("");
    }
  }

  async function acceptRequest(requestId?: string | null) {
    if (!requestId) return;

    setBusyId(requestId);

    try {
      await fetch("/api/friends/accept", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          requestId,
        }),
      });

      await loadUsers();
    } finally {
      setBusyId("");
    }
  }

  function clearFilters() {
    setSearch("");
    setMajor("");
    setYear("");
    setStatus("all");
  }

  return (
    <section className="mm relative min-h-screen overflow-hidden bg-[#94EFEE] px-3 py-6 text-slate-950 sm:px-4 sm:py-10">
      <GradientBackground />

      <div className="relative z-10 mx-auto w-full max-w-7xl">
        <div className="mb-6 rounded-[1.5rem] border border-white/60 bg-white/85 p-4 shadow-xl backdrop-blur-xl sm:mb-10 sm:rounded-[2rem] sm:p-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_auto] lg:gap-4">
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

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="w-full rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-3 text-sm font-bold text-slate-700 outline-none transition focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10 sm:text-base"
            >
              <option value="all">{t.allStatus}</option>
              <option value="connected">{t.connected}</option>
              <option value="sent">{t.sent}</option>
              <option value="received">{t.received}</option>
              <option value="none">{t.none}</option>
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
                    <h2 className="break-words text-xl font-black text-slate-950 sm:text-2xl">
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
                    </div>

                    <SocialIcons links={user.socialLinks} />

                    <p className="mt-5 line-clamp-3 break-words text-sm font-bold leading-7 text-slate-600">
                      {user.bio || t.noBio}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <ConnectionButton
                      user={user}
                      busyId={busyId}
                      t={t}
                      onConnect={() => connectUser(user._id)}
                      onCancel={() => cancelRequest(user.requestId)}
                      onAccept={() => acceptRequest(user.requestId)}
                    />

                    {user.connectionStatus === "connected" && (
                      <Link
                        href={`/profile/${user._id}`}
                        className="w-full rounded-2xl border border-[#25C9C8]/30 bg-white px-4 py-3 text-center text-sm font-black text-[#008B8B] shadow-sm transition hover:bg-[#F8FFFF] hover:shadow-lg sm:flex-1 sm:text-base"
                      >
                        {t.viewProfile}
                      </Link>
                    )}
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

function ConnectionButton({
  user,
  busyId,
  t,
  onConnect,
  onCancel,
  onAccept,
}: {
  user: User;
  busyId: string;
  t: (typeof text)["en"];
  onConnect: () => void;
  onCancel: () => void;
  onAccept: () => void;
}) {
  const loading = busyId === user._id || busyId === user.requestId;

  if (user.connectionStatus === "connected") {
    return (
      <button
        type="button"
        disabled
        className="w-full rounded-2xl bg-emerald-100 px-4 py-3 text-sm font-black text-emerald-700 sm:flex-1 sm:text-base"
      >
        {t.connected}
      </button>
    );
  }

  if (user.connectionStatus === "sent") {
    return (
      <button
        type="button"
        onClick={onCancel}
        disabled={loading}
        className="w-full rounded-2xl bg-yellow-100 px-4 py-3 text-sm font-black text-yellow-700 transition hover:bg-yellow-200 disabled:opacity-60 sm:flex-1 sm:text-base"
      >
        {loading ? t.cancelling : t.cancelRequest}
      </button>
    );
  }

  if (user.connectionStatus === "received") {
    return (
      <button
        type="button"
        onClick={onAccept}
        disabled={loading}
        className="w-full rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-4 py-3 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-60 sm:flex-1 sm:text-base"
      >
        {loading ? t.accepting : t.accept}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onConnect}
      disabled={loading}
      className="w-full rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-4 py-3 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-60 sm:flex-1 sm:text-base"
    >
      {loading ? t.sending : t.connect}
    </button>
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
    { href: links?.linkedin, icon: <FaLinkedin />, label: "LinkedIn" },
    { href: links?.github, icon: <FaGithub />, label: "GitHub" },
    { href: links?.twitter, icon: <FaXTwitter />, label: "X" },
    { href: links?.website, icon: <FaGlobe />, label: "Website" },
  ].filter((item) => item.href);

  if (items.length === 0) return null;

  return (
    <div className="mt-4 flex flex-wrap justify-center gap-2 sm:gap-3">
      {items.map((item) => (
        <a
          key={item.label}
          href={item.href}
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

function GradientBackground() {
  return (
    <>
      <div className="absolute inset-0 -z-10 bg-[#94EFEE]" />
      <div className="absolute left-0 top-0 -z-10 h-64 w-64 rounded-full bg-white/45 blur-3xl sm:h-80 sm:w-80" />
      <div className="absolute bottom-0 right-0 -z-10 h-72 w-72 rounded-full bg-[#25C9C8]/40 blur-3xl sm:h-96 sm:w-96" />
      <div className="absolute left-1/2 top-1/3 -z-10 h-80 w-80 -translate-x-1/2 rounded-full bg-white/25 blur-3xl sm:h-[500px] sm:w-[500px]" />
      <div className="absolute inset-x-0 top-0 -z-10 h-3 bg-[#25C9C8] sm:h-4" />
    </>
  );
}