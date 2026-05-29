// file: app/admin/register-users/page.tsx

"use client";

import type React from "react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import * as XLSX from "xlsx";
import {
  Briefcase,
  CheckCircle2,
  Database,
  Download,
  FileSpreadsheet,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Newspaper,
  Plus,
  Search,
  ShieldCheck,
  Upload,
  UserCheck,
  Users,
  X,
  XCircle,
} from "lucide-react";

type Student = {
  _id: string;
  studentId: string;
  name: string;
  createdAt: string;
};

type Lang = "en" | "mm";

const PREFIX = "CU(Hinthada)";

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
    english: "English",
    myanmar: "Myanmar",
    logout: "Logout",

    title: "Register Data",
    subtitle: `Excel import/export support. Prefix is always ${PREFIX}.`,
    exportExample: "Export Example",
    exportData: "Export Data",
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
    searchPlaceholder: "Search ID or name...",
    noData: "No data found",
    studentId: "Student ID",
    created: "Created",
    status: "Status",
    approved: "Approved",

    loadFailed: "Failed to load data.",
    networkError: "Network error.",
    somethingWrong: "Something went wrong.",
    added: "Register data added.",
    importFailed: "Import failed.",
    importSuccess: "Excel imported successfully.",
    invalidExcel: "Invalid Excel file.",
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
    english: "English",
    myanmar: "မြန်မာ",
    logout: "ထွက်ရန်",

    title: "မှတ်ပုံတင်ဒေတာ",
    subtitle: `Excel import/export ပြုလုပ်နိုင်သည်။ Prefix သည် ${PREFIX} ဖြစ်သည်။`,
    exportExample: "နမူနာ Export",
    exportData: "ဒေတာ Export",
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
    searchPlaceholder: "ID သို့မဟုတ် အမည်ဖြင့် ရှာရန်...",
    noData: "ဒေတာ မတွေ့ပါ",
    studentId: "Student ID",
    created: "ဖန်တီးသည့်နေ့",
    status: "အခြေအနေ",
    approved: "အတည်ပြုပြီး",

    loadFailed: "ဒေတာ load မအောင်မြင်ပါ။",
    networkError: "Network error ဖြစ်နေသည်။",
    somethingWrong: "တစ်ခုခုမှားနေသည်။",
    added: "Register data ထည့်ပြီးပါပြီ။",
    importFailed: "Import မအောင်မြင်ပါ။",
    importSuccess: "Excel import အောင်မြင်ပါသည်။",
    invalidExcel: "Excel file မှားနေသည်။",
  },
};

export default function RegisterUserDataAddPage() {
  const searchParams = useSearchParams();
  const lang: Lang = searchParams.get("lang") === "mm" ? "mm" : "en";
  const t = text[lang];

  const fileRef = useRef<HTMLInputElement | null>(null);

  const [number, setNumber] = useState("");
  const [name, setName] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [query, setQuery] = useState("");

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [importing, setImporting] = useState(false);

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

  function exportCurrentData() {
    const rows = students.map((student) => ({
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

      const studentsToImport = rows.map((row) => ({
        number: String(row.studentNumber || row.number || "").trim(),
        name: String(row.name || "").trim(),
      }));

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
      <input id="admin-sidebar-toggle" type="checkbox" className="peer hidden" />

      <label
        htmlFor="admin-sidebar-toggle"
        className="fixed left-4 top-4 z-[70] flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl bg-white text-slate-900 shadow-xl ring-1 ring-slate-200 transition hover:bg-slate-50 dark:bg-slate-900 dark:text-white dark:ring-slate-800"
      >
        <Menu className="h-5 w-5" />
      </label>

      <label
        htmlFor="admin-sidebar-toggle"
        className="pointer-events-none fixed inset-0 z-40 bg-black/40 opacity-0 transition peer-checked:pointer-events-auto peer-checked:opacity-100"
      />

      <aside className="fixed left-0 top-0 z-50 flex h-screen w-[280px] -translate-x-full flex-col justify-between border-r border-slate-200 bg-white p-5 shadow-2xl transition-transform duration-300 peer-checked:translate-x-0 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <div className="mb-4 flex justify-end">
            <label
              htmlFor="admin-sidebar-toggle"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
            >
              <X className="h-4 w-4" />
            </label>
          </div>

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
            <SideLink href={`/admin/jobs?lang=${lang}`} icon={<Briefcase />} text={t.jobs} />
            <SideLink href={`/admin/posts?lang=${lang}`} icon={<Newspaper />} text={t.posts} />
            <SideLink href={`/admin/register-users?lang=${lang}`} icon={<FileSpreadsheet />} text={t.registerData} active />
          </nav>

          <div className="mt-6 rounded-[22px] border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-950">
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/admin/register-users?lang=en"
                className={`rounded-2xl px-3 py-2 text-center text-xs font-black transition ${
                  lang === "en"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-500 hover:bg-white dark:hover:bg-slate-900"
                }`}
              >
                {t.english}
              </Link>

              <Link
                href="/admin/register-users?lang=mm"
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

      <section className="min-w-0 p-4 pt-20 sm:p-6 sm:pt-20 lg:p-8 lg:pt-20">
        <div className="rounded-[34px] border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-5 flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
            <div>
              <h1 className="text-2xl font-black sm:text-3xl">{t.title}</h1>
              <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
                {t.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={exportTemplate}
                className="flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-black text-white hover:bg-emerald-700"
              >
                <FileSpreadsheet className="h-5 w-5" />
                {t.exportExample}
              </button>

              <button
                onClick={exportCurrentData}
                className="flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-black text-white hover:bg-indigo-700"
              >
                <Download className="h-5 w-5" />
                {t.exportData}
              </button>

              <button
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

            <section className="rounded-[30px] border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex flex-col gap-4 border-b border-slate-200 p-5 dark:border-slate-800 xl:flex-row xl:items-center xl:justify-between">
                <div>
                  <h2 className="text-xl font-black">{t.approvedData}</h2>
                  <p className="text-sm font-semibold text-slate-500">
                    {t.total}: {students.length}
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
                <div className="overflow-x-auto">
                  <table className="min-w-[720px] text-left text-sm">
                    <thead>
                      <tr className="text-xs uppercase text-slate-400">
                        <th className="px-5 py-4">{t.studentId}</th>
                        <th className="px-5 py-4">{t.name}</th>
                        <th className="px-5 py-4">{t.created}</th>
                        <th className="px-5 py-4">{t.status}</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredStudents.map((student) => (
                        <tr
                          key={student._id}
                          className="border-t border-slate-200 dark:border-slate-800"
                        >
                          <td className="px-5 py-4 font-black">
                            {student.studentId}
                          </td>

                          <td className="px-5 py-4 font-bold">
                            {student.name}
                          </td>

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
              )}
            </section>
          </div>
        </div>
      </section>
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

function formatDate(date: string) {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}