// file: app/admin/users/page.tsx

import type React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  Printer,
} from "lucide-react";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import AdminSidebar from "@/components/admin/admin-sidebar";
import PrintUsersButton from "@/components/admin/print-users-button";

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

const COLORS = {
  yearBar: "bg-[#af00f5]",
  salaryMin: "bg-[#f4762d]",
  salaryMax: "bg-[#35ea25]",
  totalGraduate: "bg-[#0b67a3]",
  employed: "bg-[#35a4df]",
  unemployed: "bg-[#86e4f5]",
};

const text = {
  en: {
    graduatedYearCount: "Graduated Year Count",
    salaryRangeByPosition: "Salary Range by Position",
    graduateJobStatus: "Graduate Students Job Status",
    subtitleYear: "Only normal users are counted. Admin accounts are excluded.",
    subtitleSalary: "Salary range is split into min and max vertical bars.",
    subtitleJob:
      "Shows graduates who have jobs or do not have jobs within selected years.",

    anyDegree: "Any Degree",
    anyExperience: "Any Experience",
    startYear: "Start Year",
    endYear: "End Year",
    apply: "Apply",
    reset: "Reset",

    count: "Count",
    graduatedYear: "Graduated Year",
    salary: "Salary",
    position: "Position",
    min: "Min",
    max: "Max",
    percentage: "Percentage",

    totalGraduate: "Graduates Percentage",
    employed: "Have Job Percentage",
    unemployed: "No Job Percentage",

    noYear: "No graduated year data found.",
    noSalary: "No salary and position data found.",
    noJob: "No employment data found.",

    export: "Export",
    exportExcel: "Excel (.csv)",
    exportWord: "Word (.doc)",
    exportWeb: "Web (.html)",
    exportPdf: "PDF (.pdf)",
    printPdf: "Print PDF",
  },
  mm: {
    graduatedYearCount: "ဘွဲ့ရခုနှစ်အလိုက် အရေအတွက်",
    salaryRangeByPosition: "ရာထူးအလိုက် လစာအပိုင်းအခြား",
    graduateJobStatus: "ဘွဲ့ရကျောင်းသားများ အလုပ်အကိုင် အခြေအနေ",
    subtitleYear: "Admin မဟုတ်သော user များကိုသာ ထည့်တွက်ထားသည်။",
    subtitleSalary:
      "အနိမ့်ဆုံးလစာနှင့် အမြင့်ဆုံးလစာကို vertical graph ဖြင့် ပြထားသည်။",
    subtitleJob:
      "ရွေးချယ်ထားသော ခုနှစ်အတွင်း အလုပ်ရှိ / အလုပ်မရှိ အခြေအနေကို ပြသည်။",

    anyDegree: "Degree အားလုံး",
    anyExperience: "Experience အားလုံး",
    startYear: "စတင်ခုနှစ်",
    endYear: "ဆုံးခုနှစ်",
    apply: "ရှာမည်",
    reset: "ပြန်ရှင်းမည်",

    count: "အရေအတွက်",
    graduatedYear: "ဘွဲ့ရခုနှစ်",
    salary: "လစာ",
    position: "ရာထူး",
    min: "အနိမ့်",
    max: "အမြင့်",
    percentage: "ရာခိုင်နှုန်း",

    totalGraduate: "ဘွဲ့ရပြီး ရာခိုင်နှုန်း",
    employed: "အလုပ်အကိုင်ရှိ ရာခိုင်နှုန်း",
    unemployed: "အလုပ်အကိုင်မရှိ ရာခိုင်နှုန်း",

    noYear: "ဘွဲ့ရခုနှစ်ဒေတာ မတွေ့ပါ။",
    noSalary: "လစာနှင့် ရာထူးဒေတာ မတွေ့ပါ။",
    noJob: "အလုပ်အကိုင်ဒေတာ မတွေ့ပါ။",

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

function hasJob(user: any) {
  if (!Array.isArray(user?.experiences)) return false;

  return user.experiences.some((exp: any) =>
    cleanText(
      exp?.position ||
        exp?.title ||
        exp?.employmentType ||
        exp?.company ||
        exp?.organization,
    ),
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

function parseSalaryRange(value: any): {
  minSalary: number;
  maxSalary: number;
} {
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
  if (numbers.length === 1) {
    return { minSalary: numbers[0], maxSalary: numbers[0] };
  }

  return {
    minSalary: Math.min(...numbers),
    maxSalary: Math.max(...numbers),
  };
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

function csvDataUrl(
  items: GraphItem[] | SalaryItem[] | EmploymentItem[],
  title: string,
  t: typeof text.en,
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

  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
  return `data:text/csv;charset=utf-8,${encodeURIComponent(`\uFEFF${csv}`)}`;
}

function exportTableHtml(
  items: GraphItem[] | SalaryItem[] | EmploymentItem[],
  title: string,
  t: typeof text.en,
) {
  let head = "";
  let rows = "";

  if (items.length > 0 && "position" in items[0]) {
    head = `<tr><th>${escapeHtml(t.position)}</th><th>Min Salary</th><th>Max Salary</th></tr>`;
    rows = (items as SalaryItem[])
      .map(
        (item) =>
          `<tr><td>${escapeHtml(item.position)}</td><td>${escapeHtml(
            item.minSalary,
          )}</td><td>${escapeHtml(item.maxSalary)}</td></tr>`,
      )
      .join("");
  } else if (items.length > 0 && "employedPercent" in items[0]) {
    head = `<tr><th>${escapeHtml(t.graduatedYear)}</th><th>${escapeHtml(
      t.totalGraduate,
    )}</th><th>${escapeHtml(t.employed)}</th><th>${escapeHtml(
      t.unemployed,
    )}</th><th>Total Count</th><th>Employed Count</th><th>Unemployed Count</th></tr>`;
    rows = (items as EmploymentItem[])
      .map(
        (item) =>
          `<tr><td>${escapeHtml(item.year)}</td><td>${escapeHtml(
            `${item.totalPercent}%`,
          )}</td><td>${escapeHtml(`${item.employedPercent}%`)}</td><td>${escapeHtml(
            `${item.unemployedPercent}%`,
          )}</td><td>${escapeHtml(item.totalCount)}</td><td>${escapeHtml(
            item.employedCount,
          )}</td><td>${escapeHtml(item.unemployedCount)}</td></tr>`,
      )
      .join("");
  } else {
    head = `<tr><th>${escapeHtml(t.graduatedYear)}</th><th>${escapeHtml(
      t.count,
    )}</th></tr>`;
    rows = (items as GraphItem[])
      .map(
        (item) =>
          `<tr><td>${escapeHtml(item.label)}</td><td>${escapeHtml(
            item.value,
          )}</td></tr>`,
      )
      .join("");
  }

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
    <thead>${head}</thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>`;
}

function wordDataUrl(
  items: GraphItem[] | SalaryItem[] | EmploymentItem[],
  title: string,
  t: typeof text.en,
) {
  return `data:application/msword;charset=utf-8,${encodeURIComponent(
    exportTableHtml(items, title, t),
  )}`;
}

function webDataUrl(
  items: GraphItem[] | SalaryItem[] | EmploymentItem[],
  title: string,
  t: typeof text.en,
) {
  return `data:text/html;charset=utf-8,${encodeURIComponent(
    exportTableHtml(items, title, t),
  )}`;
}

function tableRowsForExport(
  items: GraphItem[] | SalaryItem[] | EmploymentItem[],
  t: typeof text.en,
) {
  if (items.length > 0 && "position" in items[0]) {
    return {
      headers: [t.position, "Min Salary", "Max Salary"],
      rows: (items as SalaryItem[]).map((item) => [
        item.position,
        String(item.minSalary),
        String(item.maxSalary),
      ]),
      widths: [240, 160, 160],
      maxChars: [34, 20, 20],
    };
  }

  if (items.length > 0 && "employedPercent" in items[0]) {
    return {
      headers: [
        t.graduatedYear,
        t.totalGraduate,
        t.employed,
        t.unemployed,
        "Total Count",
        "Employed Count",
        "Unemployed Count",
      ],
      rows: (items as EmploymentItem[]).map((item) => [
        item.year,
        `${item.totalPercent}%`,
        `${item.employedPercent}%`,
        `${item.unemployedPercent}%`,
        String(item.totalCount),
        String(item.employedCount),
        String(item.unemployedCount),
      ]),
      widths: [95, 115, 115, 115, 95, 110, 110],
      maxChars: [14, 16, 16, 16, 14, 16, 16],
    };
  }

  return {
    headers: [t.graduatedYear, t.count],
    rows: (items as GraphItem[]).map((item) => [
      item.label,
      String(item.value),
    ]),
    widths: [250, 120],
    maxChars: [35, 16],
  };
}

function pdfEscape(value: any) {
  return String(value ?? "")
    .replace(/[^\x20-\x7E]/g, "?")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/[\r\n]+/g, " ");
}

function pdfText(value: any, max = 30) {
  const clean = String(value ?? "")
    .replace(/[\r\n]+/g, " ")
    .trim();
  return clean.length > max ? `${clean.slice(0, max - 3)}...` : clean;
}

function base64Encode(value: string) {
  return Buffer.from(value, "binary").toString("base64");
}

function pdfDataUrl(
  items: GraphItem[] | SalaryItem[] | EmploymentItem[],
  title: string,
  t: typeof text.en,
) {
  const exportData = tableRowsForExport(items, t);
  const pageWidth = 842;
  const pageHeight = 595;
  const margin = 32;
  const rowHeight = 24;
  const tableTop = 492;
  const tableWidth = exportData.widths.reduce((sum, width) => sum + width, 0);
  const rowsPerPage = 17;
  const dataRows = exportData.rows;
  const pages: string[][][] = [];

  for (let i = 0; i < dataRows.length; i += rowsPerPage) {
    pages.push([exportData.headers, ...dataRows.slice(i, i + rowsPerPage)]);
  }

  if (pages.length === 0) {
    pages.push([exportData.headers]);
  }

  const colX = exportData.widths.reduce<number[]>(
    (acc, width) => [...acc, acc[acc.length - 1] + width],
    [margin],
  );

  const pageStreams = pages.map((pageRows, pageIndex) => {
    const tableHeight = pageRows.length * rowHeight;
    const commands: string[] = [];

    commands.push(
      "BT",
      "/F1 20 Tf",
      "0 0 0 rg",
      `${margin} 552 Td`,
      `(${pdfEscape(title)}) Tj`,
      "ET",
    );

    commands.push(
      "BT",
      "/F1 10 Tf",
      "0 0 0 rg",
      `${margin} 528 Td`,
      `(${pdfEscape(
        `Total rows: ${dataRows.length}    Page ${pageIndex + 1} of ${pages.length}`,
      )}) Tj`,
      "ET",
    );

    commands.push("0.94 0.96 0.99 rg");
    commands.push(
      `${margin} ${tableTop - rowHeight} ${tableWidth} ${rowHeight} re f`,
    );

    commands.push("0 0 0 RG");
    commands.push("0 0 0 rg");
    commands.push("0.7 w");

    for (let i = 0; i <= pageRows.length; i += 1) {
      const y = tableTop - i * rowHeight;
      commands.push(`${margin} ${y} m ${margin + tableWidth} ${y} l S`);
    }

    colX.forEach((x) => {
      commands.push(`${x} ${tableTop} m ${x} ${tableTop - tableHeight} l S`);
    });

    pageRows.forEach((row, rowIndex) => {
      row.forEach((cell, colIndex) => {
        const x = colX[colIndex] + 6;
        const y = tableTop - rowIndex * rowHeight - 16;
        const maxChars = exportData.maxChars[colIndex] || 20;

        commands.push(
          "BT",
          rowIndex === 0 ? "/F1 9 Tf" : "/F1 8 Tf",
          "0 0 0 rg",
          `${x} ${y} Td`,
          `(${pdfEscape(pdfText(cell, maxChars))}) Tj`,
          "ET",
        );
      });
    });

    return commands.join("\n");
  });

  let pdf = "%PDF-1.4\n";
  const objects: string[] = [];

  objects.push("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  const pageObjectNumbers = pageStreams.map((_, index) => 3 + index * 2);
  const fontObjectNumber = 3 + pageStreams.length * 2;

  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjectNumbers
      .map((num) => `${num} 0 R`)
      .join(" ")}] /Count ${pageStreams.length} >>\nendobj\n`,
  );

  pageStreams.forEach((stream, index) => {
    const pageObj = 3 + index * 2;
    const contentObj = pageObj + 1;

    objects.push(
      `${pageObj} 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 ${fontObjectNumber} 0 R >> >> /Contents ${contentObj} 0 R >>
endobj
`,
    );

    objects.push(
      `${contentObj} 0 obj
<< /Length ${stream.length} >>
stream
${stream}
endstream
endobj
`,
    );
  });

  objects.push(
    `${fontObjectNumber} 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
`,
  );

  const offsets = [0];

  objects.forEach((obj) => {
    offsets.push(pdf.length);
    pdf += obj;
  });

  const xrefOffset = pdf.length;

  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";

  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\n`;
  pdf += `startxref\n${xrefOffset}\n%%EOF`;

  return `data:application/pdf;base64,${base64Encode(pdf)}`;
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
    .select(
      "_id name email role degree department graduatedYear experiences createdAt",
    )
    .lean();

  const users = allUsers.filter((user) => user.role !== "admin");

  const degreeOptions = Array.from(
    new Set(
      users
        .map((user) => getDegree(user))
        .filter((degree) => degree && degree !== "Unknown"),
    ),
  ).sort((a, b) => a.localeCompare(b));

  const yearOptions = Array.from(
    new Set(
      users
        .map((user) => getGraduatedYear(user))
        .filter((year) => year !== "Unknown"),
    ),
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
    .sort(
      (a, b) =>
        b.maxSalary - a.maxSalary || a.position.localeCompare(b.position),
    )
    .slice(0, 8);

  const experienceOptions = Array.from(experienceOptionsSet).sort((a, b) =>
    a.localeCompare(b),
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
      const employedPercent = Math.round(
        (data.employed / Math.max(data.total, 1)) * 100,
      );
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
      <div className="flex min-h-screen">
        <AdminSidebar active="users" lang={lang} />

        <section className="min-w-0 flex-1 p-4 pt-20 sm:p-6 sm:pt-20 lg:p-8">
          <div className="mx-auto max-w-[1600px] space-y-5">
            <div className="grid gap-5 xl:grid-cols-2">
              <VerticalGraphCard
                title={yearTitle}
                subtitle={t.subtitleYear}
                items={graduatedYearGraph}
                barClassName={COLORS.yearBar}
                emptyText={t.noYear}
                axisY={t.count}
                axisX={t.graduatedYear}
                excelHref={csvDataUrl(graduatedYearGraph, yearTitle, t)}
                wordHref={wordDataUrl(graduatedYearGraph, yearTitle, t)}
                webHref={webDataUrl(graduatedYearGraph, yearTitle, t)}
                pdfHref={pdfDataUrl(graduatedYearGraph, yearTitle, t)}
                printHtml={exportTableHtml(graduatedYearGraph, yearTitle, t)}
                fileTitle={yearTitle}
                t={t}
                selectBox={
                  <form className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
                    <input type="hidden" name="lang" value={lang} />

                    <select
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
                    </select>

                    <button className="rounded-2xl bg-[#0b67a3] px-4 py-3 text-sm font-black text-white transition hover:opacity-90">
                      {t.apply}
                    </button>

                    <Link
                      href={`/admin/users?lang=${lang}`}
                      className="rounded-2xl bg-slate-100 px-4 py-3 text-center text-sm font-black text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      {t.reset}
                    </Link>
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
                webHref={webDataUrl(salaryItems, salaryTitle, t)}
                pdfHref={pdfDataUrl(salaryItems, salaryTitle, t)}
                printHtml={exportTableHtml(salaryItems, salaryTitle, t)}
                fileTitle={salaryTitle}
                t={t}
                selectBox={
                  <form className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
                    <input type="hidden" name="lang" value={lang} />

                    <select
                      name="experience"
                      defaultValue={selectedExperience}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none transition focus:border-[#35ea25] dark:border-slate-800 dark:bg-slate-950"
                    >
                      <option value="">{t.anyExperience}</option>
                      {experienceOptions.map((position) => (
                        <option key={position} value={position}>
                          {position}
                        </option>
                      ))}
                    </select>

                    <button className="rounded-2xl bg-[#35a4df] px-4 py-3 text-sm font-black text-white transition hover:opacity-90">
                      {t.apply}
                    </button>

                    <Link
                      href={`/admin/users?lang=${lang}`}
                      className="rounded-2xl bg-slate-100 px-4 py-3 text-center text-sm font-black text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      {t.reset}
                    </Link>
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
                  webHref={webDataUrl(employmentItems, jobTitle, t)}
                  pdfHref={pdfDataUrl(employmentItems, jobTitle, t)}
                  printHtml={exportTableHtml(employmentItems, jobTitle, t)}
                  fileTitle={jobTitle}
                  t={t}
                  selectBox={
                    <form className="grid gap-3 sm:grid-cols-[1fr_1fr_auto_auto]">
                      <input type="hidden" name="lang" value={lang} />

                      <select
                        name="jobStartYear"
                        defaultValue={selectedJobStartYear}
                        className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none transition focus:border-[#35a4df] dark:border-slate-800 dark:bg-slate-950"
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
                        className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none transition focus:border-[#35a4df] dark:border-slate-800 dark:bg-slate-950"
                      >
                        <option value="">{t.endYear}</option>
                        {yearOptions.map((year) => (
                          <option key={year} value={year}>
                            {year}
                          </option>
                        ))}
                      </select>

                      <button className="rounded-2xl bg-[#0b67a3] px-5 py-3 text-sm font-black text-white transition hover:opacity-90">
                        {t.apply}
                      </button>

                      <Link
                        href={`/admin/users?lang=${lang}`}
                        className="rounded-2xl bg-slate-100 px-5 py-3 text-center text-sm font-black text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                      >
                        {t.reset}
                      </Link>
                    </form>
                  }
                />
              </div>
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
  webHref,
  pdfHref,
  printHtml,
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
  excelHref: string;
  wordHref: string;
  webHref: string;
  pdfHref: string;
  printHtml: string;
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
        excelHref={excelHref}
        wordHref={wordHref}
        webHref={webHref}
        pdfHref={pdfHref}
        printHtml={printHtml}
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

function SalaryGraphCard({
  title,
  subtitle,
  items,
  emptyText,
  selectBox,
  excelHref,
  wordHref,
  webHref,
  pdfHref,
  printHtml,
  fileTitle,
  t,
}: {
  title: string;
  subtitle: string;
  items: SalaryItem[];
  emptyText: string;
  selectBox: React.ReactNode;
  excelHref: string;
  wordHref: string;
  webHref: string;
  pdfHref: string;
  printHtml: string;
  fileTitle: string;
  t: typeof text.en;
}) {
  const maxValue = Math.max(...items.map((item) => item.maxSalary), 1);

  return (
    <section className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20">
      <GraphHeader
        title={title}
        subtitle={subtitle}
        selectBox={selectBox}
        excelHref={excelHref}
        wordHref={wordHref}
        webHref={webHref}
        pdfHref={pdfHref}
        printHtml={printHtml}
        fileTitle={fileTitle}
        t={t}
      />

      {items.length === 0 ? (
        <EmptyGraph text={emptyText} />
      ) : (
        <div className="overflow-x-auto px-4 pb-5 sm:px-5">
          <div className="relative min-w-[620px] rounded-[28px] bg-slate-50 p-4 dark:bg-slate-950">
            <p className="absolute left-2 top-28 -rotate-90 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
              {t.salary}
            </p>

            <div className="mb-4 flex flex-wrap gap-4 pl-9 text-[11px] font-black text-slate-600 dark:text-slate-300">
              <Legend color={COLORS.salaryMin} label={t.min} />
              <Legend color={COLORS.salaryMax} label={t.max} />
            </div>

            <div className="ml-8 flex h-[330px] items-end gap-4 border-b-4 border-l-4 border-slate-900 pb-8 pl-4 dark:border-slate-300">
              {items.map((item) => (
                <div
                  key={item.position}
                  className="flex min-w-[82px] flex-1 flex-col items-center text-center"
                >
                  <div className="flex h-[240px] items-end gap-2">
                    <SalaryBar
                      value={item.minSalary}
                      max={maxValue}
                      label={t.min}
                      className={COLORS.salaryMin}
                    />
                    <SalaryBar
                      value={item.maxSalary}
                      max={maxValue}
                      label={t.max}
                      className={COLORS.salaryMax}
                    />
                  </div>

                  <p
                    title={item.position}
                    className="mt-3 line-clamp-2 max-w-[90px] text-[10px] font-black leading-3 text-slate-600 dark:text-slate-300"
                  >
                    {item.position}
                  </p>
                </div>
              ))}
            </div>

            <p className="mt-3 text-center text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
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
  webHref,
  pdfHref,
  printHtml,
  fileTitle,
  t,
}: {
  title: string;
  subtitle: string;
  items: EmploymentItem[];
  emptyText: string;
  selectBox: React.ReactNode;
  excelHref: string;
  wordHref: string;
  webHref: string;
  pdfHref: string;
  printHtml: string;
  fileTitle: string;
  t: typeof text.en;
}) {
  return (
    <section className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20">
      <GraphHeader
        title={title}
        subtitle={subtitle}
        selectBox={selectBox}
        excelHref={excelHref}
        wordHref={wordHref}
        webHref={webHref}
        pdfHref={pdfHref}
        printHtml={printHtml}
        fileTitle={fileTitle}
        t={t}
      />

      {items.length === 0 ? (
        <EmptyGraph text={emptyText} />
      ) : (
        <div className="overflow-x-auto px-4 pb-5 sm:px-5">
          <div className="relative min-w-[760px] rounded-[28px] bg-slate-50 p-4 dark:bg-slate-950">
            <p className="absolute left-[-4px] top-32 -rotate-90 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
              {t.percentage}
            </p>

            <div className="mb-4 flex flex-wrap gap-4 pl-9 text-[11px] font-black text-slate-600 dark:text-slate-300">
              <Legend color={COLORS.totalGraduate} label={t.totalGraduate} />
              <Legend color={COLORS.employed} label={t.employed} />
              <Legend color={COLORS.unemployed} label={t.unemployed} />
            </div>

            <div className="ml-8 flex h-[350px] items-end gap-10 border-b-4 border-l-4 border-slate-900 pb-8 pl-5 dark:border-slate-300">
              {items.map((item) => (
                <div
                  key={item.year}
                  className="flex min-w-[120px] flex-1 flex-col items-center text-center"
                >
                  <div className="flex h-[250px] items-end gap-2.5">
                    <PercentBar
                      value={item.totalPercent}
                      count={item.totalCount}
                      label={t.totalGraduate}
                      className={COLORS.totalGraduate}
                    />
                    <PercentBar
                      value={item.employedPercent}
                      count={item.employedCount}
                      label={t.employed}
                      className={COLORS.employed}
                    />
                    <PercentBar
                      value={item.unemployedPercent}
                      count={item.unemployedCount}
                      label={t.unemployed}
                      className={COLORS.unemployed}
                    />
                  </div>

                  <p className="mt-3 text-[12px] font-black text-slate-700 dark:text-slate-200">
                    {item.year}
                  </p>
                </div>
              ))}
            </div>

            <p className="mt-3 text-center text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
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
  webHref,
  pdfHref,
  printHtml,
  fileTitle,
  t,
}: {
  title: string;
  subtitle: string;
  selectBox: React.ReactNode;
  excelHref: string;
  wordHref: string;
  webHref: string;
  pdfHref: string;
  printHtml: string;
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

        <ExportDropdown
          excelHref={excelHref}
          wordHref={wordHref}
          webHref={webHref}
          pdfHref={pdfHref}
          printHtml={printHtml}
          fileTitle={fileTitle}
          t={t}
        />
      </div>

      <div className="mt-4 rounded-[24px] border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
        <div className="mb-2 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
          
        </div>
        {selectBox}
      </div>
    </div>
  );
}

function ExportDropdown({
  excelHref,
  wordHref,
  webHref,
  pdfHref,
  printHtml,
  fileTitle,
  t,
}: {
  excelHref: string;
  wordHref: string;
  webHref: string;
  pdfHref: string;
  printHtml: string;
  fileTitle: string;
  t: typeof text.en;
}) {
  return (
    <div className="group relative inline-flex self-start">
      <button
        type="button"
        className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white shadow-lg shadow-slate-900/20 transition hover:bg-[#0b67a3] dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
      >
        <Download className="h-4 w-4" />
        {t.export}
        <span>▾</span>
      </button>

      <div className="invisible absolute right-0 top-full z-40 mt-2 w-60 translate-y-1 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 opacity-0 shadow-2xl shadow-slate-300/60 transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 dark:border-slate-800 dark:bg-slate-950">
        <ExportItem
          href={excelHref}
          fileName={`${fileTitle}.csv`}
          icon={<FileSpreadsheet className="h-4 w-4" />}
          text={t.exportExcel}
        />
        <ExportItem
          href={wordHref}
          fileName={`${fileTitle}.doc`}
          icon={<FileText className="h-4 w-4" />}
          text={t.exportWord}
        />
        <ExportItem
          href={webHref}
          fileName={`${fileTitle}.html`}
          icon={<Printer className="h-4 w-4" />}
          text={t.exportWeb}
        />
        <ExportItem
          href={pdfHref}
          fileName={`${fileTitle}.pdf`}
          icon={<FileText className="h-4 w-4" />}
          text={t.exportPdf}
        />
        <PrintUsersButton html={printHtml} />
      </div>
    </div>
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
  const height = Math.max((value / max) * 225, value === 0 ? 4 : 28);

  return (
    <div className="flex flex-col items-center">
      <p className="mb-1 text-[9px] font-black text-slate-500 dark:text-slate-400">
        {label}
      </p>

      <p className="mb-2 text-[9px] font-black text-slate-800 dark:text-white">
        {value.toLocaleString()}
      </p>

      <div
        className={`w-7 shadow-xl transition-all duration-300 hover:scale-105 ${className}`}
        style={{ height: `${height}px` }}
      />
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
  const height = Math.max((value / 100) * 235, value === 0 ? 4 : 22);

  return (
    <div className="flex flex-col items-center">
      <p className="mb-2 text-[10px] font-black text-slate-800 dark:text-white">
        {value} %
      </p>

      <div
        title={`${label}: ${value}% (${count})`}
        className={`w-9 shadow-xl transition-all duration-300 hover:scale-105 ${className}`}
        style={{ height: `${height}px` }}
      />

      <p className="mt-2 rounded-full bg-white px-2 py-0.5 text-[9px] font-black text-slate-500 shadow-sm dark:bg-slate-900 dark:text-slate-300">
        {count}
      </p>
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
    <div className="m-4 rounded-[24px] bg-slate-50 p-10 text-center text-sm font-bold text-slate-400 dark:bg-slate-950 sm:m-5">
      {text}
    </div>
  );
}
