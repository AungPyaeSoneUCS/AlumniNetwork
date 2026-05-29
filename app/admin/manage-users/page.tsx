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
  Menu,
  Newspaper,
  Printer,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  X,
} from "lucide-react";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

type Lang = "en" | "mm";

const text = {
  en: {
    admin: "Admin",
    alumniPanel: "Alumni Panel",
    dashboard: "Dashboard",
    usersAnalytics: "Users Analytics",
    manageUsers: "Manage Users",
    jobs: "Jobs",
    posts: "Posts",
    registerData: "Register Data",
    logout: "Logout",
    english: "English",
    myanmar: "Myanmar",

    pageTitle: "Manage Users",
    pageSubtitle:
      "Filter, export, view, block, unblock, and delete user accounts.",
    searchPlaceholder: "Search name, email, degree...",
    allDegree: "All Degree",
    allYear: "All Year",
    allStatus: "All Status",
    active: "Active",
    blocked: "Blocked",
    filter: "Filter",

    user: "User",
    degree: "Degree",
    year: "Year",
    status: "Status",
    actions: "Actions",
    view: "View",
    block: "Block",
    unblock: "Unblock",
    delete: "Delete",

    unknownUser: "Unknown User",
    noEmail: "No email",
    unknown: "Unknown",
    noUsersFound: "No Users Found",
    noUsersText: "Try changing search, year, degree, or status filters.",

    excel: "Excel",
    word: "Word",
    pdf: "PDF",
    export: "Export",
    exportTitle: "Managed Users Export",
    name: "Name",
    email: "Email",
    graduatedYear: "Graduated Year",
  },
  mm: {
    admin: "အက်မင်",
    alumniPanel: "Alumni Panel",
    dashboard: "Dashboard",
    usersAnalytics: "အသုံးပြုသူ စာရင်းဇယား",
    manageUsers: "အသုံးပြုသူ စီမံရန်",
    jobs: "အလုပ်အကိုင်များ",
    posts: "ပို့စ်များ",
    registerData: "မှတ်ပုံတင်ဒေတာ",
    logout: "ထွက်ရန်",
    english: "English",
    myanmar: "မြန်မာ",

    pageTitle: "အသုံးပြုသူ စီမံရန်",
    pageSubtitle:
      "အသုံးပြုသူများကို ရှာဖွေ၊ export ထုတ်၊ ကြည့်ရှု၊ block / unblock နှင့် delete ပြုလုပ်နိုင်သည်။",
    searchPlaceholder: "နာမည်၊ email၊ degree ဖြင့် ရှာရန်...",
    allDegree: "Degree အားလုံး",
    allYear: "ခုနှစ် အားလုံး",
    allStatus: "အခြေအနေ အားလုံး",
    active: "အသုံးပြုနိုင်",
    blocked: "ပိတ်ထားသည်",
    filter: "ရှာမည်",

    user: "အသုံးပြုသူ",
    degree: "Degree",
    year: "ခုနှစ်",
    status: "အခြေအနေ",
    actions: "လုပ်ဆောင်ချက်များ",
    view: "ကြည့်ရန်",
    block: "ပိတ်ရန်",
    unblock: "ပြန်ဖွင့်ရန်",
    delete: "ဖျက်ရန်",

    unknownUser: "အမည်မရှိသော အသုံးပြုသူ",
    noEmail: "Email မရှိပါ",
    unknown: "မသိရှိ",
    noUsersFound: "အသုံးပြုသူ မတွေ့ပါ",
    noUsersText: "Search၊ ခုနှစ်၊ Degree သို့မဟုတ် Status filter ပြောင်းကြည့်ပါ။",

    excel: "Excel",
    word: "Word",
    pdf: "PDF",
    export: "Export",
    exportTitle: "အသုံးပြုသူ စာရင်း Export",
    name: "အမည်",
    email: "Email",
    graduatedYear: "ဘွဲ့ရခုနှစ်",
  },
};

function cleanText(value: any) {
  return typeof value === "string" ? value.trim() : "";
}

function getDegree(user: any, t?: typeof text.en) {
  return cleanText(user?.degree || user?.department) || t?.unknown || "Unknown";
}

