// file: app/admin/jobs/page.tsx

import type React from "react";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  Briefcase,
  CalendarDays,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  LayoutDashboard,
  LogOut,
  MapPin,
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
import Job from "@/models/Job";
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

    pageTitle: "Manage Jobs",
    pageSubtitle:
      "Jobs analytics cards are removed. Use the table below to search, filter, export, view, and delete jobs.",
    searchPlaceholder: "Search title, company, location...",
    allCompanies: "All Companies",
    allLocations: "All Locations",
    allTypes: "All Types",
    allStatus: "All Status",
    current: "Current",
    expired: "Expired",
    remote: "Remote",
    onsite: "Onsite",
    hybrid: "Hybrid",
    fullTime: "Full Time",
    partTime: "Part Time",
    internship: "Internship",
    contract: "Contract",
    filter: "Filter",

    job: "Job",
    company: "Company",
    location: "Location",
    type: "Type",
    status: "Status",
    posted: "Posted",
    deadline: "Deadline",
    actions: "Actions",
    view: "View",
    delete: "Delete",

    unknownJob: "Untitled Job",
    unknownCompany: "Unknown Company",
    unknownLocation: "Unknown Location",
    unknownType: "Unknown Type",
    noDeadline: "No deadline",
    noJobsFound: "No Jobs Found",
    noJobsText: "Try changing search, company, location, type, or status filters.",

    excel: "Excel",
    word: "Word",
    pdf: "PDF",
    export: "Export",
    exportTitle: "Jobs Export",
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

    pageTitle: "အလုပ်အကိုင်များ စီမံရန်",
    pageSubtitle:
      "Jobs analytics cards များကို ဖယ်ထားပြီး table ဖြင့် search, filter, export, view နှင့် delete ပြုလုပ်နိုင်သည်။",
    searchPlaceholder: "အလုပ်ခေါင်းစဉ်၊ ကုမ္ပဏီ၊ နေရာဖြင့် ရှာရန်...",
    allCompanies: "ကုမ္ပဏီ အားလုံး",
    allLocations: "နေရာ အားလုံး",
    allTypes: "အမျိုးအစား အားလုံး",
    allStatus: "အခြေအနေ အားလုံး",
    current: "လက်ရှိ",
    expired: "သက်တမ်းကုန်",
    remote: "Remote",
    onsite: "Onsite",
    hybrid: "Hybrid",
    fullTime: "Full Time",
    partTime: "Part Time",
    internship: "Internship",
    contract: "Contract",
    filter: "ရှာမည်",

    job: "အလုပ်အကိုင်",
    company: "ကုမ္ပဏီ",
    location: "နေရာ",
    type: "အမျိုးအစား",
    status: "အခြေအနေ",
    posted: "တင်ထားသည့်နေ့",
    deadline: "နောက်ဆုံးရက်",
    actions: "လုပ်ဆောင်ချက်များ",
    view: "ကြည့်ရန်",
    delete: "ဖျက်ရန်",

    unknownJob: "အလုပ်ခေါင်းစဉ် မရှိပါ",
    unknownCompany: "ကုမ္ပဏီ မသိရှိ",
    unknownLocation: "နေရာ မသိရှိ",
    unknownType: "အမျိုးအစား မသိရှိ",
    noDeadline: "နောက်ဆုံးရက် မရှိပါ",
    noJobsFound: "အလုပ်အကိုင် မတွေ့ပါ",
    noJobsText:
      "Search၊ ကုမ္ပဏီ၊ နေရာ၊ အမျိုးအစား သို့မဟုတ် Status filter ပြောင်းကြည့်ပါ။",

    excel: "Excel",
    word: "Word",
    pdf: "PDF",
    export: "Export",
    exportTitle: "အလုပ်အကိုင် စာရင်း Export",
  },
};

function cleanText(value: any) {
  return typeof value === "string" ? value.trim() : "";
}

function safeDate(value: any) {
  if (!value) return null;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return date;
}

