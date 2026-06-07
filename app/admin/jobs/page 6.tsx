// file: app/admin/jobs/page.tsx

import type React from "react";
import Image from "next/image";
import { redirect } from "next/navigation";
import {
  Briefcase,
  ChevronDown,
  Download,
  FileSpreadsheet,
  FileText,
  Globe2,
  Mail,
  Search,
} from "lucide-react";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import AdminSidebar from "@/components/admin/admin-sidebar";
import PrintUsersButton from "@/components/admin/print-users-button";

type Lang = "en" | "mm";

type JobRow = {
  id: string;
  userId: string;
  name: string;
  email: string;
  image: string;
  position: string;
  company: string;
  jobType: string;
  location: string;
  salary: string;
  experienceYear: string;
  startDate: string;
  endDate: string;
  status: string;
};

const text = {
  en: {
    pageTitle: "Jobs",
    pageSubtitle: "Filter and export alumni job experience records.",
    searchPlaceholder: "Search name, email, company, position, location...",
    allTypes: "All Types",
    allStatus: "All Status",
    current: "Current",
    past: "Past",
    alumni: "Alumni",
    job: "Job",
    company: "Company",
    type: "Type",
    location: "Location",
    salary: "Salary",
    experienceYear: "Experience",
    date: "Date",
    status: "Status",
    noJobsFound: "No Jobs Found",
    noJobsText: "Try changing search, type, or status filters.",
    export: "Export",
    exportExcel: "Excel",
    exportPdf: "PDF",
    exportPrint: "Print",
    exportWeb: "Web",
    exportTitle: "Jobs Export",
    name: "Name",
    email: "Email",
    position: "Position",
    startDate: "Start Date",
    endDate: "End Date",
    unknown: "Unknown",
    noEmail: "No email",
    totalJobs: "Jobs",
  },
  mm: {
    pageTitle: "အလုပ်အကိုင်များ",
    pageSubtitle: "Alumni job experience များကို filter လုပ်ပြီး export ထုတ်နိုင်သည်။",
    searchPlaceholder: "နာမည်၊ email၊ company၊ position၊ location ဖြင့် ရှာရန်...",
    allTypes: "Type အားလုံး",
    allStatus: "Status အားလုံး",
    current: "လက်ရှိ",
    past: "ယခင်",
    alumni: "Alumni",
    job: "အလုပ်",
    company: "ကုမ္ပဏီ",
    type: "Type",
    location: "တည်နေရာ",
    salary: "လစာ",
    experienceYear: "အတွေ့အကြုံ",
    date: "ရက်စွဲ",
    status: "Status",
    noJobsFound: "Job မတွေ့ပါ",
    noJobsText: "Search၊ Type၊ Status filter ပြောင်းကြည့်ပါ။",
    export: "Export",
    exportExcel: "Excel",
    exportPdf: "PDF",
    exportPrint: "Print",
    exportWeb: "Web",
    exportTitle: "Jobs Export",
    name: "Name",
    email: "Email",
    position: "Position",
    startDate: "Start Date",
    endDate: "End Date",
    unknown: "Unknown",
    noEmail: "Email မရှိပါ",
    totalJobs: "Jobs",
  },
};

function cleanText(value: any) {
  return typeof value === "string" ? value.trim() : "";
}

function firstText(...values: any[]) {
  for (const value of values) {
    const textValue = cleanText(value);
    if (textValue) return textValue;
  }
  return "";
}

function formatDate(value: any) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return cleanText(value);
  return date.toISOString().slice(0, 10);
}

function getUserImage(user: any) {
  return (
    cleanText(user?.profileImage) ||
    cleanText(user?.image) ||
    cleanText(user?.googleImage) ||
    cleanText(user?.googleProfileImage) ||
    "/avatar.png"
  );
}

function getExperiences(user: any) {
  const exp = user?.experience || user?.experiences || user?.workExperience || [];
  return Array.isArray(exp) ? exp : [];
}

