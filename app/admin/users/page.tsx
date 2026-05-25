// file: app/admin/users/page.tsx

import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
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

  const chartData = [
    {
      title: "All Users",
      value: users.length,
      icon: Users,
      color: "from-indigo-500 to-violet-500",
      percent: 100,
    },
    {
      title: "Active",
      value: totalActive,
      icon: CheckCircle2,
      color: "from-emerald-500 to-green-400",
      percent: Math.round((totalActive / totalUsers) * 100),
    },
    {
      title: "Blocked",
      value: totalBlocked,
      icon: Ban,
      color: "from-red-500 to-rose-400",
      percent: Math.round((totalBlocked / totalUsers) * 100),
    },
    {
      title: "Graduated",
      value: graduatedUsers,
      icon: GraduationCap,
      color: "from-blue-500 to-cyan-400",
      percent: Math.round((graduatedUsers / totalUsers) * 100),
    },
  ];

  return (
    <main className="min-h-screen overflow-hidden bg-[#f6f7fb] text-slate-900 dark:bg-slate-950 dark:text-white">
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

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {chartData.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${item.color} text-white`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>

                    <p className="text-3xl font-black">{item.value}</p>
                  </div>

                  <p className="mt-4 text-sm font-bold text-slate-400">
                    {item.title}
                  </p>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${item.color}`}
                      style={{ width: `${Math.min(item.percent, 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </section>

          <section className="mt-4 grid gap-4 xl:grid-cols-[1.25fr_0.75fr]">
            <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-xl font-black">Users Analytics</h2>
              <p className="mt-1 text-xs font-semibold text-slate-400">
                Account status, degree and role overview.
              </p>

              <div className="mt-6 flex h-[260px] items-end justify-center gap-8">
                {chartData.map((item) => (
                  <div key={item.title} className="text-center">
                    <div className="flex h-48 items-end justify-center">
                      <div
                        className={`w-20 rounded-t-[26px] bg-gradient-to-t ${item.color}`}
                        style={{
                          height: `${Math.max(item.value * 18, 42)}px`,
                        }}
                      />
                    </div>

                    <p className="mt-3 text-sm font-black">{item.title}</p>
                    <p className="text-xs font-bold text-slate-400">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-xl font-black">Circle Chart</h2>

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

          <section className="mt-4 overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <h2 className="text-xl font-black">Users Management</h2>
              <p className="mt-1 text-xs font-semibold text-slate-400">
                View account details and change active or blocked status.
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
    <div className={`rounded-[22px] bg-slate-50 p-4 text-center dark:bg-slate-800 ${color}`}>
      <div
        className="mx-auto flex h-24 w-24 items-center justify-center rounded-full"
        style={{
          background: `conic-gradient(currentColor ${Math.min(
            percent,
            100
          )}%, #e5e7eb 0)`,
        }}
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white dark:bg-slate-900">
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