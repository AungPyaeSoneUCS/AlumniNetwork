// file: app/admin/users/page.tsx

import Image from "next/image";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  Ban,
  Briefcase,
  CheckCircle2,
  Eye,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail,
  Newspaper,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

async function updateUserStatus(formData: FormData) {
  "use server";

  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "");

  if (!id) return;

  const session = await auth();

  if (!session?.user?.email) redirect("/admin/login");

  await connectDB();

  const admin: any = await User.findOne({ email: session.user.email })
    .select("_id role")
    .lean();

  if (!admin || admin.role !== "admin") redirect("/admin/login");

  await User.findByIdAndUpdate(id, {
    isBlocked: status === "blocked",
  });

  revalidatePath("/admin/users");
  revalidatePath(`/admin/users/${id}`);
}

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
  const graduatedUsers = users.filter((user) => user.graduatedYear).length;

  const totalUsers = users.length || 1;
  const maxValue = Math.max(users.length, totalActive, totalBlocked, graduatedUsers, 1);

  const chartData = [
    {
      title: "All Users",
      value: users.length,
      icon: Users,
      color: "from-indigo-500 to-violet-500",
      bg: "bg-indigo-500",
      percent: 100,
    },
    {
      title: "Active",
      value: totalActive,
      icon: CheckCircle2,
      color: "from-emerald-500 to-green-400",
      bg: "bg-emerald-500",
      percent: Math.round((totalActive / totalUsers) * 100),
    },
    {
      title: "Blocked",
      value: totalBlocked,
      icon: Ban,
      color: "from-red-500 to-rose-400",
      bg: "bg-red-500",
      percent: Math.round((totalBlocked / totalUsers) * 100),
    },
    {
      title: "Graduated",
      value: graduatedUsers,
      icon: GraduationCap,
      color: "from-blue-500 to-cyan-400",
      bg: "bg-blue-500",
      percent: Math.round((graduatedUsers / totalUsers) * 100),
    },
  ];

  return (
    <main className="h-screen overflow-hidden bg-[#eef2f7] p-4 text-slate-950 dark:bg-slate-950 dark:text-white">
      <div className="mx-auto flex h-full max-w-[1600px] gap-5 overflow-hidden">
        {/* LEFT ROUNDED SIDEBAR */}
        <aside className="hidden h-full w-[270px] shrink-0 flex-col justify-between rounded-[34px] border border-slate-200 bg-white p-5 shadow-2xl shadow-slate-200/70 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/30 lg:flex">
          <div>
            <div className="rounded-[28px] bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 p-6 text-white shadow-xl shadow-indigo-500/25">
              <p className="text-sm font-bold text-white/75">Admin</p>
              <h1 className="mt-2 text-2xl font-black">Alumni Panel</h1>
            </div>

            <nav className="mt-7 space-y-3">
              <SideLink href="/admin/dashboard" icon={<LayoutDashboard />} text="Dashboard" />
              <SideLink href="/admin/users" icon={<Users />} text="Users" active />
              <SideLink href="/admin/jobs" icon={<Briefcase />} text="Jobs" />
              <SideLink href="/admin/posts" icon={<Newspaper />} text="Posts" />
            </nav>
          </div>

          <Link
            href="/api/auth/signout"
            className="flex items-center gap-3 rounded-[22px] border border-red-200 bg-red-50 px-5 py-4 text-sm font-black text-red-500 transition hover:bg-red-500 hover:text-white dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
          >
            <LogOut className="h-5 w-5" />
            Logout
          </Link>
        </aside>

        {/* RIGHT ROUNDED CONTENT */}
        <section className="min-w-0 flex-1 overflow-hidden rounded-[34px] border border-slate-200 bg-white/80 shadow-2xl shadow-slate-200/70 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-black/30">
          <div className="h-full overflow-y-auto p-4 sm:p-5 lg:p-6">
            <div className="mb-4 flex items-center justify-between lg:hidden">
              <h1 className="text-xl font-black">Alumni Panel</h1>

              <Link
                href="/api/auth/signout"
                className="rounded-xl bg-red-500 px-4 py-2 text-xs font-bold text-white"
              >
                Logout
              </Link>
            </div>

            {/* TOP STATS */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {chartData.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/60 transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-950 dark:shadow-black/20"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xs font-black uppercase tracking-widest text-slate-400">
                          {item.title}
                        </p>

                        <h2 className="mt-3 text-4xl font-black">
                          {item.value}
                        </h2>

                        <p className="mt-2 text-sm font-semibold text-slate-500 dark:text-slate-400">
                          {item.percent}% of users
                        </p>
                      </div>

                      <div
                        className={`flex h-14 w-14 items-center justify-center rounded-[20px] bg-gradient-to-br ${item.color} text-white shadow-lg`}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                    </div>

                    <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${item.color}`}
                        style={{ width: `${Math.min(item.percent, 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </section>

            {/* CHARTS */}
            <section className="mt-5 grid gap-5 xl:grid-cols-[1.35fr_0.95fr]">
              <div className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-950 dark:shadow-black/20">
                <div className="mb-6">
                  <h2 className="text-2xl font-black">Users Analytics</h2>
                  <p className="mt-1 text-sm font-semibold text-slate-400">
                    Account status, degree and role overview.
                  </p>
                </div>

                <div className="relative h-[310px]">
                  <div className="absolute inset-0">
                    {[100, 75, 50, 25, 0].map((number) => (
                      <div
                        key={number}
                        className="flex h-1/5 items-start gap-4 text-xs font-bold text-slate-400"
                      >
                        <span className="w-7">{number}</span>
                        <div className="mt-2 flex-1 border-t border-dashed border-slate-200 dark:border-slate-800" />
                      </div>
                    ))}
                  </div>

                  <div className="absolute bottom-0 left-14 right-4 flex h-[260px] items-end justify-around border-b border-slate-200 dark:border-slate-800">
                    {chartData.map((item) => (
                      <div key={item.title} className="text-center">
                        <p className="mb-2 text-xs font-black">{item.value}</p>

                        <div
                          className={`mx-auto w-20 rounded-t-[26px] bg-gradient-to-t ${item.color} shadow-lg`}
                          style={{
                            height: `${Math.max(
                              (item.value / maxValue) * 190,
                              item.value === 0 ? 4 : 42
                            )}px`,
                          }}
                        />

                        <p className="mt-3 text-sm font-black">{item.title}</p>
                        <p className="text-xs font-semibold text-slate-400">
                          {item.value} total
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-950 dark:shadow-black/20">
                <h2 className="text-2xl font-black">Circle Chart</h2>

                <div className="mt-6 grid grid-cols-2 gap-4">
                  <CircleChart
                    label="Active"
                    value={totalActive}
                    percent={Math.round((totalActive / totalUsers) * 100)}
                    color="text-emerald-500"
                  />

                  <CircleChart
                    label="Blocked"
                    value={totalBlocked}
                    percent={Math.round((totalBlocked / totalUsers) * 100)}
                    color="text-red-500"
                  />

                  <CircleChart
                    label="Degree"
                    value={graduatedUsers}
                    percent={Math.round((graduatedUsers / totalUsers) * 100)}
                    color="text-blue-500"
                  />

                  <CircleChart
                    label="Admins"
                    value={totalAdmins}
                    percent={Math.round((totalAdmins / totalUsers) * 100)}
                    color="text-indigo-500"
                  />
                </div>
              </div>
            </section>

            {/* USERS TABLE */}
            <section className="mt-5 overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-950 dark:shadow-black/20">
              <div className="border-b border-slate-200 px-6 py-5 dark:border-slate-800">
                <h2 className="text-2xl font-black">Users Management</h2>
                <p className="mt-1 text-sm font-semibold text-slate-400">
                  View account details and change active or blocked status.
                </p>
              </div>

              <div className="hidden overflow-x-auto lg:block">
                <table className="min-w-full">
                  <thead className="bg-slate-50 dark:bg-slate-900">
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
                        className="border-t border-slate-100 transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900"
                      >
                        <td className="px-6 py-4">
                          <UserCell user={user} />
                        </td>

                        <td className="px-6 py-4">
                          <Badge>{user.department || "N/A"}</Badge>
                        </td>

                        <td className="px-6 py-4 text-sm font-black">
                          {user.graduatedYear || "-"}
                        </td>

                        <td className="px-6 py-4">
                          <RoleBadge role={user.role || "user"} />
                        </td>

                        <td className="px-6 py-4">
                          <StatusBadge blocked={Boolean(user.isBlocked)} />
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            <Link
                              href={`/admin/users/${user._id}`}
                              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-black text-white transition hover:bg-indigo-700"
                            >
                              <Eye size={14} />
                              View
                            </Link>

                            <form action={updateUserStatus}>
                              <input type="hidden" name="id" value={String(user._id)} />

                              <button
                                name="status"
                                value={user.isBlocked ? "active" : "blocked"}
                                className={`rounded-xl px-4 py-2 text-xs font-black text-white transition ${
                                  user.isBlocked
                                    ? "bg-emerald-500 hover:bg-emerald-600"
                                    : "bg-red-500 hover:bg-red-600"
                                }`}
                              >
                                {user.isBlocked ? "Unblock" : "Block"}
                              </button>
                            </form>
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
                    className="rounded-[22px] border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900"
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
                        href={`/admin/users/${user._id}`}
                        className="flex-1 rounded-xl bg-indigo-600 px-4 py-2 text-center text-xs font-black text-white"
                      >
                        View
                      </Link>

                      <form action={updateUserStatus} className="flex-1">
                        <input type="hidden" name="id" value={String(user._id)} />

                        <button
                          name="status"
                          value={user.isBlocked ? "active" : "blocked"}
                          className={`w-full rounded-xl px-4 py-2 text-xs font-black text-white ${
                            user.isBlocked ? "bg-emerald-500" : "bg-red-500"
                          }`}
                        >
                          {user.isBlocked ? "Unblock" : "Block"}
                        </button>
                      </form>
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
      </div>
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
      className={`flex items-center gap-3 rounded-[22px] px-5 py-4 text-sm font-black transition ${
        active
          ? "bg-slate-950 text-white shadow-xl shadow-slate-900/20 dark:bg-white dark:text-slate-950"
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800"
      }`}
    >
      <span className="[&_svg]:h-5 [&_svg]:w-5">{icon}</span>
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
      className={`px-6 py-4 text-${align} text-xs font-black uppercase tracking-widest text-slate-400`}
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

function CircleChart({
  label,
  value,
  percent,
  color,
}: {
  label: string;
  value: number;
  percent: number;
  color: string;
}) {
  return (
    <div className={`rounded-[22px] bg-slate-50 p-4 text-center dark:bg-slate-900 ${color}`}>
      <div
        className="mx-auto flex h-24 w-24 items-center justify-center rounded-full"
        style={{
          background: `conic-gradient(currentColor ${Math.min(
            percent,
            100
          )}%, #e5e7eb 0)`,
        }}
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white dark:bg-slate-950">
          <span className="text-lg font-black">{percent}%</span>
        </div>
      </div>

      <p className="mt-3 text-sm font-black text-slate-900 dark:text-white">
        {label}
      </p>

      <p className="text-xs font-bold text-slate-400">{value} total</p>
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
          : "bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-300"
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
    <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-black text-slate-700 dark:bg-slate-900 dark:text-slate-300">
      {children}
    </span>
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
    <div className="rounded-2xl bg-white p-3 dark:bg-slate-950">
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
        {label}
      </p>

      <p className="mt-1 text-sm font-black">{value}</p>
    </div>
  );
}