// file: app/admin/users/page.tsx

import type React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Briefcase,
  Download,
  FileSpreadsheet,
  FileText,
  LayoutDashboard,
  LogOut,
  Newspaper,
  Printer,
  ShieldCheck,
  Users,
} from "lucide-react";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

type GraphItem = {
  label: string;
  value: number;
};

type SalaryItem = {
  position: string;
  minSalary: number;
  maxSalary: number;
};

type EmploymentItem = {
  year: string;
  totalPercent: number;
  employedPercent: number;
  unemployedPercent: number;
  totalCount: number;
  employedCount: number;
  unemployedCount: number;
};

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

    graduatedYearCount: "Graduated Year Count",
    salaryRangeByPosition: "Salary Range by Position",
    graduateJobStatus: "Graduate Students Job Status",
    subtitleYear: "Only normal users are counted. Admin accounts are excluded.",
    subtitleSalary: "Salary range is split into min and max vertical bars.",
    subtitleJob: "Shows graduates who have jobs or do not have jobs within selected years.",

    anyDegree: "Any Degree",
    anyExperience: "Any Experience",
    startYear: "Start Year",
    endYear: "End Year",
    apply: "Apply",

    count: "Count",
    graduatedYear: "Graduated Year",
    salary: "Salary",
    position: "Position",
    min: "Min",
    max: "Max",

    totalGraduate: "Graduates %",
    employed: "Have Job %",
    unemployed: "No Job %",

    noYear: "No graduated year data found.",
    noSalary: "No salary and position data found.",
    noJob: "No employment data found.",

    excel: "Excel",
    word: "Word",
    pdf: "PDF",
    export: "Export",
  },
  mm: {
    admin: "အက်မင်",
    alumniPanel: "Alumni Panel",
    dashboard: "Dashboard",
    usersAnalytics: "Users Analytics",
    manageUsers: "Manage Users",
    jobs: "Jobs",
    posts: "Posts",
    registerData: "Register Data",
    logout: "Logout",
    english: "English",
    myanmar: "မြန်မာ",

    graduatedYearCount: "ဘွဲ့ရခုနှစ်အလိုက် အရေအတွက်",
    salaryRangeByPosition: "ရာထူးအလိုက် လစာအပိုင်းအခြား",
    graduateJobStatus: "ဘွဲ့ရကျောင်းသားများ အလုပ်အကိုင် အခြေအနေ",
    subtitleYear: "Admin မဟုတ်သော user များကိုသာ ထည့်တွက်ထားသည်။",
    subtitleSalary: "အနိမ့်ဆုံးလစာနှင့် အမြင့်ဆုံးလစာကို graph ဖြင့် ပြထားသည်။",
    subtitleJob: "ရွေးချယ်ထားသော ခုနှစ်အတွင်း အလုပ်ရှိ / အလုပ်မရှိ အခြေအနေကို ပြသည်။",

    anyDegree: "Degree အားလုံး",
    anyExperience: "Experience အားလုံး",
    startYear: "စတင်ခုနှစ်",
    endYear: "ဆုံးခုနှစ်",
    apply: "ရှာမည်",

    count: "အရေအတွက်",
    graduatedYear: "ဘွဲ့ရခုနှစ်",
    salary: "လစာ",
    position: "ရာထူး",
    min: "အနိမ့်",
    max: "အမြင့်",

    totalGraduate: "ဘွဲ့ရပြီး %",
    employed: "အလုပ်အကိုင်ရှိ %",
    unemployed: "အလုပ်အကိုင်မရှိ %",

    noYear: "ဘွဲ့ရခုနှစ်ဒေတာ မတွေ့ပါ။",
    noSalary: "လစာနှင့် ရာထူးဒေတာ မတွေ့ပါ။",
    noJob: "အလုပ်အကိုင်ဒေတာ မတွေ့ပါ။",

    excel: "Excel",
    word: "Word",
    pdf: "PDF",
    export: "Export",
  },
};

