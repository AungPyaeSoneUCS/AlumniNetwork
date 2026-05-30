// file: app/admin/register-users/page.tsx

"use client";

import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import * as XLSX from "xlsx";
import {
  CheckCircle2,
  Database,
  Download,
  FileSpreadsheet,
  FileText,
  Loader2,
  Plus,
  Printer,
  Search,
  ShieldCheck,
  Upload,
  UserCheck,
  XCircle,
} from "lucide-react";

import AdminSidebar from "@/components/admin/admin-sidebar";

type Student = {
  _id: string;
  studentId: string;
  name: string;
  createdAt: string;
};

type Lang = "en" | "mm";

const PREFIX = "CU(Hinthada)";
const PAGE_SIZE = 10;

const text = {
  en: {
    title: "Register Data",
    subtitle: `Excel import/export support. Prefix is always ${PREFIX}.`,
    exportExample: "Export Example",
    exportData: "Export Data",
    exportCsv: "Excel (.csv)",
    exportWord: "Word (.doc)",
    exportWeb: "Web (.html)",
    printPdf: "Print / PDF",
    importExcel: "Import Excel",
    addStudent: "Add Student",
    manualAdd: "Manual register data add.",
    universityPrefix: "University Prefix",
    studentNumber: "University Register Number",
    name: "Name",
    adding: "Adding...",
    addRegisterData: "Add Register Data",
    approvedData: "Approved Register Data",
    total: "Total",
    filtered: "Filtered",
    searchPlaceholder: "Search ID or name...",
    noData: "No data found",
    studentId: "Student ID",
    created: "Created",
    status: "Status",
    approved: "Approved",
    showing: "Showing",
    of: "of",
    page: "Page",
    previous: "Previous",
    next: "Next",
    loadFailed: "Failed to load data.",
    networkError: "Network error.",
    somethingWrong: "Something went wrong.",
    added: "Register data added.",
    importFailed: "Import failed.",
    importSuccess: "Excel imported successfully.",
    invalidExcel: "Invalid Excel file.",
    exportTitle: "Approved Register Data",
  },

  mm: {
    title: "မှတ်ပုံတင်ဒေတာ",
    subtitle: `Excel import/export ပြုလုပ်နိုင်သည်။ Prefix သည် ${PREFIX} ဖြစ်သည်။`,
    exportExample: "နမူနာ Export",
    exportData: "ဒေတာ Export",
    exportCsv: "Excel (.csv)",
    exportWord: "Word (.doc)",
    exportWeb: "Web (.html)",
    printPdf: "Print / PDF",
    importExcel: "Excel Import",
    addStudent: "ကျောင်းသား ထည့်ရန်",
    manualAdd: "Register data ကို manually ထည့်နိုင်သည်။",
    universityPrefix: "တက္ကသိုလ် Prefix",
    studentNumber: "တက္ကသိုလ်မှတ်ပုံတင်အမှတ်",
    name: "အမည်",
    adding: "ထည့်နေသည်...",
    addRegisterData: "Register Data ထည့်မည်",
    approvedData: "အတည်ပြုပြီး Register Data",
    total: "စုစုပေါင်း",
    filtered: "ရှာထားသော ဒေတာ",
    searchPlaceholder: "ID သို့မဟုတ် အမည်ဖြင့် ရှာရန်...",
    noData: "ဒေတာ မတွေ့ပါ",
    studentId: "Student ID",
    created: "ဖန်တီးသည့်နေ့",
    status: "အခြေအနေ",
    approved: "အတည်ပြုပြီး",
    showing: "ပြနေသည်",
    of: "ထဲမှ",
    page: "စာမျက်နှာ",
    previous: "ရှေ့သို့",
    next: "နောက်သို့",
    loadFailed: "ဒေတာ load မအောင်မြင်ပါ။",
    networkError: "Network error ဖြစ်နေသည်။",
    somethingWrong: "တစ်ခုခုမှားနေသည်။",
    added: "Register data ထည့်ပြီးပါပြီ။",
    importFailed: "Import မအောင်မြင်ပါ။",
    importSuccess: "Excel import အောင်မြင်ပါသည်။",
    invalidExcel: "Excel file မှားနေသည်။",
    exportTitle: "Approved Register Data",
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
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatDate(date?: string) {
  if (!date) return "N/A";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "N/A";

  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function csvCell(value: any) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

function csvDataUrl(students: Student[], t: typeof text.en) {
  const rows = [
    [t.studentId, t.name, t.created, t.status],
    ...students.map((student) => [
      student.studentId,
      student.name,
      formatDate(student.createdAt),
      t.approved,
    ]),
  ];

  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
  return `data:text/csv;charset=utf-8,${encodeURIComponent(`\uFEFF${csv}`)}`;
}

function exportHtml(students: Student[], title: string, t: typeof text.en) {
  const rows = students
    .map(
      (student) => `
        <tr>
          <td>${escapeHtml(student.studentId)}</td>
          <td>${escapeHtml(student.name)}</td>
          <td>${escapeHtml(formatDate(student.createdAt))}</td>
          <td>${escapeHtml(t.approved)}</td>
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
    h1{font-size:24px;margin:0 0 8px}
    p{font-size:13px;color:#64748b;margin:0 0 18px}
    table{width:100%;border-collapse:collapse}
    th,td{border:1px solid #cbd5e1;padding:10px;text-align:left;font-size:13px}
    th{background:#f1f5f9;font-weight:700}
    tr:nth-child(even){background:#f8fafc}
    .badge{display:inline-block;border-radius:999px;background:#dcfce7;color:#15803d;padding:4px 10px;font-weight:700;font-size:12px}
  </style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  <p>Total: ${students.length}</p>
  <table>
    <thead>
      <tr>
        <th>${escapeHtml(t.studentId)}</th>
        <th>${escapeHtml(t.name)}</th>
        <th>${escapeHtml(t.created)}</th>
        <th>${escapeHtml(t.status)}</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>`;
}

function wordDataUrl(students: Student[], title: string, t: typeof text.en) {
  return `data:application/msword;charset=utf-8,${encodeURIComponent(
    exportHtml(students, title, t)
  )}`;
}

function htmlDataUrl(students: Student[], title: string, t: typeof text.en) {
  return `data:text/html;charset=utf-8,${encodeURIComponent(
    exportHtml(students, title, t)
  )}`;
}

function printHtml(html: string) {
  const printWindow = window.open("", "_blank", "width=1100,height=800");

  if (!printWindow) return;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
}

function getPagination(currentPage: number, totalPages: number) {
  const pages: Array<number | "dots"> = [];

  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i += 1) pages.push(i);
    return pages;
  }

  pages.push(1);
  if (currentPage > 4) pages.push("dots");

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let i = start; i <= end; i += 1) pages.push(i);

  if (currentPage < totalPages - 3) pages.push("dots");
  pages.push(totalPages);

  return pages;
}

export default function RegisterUserDataAddPage() {
  const searchParams = useSearchParams();
  const lang: Lang = searchParams.get("lang") === "mm" ? "mm" : "en";
  const t = text[lang];

  const fileRef = useRef<HTMLInputElement | null>(null);

  const [number, setNumber] = useState("");
  const [name, setName] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [importing, setImporting] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadStudents() {
    try {
      setFetching(true);
      setError("");

      const res = await fetch("/api/admin/register-users", {
        cache: "no-store",
      });

      const data = await res.json();

      if (res.ok) {
        setStudents(data.students || []);
      } else {
        setError(data.error || t.loadFailed);
      }
    } catch {
      setError(t.networkError);
    } finally {
      setFetching(false);
    }
  }

  useEffect(() => {
    loadStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredStudents = useMemo(() => {
    const keyword = query.toLowerCase().trim();

    if (!keyword) return students;

    return students.filter(
      (student) =>
        student.studentId.toLowerCase().includes(keyword) ||
        student.name.toLowerCase().includes(keyword)
    );
  }, [students, query]);

  const totalPages = Math.max(Math.ceil(filteredStudents.length / PAGE_SIZE), 1);
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedStudents = filteredStudents.slice(startIndex, startIndex + PAGE_SIZE);
  const pageNumbers = getPagination(currentPage, totalPages);
  const showingStart = filteredStudents.length === 0 ? 0 : startIndex + 1;
  const showingEnd = Math.min(startIndex + PAGE_SIZE, filteredStudents.length);

  const exportTitle = t.exportTitle;
  const excelHref = csvDataUrl(filteredStudents, t);
  const wordHref = wordDataUrl(filteredStudents, exportTitle, t);
  const webHref = htmlDataUrl(filteredStudents, exportTitle, t);
  const printContent = exportHtml(filteredStudents, exportTitle, t);

  useEffect(() => {
    setPage(1);
  }, [query]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const res = await fetch("/api/admin/register-users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          number,
          name,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || t.somethingWrong);
        return;
      }

      setMessage(data.message || t.added);
      setNumber("");
      setName("");
      await loadStudents();
    } catch {
      setError(t.networkError);
    } finally {
      setLoading(false);
    }
  }

  function exportTemplate() {
    const rows = [
      {
        studentNumber: "2532",
        name: "AungPyaeSone",
      },
      {
        studentNumber: "2533",
        name: "Yamin",
      },
    ];

    const sheet = XLSX.utils.json_to_sheet(rows);
    const book = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(book, sheet, "RegisterDataTemplate");
    XLSX.writeFile(book, "register-data-template.xlsx");
  }

  function exportCurrentDataXlsx() {
    const rows = filteredStudents.map((student) => ({
      studentNumber: student.studentId.replace(`${PREFIX} `, ""),
      studentId: student.studentId,
      name: student.name,
      createdAt: student.createdAt,
    }));

    const sheet = XLSX.utils.json_to_sheet(rows);
    const book = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(book, sheet, "RegisterData");
    XLSX.writeFile(book, "register-data.xlsx");
  }

  async function handleImportExcel(file: File) {
    setImporting(true);
    setMessage("");
    setError("");

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer);
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];

      const rows = XLSX.utils.sheet_to_json<{
        studentNumber?: string | number;
        number?: string | number;
        name?: string;
      }>(sheet);

      const studentsToImport = rows
        .map((row) => ({
          number: String(row.studentNumber || row.number || "").trim(),
          name: String(row.name || "").trim(),
        }))
        .filter((student) => student.number && student.name);

      const res = await fetch("/api/admin/register-users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          students: studentsToImport,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || t.importFailed);
        return;
      }

      setMessage(data.message || t.importSuccess);
      await loadStudents();
    } catch {
      setError(t.invalidExcel);
    } finally {
      setImporting(false);

      if (fileRef.current) {
        fileRef.current.value = "";
      }
    }
  }

  return (
    <main className="min-h-screen bg-[#eef2f7] text-slate-950 dark:bg-slate-950 dark:text-white">
      <div className="flex min-h-screen">
        <AdminSidebar active="register-users" lang={lang} />

        <section className="min-w-0 flex-1 px-4 pb-8 pt-20 sm:px-6 lg:px-8 lg:pt-8">
          <div className="mx-auto max-w-7xl space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard title={t.total} value={students.length} icon={<Database />} />
              <StatCard title={t.filtered} value={filteredStudents.length} icon={<Search />} />
              <StatCard title={t.approved} value={students.length} icon={<CheckCircle2 />} />
              <StatCard title={PREFIX} value={students.length} icon={<UserCheck />} />
            </div>

            <div className="rounded-[34px] border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20">
              <div className="mb-5 flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
                <div>
                  <h1 className="text-2xl font-black sm:text-3xl">{t.title}</h1>
                  <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
                    {t.subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={exportTemplate}
                    className="flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-black text-white hover:bg-emerald-700"
                  >
                    <FileSpreadsheet className="h-5 w-5" />
                    {t.exportExample}
                  </button>

                  <button
                    type="button"
                    onClick={exportCurrentDataXlsx}
                    className="flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-black text-white hover:bg-indigo-700"
                  >
                    <Download className="h-5 w-5" />
                    {t.exportData}
                  </button>

                  <div className="group relative inline-flex">
                    <button
                      type="button"
                      className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-black text-white transition hover:bg-indigo-600 dark:bg-white dark:text-slate-950 dark:hover:bg-indigo-100"
                    >
                      <FileText className="h-5 w-5" />
                      Export ▾
                    </button>

                    <div className="invisible absolute right-0 top-full z-40 mt-2 w-56 translate-y-1 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 opacity-0 shadow-2xl shadow-slate-300/60 transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 dark:border-slate-800 dark:bg-slate-950">
                      <ExportItem
                        href={excelHref}
                        fileName="register-data.csv"
                        icon={<FileSpreadsheet size={16} />}
                        text={t.exportCsv}
                      />
                      <ExportItem
                        href={wordHref}
                        fileName="register-data.doc"
                        icon={<FileText size={16} />}
                        text={t.exportWord}
                      />
                      <ExportItem
                        href={webHref}
                        fileName="register-data.html"
                        icon={<FileText size={16} />}
                        text={t.exportWeb}
                      />
                      <button
                        type="button"
                        onClick={() => printHtml(printContent)}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-black text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
                      >
                        <Printer size={16} />
                        {t.printPdf}
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={importing}
                    className="flex items-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-black text-white hover:bg-slate-800 disabled:opacity-60 dark:bg-white dark:text-slate-950"
                  >
                    {importing ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Upload className="h-5 w-5" />
                    )}
                    {t.importExcel}
                  </button>

                  <input
                    ref={fileRef}
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    hidden
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImportExcel(file);
                    }}
                  />
                </div>
              </div>

              <div className="grid gap-5 xl:grid-cols-[420px_1fr]">
                <form
                  onSubmit={handleSubmit}
                  className="rounded-[30px] border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950"
                >
                  <div className="mb-5 flex items-center gap-3">
                    <div className="rounded-2xl bg-indigo-100 p-3 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                      <ShieldCheck />
                    </div>

                    <div>
                      <h2 className="text-xl font-black">{t.addStudent}</h2>
                      <p className="text-sm font-semibold text-slate-500">
                        {t.manualAdd}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <Field label={t.universityPrefix}>
                      <input
                        value={PREFIX}
                        disabled
                        className="w-full rounded-2xl border border-slate-200 bg-slate-200 px-4 py-3 font-bold text-slate-500 dark:border-slate-800 dark:bg-slate-900"
                      />
                    </Field>

                    <Field label={t.studentNumber}>
                      <div className="flex overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                        <span className="flex items-center border-r border-slate-200 px-4 text-xs font-black text-slate-500 dark:border-slate-800">
                          {PREFIX}
                        </span>

                        <input
                          value={number}
                          onChange={(e) => setNumber(e.target.value)}
                          placeholder="2532"
                          className="min-w-0 flex-1 bg-transparent px-4 py-3 font-bold outline-none"
                        />
                      </div>
                    </Field>

                    <Field label={t.name}>
                      <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="AungPyaeSone"
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 font-bold outline-none dark:border-slate-800 dark:bg-slate-900"
                      />
                    </Field>

                    {message && <Alert type="success" text={message} />}
                    {error && <Alert type="error" text={error} />}

                    <button
                      disabled={loading || !number.trim() || !name.trim()}
                      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-4 font-black text-white transition hover:bg-indigo-700 disabled:opacity-60"
                    >
                      {loading ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <Plus className="h-5 w-5" />
                      )}
                      {loading ? t.adding : t.addRegisterData}
                    </button>
                  </div>
                </form>

                <section className="overflow-hidden rounded-[30px] border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
                  <div className="flex flex-col gap-4 border-b border-slate-200 p-5 dark:border-slate-800 xl:flex-row xl:items-center xl:justify-between">
                    <div>
                      <h2 className="text-xl font-black">{t.approvedData}</h2>
                      <p className="text-sm font-semibold text-slate-500">
                        {t.total}: {students.length} • {t.filtered}: {filteredStudents.length}
                      </p>
                    </div>

                    <div className="relative">
                      <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                      <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={t.searchPlaceholder}
                        className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 font-bold outline-none dark:border-slate-800 dark:bg-slate-900 xl:w-[320px]"
                      />
                    </div>
                  </div>

                  {fetching ? (
                    <div className="flex h-[350px] items-center justify-center">
                      <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
                    </div>
                  ) : filteredStudents.length === 0 ? (
                    <div className="p-10 text-center">
                      <Database className="mx-auto h-12 w-12 text-slate-400" />
                      <h3 className="mt-3 text-lg font-black">{t.noData}</h3>
                    </div>
                  ) : (
                    <>
                      <div className="overflow-x-auto">
                        <table className="min-w-[720px] text-left text-sm">
                          <thead className="bg-white dark:bg-slate-900">
                            <tr className="text-xs uppercase text-slate-400">
                              <th className="px-5 py-4">{t.studentId}</th>
                              <th className="px-5 py-4">{t.name}</th>
                              <th className="px-5 py-4">{t.created}</th>
                              <th className="px-5 py-4">{t.status}</th>
                            </tr>
                          </thead>

                          <tbody>
                            {paginatedStudents.map((student) => (
                              <tr
                                key={student._id}
                                className="border-t border-slate-200 transition hover:bg-white dark:border-slate-800 dark:hover:bg-slate-900"
                              >
                                <td className="px-5 py-4 font-black">
                                  {student.studentId}
                                </td>

                                <td className="px-5 py-4 font-bold">{student.name}</td>

                                <td className="px-5 py-4 font-semibold text-slate-500">
                                  {formatDate(student.createdAt)}
                                </td>

                                <td className="px-5 py-4">
                                  <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                                    <CheckCircle2 className="h-4 w-4" />
                                    {t.approved}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        pageNumbers={pageNumbers}
                        setPage={setPage}
                        showingStart={showingStart}
                        showingEnd={showingEnd}
                        totalItems={filteredStudents.length}
                        t={t}
                      />
                    </>
                  )}
                </section>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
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

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-black">{label}</label>
      {children}
    </div>
  );
}

function Alert({ type, text }: { type: "success" | "error"; text: string }) {
  const success = type === "success";

  return (
    <div
      className={`flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold ${
        success
          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
          : "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300"
      }`}
    >
      {success ? (
        <CheckCircle2 className="h-5 w-5" />
      ) : (
        <XCircle className="h-5 w-5" />
      )}
      {text}
    </div>
  );
}

function Pagination({
  currentPage,
  totalPages,
  pageNumbers,
  setPage,
  showingStart,
  showingEnd,
  totalItems,
  t,
}: {
  currentPage: number;
  totalPages: number;
  pageNumbers: Array<number | "dots">;
  setPage: (page: number) => void;
  showingStart: number;
  showingEnd: number;
  totalItems: number;
  t: typeof text.en;
}) {
  return (
    <div className="border-t border-slate-200 p-4 dark:border-slate-800">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
          {t.showing} {showingStart}-{showingEnd} {t.of} {totalItems} • {t.page} {currentPage}/{totalPages}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <PageButton
            disabled={currentPage === 1}
            onClick={() => setPage(Math.max(currentPage - 1, 1))}
          >
            {t.previous}
          </PageButton>

          {pageNumbers.map((pageNumber, index) =>
            pageNumber === "dots" ? (
              <span
                key={`dots-${index}`}
                className="flex h-10 min-w-10 items-center justify-center rounded-xl px-3 text-sm font-black text-slate-400"
              >
                ...
              </span>
            ) : (
              <PageButton
                key={pageNumber}
                active={pageNumber === currentPage}
                onClick={() => setPage(pageNumber)}
              >
                {pageNumber}
              </PageButton>
            )
          )}

          <PageButton
            disabled={currentPage === totalPages}
            onClick={() => setPage(Math.min(currentPage + 1, totalPages))}
          >
            {t.next}
          </PageButton>
        </div>
      </div>
    </div>
  );
}

function PageButton({
  active,
  disabled,
  onClick,
  children,
}: {
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`flex h-10 min-w-10 items-center justify-center rounded-xl px-3 text-sm font-black transition disabled:cursor-not-allowed disabled:opacity-50 ${
        active
          ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/25"
          : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
      }`}
    >
      {children}
    </button>
  );
}
