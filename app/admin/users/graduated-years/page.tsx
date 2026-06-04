// file: app/admin/users/graduated-years/page.tsx

import type React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import AdminSidebar from "@/components/admin/admin-sidebar";
import ExportGraphButtons from "@/components/admin/export-graph-buttons";
import AutoSubmitSelect from "@/components/admin/auto-submit-select";

type GraphItem = {
  label: string;
  value: number;
};

type Lang = "en" | "mm";

const COLORS = {
  yearBar: "bg-[#af00f5]",
};

const text = {
  en: {
    graduatedYearCount: "Graduated Year Count",
    subtitleYear: "Only normal users are counted. Admin accounts are excluded.",
    anyDegree: "Any Degree",
    reset: "Reset",
    count: "Count",
    graduatedYear: "Graduated Year",
    noYear: "No graduated year data found.",
    export: "Export",
    exportExcel: "Excel (.csv)",
    exportWord: "Word (.doc)",
    exportWeb: "Web (.html)",
    exportPdf: "PDF (.pdf)",
    printPdf: "Print PDF",
  },
  mm: {
    graduatedYearCount: "ဘွဲ့ရခုနှစ်အလိုက် အရေအတွက်",
    subtitleYear: "Admin မဟုတ်သော user များကိုသာ ထည့်တွက်ထားသည်။",
    anyDegree: "Degree အားလုံး",
    reset: "ပြန်ရှင်းမည်",
    count: "အရေအတွက်",
    graduatedYear: "ဘွဲ့ရခုနှစ်",
    noYear: "ဘွဲ့ရခုနှစ်ဒေတာ မတွေ့ပါ။",
    export: "Export",
    exportExcel: "Excel (.csv)",
    exportWord: "Word (.doc)",
    exportWeb: "Web (.html)",
    exportPdf: "PDF (.pdf)",
    printPdf: "Print PDF",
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

function escapeHtml(value: any) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function csvCell(value: any) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

function exportCsv(items: GraphItem[], title: string, t: typeof text.en) {
  const rows = [
    ["Title", title],
    [],
    [t.graduatedYear, t.count],
    ...items.map((item) => [item.label, String(item.value)]),
  ];

  return `\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}`;
}

function exportGraphHtml(
  items: GraphItem[],
  title: string,
  subtitle: string,
  t: typeof text.en,
) {
  const max = Math.max(...items.map((item) => item.value), 1);

  const graph = items
    .map((item) => {
      const height = Math.max((item.value / max) * 245, item.value ? 26 : 6);

      return `<div class="bar-group">
        <div class="bar-box">
          <div class="value">${escapeHtml(item.value.toLocaleString())}</div>
          <div class="bar" style="height:${height}px;background:#af00f5"></div>
        </div>
        <div class="label">${escapeHtml(item.label)}</div>
      </div>`;
    })
    .join("");

  const tableRows = items
    .map(
      (item) =>
        `<tr><td>${escapeHtml(item.label)}</td><td>${escapeHtml(
          item.value.toLocaleString(),
        )}</td></tr>`,
    )
    .join("");

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
<style>
*{box-sizing:border-box}
body{font-family:Arial,sans-serif;margin:0;padding:24px;color:#0f172a;background:#f8fafc}
.sheet{max-width:1120px;margin:0 auto;background:#fff;border:1px solid #dbe4ef;border-radius:24px;padding:24px}
h1{font-size:26px;margin:0 0 6px;font-weight:900}
.subtitle{font-size:13px;color:#64748b;margin:0 0 20px;font-weight:700}
.chart-wrap{border:1px solid #e2e8f0;border-radius:22px;background:#f8fafc;padding:20px;margin-bottom:24px;overflow-x:auto}
.chart{height:360px;min-width:760px;display:flex;align-items:flex-end;gap:26px;border-left:4px solid #0f172a;border-bottom:4px solid #0f172a;padding:20px 20px 36px 26px}
.bar-group{display:flex;flex:1;min-width:72px;align-items:flex-end;justify-content:center;text-align:center;position:relative}
.bar-box{display:flex;flex-direction:column;align-items:center;justify-content:flex-end}
.bar{width:42px;min-height:6px;box-shadow:0 10px 20px rgba(15,23,42,.18)}
.value{font-size:10px;font-weight:900;margin-bottom:6px;white-space:nowrap}
.label{position:absolute;bottom:-30px;left:0;right:0;font-size:10px;font-weight:900;color:#475569}
table{width:100%;border-collapse:collapse;background:#fff;margin-top:16px}
th,td{border:1px solid #cbd5e1;padding:10px;text-align:left;font-size:13px}
th{background:#eef2f7;font-weight:900}
tr:nth-child(even){background:#f8fafc}
@media print{body{background:#fff;padding:0}.sheet{border:0;border-radius:0}.chart-wrap{break-inside:avoid}}
</style>
</head>
<body>
<div class="sheet">
<h1>${escapeHtml(title)}</h1>
<p class="subtitle">${escapeHtml(subtitle)}</p>
<div class="chart-wrap"><div class="chart">${graph}</div></div>
<table>
<thead><tr><th>${escapeHtml(t.graduatedYear)}</th><th>${escapeHtml(
    t.count,
  )}</th></tr></thead>
<tbody>${tableRows}</tbody>
</table>
</div>
</body>
</html>`;
}

export default async function GraduatedYearsPage({
  searchParams,
}: {
  searchParams?: Promise<{ degree?: string; lang?: Lang }>;
}) {
  const params = await Promise.resolve(searchParams || {});
  const selectedDegree = cleanText(params.degree);
  const lang: Lang = params.lang === "mm" ? "mm" : "en";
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
    .select("_id name email role degree department graduatedYear createdAt")
    .lean();

  const users = allUsers.filter((user) => user.role !== "admin");

  const degreeOptions = Array.from(
    new Set(
      users
        .map((user) => getDegree(user))
        .filter((degree) => degree && degree !== "Unknown"),
    ),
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

  const yearTitle = selectedDegree
    ? `${selectedDegree} ${t.graduatedYearCount}`
    : t.graduatedYearCount;

  return (
    <main className="min-h-screen bg-[#eef2f7] text-slate-950 dark:bg-slate-950 dark:text-white">
      <div className="flex min-h-screen">
        <AdminSidebar active="users" lang={lang} />

        <section className="min-w-0 flex-1 p-4 pt-20 sm:p-6 sm:pt-20 lg:p-8">
          <div className="mx-auto max-w-[1600px] space-y-5">
            <VerticalGraphCard
              title={yearTitle}
              subtitle={t.subtitleYear}
              items={graduatedYearGraph}
              barClassName={COLORS.yearBar}
              emptyText={t.noYear}
              axisY={t.count}
              axisX={t.graduatedYear}
              csvContent={exportCsv(graduatedYearGraph, yearTitle, t)}
              exportHtml={exportGraphHtml(
                graduatedYearGraph,
                yearTitle,
                t.subtitleYear,
                t,
              )}
              fileTitle={yearTitle}
              t={t}
              selectBox={
                <form className="grid gap-2 sm:grid-cols-[1fr_auto]">
                  <input type="hidden" name="lang" value={lang} />

                  <AutoSubmitSelect
                    name="degree"
                    defaultValue={selectedDegree}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none transition focus:border-[#0b67a3] dark:border-slate-800 dark:bg-slate-950"
                  >
                    <option value="">{t.anyDegree}</option>
                    {degreeOptions.map((degree) => (
                      <option key={degree} value={degree}>
                        {degree}
                      </option>
                    ))}
                  </AutoSubmitSelect>

                  <Link
                    href={`/admin/users/graduated-years?lang=${lang}`}
                    className="rounded-2xl bg-slate-100 px-4 py-3 text-center text-sm font-black text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    {t.reset}
                  </Link>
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
  csvContent,
  exportHtml,
  fileTitle,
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
  csvContent: string;
  exportHtml: string;
  fileTitle: string;
  axisY: string;
  axisX: string;
  t: typeof text.en;
}) {
  const maxValue = Math.max(...items.map((item) => item.value), 1);

  return (
    <section className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20">
      <GraphHeader
        title={title}
        subtitle={subtitle}
        selectBox={selectBox}
        csvContent={csvContent}
        exportHtml={exportHtml}
        fileTitle={fileTitle}
        t={t}
      />

      {items.length === 0 ? (
        <EmptyGraph text={emptyText} />
      ) : (
        <div className="overflow-x-auto px-4 pb-5 sm:px-5">
          <div className="relative min-w-[540px] rounded-[28px] bg-slate-50 p-4 dark:bg-slate-950">
            <p className="absolute left-2 top-28 -rotate-90 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
              {axisY}
            </p>

            <div className="ml-8 flex h-[330px] items-end gap-3 border-b-4 border-l-4 border-slate-900 pb-8 pl-4 dark:border-slate-300">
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

            <p className="mt-3 text-center text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
              {axisX}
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
  csvContent,
  exportHtml,
  fileTitle,
  t,
}: {
  title: string;
  subtitle: string;
  selectBox: React.ReactNode;
  csvContent: string;
  exportHtml: string;
  fileTitle: string;
  t: typeof text.en;
}) {
  return (
    <div className="sticky top-0 z-20 border-b border-slate-100 bg-white/95 p-4 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/95 sm:p-5">
      <div className="flex flex-col gap-4 2xl:flex-row 2xl:items-start 2xl:justify-between">
        <div className="min-w-0">
          <h2 className="text-xl font-black sm:text-2xl">{title}</h2>
          <p className="mt-1 text-xs font-semibold text-slate-400">
            {subtitle}
          </p>
        </div>

        <ExportGraphButtons
          title={fileTitle}
          csv={csvContent}
          html={exportHtml}
          labels={{
            export: t.export,
            exportExcel: t.exportExcel,
            exportWord: t.exportWord,
            exportWeb: t.exportWeb,
            exportPdf: t.exportPdf,
            printPdf: t.printPdf,
          }}
        />
      </div>

      <div className="mt-4 rounded-[24px] border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
        {selectBox}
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
  const height = Math.max((value / max) * 230, value === 0 ? 4 : 28);

  return (
    <div className="flex min-w-[54px] flex-1 flex-col items-center text-center">
      <p className="mb-2 rounded-full bg-white px-2 py-1 text-[10px] font-black text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white">
        {value.toLocaleString()}
      </p>

      <div
        className={`w-full max-w-[58px] shadow-xl transition-all duration-300 hover:scale-105 ${barClassName}`}
        style={{ height: `${height}px` }}
      />

      <p
        title={label}
        className="mt-3 line-clamp-2 max-w-[78px] text-[10px] font-black leading-3 text-slate-600 dark:text-slate-300"
      >
        {label}
      </p>
    </div>
  );
}

function EmptyGraph({ text }: { text: string }) {
  return (
    <div className="m-4 rounded-[24px] bg-slate-50 p-10 text-center text-sm font-bold text-slate-400 dark:bg-slate-950 sm:m-5">
      {text}
    </div>
  );
}