function cleanText(value: any) {
  return typeof value === "string" ? value.trim() : "";
}

function getDegree(user: any) {
  return cleanText(user?.degree || user?.department) || "Unknown";
}

function getGraduatedYear(user: any) {
  if (user?.graduatedYear) return String(user.graduatedYear);
  return "Unknown";
}

function hasJob(user: any) {
  if (!Array.isArray(user?.experiences)) return false;

  return user.experiences.some((exp: any) =>
    cleanText(
      exp?.position ||
        exp?.title ||
        exp?.employmentType ||
        exp?.company ||
        exp?.organization
    )
  );
}

function isYearInRange(year: string, startYear: string, endYear: string) {
  if (year === "Unknown") return false;

  const current = Number(year);
  const start = Number(startYear);
  const end = Number(endYear);

  if (!Number.isFinite(current)) return false;
  if (startYear && Number.isFinite(start) && current < start) return false;
  if (endYear && Number.isFinite(end) && current > end) return false;

  return true;
}

function parseSalaryRange(value: any): { minSalary: number; maxSalary: number } {
  if (typeof value === "number") {
    return { minSalary: value, maxSalary: value };
  }

  const textValue = cleanText(value);
  if (!textValue) return { minSalary: 0, maxSalary: 0 };

  const numbers =
    textValue
      .match(/\d[\d,]*/g)
      ?.map((num) => Number(num.replace(/,/g, "")))
      .filter((num) => Number.isFinite(num) && num > 0) || [];

  if (numbers.length === 0) return { minSalary: 0, maxSalary: 0 };
  if (numbers.length === 1) return { minSalary: numbers[0], maxSalary: numbers[0] };

  return {
    minSalary: Math.min(...numbers),
    maxSalary: Math.max(...numbers),
  };
}

