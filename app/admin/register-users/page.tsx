// file: app/admin/register-users/page.tsx

"use client";

import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import * as XLSX from "xlsx";
import {
  Check,
  CheckCircle2,
  Database,
  Download,
  FileSpreadsheet,
  Loader2,
  Plus,
  Printer,
  Search,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";

import AdminSidebar from "@/components/admin/admin-sidebar";

type Student = {
  _id: string;
  studentId: string;
  name: string;
  createdAt: string;
  approved?: boolean;
};

type Lang = "en" | "mm";

const PREFIX = "CU(Hinthada)";
const PAGE_SIZE = 10;

const text = {
  en: {
    title: "Register Data",
    subtitle: `Excel import/export support. Student ID prefix is always ${PREFIX}.`,
    exportExample: "Export Example",
    exportData: "Export Data",
    printData: "Print",
    importExcel: "Import Excel",
    addStudent: "Add Student",
    manualAdd: "Manual register data add.",
    studentNumber: "University Register Number",
    name: "Name",
    adding: "Adding...",
    addRegisterData: "Add Register Data",
    prefixPreview: "Student ID will be saved as",
    approvedData: "Register Data",
    searchPlaceholder: "Search ID or name...",
    noData: "No data found",
    studentId: "Student ID",
    created: "Created",
    status: "Status",
    approved: "Approved",
    notApproved: "Not Approved",
    approve: "Approve",
    delete: "Delete",
    actions: "Actions",
    loadFailed: "Failed to load data.",
    networkError: "Network error.",
    somethingWrong: "Something went wrong.",
    added: "Register data added.",
    deleted: "Register data deleted.",
    approvedMessage: "Register data approved.",
    importFailed: "Import failed.",
    importSuccess: "Excel imported successfully.",
    invalidExcel: "Invalid Excel file.",
    previous: "Previous",
    next: "Next",
    showing: "Showing",
    of: "of",
  },
  mm: {
    title: "မှတ်ပုံတင်ဒေတာ",
    subtitle: `Excel import/export ပြုလုပ်နိုင်သည်။ Student ID prefix သည် ${PREFIX} ဖြစ်သည်။`,
    exportExample: "နမူနာ Export",
    exportData: "ဒေတာ Export",
    printData: "Print",
    importExcel: "Excel Import",
    addStudent: "ကျောင်းသား ထည့်ရန်",
    manualAdd: "Register data ကို manually ထည့်နိုင်သည်။",
    studentNumber: "တက္ကသိုလ်မှတ်ပုံတင်အမှတ်",
    name: "အမည်",
    adding: "ထည့်နေသည်...",
    addRegisterData: "Register Data ထည့်မည်",
    prefixPreview: "Student ID ကို ဒီလို သိမ်းပါမည်",
    approvedData: "Register Data",
    searchPlaceholder: "ID သို့မဟုတ် အမည်ဖြင့် ရှာရန်...",
    noData: "ဒေတာ မတွေ့ပါ",
    studentId: "Student ID",
    created: "ဖန်တီးသည့်နေ့",
    status: "အခြေအနေ",
    approved: "အတည်ပြုပြီး",
    notApproved: "မအတည်ပြုရသေး",
    approve: "အတည်ပြုမည်",
    delete: "ဖျက်မည်",
    actions: "လုပ်ဆောင်ချက်",
    loadFailed: "ဒေတာ load မအောင်မြင်ပါ။",
    networkError: "Network error ဖြစ်နေသည်။",
    somethingWrong: "တစ်ခုခုမှားနေသည်။",
    added: "Register data ထည့်ပြီးပါပြီ။",
    deleted: "Register data ဖျက်ပြီးပါပြီ။",
    approvedMessage: "Register data အတည်ပြုပြီးပါပြီ။",
    importFailed: "Import မအောင်မြင်ပါ။",
    importSuccess: "Excel import အောင်မြင်ပါသည်။",
    invalidExcel: "Excel file မှားနေသည်။",
    previous: "ရှေ့သို့",
    next: "နောက်သို့",
    showing: "ပြနေသည်",
    of: "ထဲမှ",
  },
};

function cleanText(value: any) {
  return typeof value === "string" ? value.trim() : "";
}

function formatDate(date: string) {
  if (!date) return "N/A";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "N/A";

  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getStudentNumber(studentId: string) {
  return cleanText(studentId).replace(`${PREFIX} `, "").replace(PREFIX, "").trim();
}

function escapeHtml(value: any) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function exportHtml(students: Student[], t: typeof text.en) {
  const rows = students
    .map(
      (student) => `
        <tr>
          <td>${escapeHtml(student.studentId)}</td>
          <td>${escapeHtml(student.name)}</td>
          <td>${escapeHtml(formatDate(student.createdAt))}</td>
          <td>${escapeHtml(student.approved === false ? t.notApproved : t.approved)}</td>
        </tr>`
    )
    .join("");

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(t.title)}</title>
  <style>
    body{font-family:Arial,sans-serif;padding:24px;color:#0f172a}
    h1{font-size:24px;margin:0 0 18px}
    table{width:100%;border-collapse:collapse}
    th,td{border:1px solid #cbd5e1;padding:10px;text-align:left;font-size:13px}
    th{background:#f1f5f9;font-weight:700}
  </style>
</head>
<body>
  <h1>${escapeHtml(t.title)}</h1>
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
  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [importing, setImporting] = useState(false);
  const [actionId, setActionId] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadStudents() {
    try {
      setFetching(true);

      const res = await fetch("/api/admin/register-users", {
        cache: "no-store",
      });

      const data = await res.json();

      if (res.ok) {
        setStudents(Array.isArray(data.students) ? data.students : []);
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

  useEffect(() => {
    setCurrentPage(1);
  }, [query]);

  const totalPages = Math.max(Math.ceil(filteredStudents.length / PAGE_SIZE), 1);
  const safeCurrentPage = Math.min(Math.max(currentPage, 1), totalPages);
  const startIndex = (safeCurrentPage - 1) * PAGE_SIZE;
  const paginatedStudents = filteredStudents.slice(startIndex, startIndex + PAGE_SIZE);
  const pageNumbers = getPagination(safeCurrentPage, totalPages);
  const showingStart = filteredStudents.length === 0 ? 0 : startIndex + 1;
  const showingEnd = Math.min(startIndex + PAGE_SIZE, filteredStudents.length);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const res = await fetch("/api/admin/register-users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ number: number.trim(), name: name.trim() }),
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

  async function approveStudent(id: string) {
    if (!confirm("Approve this register data?")) return;

    setActionId(id);
    setError("");
    setMessage("");

    try {
      const res = await fetch(`/api/admin/register-users/${id}`, {
        method: "PATCH",
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || t.somethingWrong);
        return;
      }

      setMessage(data.message || t.approvedMessage);
      await loadStudents();
    } catch {
      setError(t.networkError);
    } finally {
      setActionId("");
    }
  }

  async function deleteStudent(id: string) {
    if (!confirm("Delete this register data?")) return;

    setActionId(id);
    setError("");
    setMessage("");

    try {
      const res = await fetch(`/api/admin/register-users/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || t.somethingWrong);
        return;
      }

      setMessage(data.message || t.deleted);
      await loadStudents();
    } catch {
      setError(t.networkError);
    } finally {
      setActionId("");
    }
  }

  function exportTemplate() {
    const rows = [
      { studentNumber: "2532", name: "AungPyaeSone" },
      { studentNumber: "2533", name: "Yamin" },
    ];

    const sheet = XLSX.utils.json_to_sheet(rows);
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, "RegisterDataTemplate");
    XLSX.writeFile(book, "register-data-template.xlsx");
  }

  function exportCurrentData() {
    const rows = filteredStudents.map((student) => ({
      studentNumber: getStudentNumber(student.studentId),
      studentId: student.studentId,
      name: student.name,
      approved: student.approved === false ? t.notApproved : t.approved,
      createdAt: student.createdAt,
    }));

    const sheet = XLSX.utils.json_to_sheet(rows);
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, "RegisterData");
    XLSX.writeFile(book, "register-data.xlsx");
  }

  function printCurrentData() {
    const html = exportHtml(filteredStudents, t);
    const printWindow = window.open("", "_blank", "width=1100,height=800");

    if (!printWindow) return;

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ students: studentsToImport }),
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
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <main className="min-h-screen bg-[#eef2f7] text-slate-950 dark:bg-slate-950 dark:text-white">
      <div className="flex min-h-screen">
        <AdminSidebar active="register-users" lang={lang} />

        <section className="min-w-0 flex-1 px-4 pb-8 pt-20 sm:px-6 lg:px-8 lg:pt-8">
          <div className="mx-auto max-w-7xl space-y-5">
            <div className="rounded-[30px] border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
              <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
                <div>
                  <h1 className="text-2xl font-black sm:text-3xl">{t.title}</h1>
                  <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
                    {t.subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <ActionButton onClick={exportTemplate} icon={<FileSpreadsheet />}>
                    {t.exportExample}
                  </ActionButton>

                  <ActionButton onClick={exportCurrentData} icon={<Download />}>
                    {t.exportData}
                  </ActionButton>

                  <ActionButton onClick={printCurrentData} icon={<Printer />}>
                    {t.printData}
                  </ActionButton>

                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={importing}
                    className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-black text-white transition hover:bg-indigo-600 disabled:opacity-60 dark:bg-white dark:text-slate-950 dark:hover:bg-indigo-100"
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
            </div>

            <div className="grid gap-5 xl:grid-cols-[420px_1fr]">
              <form
                onSubmit={handleSubmit}
                className="rounded-[30px] border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 sm:p-6"
              >
                <div className="mb-5 flex items-center gap-3">
                  <div className="rounded-2xl bg-indigo-100 p-3 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                    <Plus className="h-6 w-6" />
                  </div>

                  <div>
                    <h2 className="text-xl font-black">{t.addStudent}</h2>
                    <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                      {t.manualAdd}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <Field label={t.studentNumber}>
                    <input
                      value={number}
                      onChange={(e) => setNumber(e.target.value)}
                      placeholder="2532"
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 font-bold outline-none transition focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                    />
                  </Field>

                  <div className="rounded-2xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm font-black text-indigo-700 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300">
                    <p className="text-xs uppercase tracking-widest opacity-70">
                      {t.prefixPreview}
                    </p>
                    <p className="mt-1 break-all">
                      {PREFIX} {number.trim() || "2532"}
                    </p>
                  </div>

                  <Field label={t.name}>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="AungPyaeSone"
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 font-bold outline-none transition focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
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

              <section className="overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-col gap-4 border-b border-slate-200 p-5 dark:border-slate-800 xl:flex-row xl:items-center xl:justify-between">
                  <div>
                    <h2 className="text-xl font-black">{t.approvedData}</h2>
                    <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
                      {t.showing} {showingStart}-{showingEnd} {t.of}{" "}
                      {filteredStudents.length}
                    </p>
                  </div>

                  <div className="relative w-full xl:w-[320px]">
                    <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 font-bold outline-none transition focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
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
                    <div className="hidden overflow-x-auto lg:block">
                      <table className="min-w-[820px] text-left text-sm">
                        <thead className="bg-slate-50 dark:bg-slate-950">
                          <tr className="text-xs uppercase tracking-widest text-slate-400">
                            <TableHead>{t.studentId}</TableHead>
                            <TableHead>{t.name}</TableHead>
                            <TableHead>{t.created}</TableHead>
                            <TableHead>{t.status}</TableHead>
                            <TableHead>{t.actions}</TableHead>
                          </tr>
                        </thead>

                        <tbody>
                          {paginatedStudents.map((student) => (
                            <tr
                              key={student._id}
                              className="border-t border-slate-100 transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-950"
                            >
                              <td className="px-5 py-4 font-black text-slate-900 dark:text-white">
                                {student.studentId}
                              </td>
                              <td className="px-5 py-4 font-bold text-slate-700 dark:text-slate-200">
                                {student.name}
                              </td>
                              <td className="px-5 py-4 font-semibold text-slate-500 dark:text-slate-400">
                                {formatDate(student.createdAt)}
                              </td>
                              <td className="px-5 py-4">
                                <StatusBadge
                                  approved={student.approved !== false}
                                  approvedText={t.approved}
                                  notApprovedText={t.notApproved}
                                />
                              </td>
                              <td className="px-5 py-4">
                                <div className="flex items-center gap-2">
                                  {student.approved === false && (
                                    <ActionSmallButton
                                      color="green"
                                      disabled={actionId === student._id}
                                      onClick={() => approveStudent(student._id)}
                                    >
                                      <Check className="h-4 w-4" />
                                      {t.approve}
                                    </ActionSmallButton>
                                  )}

                                  <ActionSmallButton
                                    color="red"
                                    disabled={actionId === student._id}
                                    onClick={() => deleteStudent(student._id)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                    {t.delete}
                                  </ActionSmallButton>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="grid gap-3 p-4 lg:hidden">
                      {paginatedStudents.map((student) => (
                        <article
                          key={`mobile-${student._id}`}
                          className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="break-all text-sm font-black text-slate-950 dark:text-white">
                                {student.studentId}
                              </p>
                              <p className="mt-1 text-sm font-bold text-slate-500 dark:text-slate-400">
                                {student.name}
                              </p>
                            </div>

                            <StatusBadge
                              approved={student.approved !== false}
                              approvedText={t.approved}
                              notApprovedText={t.notApproved}
                            />
                          </div>

                          <p className="mt-3 text-xs font-bold text-slate-400">
                            {t.created}: {formatDate(student.createdAt)}
                          </p>

                          <div className="mt-4 grid gap-2 sm:grid-cols-2">
                            {student.approved === false && (
                              <ActionSmallButton
                                color="green"
                                disabled={actionId === student._id}
                                onClick={() => approveStudent(student._id)}
                              >
                                <Check className="h-4 w-4" />
                                {t.approve}
                              </ActionSmallButton>
                            )}

                            <ActionSmallButton
                              color="red"
                              disabled={actionId === student._id}
                              onClick={() => deleteStudent(student._id)}
                            >
                              <Trash2 className="h-4 w-4" />
                              {t.delete}
                            </ActionSmallButton>
                          </div>
                        </article>
                      ))}
                    </div>

                    {totalPages > 1 && (
                      <div className="border-t border-slate-200 p-4 dark:border-slate-800">
                        <Pagination
                          currentPage={safeCurrentPage}
                          totalPages={totalPages}
                          pageNumbers={pageNumbers}
                          setCurrentPage={setCurrentPage}
                          t={t}
                        />
                      </div>
                    )}
                  </>
                )}
              </section>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function ActionButton({
  onClick,
  icon,
  children,
}: {
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-black text-white transition hover:bg-indigo-700 [&_svg]:h-5 [&_svg]:w-5"
    >
      {icon}
      {children}
    </button>
  );
}

function ActionSmallButton({
  children,
  onClick,
  disabled,
  color,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  color: "red" | "green";
}) {
  const className =
    color === "red"
      ? "bg-red-500 hover:bg-red-600"
      : "bg-emerald-500 hover:bg-emerald-600";

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-black text-white transition disabled:opacity-60 ${className}`}
    >
      {children}
    </button>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-black text-slate-700 dark:text-slate-200">
        {label}
      </label>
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
      {success ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
      {text}
    </div>
  );
}

function TableHead({ children }: { children: React.ReactNode }) {
  return <th className="px-5 py-4 font-black">{children}</th>;
}

function StatusBadge({
  approved,
  approvedText,
  notApprovedText,
}: {
  approved: boolean;
  approvedText: string;
  notApprovedText: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-black ${
        approved
          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
          : "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
      }`}
    >
      <CheckCircle2 className="h-4 w-4" />
      {approved ? approvedText : notApprovedText}
    </span>
  );
}

function Pagination({
  currentPage,
  totalPages,
  pageNumbers,
  setCurrentPage,
  t,
}: {
  currentPage: number;
  totalPages: number;
  pageNumbers: Array<number | "dots">;
  setCurrentPage: (page: number) => void;
  t: typeof text.en;
}) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <PageButton
        disabled={currentPage === 1}
        onClick={() => setCurrentPage(Math.max(currentPage - 1, 1))}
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
            onClick={() => setCurrentPage(pageNumber)}
          >
            {pageNumber}
          </PageButton>
        )
      )}

      <PageButton
        disabled={currentPage === totalPages}
        onClick={() => setCurrentPage(Math.min(currentPage + 1, totalPages))}
      >
        {t.next}
      </PageButton>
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
          : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800"
      }`}
    >
      {children}
    </button>
  );
}