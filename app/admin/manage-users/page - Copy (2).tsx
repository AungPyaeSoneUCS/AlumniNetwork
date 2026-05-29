// file: app/admin/manage-users/page.tsx

import type React from "react";
import Image from "next/image";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  Ban,
  Briefcase,
  CheckCircle2,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  LayoutDashboard,
  LogOut,
  Mail,
  Newspaper,
  Printer,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

function cleanText(value: any) {
  return typeof value === "string" ? value.trim() : "";
}

function getDegree(user: any) {
  return cleanText(user?.degree || user?.department) || "Unknown";
}

function getGraduatedYear(user: any) {
  return user?.graduatedYear ? String(user.graduatedYear) : "Unknown";
}

function csvDataUrl(users: any[], title: string) {
  const rows = [
    ["Title", title],
    [],
    ["Name", "Email", "Degree", "Graduated Year", "Status"],
    ...users.map((user) => [
      user.name || "Unknown User",
      user.email || "",
      getDegree(user),
      getGraduatedYear(user),
      user.isBlocked ? "Blocked" : "Active",
    ]),
  ];

  const csv = rows
    .map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");

  return `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;
}

function wordDataUrl(users: any[], title: string) {
  const rows = users
    .map(
      (user) => `
        <tr>
          <td>${user.name || "Unknown User"}</td>
          <td>${user.email || ""}</td>
          <td>${getDegree(user)}</td>
          <td>${getGraduatedYear(user)}</td>
          <td>${user.isBlocked ? "Blocked" : "Active"}</td>
        </tr>
      `
    )
    .join("");

  const html = `
    <html>
      <head><meta charset="utf-8" /></head>
      <body>
        <h1>${title}</h1>
        <table border="1" cellspacing="0" cellpadding="8">
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Degree</th>
            <th>Graduated Year</th>
            <th>Status</th>
          </tr>
          ${rows}
        </table>
      </body>
    </html>
  `;

  return `data:application/msword;charset=utf-8,${encodeURIComponent(html)}`;
}

async function deleteUserAccount(formData: FormData) {
  "use server";

  const id = String(formData.get("id") || "");
  if (!id) return;

  const session = await auth();
  if (!session?.user?.email) redirect("/admin/login");

  await connectDB();

  const admin: any = await User.findOne({ email: session.user.email })
    .select("_id role")
    .lean();

  if (!admin || admin.role !== "admin") redirect("/admin/login");
  if (String(admin._id) === id) return;

  await User.findByIdAndDelete(id);

  revalidatePath("/admin/manage-users");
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
  if (String(admin._id) === id) return;

  await User.findByIdAndUpdate(id, {
    isBlocked: status === "blocked",
  });

  revalidatePath("/admin/manage-users");
}

export default async function AdminManageUsersPage({
  searchParams,
}: {
  searchParams?:
    | Promise<{ q?: string; degree?: string; year?: string; status?: string }>
    | { q?: string; degree?: string; year?: string; status?: string };
}) {
  const resolvedSearchParams = await Promise.resolve(searchParams || {});

  const q = cleanText(resolvedSearchParams.q).toLowerCase();
  const selectedDegree = cleanText(resolvedSearchParams.degree);
  const selectedYear = cleanText(resolvedSearchParams.year);
  const selectedStatus = cleanText(resolvedSearchParams.status);

  const session = await auth();
  if (!session?.user?.email) redirect("/admin/login");

  await connectDB();

  const admin: any = await User.findOne({ email: session.user.email })
    .select("_id role")
    .lean();

  if (!admin || admin.role !== "admin") redirect("/admin/login");

  const allUsers: any[] = await User.find({})
    .sort({ createdAt: -1 })
    .select(
      "_id name email image role isBlocked degree department graduatedYear createdAt"
    )
    .lean();

  const users = allUsers.filter((user) => user.role !== "admin");

  const degreeOptions = Array.from(
    new Set(
      users
        .map((user) => getDegree(user))
        .filter((degree) => degree && degree !== "Unknown")
    )
  ).sort((a, b) => a.localeCompare(b));

  const yearOptions = Array.from(
    new Set(
      users
        .map((user) => getGraduatedYear(user))
        .filter((year) => year && year !== "Unknown")
    )
  ).sort((a, b) => Number(b) - Number(a));

  const filteredUsers = users.filter((user) => {
    const name = cleanText(user.name).toLowerCase();
    const email = cleanText(user.email).toLowerCase();
    const degree = getDegree(user);
    const year = getGraduatedYear(user);
    const status = user.isBlocked ? "blocked" : "active";

    return (
      (!q ||
        name.includes(q) ||
        email.includes(q) ||
        degree.toLowerCase().includes(q)) &&
      (!selectedDegree || degree === selectedDegree) &&
      (!selectedYear || year === selectedYear) &&
      (!selectedStatus || status === selectedStatus)
    );
  });

  const exportTitle = "Managed Users Export";
  const excelHref = csvDataUrl(filteredUsers, exportTitle);
  const wordHref = wordDataUrl(filteredUsers, exportTitle);

  return (
    <main className="min-h-screen bg-[#eef2f7] text-slate-950 dark:bg-slate-950 dark:text-white">
      <div className="grid min-h-screen lg:grid-cols-[280px_1fr]">
        <aside className="hidden border-r border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="rounded-[28px] bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 p-6 text-white shadow-xl">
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
              <SideLink href="/admin/users" icon={<Users />} text="Users Analytics" />
              <SideLink href="/admin/manage-users" icon={<UserCheck />} text="Manage Users" active />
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

        <section className="p-4 sm:p-6 lg:p-8">
          <div className="mb-5 rounded-[30px] border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <h1 className="text-3xl font-black">Manage Users</h1>
                <p className="mt-1 text-sm font-semibold text-slate-400">
                  Filter, export, view, block, unblock, and delete user accounts.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <a
                  href={excelHref}
                  download="managed-users.csv"
                  className="inline-flex items-center gap-2 rounded-2xl bg-green-600 px-4 py-2 text-xs font-black text-white hover:bg-green-700"
                >
                  <FileSpreadsheet size={15} />
                  Excel
                </a>

                <a
                  href={wordHref}
                  download="managed-users.doc"
                  className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2 text-xs font-black text-white hover:bg-blue-700"
                >
                  <FileText size={15} />
                  Word
                </a>

                <a
                  href={wordHref}
                  download="managed-users.html"
                  className="inline-flex items-center gap-2 rounded-2xl bg-red-600 px-4 py-2 text-xs font-black text-white hover:bg-red-700"
                >
                  <Printer size={15} />
                  PDF
                </a>

                <a
                  href={excelHref}
                  download="managed-users.csv"
                  className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-4 py-2 text-xs font-black text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950"
                >
                  <Download size={15} />
                  Export
                </a>
              </div>
            </div>

            <form className="mt-5 grid gap-3 lg:grid-cols-[1.5fr_1fr_1fr_1fr_auto]">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  name="q"
                  defaultValue={q}
                  placeholder="Search name, email, degree..."
                  className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm font-bold outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                />
              </div>

              <select
                name="degree"
                defaultValue={selectedDegree}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none dark:border-slate-800 dark:bg-slate-950"
              >
                <option value="">All Degree</option>
                {degreeOptions.map((degree) => (
                  <option key={degree} value={degree}>
                    {degree}
                  </option>
                ))}
              </select>

              <select
                name="year"
                defaultValue={selectedYear}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none dark:border-slate-800 dark:bg-slate-950"
              >
                <option value="">All Year</option>
                {yearOptions.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>

              <select
                name="status"
                defaultValue={selectedStatus}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none dark:border-slate-800 dark:bg-slate-950"
              >
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="blocked">Blocked</option>
              </select>

              <button className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white hover:bg-indigo-600 dark:bg-white dark:text-slate-950">
                Filter
              </button>
            </form>
          </div>

          <div className="hidden overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 lg:block">
            <table className="min-w-full">
              <thead className="bg-slate-50 dark:bg-slate-950">
                <tr>
                  <TableHead>User</TableHead>
                  <TableHead>Degree</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead align="right">Actions</TableHead>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr
                    key={String(user._id)}
                    className="border-t border-slate-100 transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-950"
                  >
                    <td className="px-6 py-4">
                      <UserCell user={user} />
                    </td>
                    <td className="px-6 py-4">
                      <Badge>{getDegree(user)}</Badge>
                    </td>
                    <td className="px-6 py-4 text-sm font-black">
                      {getGraduatedYear(user)}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge blocked={Boolean(user.isBlocked)} />
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/admin/users/${user._id}`}
                          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-black text-white hover:bg-indigo-700"
                        >
                          <Eye size={14} />
                          View
                        </Link>

                        <form action={updateUserStatus}>
                          <input type="hidden" name="id" value={String(user._id)} />
                          <button
                            name="status"
                            value={user.isBlocked ? "active" : "blocked"}
                            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-black text-white ${
                              user.isBlocked
                                ? "bg-emerald-500 hover:bg-emerald-600"
                                : "bg-amber-500 hover:bg-amber-600"
                            }`}
                          >
                            {user.isBlocked ? (
                              <CheckCircle2 size={14} />
                            ) : (
                              <Ban size={14} />
                            )}
                            {user.isBlocked ? "Unblock" : "Block"}
                          </button>
                        </form>

                        <form action={deleteUserAccount}>
                          <input type="hidden" name="id" value={String(user._id)} />
                          <button className="inline-flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2 text-xs font-black text-white hover:bg-red-600">
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredUsers.length === 0 && <EmptyUsers />}
          </div>

          <div className="grid gap-3 lg:hidden">
            {filteredUsers.map((user) => (
              <article
                key={String(user._id)}
                className="rounded-[26px] border border-slate-200 bg-white p-4 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900"
              >
                <UserCell user={user} />

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <MiniInfo label="Degree" value={getDegree(user)} />
                  <MiniInfo label="Year" value={getGraduatedYear(user)} />
                  <MiniInfo
                    label="Status"
                    value={user.isBlocked ? "Blocked" : "Active"}
                  />
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2">
                  <Link
                    href={`/admin/users/${user._id}`}
                    className="rounded-xl bg-indigo-600 px-3 py-2 text-center text-xs font-black text-white"
                  >
                    View
                  </Link>

                  <form action={updateUserStatus}>
                    <input type="hidden" name="id" value={String(user._id)} />
                    <button
                      name="status"
                      value={user.isBlocked ? "active" : "blocked"}
                      className={`w-full rounded-xl px-3 py-2 text-xs font-black text-white ${
                        user.isBlocked ? "bg-emerald-500" : "bg-amber-500"
                      }`}
                    >
                      {user.isBlocked ? "Unblock" : "Block"}
                    </button>
                  </form>

                  <form action={deleteUserAccount}>
                    <input type="hidden" name="id" value={String(user._id)} />
                    <button className="w-full rounded-xl bg-red-500 px-3 py-2 text-xs font-black text-white">
                      Delete
                    </button>
                  </form>
                </div>
              </article>
            ))}

            {filteredUsers.length === 0 && <EmptyUsers />}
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
          ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
          : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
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
    <div className="flex min-w-0 items-center gap-3">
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
          <span className="line-clamp-1">{user.email || "No email"}</span>
        </p>
      </div>
    </div>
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
    <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-950">
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-sm font-black">{value}</p>
    </div>
  );
}

function EmptyUsers() {
  return (
    <div className="p-10 text-center">
      <Users className="mx-auto h-10 w-10 text-slate-400" />
      <h2 className="mt-4 text-xl font-black">No Users Found</h2>
      <p className="mt-1 text-sm font-bold text-slate-400">
        Try changing search, year, degree, or status filters.
      </p>
    </div>
  );
}