function normalizeJob(user: any, experience: any, index: number, t: typeof text.en): JobRow {
  const isCurrent = Boolean(
    experience?.current || experience?.isCurrent || experience?.currentlyWorking || !experience?.endDate,
  );

  return {
    id: `${String(user?._id || "user")}-${String(experience?._id || index)}`,
    userId: String(user?._id || ""),
    name: firstText(user?.name, t.unknown),
    email: firstText(user?.email),
    image: getUserImage(user),
    position: firstText(experience?.position, experience?.title, experience?.jobTitle, t.unknown),
    company: firstText(experience?.company, experience?.companyName, t.unknown),
    jobType: firstText(experience?.jobType, experience?.type, t.unknown),
    location: firstText(experience?.jobLocation, experience?.location, t.unknown),
    salary: firstText(experience?.salary, experience?.salaryRange, t.unknown),
    experienceYear: firstText(experience?.experienceYear, experience?.yearsOfExperience, t.unknown),
    startDate: formatDate(experience?.startDate),
    endDate: isCurrent ? t.current : formatDate(experience?.endDate),
    status: isCurrent ? t.current : t.past,
  };
}

function escapeHtml(value: any) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function exportRows(jobs: JobRow[], t: typeof text.en) {
  return [
    [
      t.name,
      t.email,
      t.position,
      t.company,
      t.type,
      t.location,
      t.salary,
      t.experienceYear,
      t.startDate,
      t.endDate,
      t.status,
    ],
    ...jobs.map((job) => [
      job.name,
      job.email,
      job.position,
      job.company,
      job.jobType,
      job.location,
      job.salary,
      job.experienceYear,
      job.startDate,
      job.endDate,
      job.status,
    ]),
  ];
}

function csvCell(value: any) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

function csvDataUrl(jobs: JobRow[], t: typeof text.en) {
  const csv = exportRows(jobs, t)
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");

  return `data:text/csv;charset=utf-8,${encodeURIComponent(`\uFEFF${csv}`)}`;
}