function formatDate(value: any, fallback: string) {
  const date = safeDate(value);
  if (!date) return fallback;

  return date.toLocaleDateString("en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getJobTitle(job: any, t?: typeof text.en) {
  return (
    cleanText(job?.title || job?.jobTitle || job?.position || job?.name) ||
    t?.unknownJob ||
    "Untitled Job"
  );
}

function getCompany(job: any, t?: typeof text.en) {
  return (
    cleanText(job?.company || job?.companyName || job?.organization) ||
    t?.unknownCompany ||
    "Unknown Company"
  );
}

function getLocation(job: any, t?: typeof text.en) {
  return (
    cleanText(job?.location || job?.city || job?.address) ||
    t?.unknownLocation ||
    "Unknown Location"
  );
}

function getJobType(job: any, t?: typeof text.en) {
  return (
    cleanText(job?.jobType || job?.type || job?.employmentType || job?.workType) ||
    t?.unknownType ||
    "Unknown Type"
  );
}

function isRemoteJob(job: any) {
  const type = getJobType(job).toLowerCase();
  const location = getLocation(job).toLowerCase();

  return (
    job?.isRemote === true ||
    job?.remote === true ||
    type.includes("remote") ||
    location.includes("remote")
  );
}

function isCurrentJob(job: any) {
  const status = cleanText(job?.status).toLowerCase();
  const deadline = safeDate(job?.deadline || job?.lastDate || job?.closingDate || job?.endDate);

  if (status === "expired" || status === "closed" || status === "inactive") {
    return false;
  }

  if (job?.isCurrent === true || job?.active === true || status === "current" || status === "active" || status === "open") {
    return true;
  }

  if (deadline) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return deadline >= today;
  }

  return true;
}

