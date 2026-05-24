// file: app/admin/users/page.tsx

import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Ban,
  Briefcase,
  CheckCircle2,
  LayoutDashboard,
  LogOut,
  Mail,
  Newspaper,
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
  const totalActive = users.length - totalBlocked;

  return (
    <main className="min-h-screen overflow-hidden bg-[#f6f7fb] text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* FIXED LEFT SIDEBAR */}
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 flex-col justify-between border-r border-slate-200 bg-white px-4 py-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:flex">
        <div>
          <div className="mb-7 rounded-[22px] bg-gradient-to-br from-indigo-600 to-violet-600 px-5 py-5 text-white shadow-lg shadow-indigo-500/20">
            <p className="text-xs font-semibold text-white/70">Admin</p>
            <h1 className="mt-1 text-xl font-black">Alumni Panel</h1>
          </div>

          <nav className="space-y-2">
            <SideLink href="/admin/dashboard" icon={<LayoutDashboard />} text="Dashboard" />
            <SideLink href="/admin/users" icon={<Users />} text="Users" active />
            <SideLink href="/admin/jobs" icon={<Briefcase />} text="Jobs" />
            <SideLink href="/admin/posts" icon={<Newspaper />} text="Posts" />
          </nav>
        </div>

        <Link
          href="/api/auth/signout"
          className="flex items-center gap-3 rounded-[18px] bg-red-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-600"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </Link>
      </aside>

      {/* RIGHT SCROLLABLE CONTENT */}
      <section className="h-screen overflow-y-auto lg:ml-64">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-5 lg:px-6">
          <div className="mb-4 flex items-center justify-between lg:hidden">
            <h1 className="text-xl font-black">Alumni Panel</h1>

            <Link
              href="/api/auth/signout"
              className="rounded-xl bg-red-500 px-4 py-2 text-xs font-bold text-white"
            >
              Logout
            </Link>
          </div>

          {/* STATS */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard title="All Users" value={users.length} icon={<Users />} />
            <StatCard title="Admins" value={totalAdmins} icon={<ShieldCheck />} />
            <StatCard title="Active" value={totalActive} icon={<CheckCircle2 />} />
            <StatCard title="Blocked" value={totalBlocked} icon={<Ban />} />
          </section>

          {/* USERS TABLE */}
          <section className="mt-4 overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <h2 className="text-xl font-black">Users Management</h2>
              <p className="mt-1 text-xs font-semibold text-slate-400">
                Manage alumni accounts, roles and status.
              </p>
            </div>

            <div className="hidden overflow-x-auto lg:block">
              <table className="min-w-full">
                <thead className="bg-slate-50 dark:bg-slate-800/60">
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
                      className="border-t border-slate-100 transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/70"
                    >
                      <td className="px-5 py-4">
                        <UserCell user={user} />
                      </td>

                      <td className="px-5 py-4">
                        <Badge>{user.department || "N/A"}</Badge>
                      </td>

                      <td className="px-5 py-4 text-sm font-black">
                        {user.graduatedYear || "-"}
                      </td>

                      <td className="px-5 py-4">
                        <RoleBadge role={user.role || "user"} />
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge blocked={Boolean(user.isBlocked)} />
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/profile/${user._id}`}
                            className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-black text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                          >
                            View
                          </Link>

                          <button
                            type="button"
                            className="flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2 text-xs font-black text-white transition hover:bg-red-600"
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

            {/* MOBILE CARDS */}
            <div className="grid gap-3 p-4 lg:hidden">
              {users.map((user) => (
                <article
                  key={String(user._id)}
                  className="rounded-[22px] border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800"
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
                      className="flex-1 rounded-xl bg-white px-4 py-2 text-center text-xs font-black text-indigo-600 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700"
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
                <Users className="mx-auto h-10 w-10 text-slate-400" />
                <h2 className="mt-4 text-xl font-black">No Users Found</h2>
                <p className="mt-1 text-sm font-bold text-slate-400">
                  Alumni users will appear here.
                </p>
              </div>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}

function SideLink({
  href,
  icon,
  text,
  active,
}: {
  href: string;
  icon: React.ReactNode;
  text: string;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 rounded-[18px] px-4 py-3 text-sm font-bold transition ${
        active
          ? "bg-slate-950 text-white shadow-md dark:bg-white dark:text-slate-950"
          : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
      }`}
    >
      <span className="h-4 w-4">{icon}</span>
      {text}
    </Link>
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
      className={`px-5 py-4 text-${align} text-xs font-black uppercase tracking-widest text-slate-400`}
    >
      {children}
    </th>
  );
}

function UserCell({ user }: { user: any }) {
  return (
    <div className="flex items-center gap-3">
      <Image
        src={user.image || "/avatar.png"}
        alt={user.name || "User"}
        width={46}
        height={46}
        className="h-11 w-11 rounded-2xl object-cover"
      />

      <div className="min-w-0">
        <h3 className="line-clamp-1 text-sm font-black">
          {user.name || "Unknown User"}
        </h3>

        <p className="mt-1 flex items-center gap-1.5 text-xs font-bold text-slate-400">
          <Mail size={12} />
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
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-black ${
        isAdmin
          ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
          : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
      }`}
    >
      {isAdmin ? <ShieldCheck size={13} /> : <UserCheck size={13} />}
      {role}
    </span>
  );
}

function StatusBadge({ blocked }: { blocked: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-black ${
        blocked
          ? "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300"
          : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
      }`}
    >
      {blocked ? <Ban size={13} /> : <CheckCircle2 size={13} />}
      {blocked ? "Blocked" : "Active"}
    </span>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-black text-slate-700 dark:bg-slate-800 dark:text-slate-300">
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
    <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
          {icon}
        </div>

        <p className="text-3xl font-black">{value}</p>
      </div>

      <p className="mt-4 text-sm font-bold text-slate-400">{title}</p>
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
    <div className="rounded-2xl bg-white p-3 dark:bg-slate-900">
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
        {label}
      </p>

      <p className="mt-1 text-sm font-black">{value}</p>
    </div>
  );
}