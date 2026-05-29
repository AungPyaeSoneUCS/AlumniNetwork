// file: app/admin/jobs/page.tsx

import type React from "react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Briefcase,
  Building,
  Calendar,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Newspaper,
  Phone,
  Printer,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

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

    title: "အလုပ်အကိုင်များ စီမံရန်",
    subtitle:
      "Alumni profile experience data မှ အလုပ်အကိုင်အချက်အလက်များကို table ဖြင့် ပြထားသည်။",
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

function getDuration(job: Experience, t: typeof text.en) {
  const start = cleanText(job.startDate) || t.notAvailable;
  const end = job.isCurrent ? t.current : cleanText(job.endDate) || t.notAvailable;

  return `${start} - ${end}`;
}

function csvDataUrl(jobs: JobItem[], title: string, t: typeof text.en) {
  const rows = [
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

  const csv = rows
    .map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");

  return `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;
}

function wordDataUrl(jobs: JobItem[], title: string, t: typeof text.en) {
  const rows = jobs
    .map(
      (job) => `
        <tr>
          <td>${job.position || t.positionNotProvided}</td>
          <td>${job.company || t.companyNotProvided}</td>
          <td>${job.employmentType || t.notAvailable}</td>
          <td>${job.location || t.notAvailable}</td>
          <td>${job.salary || t.notAvailable}</td>
          <td>${job.email || job.phone || t.notAvailable}</td>
          <td>${getDuration(job, t)}</td>
          <td>${job.userName}</td>
          <td>${job.isCurrent ? t.current : t.past}</td>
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
            <th>${t.type}</th>
            <th>${t.location}</th>
            <th>${t.salary}</th>
            <th>${t.contact}</th>
            <th>${t.duration}</th>
            <th>${t.alumni}</th>
            <th>${t.status}</th>
          </tr>
          ${rows}
        </table>
      </body>
    </html>
  `;

  return `data:application/msword;charset=utf-8,${encodeURIComponent(html)}`;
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
    .select("_id name email image department degree graduatedYear experiences")
    .lean();

  const jobs: JobItem[] = users.flatMap((user) =>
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

  const excelHref = csvDataUrl(filteredJobs, t.exportTitle, t);
  const wordHref = wordDataUrl(filteredJobs, t.exportTitle, t);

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
              <SideLink href="/admin/dashboard" icon={<LayoutDashboard />} text={t.dashboard} />
              <SideLink href={`/admin/users?lang=${lang}`} icon={<Users />} text={t.usersAnalytics} />
              <SideLink href={`/admin/manage-users?lang=${lang}`} icon={<UserCheck />} text={t.manageUsers} />
              <SideLink href={`/admin/jobs?lang=${lang}`} icon={<Briefcase />} text={t.jobs} active />
              <SideLink href="/admin/posts" icon={<Newspaper />} text={t.posts} />
              <SideLink href="/admin/register-users" icon={<FileSpreadsheet />} text={t.registerData} />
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
                <h1 className="text-3xl font-black">{t.title}</h1>
                <p className="mt-1 text-sm font-semibold text-slate-400">
                  {t.subtitle}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <a href={excelHref} download="jobs.csv" className="inline-flex items-center gap-2 rounded-2xl bg-green-600 px-4 py-2 text-xs font-black text-white hover:bg-green-700">
                  <FileSpreadsheet size={15} />
                  {t.excel}
                </a>

                <a href={wordHref} download="jobs.doc" className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2 text-xs font-black text-white hover:bg-blue-700">
                  <FileText size={15} />
                  {t.word}
                </a>

                <a href={wordHref} download="jobs.html" className="inline-flex items-center gap-2 rounded-2xl bg-red-600 px-4 py-2 text-xs font-black text-white hover:bg-red-700">
                  <Printer size={15} />
                  {t.pdf}
                </a>

                <a href={excelHref} download="jobs.csv" className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-4 py-2 text-xs font-black text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950">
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

              <select name="company" defaultValue={selectedCompany} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none dark:border-slate-800 dark:bg-slate-950">
                <option value="">{t.allCompanies}</option>
                {companyOptions.map((company) => (
                  <option key={company} value={company}>{company}</option>
                ))}
              </select>

              <select name="location" defaultValue={selectedLocation} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none dark:border-slate-800 dark:bg-slate-950">
                <option value="">{t.allLocations}</option>
                {locationOptions.map((location) => (
                  <option key={location} value={location}>{location}</option>
                ))}
              </select>

              <select name="type" defaultValue={selectedType} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none dark:border-slate-800 dark:bg-slate-950">
                <option value="">{t.allTypes}</option>
                {typeOptions.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>

              <select name="status" defaultValue={selectedStatus} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none dark:border-slate-800 dark:bg-slate-950">
                <option value="">{t.allStatus}</option>
                <option value="current">{t.current}</option>
                <option value="past">{t.past}</option>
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
                          href={`/admin/users/${job.userId}`}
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

            {filteredJobs.length === 0 && <EmptyJobs t={t} />}
          </div>

          <div className="grid gap-3 lg:hidden">
            {filteredJobs.map((job, index) => (
              <article
                key={`${job.userId}-${index}`}
                className="rounded-[26px] border border-slate-200 bg-white p-4 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900"
              >
                <h3 className="text-base font-black">
                  {job.position || t.positionNotProvided}
                </h3>
                <p className="mt-1 text-sm font-bold text-slate-400">
                  {job.company || t.companyNotProvided}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <MiniInfo label={t.type} value={job.employmentType || t.notAvailable} />
                  <MiniInfo label={t.location} value={job.location || t.notAvailable} />
                  <MiniInfo label={t.salary} value={job.salary || t.notAvailable} />
                  <MiniInfo label={t.duration} value={getDuration(job, t)} />
                  <MiniInfo label={t.contact} value={job.email || job.phone || t.notAvailable} />
                  <MiniInfo label={t.status} value={job.isCurrent ? t.current : t.past} />
                </div>

                <div className="mt-4 rounded-2xl bg-slate-50 p-3 dark:bg-slate-950">
                  <UserCell job={job} t={t} />
                </div>

                <Link
                  href={`/admin/users/${job.userId}`}
                  className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-black text-white"
                >
                  <Eye size={14} />
                  {t.view}
                </Link>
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

function UserCell({ job, t }: { job: JobItem; t: typeof text.en }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Image
        src={job.userImage || "/avatar.png"}
        alt={job.userName}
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
      <p className="mt-1 break-words text-sm font-black">{value}</p>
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