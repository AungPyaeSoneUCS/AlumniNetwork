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
    <section className="relative min-h-screen overflow-hidden px-4 py-10">
      <GradientBackground />

      <div className="mx-auto max-w-7xl">
        <div className="glass-card mb-10 p-5">
          <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr_1fr_1fr_auto]">
            <div className="relative">
              <FaMagnifyingGlass className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                placeholder={t.search}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="input w-full !pl-12"
              />
            </div>

            <select
              value={major}
              onChange={(event) => setMajor(event.target.value)}
              className="input w-full"
            >
              <option value="">{t.allMajors}</option>
              <option value="Computer Science">{t.cs}</option>
              <option value="Computer Technology">{t.ct}</option>
            </select>

            <select
              value={year}
              onChange={(event) => setYear(event.target.value)}
              className="input w-full"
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
              className="input w-full"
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
              className="rounded-2xl border border-slate-200 bg-white/70 px-5 py-3 font-bold transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/70 dark:hover:bg-slate-800"
            >
              {t.clear}
            </button>
          </div>
        </div>

        {loading ? (
          <div className="glass-card p-10 text-center">
            <p className="text-xl font-bold">{t.loading}</p>
          </div>
        ) : users.length === 0 ? (
          <div className="glass-card p-10 text-center">
            <h2 className="text-2xl font-black">{t.empty}</h2>
            <p className="mt-3 text-slate-500">{t.emptyText}</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {users.map((user) => (
              <div
                key={user._id}
                className="group glass-card overflow-hidden transition duration-300 hover:-translate-y-2 hover:shadow-2xl"
              >
                <div className="h-24 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

                <div className="px-6 pb-6">
                  <div className="-mt-12 flex justify-center">
                    <Image
                      src={user.image || "/avatar.png"}
                      alt={user.name || "Alumni"}
                      width={96}
                      height={96}
                      className="rounded-3xl border-4 border-white object-cover shadow-xl dark:border-slate-900"
                    />
                  </div>

                  <div className="mt-5 text-center">
                    <h2 className="text-2xl font-black">{user.name}</h2>

                    <p className="mt-1 text-sm text-slate-500">
                      {user.email}
                    </p>

                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      {user.department && <Tag>{user.department}</Tag>}

                      {user.graduatedYear && (
                        <Tag>
                          {t.classOf} {user.graduatedYear}
                        </Tag>
                      )}

                      <StatusBadge
                        status={user.connectionStatus || "none"}
                        t={t}
                      />
                    </div>

                    <SocialIcons links={user.socialLinks} />

                    <p className="mt-5 line-clamp-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                      {user.bio || t.noBio}
                    </p>
                  </div>

                  <div className="mt-6 flex gap-3">
                    <ConnectionButton
                      user={user}
                      busyId={busyId}
                      t={t}
                      onConnect={() => connectUser(user._id)}
                      onCancel={() => cancelRequest(user.requestId)}
                      onAccept={() => acceptRequest(user.requestId)}
                    />

                    <Link
                      href={`/profile/${user._id}`}
                      className="flex-1 rounded-2xl border border-slate-300 bg-white/70 px-4 py-2.5 text-center font-bold transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/70 dark:hover:bg-slate-800"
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
        className="flex-1 rounded-2xl bg-emerald-100 px-4 py-2.5 font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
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
        className="flex-1 rounded-2xl bg-yellow-100 px-4 py-2.5 font-bold text-yellow-700 transition hover:bg-yellow-200 disabled:opacity-60 dark:bg-yellow-900/40 dark:text-yellow-300"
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
        className="gradient-btn flex-1 disabled:opacity-60"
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
      className="gradient-btn flex-1 disabled:opacity-60"
    >
      {loading ? t.sending : t.connect}
    </button>
  );
}

function StatusBadge({
  status,
  t,
}: {
  status: "none" | "sent" | "received" | "connected";
  t: (typeof text)["en"];
}) {
  const label =
    status === "connected"
      ? t.connected
      : status === "sent"
        ? t.sent
        : status === "received"
          ? t.received
          : t.none;

  return (
    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
      {label}
    </span>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
      {children}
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
    <div className="mt-4 flex justify-center gap-3">
      {items.map((item) => (
        <a
          key={item.label}
          href={item.href}
          target="_blank"
          rel="noreferrer"
          aria-label={item.label}
          className="rounded-xl border border-slate-200 bg-white/80 p-2 text-lg shadow-sm transition hover:-translate-y-0.5 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900/70"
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
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-indigo-100 via-white to-pink-100 dark:from-slate-950 dark:via-indigo-950 dark:to-slate-950" />
      <div className="absolute left-10 top-10 -z-10 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl" />
      <div className="absolute bottom-10 right-10 -z-10 h-72 w-72 rounded-full bg-pink-400/20 blur-3xl" />
    </>
  );
}