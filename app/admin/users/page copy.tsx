// file: app/admin/users/page.tsx

import type React from "react";
import { redirect } from "next/navigation";
import { Download, FileSpreadsheet, FileText, Printer } from "lucide-react";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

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

function getRegisterYear(user: any) {
  if (user?.createdAt) {
    const year = new Date(user.createdAt).getFullYear();
    if (!Number.isNaN(year)) return String(year);
  }

  if (user?.graduatedYear) return String(user.graduatedYear);

  return "Unknown";
}

function getSalaryNumber(value: any) {
  if (typeof value === "number") return value;
  const text = cleanText(value);
  return Number(text.replace(/[^0-9.]/g, "")) || 0;
}

function csvDataUrl(items: GraphItem[], title: string) {
  const csv = [
    ["Title", title],
    [],
    ["Label", "Value"],
    ...items.map((item) => [item.label, String(item.value)]),
  ]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");

  return `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;
}

function wordDataUrl(items: GraphItem[], title: string) {
  const html = `
    <html>
      <head><meta charset="utf-8" /></head>
      <body>
        <h1>${title}</h1>
        <table border="1" cellspacing="0" cellpadding="8">
          <tr><th>Label</th><th>Value</th></tr>
          ${items.map((item) => `<tr><td>${item.label}</td><td>${item.value}</td></tr>`).join("")}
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

  const users: any[] = await User.find({})
    .sort({ createdAt: -1 })
    .select("_id name email role isBlocked degree department graduatedYear experiences createdAt")
    .lean();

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
    const year = getRegisterYear(user);
    yearMap.set(year, (yearMap.get(year) || 0) + 1);
  });

  const yearGraph = Array.from(yearMap.entries())
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => {
      if (a.label === "Unknown") return 1;
      if (b.label === "Unknown") return -1;
      return Number(a.label) - Number(b.label);
    });

  const experienceOptionsSet = new Set<string>();
  const positionSalaryMap = new Map<string, { totalSalary: number; count: number }>();

  users.forEach((user) => {
    if (!Array.isArray(user.experiences)) return;

    user.experiences.forEach((exp: any) => {
      const position =
        cleanText(exp?.position || exp?.title || exp?.employmentType) || "Unknown";

      const salary = getSalaryNumber(exp?.salary);

      if (!position || position === "Unknown" || salary <= 0) return;

      experienceOptionsSet.add(position);

      if (selectedExperience && position !== selectedExperience) return;

      const old = positionSalaryMap.get(position) || {
        totalSalary: 0,
        count: 0,
      };

      positionSalaryMap.set(position, {
        totalSalary: old.totalSalary + salary,
        count: old.count + 1,
      });
    });
  });

  const salaryPositionGraph = Array.from(positionSalaryMap.entries())
    .map(([label, data]) => ({
      label,
      value: Math.round(data.totalSalary / Math.max(data.count, 1)),
    }))
    .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label))
    .slice(0, 8);

  const experienceOptions = Array.from(experienceOptionsSet).sort((a, b) =>
    a.localeCompare(b)
  );

  const yearTitle = selectedDegree
    ? `${selectedDegree} Register Year Count`
    : "All Degree Register Year Count";

  const salaryTitle = selectedExperience
    ? `${selectedExperience} Salary Graph`
    : "Salary by Position Graph";

  return (
    <main className="min-h-screen bg-[#eef2f7] p-4 text-slate-950 dark:bg-slate-950 dark:text-white sm:p-6 lg:p-8">
      <section className="grid gap-5 xl:grid-cols-2">
        <VerticalGraphCard
          title={yearTitle}
          subtitle="Degree choose box affects only this graph."
          items={yearGraph}
          barClassName="bg-gradient-to-t from-indigo-600 via-violet-500 to-fuchsia-400"
          emptyText="No register year data found."
          axisY="Count"
          axisX="Year"
          excelHref={csvDataUrl(yearGraph, yearTitle)}
          wordHref={wordDataUrl(yearGraph, yearTitle)}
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

        <VerticalGraphCard
          title={salaryTitle}
          subtitle="Experience choose box affects only this graph."
          items={salaryPositionGraph}
          barClassName="bg-gradient-to-t from-emerald-600 via-green-500 to-lime-300"
          emptyText="No salary and position data found."
          valuePrefix="$"
          axisY="Salary"
          axisX="Position"
          excelHref={csvDataUrl(salaryPositionGraph, salaryTitle)}
          wordHref={wordDataUrl(salaryPositionGraph, salaryTitle)}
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
      </section>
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
  valuePrefix = "",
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
  valuePrefix?: string;
  axisY: string;
  axisX: string;
}) {
  const maxValue = Math.max(...items.map((item) => item.value), 1);

  return (
    <section className="rounded-[30px] border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20 sm:p-6">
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

      {items.length === 0 ? (
        <div className="rounded-2xl bg-slate-50 p-6 text-center text-sm font-bold text-slate-400 dark:bg-slate-950">
          {emptyText}
        </div>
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
                  valuePrefix={valuePrefix}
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

function VerticalBar({
  label,
  value,
  max,
  barClassName,
  valuePrefix = "",
}: {
  label: string;
  value: number;
  max: number;
  barClassName: string;
  valuePrefix?: string;
}) {
  const height = Math.max((value / max) * 240, value === 0 ? 4 : 28);

  return (
    <div className="flex min-w-[64px] flex-1 flex-col items-center text-center">
      <p className="mb-2 rounded-full bg-white px-2 py-1 text-xs font-black text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white">
        {valuePrefix}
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