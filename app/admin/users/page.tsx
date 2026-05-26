// file: app/admin/users/page.tsx

import type React from "react";
import Image from "next/image";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  Ban,
  Briefcase,
  CheckCircle2,
  Eye,
  FileSpreadsheet,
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
import ApprovedStudent from "@/models/ApprovedStudent";

type GraphItem = {
  label: string;
  value: number;
};

function cleanText(value: any) {
  return typeof value === "string" ? value.trim() : "";
}

function getDegree(user: any) {
  return cleanText(user?.degree || user?.department) || "Unknown";
}

function sortGraphItems(items: GraphItem[], limit = 8) {
  return [...items]
    .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label))
    .slice(0, limit);
}

function buildGraphFromMap(map: Map<string, number>, limit = 8) {
  return sortGraphItems(
    Array.from(map.entries()).map(([label, value]) => ({
      label,
      value,
    })),
    limit
  );
}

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

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams?: Promise<{ degree?: string }> | { degree?: string };
}) {
  const resolvedSearchParams = await Promise.resolve(searchParams || {});
  const selectedDegree = cleanText(resolvedSearchParams.degree);

  const session = await auth();

  if (!session?.user?.email) redirect("/admin/login");

  await connectDB();

  const admin: any = await User.findOne({ email: session.user.email })
    .select("_id role")
    .lean();

  if (!admin || admin.role !== "admin") redirect("/admin/login");

  const [users, totalRegisterData]: [any[], number] = await Promise.all([
    User.find({})
      .sort({ createdAt: -1 })
      .select(
        "_id name email image role isBlocked degree department graduatedYear experiences createdAt isProfilePublic"
      )
      .lean(),
    ApprovedStudent.countDocuments(),
  ]);

  const totalAdmins = users.filter((user) => user.role === "admin").length;
  const totalBlocked = users.filter((user) => user.isBlocked).length;
  const totalActive = users.length - totalBlocked;
  const graduatedUsers = users.filter((user) => user.graduatedYear).length;

  const totalUsers = users.length || 1;

  const degreeOptions = Array.from(
    new Set(
      users
        .map((user) => getDegree(user))
        .filter((degree) => degree && degree !== "Unknown")
    )
  ).sort((a, b) => a.localeCompare(b));

  const filteredUsers = selectedDegree
    ? users.filter((user) => getDegree(user) === selectedDegree)
    : users;

  const degreeMap = new Map<string, number>();
  const yearMap = new Map<string, number>();
  const salaryMap = new Map<string, number>();
  const positionMap = new Map<string, number>();

  users.forEach((user) => {
    const degree = getDegree(user);
    degreeMap.set(degree, (degreeMap.get(degree) || 0) + 1);
  });

  filteredUsers.forEach((user) => {
    const year = user.graduatedYear ? String(user.graduatedYear) : "Unknown";
    yearMap.set(year, (yearMap.get(year) || 0) + 1);

    if (Array.isArray(user.experiences)) {
      user.experiences.forEach((exp: any) => {
        const salary = cleanText(exp?.salary) || "Unknown";
        const position = cleanText(exp?.position || exp?.employmentType) || "Unknown";

        salaryMap.set(salary, (salaryMap.get(salary) || 0) + 1);
        positionMap.set(position, (positionMap.get(position) || 0) + 1);
      });
    }
  });

  const degreeGraph = buildGraphFromMap(degreeMap, 10);
  const yearGraph = Array.from(yearMap.entries())
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => {
      if (a.label === "Unknown") return 1;
      if (b.label === "Unknown") return -1;
      return Number(a.label) - Number(b.label);
    });

  const firstGraph = selectedDegree ? yearGraph : degreeGraph;
  const salaryGraph = buildGraphFromMap(salaryMap, 7);
  const positionGraph = buildGraphFromMap(positionMap, 7);
  const visibleUsers = filteredUsers;

  const chartData = [
    {
      title: "All Users",
      value: users.length,
      icon: Users,
      color: "from-indigo-500 to-violet-500",
      percent: 100,
      href: "/admin/users",
    },
    {
      title: "Active",
      value: totalActive,
      icon: CheckCircle2,
      color: "from-emerald-500 to-green-400",
      percent: Math.round((totalActive / totalUsers) * 100),
      href: "/admin/users",
    },
    {
      title: "Blocked",
      value: totalBlocked,
      icon: Ban,
      color: "from-red-500 to-rose-400",
      percent: Math.round((totalBlocked / totalUsers) * 100),
      href: "/admin/users",
    },
    {
      title: "Register Data",
      value: totalRegisterData,
      icon: FileSpreadsheet,
      color: "from-amber-500 to-orange-400",
      percent: Math.round(
        (totalRegisterData / Math.max(totalRegisterData, users.length, 1)) * 100
      ),
      href: "/admin/register-users",
    },
  ];

  return (
    <main className="h-screen overflow-hidden bg-[#eef2f7] text-slate-950 dark:bg-slate-950 dark:text-white">
      <div className="grid h-full lg:grid-cols-[280px_1fr]">
        <aside className="hidden h-screen overflow-hidden border-r border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-0 lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="rounded-[28px] bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 p-6 text-white shadow-xl shadow-indigo-500/25">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
                  <ShieldCheck className="h-6 w-6" />
                </div>

                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-white/70">
                    Admin
                  </p>
                  <h1 className="text-2xl font-black">Alumni Panel</h1>
                </div>
              </div>
            </div>

            <nav className="mt-7 space-y-3">
              <SideLink href="/admin/dashboard" icon={<LayoutDashboard />} text="Dashboard" />
              <SideLink href="/admin/users" icon={<Users />} text="Users" active />
              <SideLink href="/admin/jobs" icon={<Briefcase />} text="Jobs" />
              <SideLink href="/admin/posts" icon={<Newspaper />} text="Posts" />
              <SideLink href="/admin/register-users" icon={<FileSpreadsheet />} text="Register Data" />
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

        <section className="min-w-0 overflow-y-auto">
          <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/85 px-4 py-3 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/85 sm:px-6 lg:hidden">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-black text-slate-900 dark:text-white">
                Users Management
              </p>

              <Link
                href="/api/auth/signout"
                className="flex items-center gap-2 rounded-2xl bg-red-500 px-4 py-3 text-sm font-black text-white transition hover:bg-red-600"
              >
                <LogOut className="h-5 w-5" />
                Logout
              </Link>
            </div>

            <nav className="mt-3 flex gap-2 overflow-x-auto pb-1">
              <MobileNavLink href="/admin/dashboard" icon={<LayoutDashboard />} text="Dashboard" />
              <MobileNavLink href="/admin/users" icon={<Users />} text="Users" active />
              <MobileNavLink href="/admin/jobs" icon={<Briefcase />} text="Jobs" />
              <MobileNavLink href="/admin/posts" icon={<Newspaper />} text="Posts" />
              <MobileNavLink href="/admin/register-users" icon={<FileSpreadsheet />} text="Register Data" />
            </nav>
          </header>

          <div className="p-4 sm:p-6 lg:p-8">
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {chartData.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.title}
                    href={item.href}
                    className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-black uppercase tracking-widest text-slate-400">
                          {item.title}
                        </p>

                        <h2 className="mt-3 text-4xl font-black">
                          {item.value}
                        </h2>

                        <p className="mt-2 text-sm font-semibold text-slate-500 dark:text-slate-400">
                          {item.percent}% overview
                        </p>
                      </div>

                      <div
                        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-[20px] bg-gradient-to-br ${item.color} text-white shadow-lg`}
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
                  </Link>
                );
              })}
            </section>

            <section className="mt-5 rounded-[30px] border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20 sm:p-6">
              <form className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="text-2xl font-black">Analytics Filter</h2>
                  <p className="mt-1 text-sm font-semibold text-slate-400">
                    Any Degree shows degree counts. Selecting a degree shows users by register year.
                  </p>
                </div>

                <div className="flex flex-col gap-2 sm:min-w-[260px]">
                  <label className="text-xs font-black uppercase tracking-widest text-slate-400">
                    Degree
                  </label>
                  <select
                    name="degree"
                    defaultValue={selectedDegree}
                    className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-800 dark:bg-slate-950"
                  >
                    <option value="">Any Degree</option>
                    {degreeOptions.map((degree) => (
                      <option key={degree} value={degree}>
                        {degree}
                      </option>
                    ))}
                  </select>
                </div>

                <button className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white transition hover:bg-indigo-600 dark:bg-white dark:text-slate-950 dark:hover:bg-indigo-500 dark:hover:text-white">
                  Apply
                </button>
              </form>
            </section>

            <section className="mt-5 grid gap-5 xl:grid-cols-2">
              <VerticalGraphCard
                title={
                  selectedDegree
                    ? `${selectedDegree} Register Year Count`
                    : "Degree Vertical Graph"
                }
                subtitle={
                  selectedDegree
                    ? "Selected degree users grouped by register year."
                    : "Any Degree selected: users grouped by degree."
                }
                items={firstGraph}
                barClassName="bg-gradient-to-t from-indigo-600 via-violet-500 to-fuchsia-400"
                emptyText={selectedDegree ? "No register year data found." : "No degree data found."}
              />

              <CombinedVerticalGraphCard
                title="Salary Vertical & Position Horizontal Graph"
                subtitle={
                  selectedDegree
                    ? `Salary and position data for ${selectedDegree} users.`
                    : "Salary and position data from all user profiles."
                }
                salaryItems={salaryGraph}
                positionItems={positionGraph}
              />
            </section>

            <section className="mt-5 overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20">
              <div className="border-b border-slate-200 px-6 py-5 dark:border-slate-800">
                <h2 className="text-2xl font-black">Users Management</h2>
                <p className="mt-1 text-sm font-semibold text-slate-400">
                  View account details and change active or blocked status.
                </p>
              </div>

              <div className="hidden overflow-x-auto lg:block">
                <table className="min-w-full">
                  <thead className="bg-slate-50 dark:bg-slate-950">
                    <tr>
                      <TableHead>User</TableHead>
                      <TableHead>Degree</TableHead>
                      <TableHead>Year</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead align="right">Actions</TableHead>
                    </tr>
                  </thead>

                  <tbody>
                    {visibleUsers.map((user) => (
                      <tr
                        key={String(user._id)}
                        className="border-t border-slate-100 transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-950"
                      >
                        <td className="px-6 py-4">
                          <UserCell user={user} />
                        </td>

                        <td className="px-6 py-4">
                          <Badge>{getDegree(user) || "N/A"}</Badge>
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
                {visibleUsers.map((user) => (
                  <article
                    key={String(user._id)}
                    className="rounded-[22px] border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950"
                  >
                    <UserCell user={user} />

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <MiniInfo label="Degree" value={getDegree(user) || "N/A"} />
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

              {visibleUsers.length === 0 && (
                <div className="p-10 text-center">
                  <Users className="mx-auto h-10 w-10 text-slate-400" />
                  <h2 className="mt-4 text-xl font-black">{selectedDegree ? `No ${selectedDegree} Users Found` : "No Users Found"}</h2>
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

function MobileNavLink({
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
      className={`flex shrink-0 items-center gap-2 rounded-2xl px-4 py-3 text-xs font-black transition ${
        active
          ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
          : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
      }`}
    >
      <span className="[&_svg]:h-4 [&_svg]:w-4">{icon}</span>
      {text}
    </Link>
  );
}

function VerticalGraphCard({
  title,
  subtitle,
  items,
  barClassName,
  emptyText,
}: {
  title: string;
  subtitle: string;
  items: GraphItem[];
  barClassName: string;
  emptyText: string;
}) {
  const maxValue = Math.max(...items.map((item) => item.value), 1);

  return (
    <section className="rounded-[30px] border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20 sm:p-6">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-black">{title}</h2>
          <p className="mt-1 text-sm font-semibold text-slate-400">
            {subtitle}
          </p>
        </div>

        <Badge>{items.length} items</Badge>
      </div>

      {items.length === 0 ? (
        <EmptyGraphText text={emptyText} />
      ) : (
        <div className="overflow-x-auto">
          <div className="flex h-[340px] min-w-[560px] items-end gap-4 border-b border-slate-200 pb-8 dark:border-slate-800">
            {items.map((item) => (
              <VerticalBar
                key={item.label}
                label={item.label}
                value={item.value}
                max={maxValue}
                barClassName={barClassName}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function CombinedVerticalGraphCard({
  title,
  subtitle,
  salaryItems,
  positionItems,
}: {
  title: string;
  subtitle: string;
  salaryItems: GraphItem[];
  positionItems: GraphItem[];
}) {
  const salaryMax = Math.max(...salaryItems.map((item) => item.value), 1);
  const positionMax = Math.max(...positionItems.map((item) => item.value), 1);

  return (
    <section className="rounded-[30px] border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20 sm:p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-black">{title}</h2>
        <p className="mt-1 text-sm font-semibold text-slate-400">
          {subtitle}
        </p>
      </div>

      <div className="grid gap-5 2xl:grid-cols-2">
        <div className="rounded-[26px] bg-slate-50 p-4 dark:bg-slate-950">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-lg font-black">Salary</h3>
            <Badge>{salaryItems.length} items</Badge>
          </div>

          {salaryItems.length === 0 ? (
            <EmptyGraphText text="No salary data found." />
          ) : (
            <div className="overflow-x-auto">
              <div className="flex h-[265px] min-w-[420px] items-end gap-3 border-b border-slate-200 pb-7 dark:border-slate-800">
                {salaryItems.map((item) => (
                  <VerticalBar
                    key={item.label}
                    label={item.label}
                    value={item.value}
                    max={salaryMax}
                    barClassName="bg-gradient-to-t from-emerald-600 via-green-500 to-lime-300"
                    compact
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="rounded-[26px] bg-slate-50 p-4 dark:bg-slate-950">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-lg font-black">Position</h3>
            <Badge>{positionItems.length} items</Badge>
          </div>

          {positionItems.length === 0 ? (
            <EmptyGraphText text="No position data found." />
          ) : (
            <div className="space-y-3">
              {positionItems.map((item) => (
                <HorizontalBar
                  key={item.label}
                  label={item.label}
                  value={item.value}
                  max={positionMax}
                  barClassName="bg-gradient-to-r from-pink-600 via-rose-500 to-orange-300"
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function HorizontalBar({
  label,
  value,
  max,
  barClassName,
}: {
  label: string;
  value: number;
  max: number;
  barClassName: string;
}) {
  const width = Math.max((value / max) * 100, value === 0 ? 0 : 8);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <p
          title={label}
          className="line-clamp-1 text-xs font-black text-slate-700 dark:text-slate-200"
        >
          {label}
        </p>

        <span className="rounded-full bg-white px-2 py-1 text-xs font-black text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white">
          {value}
        </span>
      </div>

      <div className="h-4 overflow-hidden rounded-full bg-white dark:bg-slate-900">
        <div
          className={`h-full rounded-full shadow-sm ${barClassName}`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

function VerticalBar({
  label,
  value,
  max,
  barClassName,
  compact = false,
}: {
  label: string;
  value: number;
  max: number;
  barClassName: string;
  compact?: boolean;
}) {
  const height = Math.max((value / max) * (compact ? 180 : 240), value === 0 ? 4 : 28);

  return (
    <div className="flex min-w-[64px] flex-1 flex-col items-center text-center">
      <p className="mb-2 rounded-full bg-white px-2 py-1 text-xs font-black text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white">
        {value}
      </p>

      <div
        className={`w-full max-w-[76px] rounded-t-[22px] shadow-lg ${barClassName}`}
        style={{ height: `${height}px` }}
      />

      <p
        title={label}
        className="mt-3 line-clamp-2 max-w-[90px] text-[11px] font-black leading-4 text-slate-600 dark:text-slate-300"
      >
        {label}
      </p>
    </div>
  );
}

function EmptyGraphText({ text }: { text: string }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-6 text-center text-sm font-bold text-slate-400 dark:bg-slate-950">
      {text}
    </div>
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
      className={`px-6 py-4 ${
        align === "right" ? "text-right" : "text-left"
      } text-xs font-black uppercase tracking-widest text-slate-400`}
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
          : "bg-slate-100 text-slate-700 dark:bg-slate-950 dark:text-slate-300"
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
    <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-black text-slate-700 dark:bg-slate-950 dark:text-slate-300">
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
