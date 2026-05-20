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
    title: "Alumni Directory",
    subtitle:
      "Find classmates, explore alumni profiles, and build professional connections.",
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
    title: "ကျောင်းသားဟောင်း စာရင်း",
    subtitle:
      "သူငယ်ချင်းဟောင်းများကို ရှာဖွေပါ၊ Profile များကြည့်ရှုပါ၊ Professional Connection များ တည်ဆောက်ပါ။",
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
    <section className="mm relative min-h-screen overflow-hidden bg-[#94EFEE] px-4 py-10 text-slate-950">
      <GradientBackground />

      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="mb-10 mt-0 rounded-[2rem] border border-white/60 bg-white/80 p-5 shadow-xl backdrop-blur-xl">
          <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr_1fr_1fr_auto]">
            <div className="relative">
              <FaMagnifyingGlass className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-[#008B8B]" />

              <input
                type="text"
                placeholder={t.search}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-3 pl-12 font-bold text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10"
              />
            </div>

            <select
              value={major}
              onChange={(event) => setMajor(event.target.value)}
              className="w-full rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-3 font-bold text-slate-700 outline-none transition focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10"
            >
              <option value="">{t.allMajors}</option>
              <option value="Computer Science">{t.cs}</option>
              <option value="Computer Technology">{t.ct}</option>
            </select>

            <select
              value={year}
              onChange={(event) => setYear(event.target.value)}
              className="w-full rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-3 font-bold text-slate-700 outline-none transition focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10"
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
              className="w-full rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-3 font-bold text-slate-700 outline-none transition focus:border-[#00BFC4] focus:ring-4 focus:ring-[#00BFC4]/10"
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
              className="rounded-2xl border border-[#25C9C8]/30 bg-white px-5 py-3 font-black text-[#008B8B] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#F8FFFF] hover:shadow-lg"
            >
              {t.clear}
            </button>
          </div>
        </div>

        {loading ? (
          <div className="rounded-[2rem] border border-white/60 bg-white/80 p-10 text-center shadow-xl backdrop-blur-xl">
            <p className="text-xl font-black text-[#008B8B]">{t.loading}</p>
          </div>
        ) : users.length === 0 ? (
          <div className="rounded-[2rem] border border-white/60 bg-white/80 p-10 text-center shadow-xl backdrop-blur-xl">
            <h2 className="text-2xl font-black text-slate-950">{t.empty}</h2>

            <p className="mt-3 font-bold text-slate-500">{t.emptyText}</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {users.map((user) => (
              <div
                key={user._id}
                className="group overflow-hidden rounded-[2rem] border border-white/60 bg-white/80 shadow-xl backdrop-blur-xl transition duration-300 hover:-translate-y-2 hover:shadow-2xl"
              >
                <div className="h-24 bg-gradient-to-r from-[#00BFC4] via-[#25C9C8] to-[#42D3E2]" />

                <div className="px-6 pb-6">
                  <div className="-mt-12 flex justify-center">
                    <Image
                      src={user.image || "/avatar.png"}
                      alt={user.name || "Alumni"}
                      width={96}
                      height={96}
                      className="h-24 w-24 rounded-3xl border-4 border-white object-cover shadow-2xl"
                    />
                  </div>

                  <div className="mt-5 text-center">
                    <h2 className="text-2xl font-black text-slate-950">
                      {user.name}
                    </h2>

                    <p className="mt-1 break-all text-sm font-bold text-slate-500">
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

                    <p className="mt-5 line-clamp-3 text-sm font-bold leading-7 text-slate-600">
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

                    {user.connectionStatus === "connected" && (
                      <Link
                        href={`/profile/${user._id}`}
                        className="flex-1 rounded-2xl border border-[#25C9C8]/30 bg-white px-4 py-2.5 text-center font-black text-[#008B8B] shadow-sm transition hover:bg-[#F8FFFF] hover:shadow-lg"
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
        className="flex-1 rounded-2xl bg-emerald-100 px-4 py-2.5 font-black text-emerald-700"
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
        className="flex-1 rounded-2xl bg-yellow-100 px-4 py-2.5 font-black text-yellow-700 transition hover:bg-yellow-200 disabled:opacity-60"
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
        className="flex-1 rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-4 py-2.5 font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-60"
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
      className="flex-1 rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-4 py-2.5 font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-60"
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
    <span className="rounded-full bg-[#94EFEE]/70 px-3 py-1 text-xs font-black text-[#008B8B]">
      {label}
    </span>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-[#F8FFFF] px-3 py-1 text-xs font-black text-[#008B8B] ring-1 ring-[#25C9C8]/30">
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
          className="rounded-xl border border-[#25C9C8]/20 bg-[#F8FFFF] p-2 text-lg text-[#008B8B] shadow-sm transition hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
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
      <div className="absolute left-0 top-0 -z-10 h-80 w-80 rounded-full bg-white/45 blur-3xl" />
      <div className="absolute bottom-0 right-0 -z-10 h-96 w-96 rounded-full bg-[#25C9C8]/40 blur-3xl" />
      <div className="absolute left-1/2 top-1/3 -z-10 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-white/25 blur-3xl" />
      <div className="absolute inset-x-0 top-0 -z-10 h-4 bg-[#25C9C8]" />
    </>
  );
}