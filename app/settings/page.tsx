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

function parseSalaryRange(value: any): { minSalary: number; maxSalary: number } {
  if (typeof value === "number") {
    return { minSalary: value, maxSalary: value };
  }

  const text = cleanText(value);
  if (!text) return { minSalary: 0, maxSalary: 0 };

  const numbers =
    text
      .match(/\d[\d,]*/g)
      ?.map((num) => Number(num.replace(/,/g, "")))
      .filter((num) => Number.isFinite(num) && num > 0) || [];

  if (numbers.length === 0) {
    return { minSalary: 0, maxSalary: 0 };
  }

  if (numbers.length === 1) {
    return { minSalary: numbers[0], maxSalary: numbers[0] };
  }

  return {
    minSalary: Math.min(...numbers),
    maxSalary: Math.max(...numbers),
  };
}

function csvDataUrl(items: GraphItem[] | SalaryItem[], title: string) {
  const isSalary = items.length > 0 && "position" in items[0];

  const rows = isSalary
    ? [
        ["Title", title],
        [],
        ["Position", "Min Salary", "Max Salary"],
        ...(items as SalaryItem[]).map((item) => [
          item.position,
          String(item.minSalary),
          String(item.maxSalary),
        ]),
      ]
    : [
        ["Title", title],
        [],
        ["Graduated Year", "Count"],
        ...(items as GraphItem[]).map((item) => [
          item.label,
          String(item.value),
        ]),
      ];

  const csv = rows
    .map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");

  return `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;
}

function wordDataUrl(items: GraphItem[] | SalaryItem[], title: string) {
  const isSalary = items.length > 0 && "position" in items[0];

  const head = isSalary
    ? "<tr><th>Position</th><th>Min Salary</th><th>Max Salary</th></tr>"
    : "<tr><th>Graduated Year</th><th>Count</th></tr>";

  const rows = isSalary
    ? (items as SalaryItem[])
        .map(
          (item) =>
            `<tr><td>${item.position}</td><td>${item.minSalary}</td><td>${item.maxSalary}</td></tr>`
        )
        .join("")
    : (items as GraphItem[])
        .map((item) => `<tr><td>${item.label}</td><td>${item.value}</td></tr>`)
        .join("");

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
    | Promise<{ degree?: string; experience?: string }>
    | { degree?: string; experience?: string };
}) {
  const resolvedSearchParams = await Promise.resolve(searchParams || {});
  const selectedDegree = cleanText(resolvedSearchParams.degree);
  const selectedExperience = cleanText(resolvedSearchParams.experience);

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
        cleanText(exp?.position || exp?.title || exp?.employmentType) ||
        "Unknown";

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

  const yearTitle = selectedDegree
    ? `${selectedDegree} Graduated Year Count`
    : "Graduated Year Count";

  const salaryTitle = selectedExperience
    ? `${selectedExperience} Salary Range`
    : "Salary Range by Position";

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

        <section className="p-4 sm:p-6 lg:p-8">
          <div className="grid gap-5 xl:grid-cols-2">
            <VerticalGraphCard
              title={yearTitle}
              subtitle="Only normal users are counted. Admin accounts are excluded."
              items={graduatedYearGraph}
              barClassName="bg-gradient-to-t from-indigo-600 via-violet-500 to-fuchsia-400"
              emptyText="No graduated year data found."
              axisY="Count"
              axisX="Graduated Year"
              excelHref={csvDataUrl(graduatedYearGraph, yearTitle)}
              wordHref={wordDataUrl(graduatedYearGraph, yearTitle)}
              pdfTitle={yearTitle}
              selectBox={
                <form className="flex items-center gap-2">
                  <select
                    name="degree"
                    defaultValue={selectedDegree}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none dark:border-slate-800 dark:bg-slate-950"
                  >
                    <option value="">Any Degree</option>
                    {degreeOptions.map((degree) => (
                      <option key={degree} value={degree}>
                        {degree}
                      </option>
                    ))}
                  </select>

                  <button className="rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-black text-white hover:bg-indigo-700">
                    Apply
                  </button>
                </form>
              }
            />

            <SalaryGraphCard
              title={salaryTitle}
              subtitle="Salary range is split into position, min salary, and max salary."
              items={salaryItems}
              emptyText="No salary and position data found."
              excelHref={csvDataUrl(salaryItems, salaryTitle)}
              wordHref={wordDataUrl(salaryItems, salaryTitle)}
              pdfTitle={salaryTitle}
              selectBox={
                <form className="flex items-center gap-2">
                  <select
                    name="experience"
                    defaultValue={selectedExperience}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none dark:border-slate-800 dark:bg-slate-950"
                  >
                    <option value="">Any Experience</option>
                    {experienceOptions.map((position) => (
                      <option key={position} value={position}>
                        {position}
                      </option>
                    ))}
                  </select>

                  <button className="rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-black text-white hover:bg-emerald-700">
                    Apply
                  </button>
                </form>
              }
            />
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
}) {
  const maxValue = Math.max(...items.map((item) => item.value), 1);

  return (
    <section className="rounded-[30px] border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20 sm:p-6">
      <GraphHeader
        title={title}
        subtitle={subtitle}
        selectBox={selectBox}
        excelHref={excelHref}
        wordHref={wordHref}
        pdfTitle={pdfTitle}
      />

      {items.length === 0 ? (
        <EmptyGraph text={emptyText} />
      ) : (
        <div className="overflow-x-auto">
          <div className="relative min-w-[560px]">
            <p className="absolute left-0 top-24 -rotate-90 text-xs font-black text-slate-500 dark:text-slate-400">
              {axisY}
            </p>

            <div className="ml-9 flex h-[340px] items-end gap-4 border-b-4 border-l-4 border-red-500 pb-8 pl-5 dark:border-red-400">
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

            <p className="mt-3 text-center text-xs font-black text-slate-500 dark:text-slate-400">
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
}: {
  title: string;
  subtitle: string;
  items: SalaryItem[];
  emptyText: string;
  selectBox: React.ReactNode;
  excelHref: string;
  wordHref: string;
  pdfTitle: string;
}) {
  const maxValue = Math.max(...items.map((item) => item.maxSalary), 1);

  return (
    <section className="rounded-[30px] border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20 sm:p-6">
      <GraphHeader
        title={title}
        subtitle={subtitle}
        selectBox={selectBox}
        excelHref={excelHref}
        wordHref={wordHref}
        pdfTitle={pdfTitle}
      />

      {items.length === 0 ? (
        <EmptyGraph text={emptyText} />
      ) : (
        <>
          <div className="overflow-x-auto">
            <div className="relative min-w-[620px]">
              <p className="absolute left-0 top-24 -rotate-90 text-xs font-black text-slate-500 dark:text-slate-400">
                Salary
              </p>

              <div className="ml-9 flex h-[340px] items-end gap-5 border-b-4 border-l-4 border-red-500 pb-8 pl-5 dark:border-red-400">
                {items.map((item) => (
                  <div
                    key={item.position}
                    className="flex min-w-[92px] flex-1 flex-col items-center text-center"
                  >
                    <div className="flex h-[255px] items-end gap-2">
                      <SalaryBar
                        value={item.minSalary}
                        max={maxValue}
                        label="Min"
                        className="bg-gradient-to-t from-sky-600 via-cyan-500 to-sky-300"
                      />

                      <SalaryBar
                        value={item.maxSalary}
                        max={maxValue}
                        label="Max"
                        className="bg-gradient-to-t from-emerald-600 via-green-500 to-lime-300"
                      />
                    </div>

                    <p
                      title={item.position}
                      className="mt-3 line-clamp-2 max-w-[110px] text-[11px] font-black leading-4 text-slate-600 dark:text-slate-300"
                    >
                      {item.position}
                    </p>
                  </div>
                ))}
              </div>

              <p className="mt-3 text-center text-xs font-black text-slate-500 dark:text-slate-400">
                Position
              </p>
            </div>
          </div>

          {/* 
          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="grid grid-cols-3 bg-slate-100 text-xs font-black uppercase tracking-widest text-slate-500 dark:bg-slate-950">
              <div className="p-3">Position</div>
              <div className="p-3">Min Salary</div>
              <div className="p-3">Max Salary</div>
            </div>

            {items.map((item) => (
              <div
                key={item.position}
                className="grid grid-cols-3 border-t border-slate-200 text-sm font-bold dark:border-slate-800"
              >
                <div className="p-3">{item.position}</div>
                <div className="p-3">{item.minSalary.toLocaleString()}</div>
                <div className="p-3">{item.maxSalary.toLocaleString()}</div>
              </div>
            ))}
          </div>
          */}
        </>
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
}: {
  title: string;
  subtitle: string;
  selectBox: React.ReactNode;
  excelHref: string;
  wordHref: string;
  pdfTitle: string;
}) {
  return (
    <div className="mb-5 space-y-4">
      <div>
        <h2 className="text-2xl font-black">{title}</h2>
        <p className="mt-1 text-sm font-semibold text-slate-400">{subtitle}</p>
      </div>

      {selectBox}

      <div className="flex flex-wrap gap-2">
        <a
          href={excelHref}
          download={`${pdfTitle}.csv`}
          className="inline-flex items-center gap-2 rounded-2xl bg-green-600 px-4 py-2 text-xs font-black text-white hover:bg-green-700"
        >
          <FileSpreadsheet size={15} />
          Excel
        </a>

        <a
          href={wordHref}
          download={`${pdfTitle}.doc`}
          className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2 text-xs font-black text-white hover:bg-blue-700"
        >
          <FileText size={15} />
          Word
        </a>

        <a
          href={wordHref}
          download={`${pdfTitle}.html`}
          className="inline-flex items-center gap-2 rounded-2xl bg-red-600 px-4 py-2 text-xs font-black text-white hover:bg-red-700"
        >
          <Printer size={15} />
          PDF
        </a>

        <a
          href={excelHref}
          download={`${pdfTitle}.csv`}
          className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-4 py-2 text-xs font-black text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950"
        >
          <Download size={15} />
          Export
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
  const height = Math.max((value / max) * 240, value === 0 ? 4 : 28);

  return (
    <div className="flex min-w-[64px] flex-1 flex-col items-center text-center">
      <p className="mb-2 rounded-full bg-white px-2 py-1 text-xs font-black text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white">
        {value.toLocaleString()}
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
  const height = Math.max((value / max) * 240, value === 0 ? 4 : 28);

  return (
    <div className="flex flex-col items-center">
      <p className="mb-2 text-[10px] font-black text-slate-500 dark:text-slate-400">
        {label}
      </p>

      <p className="mb-1 text-[10px] font-black text-slate-800 dark:text-white">
        {value.toLocaleString()}
      </p>

      <div
        className={`w-8 rounded-t-2xl shadow-lg ${className}`}
        style={{ height: `${height}px` }}
      />
    </div>
  );
}

function EmptyGraph({ text }: { text: string }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-6 text-center text-sm font-bold text-slate-400 dark:bg-slate-950">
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