function csvDataUrl(jobs: any[], title: string, t: typeof text.en) {
  const rows = [
    ["Title", title],
    [],
    [t.job, t.company, t.location, t.type, t.status, t.deadline, t.posted],
    ...jobs.map((job) => [
      getJobTitle(job, t),
      getCompany(job, t),
      getLocation(job, t),
      getJobType(job, t),
      isCurrentJob(job) ? t.current : t.expired,
      formatDate(job?.deadline || job?.lastDate || job?.closingDate || job?.endDate, t.noDeadline),
      formatDate(job?.createdAt, "-"),
    ]),
  ];

  const csv = rows
    .map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");

  return `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;
}

function wordDataUrl(jobs: any[], title: string, t: typeof text.en) {
  const rows = jobs
    .map(
      (job) => `
        <tr>
          <td>${getJobTitle(job, t)}</td>
          <td>${getCompany(job, t)}</td>
          <td>${getLocation(job, t)}</td>
          <td>${getJobType(job, t)}</td>
          <td>${isCurrentJob(job) ? t.current : t.expired}</td>
          <td>${formatDate(job?.deadline || job?.lastDate || job?.closingDate || job?.endDate, t.noDeadline)}</td>
          <td>${formatDate(job?.createdAt, "-")}</td>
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
            <th>${t.job}</th>
            <th>${t.company}</th>
            <th>${t.location}</th>
            <th>${t.type}</th>
            <th>${t.status}</th>
            <th>${t.deadline}</th>
            <th>${t.posted}</th>
          </tr>
          ${rows}
        </table>
      </body>
    </html>
  `;

  return `data:application/msword;charset=utf-8,${encodeURIComponent(html)}`;
}

async function deleteJob(formData: FormData) {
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

  await Job.findByIdAndDelete(id);

  revalidatePath("/admin/jobs");
}

export default async function AdminJobsPage({
  searchParams,
}: {
  searchParams?:
    | Promise<{
        q?: string;
        company?: string;
        location?: string;
        type?: string;
        status?: string;
        lang?: Lang;
      }>
    | {
        q?: string;
        company?: string;
        location?: string;
        type?: string;
        status?: string;
        lang?: Lang;
      };
}) {
  const resolvedSearchParams = await Promise.resolve(searchParams || {});

  const rawQ = cleanText(resolvedSearchParams.q);
  const q = rawQ.toLowerCase();
  const selectedCompany = cleanText(resolvedSearchParams.company);
  const selectedLocation = cleanText(resolvedSearchParams.location);
  const selectedType = cleanText(resolvedSearchParams.type);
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

  const jobs: any[] = await Job.find({})
    .sort({ createdAt: -1 })
    .lean();

  const companyOptions = Array.from(
    new Set(
      jobs
        .map((job) => getCompany(job))
        .filter((company) => company && company !== "Unknown Company")
    )
  ).sort((a, b) => a.localeCompare(b));

  const locationOptions = Array.from(
    new Set(
      jobs
        .map((job) => getLocation(job))
        .filter((location) => location && location !== "Unknown Location")
    )
  ).sort((a, b) => a.localeCompare(b));

  const typeOptions = Array.from(
    new Set(
      jobs
        .map((job) => getJobType(job))
        .filter((type) => type && type !== "Unknown Type")
    )
  ).sort((a, b) => a.localeCompare(b));

  const filteredJobs = jobs.filter((job) => {
    const title = getJobTitle(job).toLowerCase();
    const company = getCompany(job);
    const location = getLocation(job);
    const type = getJobType(job);
    const status = isCurrentJob(job) ? "current" : "expired";

    return (
      (!q ||
        title.includes(q) ||
        company.toLowerCase().includes(q) ||
        location.toLowerCase().includes(q) ||
        type.toLowerCase().includes(q)) &&
      (!selectedCompany || company === selectedCompany) &&
      (!selectedLocation || location === selectedLocation) &&
      (!selectedType || type === selectedType) &&
      (!selectedStatus || status === selectedStatus)
    );
  });

  const exportTitle = t.exportTitle;
  const excelHref = csvDataUrl(filteredJobs, exportTitle, t);
  const wordHref = wordDataUrl(filteredJobs, exportTitle, t);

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
              />
              <SideLink
                href={`/admin/jobs?lang=${lang}`}
                icon={<Briefcase />}
                text={t.jobs}
                active
              />
              <SideLink href="/admin/posts" icon={<Newspaper />} text={t.posts} />
              <SideLink
                href="/admin/register-users"
                icon={<FileSpreadsheet />}
                text={t.registerData}
              />
            </nav>

            <div className="mt-6 rounded-[22px] border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-950">
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/admin/jobs?lang=en"
                  className={`rounded-2xl px-3 py-2 text-center text-xs font-black transition ${
                    lang === "en"
                      ? "bg-indigo-600 text-white"
                      : "text-slate-500 hover:bg-white dark:hover:bg-slate-900"
                  }`}
                >
                  {t.english}
                </Link>

                <Link
                  href="/admin/jobs?lang=mm"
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

        <section className="p-4 sm:p-6 lg:p-8">
          <div className="mb-5 rounded-[30px] border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <h1 className="text-3xl font-black">{t.pageTitle}</h1>
                <p className="mt-1 text-sm font-semibold text-slate-400">
                  {t.pageSubtitle}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <a
                  href={excelHref}
                  download="jobs.csv"
                  className="inline-flex items-center gap-2 rounded-2xl bg-green-600 px-4 py-2 text-xs font-black text-white hover:bg-green-700"
                >
                  <FileSpreadsheet size={15} />
                  {t.excel}
                </a>

                <a
                  href={wordHref}
                  download="jobs.doc"
                  className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2 text-xs font-black text-white hover:bg-blue-700"
                >
                  <FileText size={15} />
                  {t.word}
                </a>

                <a
                  href={wordHref}
                  download="jobs.html"
                  className="inline-flex items-center gap-2 rounded-2xl bg-red-600 px-4 py-2 text-xs font-black text-white hover:bg-red-700"
                >
                  <Printer size={15} />
                  {t.pdf}
                </a>

                <a
                  href={excelHref}
                  download="jobs.csv"
                  className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-4 py-2 text-xs font-black text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950"
                >
                  <Download size={15} />
                  {t.export}
                </a>
              </div>
            </div>

            <form className="mt-5 grid gap-3 xl:grid-cols-[1.4fr_1fr_1fr_1fr_1fr_auto]">
              <input type="hidden" name="lang" value={lang} />

              <div className="relative">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  name="q"
                  defaultValue={rawQ}
                  placeholder={t.searchPlaceholder}
                  className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm font-bold outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                />
              </div>

              <select
                name="company"
                defaultValue={selectedCompany}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none dark:border-slate-800 dark:bg-slate-950"
              >
                <option value="">{t.allCompanies}</option>
                {companyOptions.map((company) => (
                  <option key={company} value={company}>
                    {company}
                  </option>
                ))}
              </select>

              <select
                name="location"
                defaultValue={selectedLocation}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none dark:border-slate-800 dark:bg-slate-950"
              >
                <option value="">{t.allLocations}</option>
                {locationOptions.map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </select>

              <select
                name="type"
                defaultValue={selectedType}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none dark:border-slate-800 dark:bg-slate-950"
              >
                <option value="">{t.allTypes}</option>
                {typeOptions.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>

              <select
                name="status"
                defaultValue={selectedStatus}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none dark:border-slate-800 dark:bg-slate-950"
              >
                <option value="">{t.allStatus}</option>
                <option value="current">{t.current}</option>
                <option value="expired">{t.expired}</option>
              </select>

              <button className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white hover:bg-indigo-600 dark:bg-white dark:text-slate-950">
                {t.filter}
              </button>
            </form>
          </div>

          <div className="hidden overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 lg:block">
            <table className="min-w-full">
              <thead className="bg-slate-50 dark:bg-slate-950">
                <tr>
                  <TableHead>{t.job}</TableHead>
                  <TableHead>{t.company}</TableHead>
                  <TableHead>{t.location}</TableHead>
                  <TableHead>{t.type}</TableHead>
                  <TableHead>{t.status}</TableHead>
                  <TableHead>{t.deadline}</TableHead>
                  <TableHead align="right">{t.actions}</TableHead>
                </tr>
              </thead>

              <tbody>
                {filteredJobs.map((job) => (
                  <tr
                    key={String(job._id)}
                    className="border-t border-slate-100 transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-950"
                  >
                    <td className="px-6 py-4">
                      <JobTitleCell job={job} t={t} />
                    </td>
                    <td className="px-6 py-4">
                      <Badge>{getCompany(job, t)}</Badge>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 text-sm font-black text-slate-600 dark:text-slate-300">
                        <MapPin size={14} />
                        {getLocation(job, t)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Badge>{getJobType(job, t)}</Badge>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge current={isCurrentJob(job)} t={t} />
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 text-sm font-black text-slate-600 dark:text-slate-300">
                        <CalendarDays size={14} />
                        {formatDate(
                          job?.deadline ||
                            job?.lastDate ||
                            job?.closingDate ||
                            job?.endDate,
                          t.noDeadline
                        )}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/jobs/${job._id}`}
                          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-black text-white hover:bg-indigo-700"
                        >
                          <Eye size={14} />
                          {t.view}
                        </Link>

                        <form action={deleteJob}>
                          <input type="hidden" name="id" value={String(job._id)} />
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

            {filteredJobs.length === 0 && <EmptyJobs t={t} />}
          </div>

          <div className="grid gap-3 lg:hidden">
            {filteredJobs.map((job) => (
              <article
                key={String(job._id)}
                className="rounded-[26px] border border-slate-200 bg-white p-4 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900"
              >
                <JobTitleCell job={job} t={t} />

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <MiniInfo label={t.company} value={getCompany(job, t)} />
                  <MiniInfo label={t.location} value={getLocation(job, t)} />
                  <MiniInfo label={t.type} value={getJobType(job, t)} />
                  <MiniInfo
                    label={t.status}
                    value={isCurrentJob(job) ? t.current : t.expired}
                  />
                  <MiniInfo
                    label={t.deadline}
                    value={formatDate(
                      job?.deadline ||
                        job?.lastDate ||
                        job?.closingDate ||
                        job?.endDate,
                      t.noDeadline
                    )}
                  />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Link
                    href={`/jobs/${job._id}`}
                    className="rounded-xl bg-indigo-600 px-3 py-2 text-center text-xs font-black text-white"
                  >
                    {t.view}
                  </Link>

                  <form action={deleteJob}>
                    <input type="hidden" name="id" value={String(job._id)} />
                    <button className="w-full rounded-xl bg-red-500 px-3 py-2 text-xs font-black text-white">
                      {t.delete}
                    </button>
                  </form>
                </div>
              </article>
            ))}

            {filteredJobs.length === 0 && <EmptyJobs t={t} />}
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

function JobTitleCell({ job, t }: { job: any; t: typeof text.en }) {
  return (
    <div className="min-w-0">
      <h3 className="line-clamp-1 text-sm font-black">
        {getJobTitle(job, t)}
      </h3>
      <p className="mt-1 line-clamp-1 text-xs font-bold text-slate-400">
        {formatDate(job?.createdAt, "-")}
      </p>
    </div>
  );
}

function StatusBadge({
  current,
  t,
}: {
  current: boolean;
  t: typeof text.en;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-black ${
        current
          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
          : "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300"
      }`}
    >
      {current ? t.current : t.expired}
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

function EmptyJobs({ t }: { t: typeof text.en }) {
  return (
    <div className="p-10 text-center">
      <Briefcase className="mx-auto h-10 w-10 text-slate-400" />
      <h2 className="mt-4 text-xl font-black">{t.noJobsFound}</h2>
      <p className="mt-1 text-sm font-bold text-slate-400">{t.noJobsText}</p>
    </div>
  );
}
