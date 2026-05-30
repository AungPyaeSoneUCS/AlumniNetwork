// file: app/admin/jobs/page.tsx

import type React from "react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Briefcase,
  Building2,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  Mail,
  MapPin,
  Phone,
  Printer,
  Search,
} from "lucide-react";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import AdminSidebar from "@/components/admin/admin-sidebar";

type Lang = "en" | "mm";

type Experience = {
  company?: string;
  position?: string;
  employmentType?: string;
  location?: string;
  phone?: string;
  email?: string;
  salary?: string;
  website?: string;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
  description?: string;
};

type JobItem = Experience & {
  userId: string;
  userName: string;
  userEmail: string;
  userImage?: string;
  userDepartment?: string;
  userGraduatedYear?: number | null;
};

const text = {
  en: {
    title: "Jobs Management",
    subtitle: "Jobs are collected from alumni profile experience data.",
    searchPlaceholder: "Search position, company, location, alumni...",
    allCompanies: "All Companies",
    allLocations: "All Locations",
    allTypes: "All Types",
    allStatus: "All Status",
    current: "Current",
    past: "Past",
    filter: "Filter",
    job: "Job",
    company: "Company",
    type: "Type",
    location: "Location",
    salary: "Salary",
    contact: "Contact",
    duration: "Duration",
    alumni: "Alumni",
    status: "Status",
    actions: "Actions",
    view: "View",
    noJobs: "No Jobs Found",
    noJobsText: "Alumni job experience data will appear here.",
    unknownAlumni: "Unknown Alumni",
    positionNotProvided: "Position not provided",
    companyNotProvided: "Company not provided",
    notAvailable: "N/A",
    excel: "Excel (.csv)",
    word: "Word (.doc)",
    web: "Web (.html)",
    print: "Print",
    export: "Export",
    exportTitle: "Jobs Export",
    totalJobs: "Total Jobs",
    currentJobs: "Current Jobs",
    pastJobs: "Past Jobs",
    companies: "Companies",
  },
  mm: {
    title: "အလုပ်အကိုင်များ စီမံရန်",
    subtitle:
      "Alumni profile experience data မှ အလုပ်အကိုင်အချက်အလက်များကို ပြထားသည်။",
    searchPlaceholder: "ရာထူး၊ ကုမ္ပဏီ၊ နေရာ၊ alumni နာမည် ဖြင့် ရှာရန်...",
    allCompanies: "ကုမ္ပဏီ အားလုံး",
    allLocations: "နေရာ အားလုံး",
    allTypes: "အမျိုးအစား အားလုံး",
    allStatus: "အခြေအနေ အားလုံး",
    current: "လက်ရှိ",
    past: "ပြီးဆုံး",
    filter: "ရှာမည်",
    job: "အလုပ်အကိုင်",
    company: "ကုမ္ပဏီ",
    type: "အမျိုးအစား",
    location: "နေရာ",
    salary: "လစာ",
    contact: "ဆက်သွယ်ရန်",
    duration: "ကာလ",
    alumni: "Alumni",
    status: "အခြေအနေ",
    actions: "လုပ်ဆောင်ချက်",
    view: "ကြည့်ရန်",
    noJobs: "အလုပ်အကိုင် မတွေ့ပါ",
    noJobsText: "Alumni experience data ရှိလာပါက ဒီနေရာတွင် ပြပါမည်။",
    unknownAlumni: "အမည်မရှိသော Alumni",
    positionNotProvided: "ရာထူး မထည့်ထားပါ",
    companyNotProvided: "ကုမ္ပဏီ မထည့်ထားပါ",
    notAvailable: "မရှိပါ",
    excel: "Excel (.csv)",
    word: "Word (.doc)",
    web: "Web (.html)",
    print: "Print",
    export: "Export",
    exportTitle: "အလုပ်အကိုင် စာရင်း Export",
    totalJobs: "အလုပ်စုစုပေါင်း",
    currentJobs: "လက်ရှိအလုပ်",
    pastJobs: "ပြီးဆုံးအလုပ်",
    companies: "ကုမ္ပဏီများ",
  },
};