function getGraduatedYear(user: any, t?: typeof text.en) {
  return user?.graduatedYear
    ? String(user.graduatedYear)
    : t?.unknown || "Unknown";
}

function csvDataUrl(users: any[], title: string, t: typeof text.en) {
  const rows = [
    ["Title", title],
    [],
    [t.name, t.email, t.degree, t.graduatedYear, t.status],
    ...users.map((user) => [
      user.name || t.unknownUser,
      user.email || "",
      getDegree(user, t),
      getGraduatedYear(user, t),
      user.isBlocked ? t.blocked : t.active,
    ]),
  ];

  const csv = rows
    .map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");

  return `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;
}

function wordDataUrl(users: any[], title: string, t: typeof text.en) {
  const rows = users
    .map(
      (user) => `
        <tr>
          <td>${user.name || t.unknownUser}</td>
          <td>${user.email || ""}</td>
          <td>${getDegree(user, t)}</td>
          <td>${getGraduatedYear(user, t)}</td>
          <td>${user.isBlocked ? t.blocked : t.active}</td>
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
            <th>${t.name}</th>
            <th>${t.email}</th>
            <th>${t.degree}</th>
            <th>${t.graduatedYear}</th>
            <th>${t.status}</th>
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
  revalidatePath("/admin/users");
  revalidatePath("/admin/dashboard");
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
  revalidatePath(`/admin/users/${id}`);
}

