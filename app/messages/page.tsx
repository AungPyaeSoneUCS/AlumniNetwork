// file: app/messages/page.tsx

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MessageCircle, Search, UserRound } from "lucide-react";

type User = {
  _id: string;
  name: string;
  email?: string;
  image?: string;
  department?: string;
  graduatedYear?: number | null;
};

export default function MessagesPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadUsers() {
      const res = await fetch("/api/users", { cache: "no-store" });

      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }

      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    }

    loadUsers();
  }, []);

  const filteredUsers = users.filter((user) =>
    [user.name, user.email, user.department]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <main className="mm relative min-h-screen overflow-hidden bg-[#94EFEE] px-3 py-5 text-slate-950 sm:px-4 sm:py-8">
      <GradientBackground />

      <div className="relative z-10 mx-auto w-full max-w-5xl">
        <div className="mb-5 rounded-[2rem] border border-white/70 bg-white/85 p-4 shadow-xl backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-lg">
              <MessageCircle />
            </div>

            <div>
              <h1 className="text-2xl font-black text-slate-950">Messages</h1>
              <p className="text-sm font-bold text-slate-500">
                Chat with alumni members
              </p>
            </div>
          </div>

          <div className="relative mt-5">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#008B8B]" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search alumni..."
              className="w-full rounded-2xl border border-[#25C9C8]/30 bg-[#F8FFFF] px-4 py-3 pl-12 text-sm font-bold outline-none transition focus:border-[#00BFC4] focus:bg-white focus:ring-4 focus:ring-[#00BFC4]/10"
            />
          </div>
        </div>

        <div className="grid gap-3">
          {filteredUsers.map((user) => (
            <Link
              key={user._id}
              href={`/messages/${user._id}`}
              className="group rounded-[1.5rem] border border-white/70 bg-white/90 p-4 shadow-lg backdrop-blur-xl transition hover:-translate-y-1 hover:bg-white hover:shadow-2xl"
            >
              <div className="flex items-center gap-4">
                <img
                  src={user.image || "/avatar.png"}
                  alt={user.name || "Alumni"}
                  className="h-14 w-14 rounded-2xl object-cover shadow-md"
                />

                <div className="min-w-0 flex-1">
                  <h2 className="line-clamp-1 font-black text-slate-950">
                    {user.name || "Unknown Alumni"}
                  </h2>

                  <p className="line-clamp-1 text-xs font-bold text-slate-500">
                    {user.department || "Alumni"}
                    {user.graduatedYear ? ` • ${user.graduatedYear}` : ""}
                  </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F8FFFF] text-[#008B8B] transition group-hover:bg-[#94EFEE]/60">
                  <UserRound size={18} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}

function GradientBackground() {
  return (
    <>
      <div className="absolute inset-0 -z-10 bg-[#94EFEE]" />
      <div className="absolute left-0 top-0 -z-10 h-72 w-72 rounded-full bg-white/45 blur-3xl" />
      <div className="absolute bottom-0 right-0 -z-10 h-96 w-96 rounded-full bg-[#25C9C8]/40 blur-3xl" />
      <div className="absolute inset-x-0 top-0 -z-10 h-4 bg-[#25C9C8]" />
    </>
  );
}