function csvDataUrl(
  items: GraphItem[] | SalaryItem[] | EmploymentItem[],
  title: string,
  t: typeof text.en
) {
  let rows: string[][] = [["Title", title], []];

  if (items.length > 0 && "position" in items[0]) {
    rows = [
      ...rows,
      [t.position, "Min Salary", "Max Salary"],
      ...(items as SalaryItem[]).map((item) => [
        item.position,
        String(item.minSalary),
        String(item.maxSalary),
      ]),
    ];
  } else if (items.length > 0 && "employedPercent" in items[0]) {
    rows = [
      ...rows,
      [
        t.graduatedYear,
        t.totalGraduate,
        t.employed,
        t.unemployed,
        "Total Count",
        "Employed Count",
        "Unemployed Count",
      ],
      ...(items as EmploymentItem[]).map((item) => [
        item.year,
        String(item.totalPercent),
        String(item.employedPercent),
        String(item.unemployedPercent),
        String(item.totalCount),
        String(item.employedCount),
        String(item.unemployedCount),
      ]),
    ];
  } else {
    rows = [
      ...rows,
      [t.graduatedYear, t.count],
      ...(items as GraphItem[]).map((item) => [item.label, String(item.value)]),
    ];
  }

  const csv = rows
    .map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");

  return `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;
}

function wordDataUrl(
  items: GraphItem[] | SalaryItem[] | EmploymentItem[],
  title: string,
  t: typeof text.en
) {
  let head = "";
  let rows = "";

  if (items.length > 0 && "position" in items[0]) {
    head = `<tr><th>${t.position}</th><th>Min Salary</th><th>Max Salary</th></tr>`;
    rows = (items as SalaryItem[])
      .map(
        (item) =>
          `<tr><td>${item.position}</td><td>${item.minSalary}</td><td>${item.maxSalary}</td></tr>`
      )
      .join("");
  } else if (items.length > 0 && "employedPercent" in items[0]) {
    head = `<tr><th>${t.graduatedYear}</th><th>${t.totalGraduate}</th><th>${t.employed}</th><th>${t.unemployed}</th><th>Total Count</th><th>Employed Count</th><th>Unemployed Count</th></tr>`;
    rows = (items as EmploymentItem[])
      .map(
        (item) =>
          `<tr><td>${item.year}</td><td>${item.totalPercent}%</td><td>${item.employedPercent}%</td><td>${item.unemployedPercent}%</td><td>${item.totalCount}</td><td>${item.employedCount}</td><td>${item.unemployedCount}</td></tr>`
      )
      .join("");
  } else {
    head = `<tr><th>${t.graduatedYear}</th><th>${t.count}</th></tr>`;
    rows = (items as GraphItem[])
      .map((item) => `<tr><td>${item.label}</td><td>${item.value}</td></tr>`)
      .join("");
  }

  const html = `
    <html>
      <head><meta charset="utf-8" /></head>
      <body>
        <h1>${title}</h1>
        <table border="1" cellspacing="0" cellpadding="8">
          ${head}
          ${rows}
        </table>
      </body>
    </html>
  `;

  return `data:application/msword;charset=utf-8,${encodeURIComponent(html)}`;
}

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams?:
    | Promise<{
        degree?: string;
        experience?: string;
        jobStartYear?: string;
        jobEndYear?: string;
        lang?: Lang;
      }>
    | {
        degree?: string;
        experience?: string;
        jobStartYear?: string;
        jobEndYear?: string;
        lang?: Lang;
      };
}) {
  const resolvedSearchParams = await Promise.resolve(searchParams || {});

  const selectedDegree = cleanText(resolvedSearchParams.degree);
  const selectedExperience = cleanText(resolvedSearchParams.experience);
  const selectedJobStartYear = cleanText(resolvedSearchParams.jobStartYear);
  const selectedJobEndYear = cleanText(resolvedSearchParams.jobEndYear);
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
    .select("_id name email role degree department graduatedYear experiences createdAt")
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
    new Set(users.map((user) => getGraduatedYear(user)).filter((year) => year !== "Unknown"))
  ).sort((a, b) => Number(a) - Number(b));

  const degreeGraphUsers = selectedDegree
    ? users.filter((user) => getDegree(user) === selectedDegree)
    : users;

  const yearMap = new Map<string, number>();

  degreeGraphUsers.forEach((user) => {
    const year = getGraduatedYear(user);
    yearMap.set(year, (yearMap.get(year) || 0) + 1);
  });

  const graduatedYearGraph = Array.from(yearMap.entries())
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => {
      if (a.label === "Unknown") return 1;
      if (b.label === "Unknown") return -1;
      return Number(a.label) - Number(b.label);
    });

  const experienceOptionsSet = new Set<string>();
  const salaryMap = new Map<string, { minSalary: number; maxSalary: number }>();

  users.forEach((user) => {
    if (!Array.isArray(user.experiences)) return;

    user.experiences.forEach((exp: any) => {
      const position =
        cleanText(exp?.position || exp?.title || exp?.employmentType) || "Unknown";

      const { minSalary, maxSalary } = parseSalaryRange(exp?.salary);

      if (!position || position === "Unknown" || maxSalary <= 0) return;

      experienceOptionsSet.add(position);

      if (selectedExperience && position !== selectedExperience) return;

      const old = salaryMap.get(position);

      salaryMap.set(position, {
        minSalary: old ? Math.min(old.minSalary, minSalary) : minSalary,
        maxSalary: old ? Math.max(old.maxSalary, maxSalary) : maxSalary,
      });
    });
  });

  const salaryItems: SalaryItem[] = Array.from(salaryMap.entries())
    .map(([position, data]) => ({
      position,
      minSalary: data.minSalary,
      maxSalary: data.maxSalary,
    }))
    .sort((a, b) => b.maxSalary - a.maxSalary || a.position.localeCompare(b.position))
    .slice(0, 8);

  const experienceOptions = Array.from(experienceOptionsSet).sort((a, b) =>
    a.localeCompare(b)
  );

  const jobGraphUsers = users.filter((user) => {
    const year = getGraduatedYear(user);

    if (selectedJobStartYear || selectedJobEndYear) {
      return isYearInRange(year, selectedJobStartYear, selectedJobEndYear);
    }

    return year !== "Unknown";
  });

  const jobMap = new Map<string, { total: number; employed: number }>();

  jobGraphUsers.forEach((user) => {
    const year = getGraduatedYear(user);
    const old = jobMap.get(year) || { total: 0, employed: 0 };

    old.total += 1;
    if (hasJob(user)) old.employed += 1;

    jobMap.set(year, old);
  });

  const employmentItems: EmploymentItem[] = Array.from(jobMap.entries())
    .map(([year, data]) => {
      const employedPercent = Math.round((data.employed / Math.max(data.total, 1)) * 100);
      const unemployedPercent = 100 - employedPercent;

      return {
        year,
        totalPercent: 100,
        employedPercent,
        unemployedPercent,
        totalCount: data.total,
        employedCount: data.employed,
        unemployedCount: data.total - data.employed,
      };
    })
    .sort((a, b) => Number(a.year) - Number(b.year));

  const yearTitle = selectedDegree
    ? `${selectedDegree} ${t.graduatedYearCount}`
    : t.graduatedYearCount;

  const salaryTitle = selectedExperience
    ? `${selectedExperience} ${t.salaryRangeByPosition}`
    : t.salaryRangeByPosition;

  const jobTitle = t.graduateJobStatus;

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
              <SideLink href={`/admin/users?lang=${lang}`} icon={<Users />} text={t.usersAnalytics} active />
              <SideLink href="/admin/manage-users" icon={<Users />} text={t.manageUsers} />
              <SideLink href="/admin/jobs" icon={<Briefcase />} text={t.jobs} />
              <SideLink href="/admin/posts" icon={<Newspaper />} text={t.posts} />
              <SideLink href="/admin/register-users" icon={<FileSpreadsheet />} text={t.registerData} />
            </nav>

            <div className="mt-6 rounded-[22px] border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-950">
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/admin/users?lang=en"
                  className={`rounded-2xl px-3 py-2 text-center text-xs font-black transition ${
                    lang === "en"
                      ? "bg-indigo-600 text-white"
                      : "text-slate-500 hover:bg-white dark:hover:bg-slate-900"
                  }`}
                >
                  {t.english}
                </Link>

                <Link
                  href="/admin/users?lang=mm"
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
          <div className="grid gap-5 xl:grid-cols-2">
            <VerticalGraphCard
              title={yearTitle}
              subtitle={t.subtitleYear}
              items={graduatedYearGraph}
              barClassName="bg-gradient-to-t from-indigo-600 via-violet-500 to-fuchsia-400"
              emptyText={t.noYear}
              axisY={t.count}
              axisX={t.graduatedYear}
              excelHref={csvDataUrl(graduatedYearGraph, yearTitle, t)}
              wordHref={wordDataUrl(graduatedYearGraph, yearTitle, t)}
              pdfTitle={yearTitle}
              t={t}
              selectBox={
                <form className="flex items-center gap-2">
                  <input type="hidden" name="lang" value={lang} />
                  <select
                    name="degree"
                    defaultValue={selectedDegree}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none dark:border-slate-800 dark:bg-slate-950"
                  >
                    <option value="">{t.anyDegree}</option>
                    {degreeOptions.map((degree) => (
                      <option key={degree} value={degree}>
                        {degree}
                      </option>
                    ))}
                  </select>

                  <button className="rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-black text-white hover:bg-indigo-700">
                    {t.apply}
                  </button>
                </form>
              }
            />

            <SalaryGraphCard
              title={salaryTitle}
              subtitle={t.subtitleSalary}
              items={salaryItems}
              emptyText={t.noSalary}
              excelHref={csvDataUrl(salaryItems, salaryTitle, t)}
              wordHref={wordDataUrl(salaryItems, salaryTitle, t)}
              pdfTitle={salaryTitle}
              t={t}
              selectBox={
                <form className="flex items-center gap-2">
                  <input type="hidden" name="lang" value={lang} />
                  <select
                    name="experience"
                    defaultValue={selectedExperience}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none dark:border-slate-800 dark:bg-slate-950"
                  >
                    <option value="">{t.anyExperience}</option>
                    {experienceOptions.map((position) => (
                      <option key={position} value={position}>
                        {position}
                      </option>
                    ))}
                  </select>

                  <button className="rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-black text-white hover:bg-emerald-700">
                    {t.apply}
                  </button>
                </form>
              }
            />

            <div className="xl:col-span-2">
              <EmploymentGraphCard
                title={jobTitle}
                subtitle={t.subtitleJob}
                items={employmentItems}
                emptyText={t.noJob}
                excelHref={csvDataUrl(employmentItems, jobTitle, t)}
                wordHref={wordDataUrl(employmentItems, jobTitle, t)}
                pdfTitle={jobTitle}
                t={t}
                selectBox={
                  <form className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                    <input type="hidden" name="lang" value={lang} />

                    <select
                      name="jobStartYear"
                      defaultValue={selectedJobStartYear}
                      className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none dark:border-slate-800 dark:bg-slate-950"
                    >
                      <option value="">{t.startYear}</option>
                      {yearOptions.map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                    </select>

                    <select
                      name="jobEndYear"
                      defaultValue={selectedJobEndYear}
                      className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none dark:border-slate-800 dark:bg-slate-950"
                    >
                      <option value="">{t.endYear}</option>
                      {yearOptions.map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                    </select>

                    <button className="rounded-2xl bg-sky-600 px-5 py-3 text-sm font-black text-white hover:bg-sky-700">
                      {t.apply}
                    </button>
                  </form>
                }
              />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function VerticalGraphCard({
  title,
  subtitle,
  items,
  barClassName,
  emptyText,
  selectBox,
  excelHref,
  wordHref,
  pdfTitle,
  axisY,
  axisX,
  t,
}: {
  title: string;
  subtitle: string;
  items: GraphItem[];
  barClassName: string;
  emptyText: string;
  selectBox: React.ReactNode;
  excelHref: string;
  wordHref: string;
  pdfTitle: string;
  axisY: string;
  axisX: string;
  t: typeof text.en;
}) {
  const maxValue = Math.max(...items.map((item) => item.value), 1);

  return (
    <section className="rounded-[30px] border border-slate-200 bg-white p-4 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20 sm:p-5">
      <GraphHeader title={title} subtitle={subtitle} selectBox={selectBox} excelHref={excelHref} wordHref={wordHref} pdfTitle={pdfTitle} t={t} />

      {items.length === 0 ? (
        <EmptyGraph text={emptyText} />
      ) : (
        <div className="overflow-x-auto">
          <div className="relative min-w-[500px]">
            <p className="absolute left-0 top-24 -rotate-90 text-[9px] font-black text-slate-500 dark:text-slate-400">
              {axisY}
            </p>

            <div className="ml-7 flex h-[300px] items-end gap-3 border-b-4 border-l-4 border-red-500 pb-7 pl-4 dark:border-red-400">
              {items.map((item) => (
                <VerticalBar key={item.label} label={item.label} value={item.value} max={maxValue} barClassName={barClassName} />
              ))}
            </div>

            <p className="mt-2 text-center text-[9px] font-black text-slate-500 dark:text-slate-400">
              {axisX}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

function SalaryGraphCard({
  title,
  subtitle,
  items,
  emptyText,
  selectBox,
  excelHref,
  wordHref,
  pdfTitle,
  t,
}: {
  title: string;
  subtitle: string;
  items: SalaryItem[];
  emptyText: string;
  selectBox: React.ReactNode;
  excelHref: string;
  wordHref: string;
  pdfTitle: string;
  t: typeof text.en;
}) {
  const maxValue = Math.max(...items.map((item) => item.maxSalary), 1);

  return (
    <section className="rounded-[30px] border border-slate-200 bg-white p-4 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20 sm:p-5">
      <GraphHeader title={title} subtitle={subtitle} selectBox={selectBox} excelHref={excelHref} wordHref={wordHref} pdfTitle={pdfTitle} t={t} />

      {items.length === 0 ? (
        <EmptyGraph text={emptyText} />
      ) : (
        <div className="overflow-x-auto">
          <div className="relative min-w-[560px]">
            <p className="absolute left-0 top-24 -rotate-90 text-[9px] font-black text-slate-500 dark:text-slate-400">
              {t.salary}
            </p>

            <div className="ml-7 flex h-[300px] items-end gap-4 border-b-4 border-l-4 border-red-500 pb-7 pl-4 dark:border-red-400">
              {items.map((item) => (
                <div key={item.position} className="flex min-w-[78px] flex-1 flex-col items-center text-center">
                  <div className="flex h-[225px] items-end gap-1.5">
                    <SalaryBar value={item.minSalary} max={maxValue} label={t.min} className="bg-gradient-to-t from-sky-600 via-cyan-500 to-sky-300" />
                    <SalaryBar value={item.maxSalary} max={maxValue} label={t.max} className="bg-gradient-to-t from-emerald-600 via-green-500 to-lime-300" />
                  </div>

                  <p title={item.position} className="mt-2 line-clamp-2 max-w-[80px] text-[9px] font-black leading-3 text-slate-600 dark:text-slate-300">
                    {item.position}
                  </p>
                </div>
              ))}
            </div>

            <p className="mt-2 text-center text-[9px] font-black text-slate-500 dark:text-slate-400">
              {t.position}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

function EmploymentGraphCard({
  title,
  subtitle,
  items,
  emptyText,
  selectBox,
  excelHref,
  wordHref,
  pdfTitle,
  t,
}: {
  title: string;
  subtitle: string;
  items: EmploymentItem[];
  emptyText: string;
  selectBox: React.ReactNode;
  excelHref: string;
  wordHref: string;
  pdfTitle: string;
  t: typeof text.en;
}) {
  return (
    <section className="rounded-[30px] border border-slate-200 bg-white p-4 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20 sm:p-5">
      <GraphHeader title={title} subtitle={subtitle} selectBox={selectBox} excelHref={excelHref} wordHref={wordHref} pdfTitle={pdfTitle} t={t} />

      {items.length === 0 ? (
        <EmptyGraph text={emptyText} />
      ) : (
        <div className="overflow-x-auto">
          <div className="relative min-w-[700px]">
            <p className="absolute left-0 top-28 -rotate-90 text-[10px] font-black text-slate-500 dark:text-slate-400">
              %
            </p>

            <div className="mb-4 flex flex-wrap gap-4 pl-8 text-[11px] font-black text-slate-600 dark:text-slate-300">
              <Legend color="bg-sky-400" label={t.totalGraduate} />
              <Legend color="bg-emerald-500" label={t.employed} />
              <Legend color="bg-yellow-300" label={t.unemployed} />
            </div>

            <div className="ml-7 flex h-[330px] items-end gap-10 border-b-4 border-l-4 border-slate-900 pb-8 pl-5 dark:border-slate-300">
              {items.map((item) => (
                <div key={item.year} className="flex min-w-[110px] flex-1 flex-col items-center text-center">
                  <div className="flex h-[240px] items-end gap-2.5">
                    <PercentBar value={item.totalPercent} count={item.totalCount} label={t.totalGraduate} className="bg-gradient-to-t from-sky-500 via-sky-300 to-white" />
                    <PercentBar value={item.employedPercent} count={item.employedCount} label={t.employed} className="bg-gradient-to-t from-emerald-600 via-emerald-500 to-emerald-300" />
                    <PercentBar value={item.unemployedPercent} count={item.unemployedCount} label={t.unemployed} className="bg-gradient-to-t from-yellow-400 via-yellow-300 to-yellow-100" />
                  </div>

                  <p className="mt-3 text-[12px] font-black text-slate-700 dark:text-slate-200">
                    {item.year}
                  </p>
                </div>
              ))}
            </div>

            <p className="mt-2 text-center text-[10px] font-black text-slate-500 dark:text-slate-400">
              {t.graduatedYear}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

function GraphHeader({
  title,
  subtitle,
  selectBox,
  excelHref,
  wordHref,
  pdfTitle,
  t,
}: {
  title: string;
  subtitle: string;
  selectBox: React.ReactNode;
  excelHref: string;
  wordHref: string;
  pdfTitle: string;
  t: typeof text.en;
}) {
  return (
    <div className="mb-4 space-y-3">
      <div>
        <h2 className="text-xl font-black">{title}</h2>
        <p className="mt-1 text-xs font-semibold text-slate-400">{subtitle}</p>
      </div>

      {selectBox}

      <div className="flex flex-wrap gap-2">
        <a href={excelHref} download={`${pdfTitle}.csv`} className="inline-flex items-center gap-1.5 rounded-xl bg-green-600 px-3 py-2 text-[11px] font-black text-white hover:bg-green-700">
          <FileSpreadsheet size={13} />
          {t.excel}
        </a>

        <a href={wordHref} download={`${pdfTitle}.doc`} className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-[11px] font-black text-white hover:bg-blue-700">
          <FileText size={13} />
          {t.word}
        </a>

        <a href={wordHref} download={`${pdfTitle}.html`} className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3 py-2 text-[11px] font-black text-white hover:bg-red-700">
          <Printer size={13} />
          {t.pdf}
        </a>

        <a href={excelHref} download={`${pdfTitle}.csv`} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-3 py-2 text-[11px] font-black text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950">
          <Download size={13} />
          {t.export}
        </a>
      </div>
    </div>
  );
}

function VerticalBar({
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
  const height = Math.max((value / max) * 210, value === 0 ? 4 : 22);

  return (
    <div className="flex min-w-[48px] flex-1 flex-col items-center text-center">
      <p className="mb-1 rounded-full bg-white px-1.5 py-0.5 text-[9px] font-black text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white">
        {value.toLocaleString()}
      </p>

      <div className={`w-full max-w-[54px] rounded-t-[18px] shadow-lg ${barClassName}`} style={{ height: `${height}px` }} />

      <p title={label} className="mt-2 line-clamp-2 max-w-[70px] text-[9px] font-black leading-3 text-slate-600 dark:text-slate-300">
        {label}
      </p>
    </div>
  );
}

function SalaryBar({
  value,
  max,
  label,
  className,
}: {
  value: number;
  max: number;
  label: string;
  className: string;
}) {
  const height = Math.max((value / max) * 210, value === 0 ? 4 : 22);

  return (
    <div className="flex flex-col items-center">
      <p className="mb-1 text-[9px] font-black text-slate-500 dark:text-slate-400">
        {label}
      </p>

      <p className="mb-1 text-[8px] font-black text-slate-800 dark:text-white">
        {value.toLocaleString()}
      </p>

      <div className={`w-6 rounded-t-xl shadow-lg ${className}`} style={{ height: `${height}px` }} />
    </div>
  );
}

function PercentBar({
  value,
  count,
  label,
  className,
}: {
  value: number;
  count: number;
  label: string;
  className: string;
}) {
  const height = Math.max((value / 100) * 220, value === 0 ? 4 : 18);

  return (
    <div className="flex flex-col items-center">
      <p className="mb-1 text-[9px] font-black text-slate-800 dark:text-white">
        {value}%
      </p>

      <div title={`${label}: ${value}% (${count})`} className={`w-8 rounded-t-xl shadow-xl ${className}`} style={{ height: `${height}px` }} />

      <p className="mt-1 text-[8px] font-black text-slate-400">{count}</p>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className={`h-3 w-3 rounded-full ${color}`} />
      {label}
    </span>
  );
}

function EmptyGraph({ text }: { text: string }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-5 text-center text-xs font-bold text-slate-400 dark:bg-slate-950">
      {text}
    </div>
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