function cleanText(value: any) {
  return typeof value === "string" ? value.trim() : "";
}

function escapeHtml(value: any) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function getDuration(job: Experience, t: typeof text.en) {
  const start = cleanText(job.startDate) || t.notAvailable;
  const end = job.isCurrent ? t.current : cleanText(job.endDate) || t.notAvailable;
  return `${start} - ${end}`;
}

function csvCell(value: any) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

function exportRows(jobs: JobItem[], title: string, t: typeof text.en) {
  return [
    ["Title", title],
    [],
    [
      t.job,
      t.company,
      t.type,
      t.location,
      t.salary,
      t.contact,
      t.duration,
      t.alumni,
      t.status,
    ],
    ...jobs.map((job) => [
      job.position || t.positionNotProvided,
      job.company || t.companyNotProvided,
      job.employmentType || t.notAvailable,
      job.location || t.notAvailable,
      job.salary || t.notAvailable,
      job.email || job.phone || t.notAvailable,
      getDuration(job, t),
      job.userName,
      job.isCurrent ? t.current : t.past,
    ]),
  ];
}

function csvDataUrl(jobs: JobItem[], title: string, t: typeof text.en) {
  const csv = exportRows(jobs, title, t)
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");

  return `data:text/csv;charset=utf-8,${encodeURIComponent(`\uFEFF${csv}`)}`;
}

