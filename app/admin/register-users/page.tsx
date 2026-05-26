// file: app/admin/register-users/page.tsx

"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import * as XLSX from "xlsx";
import {
  Briefcase,
  CheckCircle2,
  Database,
  Download,
  FileSpreadsheet,
  LayoutDashboard,
  Loader2,
  Newspaper,
  Plus,
  Search,
  ShieldCheck,
  Upload,
  UserCheck,
  Users,
  XCircle,
} from "lucide-react";

type Student = {
  _id: string;
  studentId: string;
  name: string;
  createdAt: string;
};

const PREFIX = "CU(Hinthada)";

export default function RegisterUserDataAddPage() {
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
        setError(data.error || "Failed to load data.");
      }
    } catch {
      setError("Network error.");
    } finally {
      setFetching(false);
    }
  }

  useEffect(() => {
    loadStudents();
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
        setError(data.error || "Something went wrong.");
        return;
      }

      setMessage(data.message || "Register data added.");
      setNumber("");
      setName("");
      await loadStudents();
    } catch {
      setError("Network error.");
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
        setError(data.error || "Import failed.");
        return;
      }

      setMessage(data.message || "Excel imported successfully.");
      await loadStudents();
    } catch {
      setError("Invalid Excel file.");
    } finally {
      setImporting(false);

      if (fileRef.current) {
        fileRef.current.value = "";
      }
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 p-2 text-slate-950 dark:bg-slate-950 dark:text-white">
      <div className="mx-auto grid max-w-[1600px] gap-5 lg:grid-cols-[270px_1fr]">
        <aside className="rounded-[34px] border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
          <div className="rounded-[28px] bg-gradient-to-br from-indigo-600 to-purple-600 p-6 text-white">
            <p className="text-sm font-bold text-white/70">Admin</p>
            <h1 className="mt-2 text-2xl font-black">Alumni Panel</h1>
          </div>

          <nav className="mt-6 space-y-3">
            <SideLink href="/admin/dashboard" icon={<LayoutDashboard />} text="Dashboard" />
            <SideLink href="/admin/users" icon={<Users />} text="Users" />
            <SideLink href="/admin/jobs" icon={<Briefcase />} text="Jobs" />
            <SideLink href="/admin/posts" icon={<Newspaper />} text="Posts" />
            <SideLink href="/admin/register-users" icon={<UserCheck />} text="Register Data" active />
          </nav>
        </aside>

        <section className="rounded-[34px] border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-5 flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
            <div>
              <h1 className="text-3xl font-black">Register Data</h1>
              <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
                Excel import/export support. Prefix is always {PREFIX}.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={exportTemplate}
                className="flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-black text-white"
              >
                <FileSpreadsheet className="h-5 w-5" />
                Export Example
              </button>

              <button
                onClick={exportCurrentData}
                className="flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-black text-white"
              >
                <Download className="h-5 w-5" />
                Export Data
              </button>

              <button
                onClick={() => fileRef.current?.click()}
                disabled={importing}
                className="flex items-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-black text-white disabled:opacity-60 dark:bg-white dark:text-slate-950"
              >
                {importing ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Upload className="h-5 w-5" />
                )}
                Import Excel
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
                  <h2 className="text-xl font-black">Add Student</h2>
                  <p className="text-sm font-semibold text-slate-500">
                    Manual register data add.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <Field label="University Prefix">
                  <input
                    value={PREFIX}
                    disabled
                    className="w-full rounded-2xl border border-slate-200 bg-slate-200 px-4 py-3 font-bold text-slate-500 dark:border-slate-800 dark:bg-slate-900"
                  />
                </Field>

                <Field label="တက္ကသိုလ်မှတ်ပုံတင်အမှတ်">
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

                <Field label="အမည်">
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
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-4 font-black text-white disabled:opacity-60"
                >
                  {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Plus className="h-5 w-5" />}
                  {loading ? "Adding..." : "Add Register Data"}
                </button>
              </div>
            </form>

            <section className="rounded-[30px] border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex flex-col gap-4 border-b border-slate-200 p-5 dark:border-slate-800 xl:flex-row xl:items-center xl:justify-between">
                <div>
                  <h2 className="text-xl font-black">Approved Register Data</h2>
                  <p className="text-sm font-semibold text-slate-500">
                    Total: {students.length}
                  </p>
                </div>

                <div className="relative">
                  <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search ID or name..."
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
                  <h3 className="mt-3 text-lg font-black">No data found</h3>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="text-xs uppercase text-slate-400">
                        <th className="px-5 py-4">Student ID</th>
                        <th className="px-5 py-4">Name</th>
                        <th className="px-5 py-4">Created</th>
                        <th className="px-5 py-4">Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredStudents.map((student) => (
                        <tr
                          key={student._id}
                          className="border-t border-slate-200 dark:border-slate-800"
                        >
                          <td className="px-5 py-4 font-black">{student.studentId}</td>
                          <td className="px-5 py-4 font-bold">{student.name}</td>
                          <td className="px-5 py-4 font-semibold text-slate-500">
                            {formatDate(student.createdAt)}
                          </td>
                          <td className="px-5 py-4">
                            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                              <CheckCircle2 className="h-4 w-4" />
                              Approved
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
      className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-black transition ${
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
      {success ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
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