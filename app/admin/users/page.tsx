// file: app/admin/users/page.tsx

import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  Ban,
  CheckCircle2,
  Mail,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

export default async function AdminUsersPage() {
  const session = await auth();

  if (!session?.user?.email) redirect("/admin/login");

  await connectDB();

  const admin: any = await User.findOne({ email: session.user.email })
    .select("_id role")
    .lean();

  if (!admin || admin.role !== "admin") redirect("/admin/login");

  const users: any[] = await User.find({})
    .sort({ createdAt: -1 })
    .select(
      "_id name email image role isBlocked department graduatedYear createdAt isProfilePublic"
    )
    .lean();

  const totalAdmins = users.filter((user) => user.role === "admin").length;
  const totalBlocked = users.filter((user) => user.isBlocked).length;

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#ecfeff] via-white to-[#f8fafc] text-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <header className="mb-6 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-[#eef2ff] text-[#4f46e5]">
                <Users size={30} />
              </div>

              <div>
                <p className="text-sm font-black uppercase tracking-widest text-[#008B8B]">
                  Admin Panel
                </p>
                <h1 className="mt-1 text-3xl font-black tracking-tight">
                  Manage Users
                </h1>
                <p className="mt-1 text-sm font-bold text-slate-500">
                  View, monitor, and manage alumni accounts.
                </p>
              </div>
            </div>

            <Link
              href="/admin/dashboard"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#00A8A8] px-5 py-3 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5"
            >
              <ArrowLeft size={18} />
              Dashboard
            </Link>
          </div>
        </header>

        <section className="mb-6 grid gap-4 sm:grid-cols-3">
          <StatCard title="All Users" value={users.length} icon={<Users />} />
          <StatCard title="Admins" value={totalAdmins} icon={<ShieldCheck />} />
          <StatCard title="Blocked" value={totalBlocked} icon={<Ban />} />
        </section>

        <section className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-200 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-xl font-black">Users List</h2>
              <p className="mt-1 text-sm font-bold text-slate-500">
                Latest registered users first.
              </p>
            </div>

            <div className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 lg:max-w-sm">
              <Search size={18} className="text-slate-400" />
              <input
                placeholder="Search coming soon..."
                disabled
                className="w-full bg-transparent text-sm font-bold outline-none placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="hidden overflow-x-auto lg:block">
            <table className="min-w-full">
              <thead className="bg-slate-50">
                <tr>
                  <TableHead>User</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead align="right">Actions</TableHead>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr
                    key={String(user._id)}
                    className="border-t border-slate-100 transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-5">
                      <UserCell user={user} />
                    </td>

                    <td className="px-6 py-5">
                      <Badge>{user.department || "N/A"}</Badge>
                    </td>

                    <td className="px-6 py-5 text-sm font-black text-slate-700">
                      {user.graduatedYear || "-"}
                    </td>

                    <td className="px-6 py-5">
                      <RoleBadge role={user.role || "user"} />
                    </td>

                    <td className="px-6 py-5">
                      <StatusBadge blocked={Boolean(user.isBlocked)} />
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/profile/${user._id}`}
                          className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-black text-slate-700 transition hover:bg-slate-200"
                        >
                          View
                        </Link>

                        <button
                          type="button"
                          className="flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2 text-xs font-black text-white shadow-sm transition hover:bg-red-600"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-3 p-4 lg:hidden">
            {users.map((user) => (
              <article
                key={String(user._id)}
                className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-4"
              >
                <UserCell user={user} />

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <MiniInfo label="Department" value={user.department || "N/A"} />
                  <MiniInfo label="Year" value={user.graduatedYear || "-"} />
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <RoleBadge role={user.role || "user"} />
                  <StatusBadge blocked={Boolean(user.isBlocked)} />
                </div>

                <div className="mt-4 flex gap-2">
                  <Link
                    href={`/profile/${user._id}`}
                    className="flex-1 rounded-xl bg-white px-4 py-2 text-center text-xs font-black text-[#008B8B] ring-1 ring-slate-200"
                  >
                    View
                  </Link>

                  <button
                    type="button"
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-500 px-4 py-2 text-xs font-black text-white"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>

          {users.length === 0 && (
            <div className="p-10 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[1.75rem] bg-slate-100 text-[#008B8B]">
                <Users size={36} />
              </div>
              <h2 className="mt-5 text-2xl font-black">No Users Found</h2>
              <p className="mt-2 text-sm font-bold text-slate-500">
                Alumni users will appear here.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function TableHead({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <th
      className={`px-6 py-5 text-${align} text-xs font-black uppercase tracking-widest text-slate-500`}
    >
      {children}
    </th>
  );
}

function UserCell({ user }: { user: any }) {
  return (
    <div className="flex items-center gap-4">
      <Image
        src={user.image || "/avatar.png"}
        alt={user.name || "User"}
        width={56}
        height={56}
        className="h-14 w-14 rounded-2xl object-cover shadow-sm"
      />

      <div className="min-w-0">
        <h3 className="line-clamp-1 text-sm font-black text-slate-950">
          {user.name || "Unknown User"}
        </h3>

        <p className="mt-1 flex items-center gap-2 text-xs font-bold text-slate-500">
          <Mail size={13} />
          <span className="line-clamp-1">{user.email}</span>
        </p>
      </div>
    </div>
  );
}

function RoleBadge({ role }: { role: string }) {
  const isAdmin = role === "admin";

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-black ${
        isAdmin
          ? "bg-[#eef2ff] text-[#4f46e5]"
          : "bg-slate-100 text-slate-700"
      }`}
    >
      {isAdmin ? <ShieldCheck size={14} /> : <UserCheck size={14} />}
      {role}
    </span>
  );
}

function StatusBadge({ blocked }: { blocked: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-black ${
        blocked ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"
      }`}
    >
      {blocked ? <Ban size={14} /> : <CheckCircle2 size={14} />}
      {blocked ? "Blocked" : "Active"}
    </span>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-slate-100 px-3 py-2 text-xs font-black text-slate-700">
      {children}
    </span>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eef2ff] text-[#4f46e5]">
          {icon}
        </div>

        <p className="text-3xl font-black">{value}</p>
      </div>

      <p className="mt-5 text-sm font-bold text-slate-500">{title}</p>
    </div>
  );
}

function MiniInfo({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-2xl bg-white p-3">
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-sm font-black text-slate-800">{value}</p>
    </div>
  );
}