export default async function AdminManageUsersPage({
  searchParams,
}: {
  searchParams?:
    | Promise<{
        q?: string;
        degree?: string;
        year?: string;
        status?: string;
        lang?: Lang;
      }>
    | {
        q?: string;
        degree?: string;
        year?: string;
        status?: string;
        lang?: Lang;
      };
}) {
  const resolvedSearchParams = await Promise.resolve(searchParams || {});

  const rawQ = cleanText(resolvedSearchParams.q);
  const q = rawQ.toLowerCase();
  const selectedDegree = cleanText(resolvedSearchParams.degree);
  const selectedYear = cleanText(resolvedSearchParams.year);
  const selectedStatus = cleanText(resolvedSearchParams.status);
  const lang: Lang = resolvedSearchParams.lang === "mm" ? "mm" : "en";
  const t = text[lang];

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

  const exportTitle = t.exportTitle;
  const excelHref = csvDataUrl(filteredUsers, exportTitle, t);
  const wordHref = wordDataUrl(filteredUsers, exportTitle, t);

  return (
    <main className="min-h-screen bg-[#eef2f7] text-slate-950 dark:bg-slate-950 dark:text-white">
      <input id="admin-sidebar-toggle" type="checkbox" className="peer hidden" />

      <label
        htmlFor="admin-sidebar-toggle"
        className="fixed left-4 top-4 z-[70] flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl bg-white text-slate-900 shadow-xl ring-1 ring-slate-200 transition hover:bg-slate-50 dark:bg-slate-900 dark:text-white dark:ring-slate-800"
      >
        <Menu className="h-5 w-5" />
      </label>

      <label
        htmlFor="admin-sidebar-toggle"
        className="pointer-events-none fixed inset-0 z-40 bg-black/40 opacity-0 transition peer-checked:pointer-events-auto peer-checked:opacity-100"
      />

      <aside className="fixed left-0 top-0 z-50 flex h-screen w-[280px] -translate-x-full flex-col justify-between border-r border-slate-200 bg-white p-5 shadow-2xl transition-transform duration-300 peer-checked:translate-x-0 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <div className="mb-4 flex justify-end">
            <label
              htmlFor="admin-sidebar-toggle"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
            >
              <X className="h-4 w-4" />
            </label>
          </div>

          <div className="rounded-[28px] bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 p-6 text-white shadow-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
                <ShieldCheck className="h-6 w-6" />
              </div>

              <div>
                <p className="text-xs font-black uppercase tracking-widest text-white/70">
                  {t.admin}
                </p>
                <h1 className="text-2xl font-black">{t.alumniPanel}</h1>
              </div>
            </div>
          </div>

          <nav className="mt-7 space-y-3">
            <SideLink
              href="/admin/dashboard"
              icon={<LayoutDashboard />}
              text={t.dashboard}
            />
            <SideLink
              href={`/admin/users?lang=${lang}`}
              icon={<Users />}
              text={t.usersAnalytics}
            />
            <SideLink
              href={`/admin/manage-users?lang=${lang}`}
              icon={<UserCheck />}
              text={t.manageUsers}
              active
            />
            <SideLink
              href={`/admin/jobs?lang=${lang}`}
              icon={<Briefcase />}
              text={t.jobs}
            />
            <SideLink
              href={`/admin/posts?lang=${lang}`}
              icon={<Newspaper />}
              text={t.posts}
            />
            <SideLink
              href={`/admin/register-users?lang=${lang}`}
              icon={<FileSpreadsheet />}
              text={t.registerData}
            />
          </nav>

          <div className="mt-6 rounded-[22px] border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-950">
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/admin/manage-users?lang=en"
                className={`rounded-2xl px-3 py-2 text-center text-xs font-black transition ${
                  lang === "en"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-500 hover:bg-white dark:hover:bg-slate-900"
                }`}
              >
                {t.english}
              </Link>

              <Link
                href="/admin/manage-users?lang=mm"
                className={`rounded-2xl px-3 py-2 text-center text-xs font-black transition ${
                  lang === "mm"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-500 hover:bg-white dark:hover:bg-slate-900"
                }`}
              >
                {t.myanmar}
              </Link>
            </div>
          </div>
        </div>

        <Link
          href="/api/auth/signout"
          className="flex items-center gap-3 rounded-[22px] border border-red-200 bg-red-50 px-5 py-4 text-sm font-black text-red-500 transition hover:bg-red-500 hover:text-white dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
        >
          <LogOut className="h-5 w-5" />
          {t.logout}
        </Link>
      </aside>

      <section className="min-w-0 p-4 pt-20 sm:p-6 sm:pt-20 lg:p-8 lg:pt-20">
        <div className="mb-5 rounded-[30px] border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <h1 className="text-2xl font-black sm:text-3xl">
                {t.pageTitle}
              </h1>
              <p className="mt-1 text-sm font-semibold text-slate-400">
                {t.pageSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href={excelHref}
                download="managed-users.csv"
                className="inline-flex items-center gap-2 rounded-2xl bg-green-600 px-4 py-2 text-xs font-black text-white hover:bg-green-700"
              >
                <FileSpreadsheet size={15} />
                {t.excel}
              </a>

              <a
                href={wordHref}
                download="managed-users.doc"
                className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2 text-xs font-black text-white hover:bg-blue-700"
              >
                <FileText size={15} />
                {t.word}
              </a>

              <a
                href={wordHref}
                download="managed-users.html"
                className="inline-flex items-center gap-2 rounded-2xl bg-red-600 px-4 py-2 text-xs font-black text-white hover:bg-red-700"
              >
                <Printer size={15} />
                {t.pdf}
              </a>

              <a
                href={excelHref}
                download="managed-users.csv"
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-4 py-2 text-xs font-black text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950"
              >
                <Download size={15} />
                {t.export}
              </a>
            </div>
          </div>

          <form className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_1fr_auto]">
            <input type="hidden" name="lang" value={lang} />

            <div className="relative md:col-span-2 xl:col-span-1">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                name="q"
                defaultValue={rawQ}
                placeholder={t.searchPlaceholder}
                className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm font-bold outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
              />
            </div>

            <select
              name="degree"
              defaultValue={selectedDegree}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none dark:border-slate-800 dark:bg-slate-950"
            >
              <option value="">{t.allDegree}</option>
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
              <option value="">{t.allYear}</option>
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
              <option value="">{t.allStatus}</option>
              <option value="active">{t.active}</option>
              <option value="blocked">{t.blocked}</option>
            </select>

            <button className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white hover:bg-indigo-600 dark:bg-white dark:text-slate-950 md:col-span-2 xl:col-span-1">
              {t.filter}
            </button>
          </form>
        </div>

        <div className="hidden overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 lg:block">
          <div className="w-full overflow-x-auto">
            <table className="min-w-[980px]">
              <thead className="bg-slate-50 dark:bg-slate-950">
                <tr>
                  <TableHead>{t.user}</TableHead>
                  <TableHead>{t.degree}</TableHead>
                  <TableHead>{t.year}</TableHead>
                  <TableHead>{t.status}</TableHead>
                  <TableHead align="right">{t.actions}</TableHead>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr
                    key={String(user._id)}
                    className="border-t border-slate-100 transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-950"
                  >
                    <td className="px-6 py-4">
                      <UserCell user={user} t={t} />
                    </td>

                    <td className="px-6 py-4">
                      <Badge>{getDegree(user, t)}</Badge>
                    </td>

                    <td className="px-6 py-4 text-sm font-black">
                      {getGraduatedYear(user, t)}
                    </td>

                    <td className="px-6 py-4">
                      <StatusBadge blocked={Boolean(user.isBlocked)} t={t} />
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/admin/users/${user._id}?lang=${lang}`}
                          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-black text-white hover:bg-indigo-700"
                        >
                          <Eye size={14} />
                          {t.view}
                        </Link>

                        <form action={updateUserStatus}>
                          <input
                            type="hidden"
                            name="id"
                            value={String(user._id)}
                          />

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
                            {user.isBlocked ? t.unblock : t.block}
                          </button>
                        </form>

                        <form action={deleteUserAccount}>
                          <input
                            type="hidden"
                            name="id"
                            value={String(user._id)}
                          />

                          <button className="inline-flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2 text-xs font-black text-white hover:bg-red-600">
                            <Trash2 size={14} />
                            {t.delete}
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredUsers.length === 0 && <EmptyUsers t={t} />}
        </div>

        <div className="grid gap-3 lg:hidden">
          {filteredUsers.map((user) => (
            <article
              key={String(user._id)}
              className="rounded-[26px] border border-slate-200 bg-white p-4 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900"
            >
              <UserCell user={user} t={t} />

              <div className="mt-4 grid grid-cols-2 gap-3">
                <MiniInfo label={t.degree} value={getDegree(user, t)} />
                <MiniInfo label={t.year} value={getGraduatedYear(user, t)} />
                <MiniInfo
                  label={t.status}
                  value={user.isBlocked ? t.blocked : t.active}
                />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                <Link
                  href={`/admin/users/${user._id}?lang=${lang}`}
                  className="rounded-xl bg-indigo-600 px-3 py-2 text-center text-xs font-black text-white"
                >
                  {t.view}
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
                    {user.isBlocked ? t.unblock : t.block}
                  </button>
                </form>

                <form action={deleteUserAccount}>
                  <input type="hidden" name="id" value={String(user._id)} />

                  <button className="w-full rounded-xl bg-red-500 px-3 py-2 text-xs font-black text-white">
                    {t.delete}
                  </button>
                </form>
              </div>
            </article>
          ))}

          {filteredUsers.length === 0 && <EmptyUsers t={t} />}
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

function UserCell({ user, t }: { user: any; t: typeof text.en }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Image
        src={user.image || "/avatar.png"}
        alt={user.name || t.user}
        width={46}
        height={46}
        className="h-11 w-11 rounded-2xl object-cover"
      />

      <div className="min-w-0">
        <h3 className="line-clamp-1 text-sm font-black">
          {user.name || t.unknownUser}
        </h3>

        <p className="mt-1 flex items-center gap-1.5 text-xs font-bold text-slate-400">
          <Mail size={12} />
          <span className="line-clamp-1">{user.email || t.noEmail}</span>
        </p>
      </div>
    </div>
  );
}

function StatusBadge({
  blocked,
  t,
}: {
  blocked: boolean;
  t: typeof text.en;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-black ${
        blocked
          ? "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300"
          : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
      }`}
    >
      {blocked ? <Ban size={13} /> : <CheckCircle2 size={13} />}
      {blocked ? t.blocked : t.active}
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

function EmptyUsers({ t }: { t: typeof text.en }) {
  return (
    <div className="p-10 text-center">
      <Users className="mx-auto h-10 w-10 text-slate-400" />
      <h2 className="mt-4 text-xl font-black">{t.noUsersFound}</h2>
      <p className="mt-1 text-sm font-bold text-slate-400">{t.noUsersText}</p>
    </div>
  );
}