function exportHtml(jobs: JobRow[], title: string, t: typeof text.en) {
  const rows = jobs
    .map(
      (job) => `
        <tr>
          <td>${escapeHtml(job.name)}</td>
          <td>${escapeHtml(job.email)}</td>
          <td>${escapeHtml(job.position)}</td>
          <td>${escapeHtml(job.company)}</td>
          <td>${escapeHtml(job.jobType)}</td>
          <td>${escapeHtml(job.location)}</td>
          <td>${escapeHtml(job.salary)}</td>
          <td>${escapeHtml(job.experienceYear)}</td>
          <td>${escapeHtml(job.startDate)}</td>
          <td>${escapeHtml(job.endDate)}</td>
          <td><span class="badge">${escapeHtml(job.status)}</span></td>
        </tr>`,
    )
    .join("");

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    *{box-sizing:border-box}
    body{font-family:Arial,sans-serif;margin:0;padding:24px;color:#0f172a;background:#eef2f7}
    .wrap{max-width:1200px;margin:0 auto;background:white;border:1px solid #dbe4ee;border-radius:18px;overflow:hidden;box-shadow:0 14px 40px rgba(15,23,42,.08)}
    .hero{background:linear-gradient(135deg,#00BFC4,#008B8B);padding:22px 24px;color:white}
    h1{font-size:24px;margin:0;font-weight:900}
    p{margin:6px 0 0;font-size:13px;font-weight:700;opacity:.92}
    .table-wrap{overflow-x:auto;padding:14px}
    table{width:100%;border-collapse:separate;border-spacing:0;min-width:1100px;background:#fff;border:1px solid #dbe4ee;border-radius:14px;overflow:hidden}
    th,td{border-bottom:1px solid #e2e8f0;padding:10px 12px;text-align:left;font-size:12px;vertical-align:top}
    th{background:#ecfeff;font-weight:900;color:#0f766e;text-transform:uppercase;letter-spacing:.06em}
    tr:nth-child(even) td{background:#f8fafc}
    tr:last-child td{border-bottom:0}
    .badge{display:inline-block;border-radius:999px;background:#ccfbf1;color:#0f766e;padding:4px 8px;font-weight:900;font-size:11px}
    @media print{body{background:white;padding:0}.wrap{box-shadow:none;border:0;border-radius:0}.table-wrap{padding:0}table{border-radius:0;min-width:0}th{-webkit-print-color-adjust:exact;print-color-adjust:exact}.hero{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
  </style>
</head>
<body>
  <div class="wrap">
    <div class="hero">
      <h1>${escapeHtml(title)}</h1>
      <p>Total jobs: ${jobs.length}</p>
    </div>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>${escapeHtml(t.name)}</th>
            <th>${escapeHtml(t.email)}</th>
            <th>${escapeHtml(t.position)}</th>
            <th>${escapeHtml(t.company)}</th>
            <th>${escapeHtml(t.type)}</th>
            <th>${escapeHtml(t.location)}</th>
            <th>${escapeHtml(t.salary)}</th>
            <th>${escapeHtml(t.experienceYear)}</th>
            <th>${escapeHtml(t.startDate)}</th>
            <th>${escapeHtml(t.endDate)}</th>
            <th>${escapeHtml(t.status)}</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </div>
</body>
</html>`;
}

function htmlDataUrl(jobs: JobRow[], title: string, t: typeof text.en) {
  return `data:text/html;charset=utf-8,${encodeURIComponent(exportHtml(jobs, title, t))}`;
}

function pdfEscape(value: any) {
  return String(value ?? "")
    .replace(/[^\x20-\x7E]/g, "?")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/[\r\n]+/g, " ");
}

function pdfText(value: any, max = 28) {
  const clean = String(value ?? "").replace(/[\r\n]+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 3)}...` : clean;
}

function base64Encode(value: string) {
  return Buffer.from(value, "binary").toString("base64");
}

function pdfDataUrl(jobs: JobRow[], title: string, t: typeof text.en) {
  const pageWidth = 842;
  const pageHeight = 595;
  const margin = 24;
  const tableTop = 492;
  const rowHeight = 24;
  const colWidths = [82, 130, 105, 105, 70, 85, 65, 65, 70, 70];
  const tableWidth = colWidths.reduce((sum, width) => sum + width, 0);
  const headerRow = [
    t.name,
    t.email,
    t.position,
    t.company,
    t.type,
    t.location,
    t.salary,
    t.experienceYear,
    t.startDate,
    t.endDate,
  ];
  const dataRows = jobs.map((job) => [
    job.name,
    job.email,
    job.position,
    job.company,
    job.jobType,
    job.location,
    job.salary,
    job.experienceYear,
    job.startDate,
    job.endDate,
  ]);

  const rowsPerPage = 17;
  const pages: string[][][] = [];
  for (let i = 0; i < dataRows.length; i += rowsPerPage) {
    pages.push([headerRow, ...dataRows.slice(i, i + rowsPerPage)]);
  }
  if (pages.length === 0) pages.push([headerRow]);

  const colX = colWidths.reduce<number[]>(
    (acc, width) => [...acc, acc[acc.length - 1] + width],
    [margin],
  );

  const pageStreams = pages.map((pageRows, pageIndex) => {
    const tableHeight = pageRows.length * rowHeight;
    const commands: string[] = [];

    commands.push("0 0.75 0.77 rg");
    commands.push(`${margin} 520 ${tableWidth} 44 re f`);
    commands.push(
      "BT",
      "/F1 20 Tf",
      "1 1 1 rg",
      `${margin + 14} 546 Td`,
      `(${pdfEscape(title)}) Tj`,
      "ET",
    );
    commands.push(
      "BT",
      "/F1 9 Tf",
      "1 1 1 rg",
      `${margin + 14} 528 Td`,
      `(${pdfEscape(`Total jobs: ${jobs.length}    Page ${pageIndex + 1} of ${pages.length}`)}) Tj`,
      "ET",
    );

    commands.push("0.91 1 1 rg");
    commands.push(`${margin} ${tableTop - rowHeight} ${tableWidth} ${rowHeight} re f`);
    commands.push("0.82 0.89 0.94 RG");
    commands.push("0.06 0.09 0.16 rg");
    commands.push("0.7 w");

    for (let i = 0; i <= pageRows.length; i++) {
      const y = tableTop - i * rowHeight;
      commands.push(`${margin} ${y} m ${margin + tableWidth} ${y} l S`);
    }
    colX.forEach((x) => {
      commands.push(`${x} ${tableTop} m ${x} ${tableTop - tableHeight} l S`);
    });

    pageRows.forEach((row, rowIndex) => {
      row.forEach((cell, colIndex) => {
        const x = colX[colIndex] + 4;
        const y = tableTop - rowIndex * rowHeight - 16;
        const maxChars = [12, 22, 16, 16, 10, 12, 10, 9, 10, 10][colIndex];
        commands.push(
          "BT",
          rowIndex === 0 ? "/F1 7 Tf" : "/F1 6.6 Tf",
          rowIndex === 0 ? "0 0.45 0.42 rg" : "0 0 0 rg",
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
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjectNumbers.map((num) => `${num} 0 R`).join(" ")}] /Count ${pageStreams.length} >>\nendobj\n`,
  );

  pageStreams.forEach((stream, index) => {
    const pageObj = 3 + index * 2;
    const contentObj = pageObj + 1;
    objects.push(
      `${pageObj} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 ${fontObjectNumber} 0 R >> >> /Contents ${contentObj} 0 R >>\nendobj\n`,
    );
    objects.push(
      `${contentObj} 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`,
    );
  });

  objects.push(`${fontObjectNumber} 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n`);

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

export default async function AdminJobsPage({
  searchParams,
}: {
  searchParams?:
    | Promise<{ q?: string; type?: string; status?: string; lang?: Lang }>
    | { q?: string; type?: string; status?: string; lang?: Lang };
}) {
  const resolvedSearchParams = await Promise.resolve(searchParams || {});
  const rawQ = cleanText(resolvedSearchParams.q);
  const q = rawQ.toLowerCase();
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

  const users: any[] = await User.find({ role: { $ne: "admin" } })
    .sort({ createdAt: -1 })
    .select(
      "_id name email image profileImage googleImage googleProfileImage role experience experiences workExperience contactInfo createdAt",
    )
    .lean();

  const jobs = users.flatMap((user) =>
    getExperiences(user).map((experience, index) => normalizeJob(user, experience, index, t)),
  );

  const typeOptions = Array.from(
    new Set(jobs.map((job) => job.jobType).filter((type) => type && type !== t.unknown)),
  ).sort((a, b) => a.localeCompare(b));

  const filteredJobs = jobs.filter((job) => {
    const haystack = [
      job.name,
      job.email,
      job.position,
      job.company,
      job.jobType,
      job.location,
      job.salary,
      job.experienceYear,
      job.status,
    ]
      .join(" ")
      .toLowerCase();

    return (
      (!q || haystack.includes(q)) &&
      (!selectedType || job.jobType === selectedType) &&
      (!selectedStatus || job.status === selectedStatus)
    );
  });

  const exportTitle = t.exportTitle;
  const excelHref = csvDataUrl(filteredJobs, t);
  const pdfHref = pdfDataUrl(filteredJobs, exportTitle, t);
  const webHref = htmlDataUrl(filteredJobs, exportTitle, t);
  const printHtml = exportHtml(filteredJobs, exportTitle, t);

  return (
    <main className="min-h-screen bg-[#eef2f7] text-slate-950 dark:bg-slate-950 dark:text-white">
      <div className="flex min-h-screen">
        <AdminSidebar active="jobs" lang={lang} />

        <section className="min-w-0 flex-1 px-2 pb-4 pt-14 sm:px-3 lg:px-4 lg:pt-4">
          <div className="mx-auto max-w-7xl space-y-3">
            <div className="relative z-40 overflow-visible rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-4">
              <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
                <div className="min-w-0">
                  <div className="inline-flex items-center gap-2 rounded-full bg-[#00BFC4]/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-[#008B8B]">
                    <Briefcase size={13} />
                    {filteredJobs.length} / {jobs.length} {t.totalJobs}
                  </div>

                  <h1 className="mt-2 text-xl font-black leading-tight sm:text-2xl">{t.pageTitle}</h1>
                  <p className="mt-0.5 max-w-2xl text-xs font-semibold text-slate-500 sm:text-sm">{t.pageSubtitle}</p>
                </div>

                <div className="relative z-50 flex w-full flex-wrap items-center gap-2 overflow-visible xl:w-auto xl:justify-end">
                  <ExportButton href={excelHref} fileName="jobs.csv" icon={<FileSpreadsheet size={15} />} text={t.exportExcel} />
                  <ExportButton href={pdfHref} fileName="jobs.pdf" icon={<FileText size={15} />} text={t.exportPdf} />

                  <span className="inline-flex [&>button]:inline-flex [&>button]:h-9 [&>button]:items-center [&>button]:gap-2 [&>button]:rounded-xl [&>button]:bg-gradient-to-r [&>button]:from-[#00BFC4] [&>button]:to-[#008B8B] [&>button]:px-3 [&>button]:py-2 [&>button]:text-xs [&>button]:font-black [&>button]:text-white [&>button]:shadow-md [&>button]:shadow-cyan-500/20 [&>button]:transition [&>button]:hover:scale-[1.02]">
                    <PrintUsersButton html={printHtml} />
                  </span>

                  <ExportButton href={webHref} fileName="jobs.html" icon={<Globe2 size={15} />} text={t.exportWeb} />

                  <details className="group relative z-[200] inline-flex overflow-visible">
                    <summary className="flex h-9 cursor-pointer list-none items-center gap-2 rounded-xl bg-slate-950 px-3 py-2 text-xs font-black text-white shadow-md shadow-slate-900/20 transition hover:scale-[1.02] hover:bg-[#008B8B] marker:hidden dark:bg-white dark:text-slate-950 [&::-webkit-details-marker]:hidden">
                      <Download size={15} />
                      {t.export}
                      <ChevronDown className="h-3.5 w-3.5 transition group-open:rotate-180" />
                    </summary>

                    <div className="absolute right-0 top-full z-[9999] mt-2 w-48 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl shadow-slate-400/40 dark:border-slate-800 dark:bg-slate-950 max-[420px]:right-auto max-[420px]:left-0">
                      <ExportItem href={excelHref} fileName="jobs.csv" icon={<FileSpreadsheet size={16} />} text={t.exportExcel} />
                      <ExportItem href={pdfHref} fileName="jobs.pdf" icon={<FileText size={16} />} text={t.exportPdf} />
                      <div className="flex [&>button]:flex [&>button]:w-full [&>button]:items-center [&>button]:gap-3 [&>button]:rounded-xl [&>button]:px-3 [&>button]:py-2 [&>button]:text-left [&>button]:text-sm [&>button]:font-black [&>button]:text-slate-700 [&>button]:transition [&>button]:hover:bg-slate-100 dark:[&>button]:text-slate-200 dark:[&>button]:hover:bg-slate-900">
                        <PrintUsersButton html={printHtml} />
                      </div>
                      <ExportItem href={webHref} fileName="jobs.html" icon={<Globe2 size={16} />} text={t.exportWeb} />
                    </div>
                  </details>
                </div>
              </div>

              <form id="admin-jobs-auto-filter" className="mt-3 grid gap-2 md:grid-cols-[1fr_180px_180px]" action="/admin/jobs">
                <input type="hidden" name="lang" value={lang} />
                <label className="relative block">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    name="q"
                    defaultValue={rawQ}
                    placeholder={t.searchPlaceholder}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm font-bold outline-none transition focus:border-[#00BFC4] focus:bg-white dark:border-slate-800 dark:bg-slate-950"
                  />
                </label>

                <select
                  name="type"
                  defaultValue={selectedType}
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-black outline-none transition focus:border-[#00BFC4] focus:bg-white dark:border-slate-800 dark:bg-slate-950"
                >
                  <option value="">{t.allTypes}</option>
                  {typeOptions.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>

                <select
                  name="status"
                  defaultValue={selectedStatus}
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-black outline-none transition focus:border-[#00BFC4] focus:bg-white dark:border-slate-800 dark:bg-slate-950"
                >
                  <option value="">{t.allStatus}</option>
                  <option value={t.current}>{t.current}</option>
                  <option value={t.past}>{t.past}</option>
                </select>
              </form>

              <script
                dangerouslySetInnerHTML={{
                  __html: `
                    (() => {
                      const form = document.getElementById("admin-jobs-auto-filter");
                      if (!form || form.dataset.ready === "1") return;
                      form.dataset.ready = "1";
                      let timer;
                      const submit = () => {
                        window.clearTimeout(timer);
                        timer = window.setTimeout(() => {
                          if (typeof form.requestSubmit === "function") form.requestSubmit();
                          else form.submit();
                        }, 350);
                      };
                      form.querySelectorAll("input, select").forEach((field) => {
                        if (field.name === "lang") return;
                        field.addEventListener("input", submit);
                        field.addEventListener("change", submit);
                      });
                    })();
                  `,
                }}
              />
            </div>

            <div className="hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:block">
              <div className="overflow-x-auto rounded-2xl">
                <table className="w-full min-w-[1120px] border-separate border-spacing-0">
                  <thead className="bg-slate-50 dark:bg-slate-950">
                    <tr>
                      <TableHead>{t.alumni}</TableHead>
                      <TableHead>{t.job}</TableHead>
                      <TableHead>{t.company}</TableHead>
                      <TableHead>{t.type}</TableHead>
                      <TableHead>{t.location}</TableHead>
                      <TableHead>{t.salary}</TableHead>
                      <TableHead>{t.experienceYear}</TableHead>
                      <TableHead>{t.date}</TableHead>
                      <TableHead>{t.status}</TableHead>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredJobs.map((job) => (
                      <tr key={job.id} className="transition hover:bg-[#00BFC4]/5 dark:hover:bg-slate-950">
                        <td className="border-t border-slate-100 px-4 py-2.5 dark:border-slate-800"><AlumniCell job={job} t={t} /></td>
                        <td className="border-t border-slate-100 px-4 py-2.5 text-xs font-black dark:border-slate-800">{job.position}</td>
                        <td className="border-t border-slate-100 px-4 py-2.5 text-xs font-black dark:border-slate-800">{job.company}</td>
                        <td className="border-t border-slate-100 px-4 py-2.5 dark:border-slate-800"><Badge>{job.jobType}</Badge></td>
                        <td className="border-t border-slate-100 px-4 py-2.5 text-xs font-black text-slate-700 dark:border-slate-800 dark:text-slate-200">{job.location}</td>
                        <td className="border-t border-slate-100 px-4 py-2.5 text-xs font-black dark:border-slate-800">{job.salary}</td>
                        <td className="border-t border-slate-100 px-4 py-2.5 text-xs font-black dark:border-slate-800">{job.experienceYear}</td>
                        <td className="border-t border-slate-100 px-4 py-2.5 text-xs font-black dark:border-slate-800">{job.startDate || t.unknown} - {job.endDate || t.unknown}</td>
                        <td className="border-t border-slate-100 px-4 py-2.5 dark:border-slate-800"><Badge>{job.status}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {filteredJobs.length === 0 && <EmptyJobs t={t} />}
            </div>

            <div className="grid gap-2 lg:hidden">
              {filteredJobs.map((job) => (
                <article key={job.id} className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <AlumniCell job={job} t={t} />
                  <div className="mt-3 rounded-xl bg-[#00BFC4]/10 p-3">
                    <p className="text-sm font-black text-[#008B8B]">{job.position}</p>
                    <p className="mt-1 text-xs font-bold text-slate-600 dark:text-slate-300">{job.company}</p>
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
                    <MiniInfo label={t.type} value={job.jobType} />
                    <MiniInfo label={t.location} value={job.location} />
                    <MiniInfo label={t.salary} value={job.salary} />
                    <MiniInfo label={t.experienceYear} value={job.experienceYear} />
                    <MiniInfo label={t.date} value={`${job.startDate || t.unknown} - ${job.endDate || t.unknown}`} />
                    <MiniInfo label={t.status} value={job.status} />
                  </div>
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

function ExportButton({ href, fileName, icon, text }: { href: string; fileName: string; icon: React.ReactNode; text: string }) {
  return (
    <a href={href} download={fileName} className="inline-flex h-9 items-center gap-2 rounded-xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-3 py-2 text-xs font-black text-white shadow-md shadow-cyan-500/20 transition hover:scale-[1.02]">
      {icon}{text}
    </a>
  );
}

function ExportItem({ href, fileName, icon, text }: { href: string; fileName: string; icon: React.ReactNode; text: string }) {
  return (
    <a href={href} download={fileName} className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-black text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900">
      {icon}{text}
    </a>
  );
}

function TableHead({ children }: { children: React.ReactNode }) {
  return <th className="px-4 py-3 text-left text-xs font-black uppercase tracking-widest text-slate-400">{children}</th>;
}

function AlumniCell({ job, t }: { job: JobRow; t: typeof text.en }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Image src={job.image} alt={job.name || t.alumni} width={40} height={40} className="h-10 w-10 rounded-xl border border-slate-100 bg-slate-50 object-cover dark:border-slate-800 dark:bg-slate-950" />
      <div className="min-w-0">
        <h3 className="line-clamp-1 text-sm font-black">{job.name || t.unknown}</h3>
        <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-bold text-slate-400"><Mail size={12} className="shrink-0" /><span className="line-clamp-1">{job.email || t.noEmail}</span></p>
      </div>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex rounded-full bg-[#00BFC4]/10 px-2.5 py-1 text-[11px] font-black text-[#008B8B] dark:bg-slate-950 dark:text-cyan-300">{children}</span>;
}

function MiniInfo({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="min-w-0 rounded-xl bg-slate-50 p-2.5 dark:bg-slate-950">
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</p>
      <p className="mt-0.5 break-words text-xs font-black">{value}</p>
    </div>
  );
}

function EmptyJobs({ t }: { t: typeof text.en }) {
  return (
    <div className="rounded-2xl bg-white p-8 text-center dark:bg-slate-900">
      <Briefcase className="mx-auto h-10 w-10 text-slate-400" />
      <h2 className="mt-4 text-xl font-black">{t.noJobsFound}</h2>
      <p className="mt-1 text-sm font-bold text-slate-400">{t.noJobsText}</p>
    </div>
  );
}