function exportHtml(jobs: JobItem[], title: string, t: typeof text.en) {
  const rows = jobs
    .map(
      (job) => `
        <tr>
          <td>${escapeHtml(job.position || t.positionNotProvided)}</td>
          <td>${escapeHtml(job.company || t.companyNotProvided)}</td>
          <td>${escapeHtml(job.employmentType || t.notAvailable)}</td>
          <td>${escapeHtml(job.location || t.notAvailable)}</td>
          <td>${escapeHtml(job.salary || t.notAvailable)}</td>
          <td>${escapeHtml(job.email || job.phone || t.notAvailable)}</td>
          <td>${escapeHtml(getDuration(job, t))}</td>
          <td>${escapeHtml(job.userName)}</td>
          <td>${escapeHtml(job.isCurrent ? t.current : t.past)}</td>
        </tr>`
    )
    .join("");

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    body{font-family:Arial,sans-serif;padding:24px;color:#0f172a}
    h1{font-size:24px;margin:0 0 18px}
    table{width:100%;border-collapse:collapse}
    th,td{border:1px solid #cbd5e1;padding:10px;text-align:left;font-size:13px}
    th{background:#f1f5f9;font-weight:700}
    tr:nth-child(even){background:#f8fafc}
  </style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  <table>
    <thead>
      <tr>
        <th>${escapeHtml(t.job)}</th>
        <th>${escapeHtml(t.company)}</th>
        <th>${escapeHtml(t.type)}</th>
        <th>${escapeHtml(t.location)}</th>
        <th>${escapeHtml(t.salary)}</th>
        <th>${escapeHtml(t.contact)}</th>
        <th>${escapeHtml(t.duration)}</th>
        <th>${escapeHtml(t.alumni)}</th>
        <th>${escapeHtml(t.status)}</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>`;
}

function wordDataUrl(jobs: JobItem[], title: string, t: typeof text.en) {
  return `data:application/msword;charset=utf-8,${encodeURIComponent(
    exportHtml(jobs, title, t)
  )}`;
}

function htmlDataUrl(jobs: JobItem[], title: string, t: typeof text.en) {
  return `data:text/html;charset=utf-8,${encodeURIComponent(
    exportHtml(jobs, title, t)
  )}`;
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

  const users: any[] = await User.find({})
    .sort({ createdAt: -1 })
    .select("_id name email image role department degree graduatedYear experiences")
    .lean();

  const normalUsers = users.filter((user) => user.role !== "admin");

  const jobs: JobItem[] = normalUsers.flatMap((user) =>
    Array.isArray(user.experiences)
      ? user.experiences
          .filter(
            (job: Experience) =>
              job.company ||
              job.position ||
              job.employmentType ||
              job.location ||
              job.salary ||
              job.email ||
              job.phone ||
              job.website
          )
          .map((job: Experience) => ({
            ...job,
            userId: String(user._id),
            userName: user.name || t.unknownAlumni,
            userEmail: user.email || "",
            userImage: user.image || "",
            userDepartment: user.degree || user.department || "",
            userGraduatedYear: user.graduatedYear || null,
          }))
      : []
  );

  const companyOptions = Array.from(
    new Set(jobs.map((job) => cleanText(job.company)).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b));

  const locationOptions = Array.from(
    new Set(jobs.map((job) => cleanText(job.location)).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b));

  const typeOptions = Array.from(
    new Set(jobs.map((job) => cleanText(job.employmentType)).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b));

  const filteredJobs = jobs.filter((job) => {
    const status = job.isCurrent ? "current" : "past";

    const searchable = [
      job.position,
      job.company,
      job.employmentType,
      job.location,
      job.salary,
      job.email,
      job.phone,
      job.userName,
      job.userEmail,
      job.userDepartment,
    ]
      .map((value) => cleanText(value).toLowerCase())
      .join(" ");

    return (
      (!q || searchable.includes(q)) &&
      (!selectedCompany || job.company === selectedCompany) &&
      (!selectedLocation || job.location === selectedLocation) &&
      (!selectedType || job.employmentType === selectedType) &&
      (!selectedStatus || status === selectedStatus)
    );
  });

  const currentCount = filteredJobs.filter((job) => job.isCurrent).length;
  const pastCount = filteredJobs.length - currentCount;
  const companyCount = new Set(filteredJobs.map((job) => job.company).filter(Boolean)).size;

  const excelHref = csvDataUrl(filteredJobs, t.exportTitle, t);
  const wordHref = wordDataUrl(filteredJobs, t.exportTitle, t);
  const webHref = htmlDataUrl(filteredJobs, t.exportTitle, t);

  return (
    <main className="min-h-screen bg-[#eef2f7] text-slate-950 dark:bg-slate-950 dark:text-white">
      <div className="flex min-h-screen">
        <AdminSidebar active="jobs" lang={lang} />

        <section className="min-w-0 flex-1 px-4 pb-8 pt-20 sm:px-6 lg:px-8 lg:pt-8">
          <div className="mx-auto max-w-7xl space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title={t.totalJobs}
                value={filteredJobs.length}
                icon={<Briefcase />}
              />
              <StatCard
                title={t.currentJobs}
                value={currentCount}
                icon={<Building2 />}
              />
              <StatCard
                title={t.pastJobs}
                value={pastCount}
                icon={<Printer />}
              />
              <StatCard
                title={t.companies}
                value={companyCount}
                icon={<FileSpreadsheet />}
              />
            </div>

            <div className="sticky top-3 z-30 rounded-[30px] border border-slate-200 bg-white/95 p-5 shadow-lg shadow-slate-200/60 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/95 dark:shadow-black/20">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                <div>
                  <h1 className="text-2xl font-black sm:text-3xl">
                    {t.title}
                  </h1>
                  <p className="mt-1 text-sm font-semibold text-slate-400">
                    {t.subtitle}
                  </p>
                </div>

                <div className="group relative inline-flex self-start xl:self-auto">
                  <div className="inline-flex rounded-2xl shadow-lg shadow-slate-900/20">
                    <a
                      href={excelHref}
                      download="jobs.csv"
                      className="inline-flex items-center gap-2 rounded-l-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white transition hover:bg-indigo-600 dark:bg-white dark:text-slate-950 dark:hover:bg-indigo-100"
                    >
                      <Download size={16} />
                      {t.export}
                    </a>

                    <button
                      type="button"
                      className="rounded-r-2xl border-l border-white/15 bg-slate-950 px-3 py-3 text-sm font-black text-white transition hover:bg-indigo-600 dark:border-slate-300 dark:bg-white dark:text-slate-950 dark:hover:bg-indigo-100"
                    >
                      ▾
                    </button>
                  </div>

                  <div className="invisible absolute right-0 top-full z-40 mt-2 w-56 translate-y-1 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 opacity-0 shadow-2xl shadow-slate-300/60 transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 dark:border-slate-800 dark:bg-slate-950">
                    <ExportItem
                      href={excelHref}
                      fileName="jobs.csv"
                      icon={<FileSpreadsheet size={16} />}
                      text={t.excel}
                    />
                    <ExportItem
                      href={wordHref}
                      fileName="jobs.doc"
                      icon={<FileText size={16} />}
                      text={t.word}
                    />
                    <ExportItem
                      href={webHref}
                      fileName="jobs.html"
                      icon={<Printer size={16} />}
                      text={t.web}
                    />
                  </div>
                </div>
              </div>

              <form className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_1fr_1fr_auto]">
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

                <SelectBox name="company" defaultValue={selectedCompany}>
                  <option value="">{t.allCompanies}</option>
                  {companyOptions.map((company) => (
                    <option key={company} value={company}>
                      {company}
                    </option>
                  ))}
                </SelectBox>

                <SelectBox name="location" defaultValue={selectedLocation}>
                  <option value="">{t.allLocations}</option>
                  {locationOptions.map((location) => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </SelectBox>

                <SelectBox name="type" defaultValue={selectedType}>
                  <option value="">{t.allTypes}</option>
                  {typeOptions.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </SelectBox>

                <SelectBox name="status" defaultValue={selectedStatus}>
                  <option value="">{t.allStatus}</option>
                  <option value="current">{t.current}</option>
                  <option value="past">{t.past}</option>
                </SelectBox>

                <button className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white hover:bg-indigo-600 dark:bg-white dark:text-slate-950 md:col-span-2 xl:col-span-1">
                  {t.filter}
                </button>
              </form>
            </div>

            <div className="hidden overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 lg:block">
              <div className="w-full overflow-x-auto">
                <table className="min-w-[1150px]">
                  <thead className="bg-slate-50 dark:bg-slate-950">
                    <tr>
                      <TableHead>{t.job}</TableHead>
                      <TableHead>{t.company}</TableHead>
                      <TableHead>{t.type}</TableHead>
                      <TableHead>{t.location}</TableHead>
                      <TableHead>{t.salary}</TableHead>
                      <TableHead>{t.duration}</TableHead>
                      <TableHead>{t.alumni}</TableHead>
                      <TableHead>{t.status}</TableHead>
                      <TableHead align="right">{t.actions}</TableHead>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredJobs.map((job, index) => (
                      <tr
                        key={`${job.userId}-${index}`}
                        className="border-t border-slate-100 transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-950"
                      >
                        <td className="px-6 py-4">
                          <h3 className="line-clamp-1 text-sm font-black">
                            {job.position || t.positionNotProvided}
                          </h3>
                          <p className="mt-1 line-clamp-1 text-xs font-bold text-slate-400">
                            {job.description || job.website || t.notAvailable}
                          </p>
                        </td>

                        <td className="px-6 py-4">
                          <Badge>{job.company || t.companyNotProvided}</Badge>
                        </td>

                        <td className="px-6 py-4">
                          <Badge>{job.employmentType || t.notAvailable}</Badge>
                        </td>

                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1.5 text-sm font-black text-slate-600 dark:text-slate-300">
                            <MapPin size={14} />
                            {job.location || t.notAvailable}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-sm font-black">
                          {job.salary || t.notAvailable}
                        </td>

                        <td className="px-6 py-4 text-sm font-black">
                          {getDuration(job, t)}
                        </td>

                        <td className="px-6 py-4">
                          <UserCell job={job} t={t} />
                        </td>

                        <td className="px-6 py-4">
                          <StatusBadge current={Boolean(job.isCurrent)} t={t} />
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex justify-end">
                            <Link
                              href={`/admin/users/${job.userId}?lang=${lang}`}
                              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-black text-white hover:bg-indigo-700"
                            >
                              <Eye size={14} />
                              {t.view}
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredJobs.length === 0 && <EmptyJobs t={t} />}
            </div>

            <div className="grid gap-3 lg:hidden">
              {filteredJobs.map((job, index) => (
                <article
                  key={`${job.userId}-mobile-${index}`}
                  className="rounded-[26px] border border-slate-200 bg-white p-4 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="line-clamp-1 text-base font-black">
                        {job.position || t.positionNotProvided}
                      </h3>
                      <p className="mt-1 text-xs font-bold text-slate-400">
                        {job.company || t.companyNotProvided}
                      </p>
                    </div>

                    <StatusBadge current={Boolean(job.isCurrent)} t={t} />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <MiniInfo label={t.type} value={job.employmentType || t.notAvailable} />
                    <MiniInfo label={t.location} value={job.location || t.notAvailable} />
                    <MiniInfo label={t.salary} value={job.salary || t.notAvailable} />
                    <MiniInfo label={t.duration} value={getDuration(job, t)} />
                  </div>

                  <div className="mt-4 rounded-2xl bg-slate-50 p-3 dark:bg-slate-950">
                    <UserCell job={job} t={t} />
                  </div>

                  <Link
                    href={`/admin/users/${job.userId}?lang=${lang}`}
                    className="mt-4 flex h-11 items-center justify-center gap-2 rounded-2xl bg-indigo-600 text-sm font-black text-white"
                  >
                    <Eye size={15} />
                    {t.view}
                  </Link>
                </article>
              ))}

              {filteredJobs.length === 0 && <EmptyJobs t={t} />}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function SelectBox({
  name,
  defaultValue,
  children,
}: {
  name: string;
  defaultValue: string;
  children: React.ReactNode;
}) {
  return (
    <select
      name={name}
      defaultValue={defaultValue}
      className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
    >
      {children}
    </select>
  );
}

function ExportItem({
  href,
  fileName,
  icon,
  text,
}: {
  href: string;
  fileName: string;
  icon: React.ReactNode;
  text: string;
}) {
  return (
    <a
      href={href}
      download={fileName}
      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-black text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
    >
      {icon}
      {text}
    </a>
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
    <div className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-widest text-slate-400">
            {title}
          </p>
          <h2 className="mt-3 text-3xl font-black">{value}</h2>
        </div>

        <div className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300 [&_svg]:h-6 [&_svg]:w-6">
          {icon}
        </div>
      </div>
    </div>
  );
}

function TableHead({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "center" | "right";
}) {
  return (
    <th
      className={`px-6 py-4 ${
        align === "right"
          ? "text-right"
          : align === "center"
          ? "text-center"
          : "text-left"
      } text-xs font-black uppercase tracking-widest text-slate-400`}
    >
      {children}
    </th>
  );
}

function UserCell({ job, t }: { job: JobItem; t: typeof text.en }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Image
        src={job.userImage || "/avatar.png"}
        alt={job.userName || t.unknownAlumni}
        width={42}
        height={42}
        className="h-10 w-10 rounded-2xl object-cover"
      />

      <div className="min-w-0">
        <h4 className="line-clamp-1 text-sm font-black">
          {job.userName || t.unknownAlumni}
        </h4>

        <p className="line-clamp-1 text-xs font-bold text-slate-400">
          {job.userDepartment || "Alumni"}
          {job.userGraduatedYear ? ` • ${job.userGraduatedYear}` : ""}
        </p>
      </div>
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
      className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-black ${
        current
          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
          : "bg-slate-100 text-slate-600 dark:bg-slate-950 dark:text-slate-300"
      }`}
    >
      {current ? t.current : t.past}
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
      <p className="mt-1 line-clamp-2 text-sm font-black">{value}</p>
    </div>
  );
}

function EmptyJobs({ t }: { t: typeof text.en }) {
  return (
    <div className="p-10 text-center">
      <Briefcase className="mx-auto h-10 w-10 text-slate-400" />
      <h2 className="mt-4 text-xl font-black">{t.noJobs}</h2>
      <p className="mt-1 text-sm font-bold text-slate-400">{t.noJobsText}</p>
    </div>
  );
}