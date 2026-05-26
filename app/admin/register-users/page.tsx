// file: app/admin/register-users/page.tsx

"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Database,
  LayoutDashboard,
  ListChecks,
  Loader2,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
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
  const [number, setNumber] = useState("");
  const [name, setName] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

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
        setError(data.error || "Failed to load register data.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setFetching(false);
    }
  }

  useEffect(() => {
    loadStudents();
  }, []);

  const finalStudentId = `${PREFIX} ${number.trim() || "----"}`;

  const filteredStudents = useMemo(() => {
    const keyword = query.trim().toLowerCase();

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
          number: number.trim(),
          name: name.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }

      setMessage("Register user data added successfully.");
      setNumber("");
      setName("");
      await loadStudents();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="h-screen overflow-hidden bg-[#eef2f7] p-4 text-slate-950 dark:bg-slate-950 dark:text-white">
      <div className="mx-auto flex h-full max-w-[1600px] gap-5 overflow-hidden">
        <aside className="hidden h-full w-[270px] shrink-0 flex-col justify-between rounded-[34px] border border-slate-200 bg-white p-5 shadow-2xl shadow-slate-200/70 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/30 lg:flex">
          <div>
            <div className="rounded-[28px] bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 p-6 text-white shadow-xl shadow-indigo-500/25">
              <p className="text-sm font-bold text-white/75">Admin</p>
              <h1 className="mt-2 text-2xl font-black">Alumni Panel</h1>
            </div>

            <nav className="mt-7 space-y-3">
              <SideLink
                href="/admin/dashboard"
                icon={<LayoutDashboard />}
                text="Dashboard"
              />
              <SideLink href="/admin/users" icon={<Users />} text="Users" />
              <SideLink
                href="/admin/register-users"
                icon={<UserCheck />}
                text="Register Data"
                active
              />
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

        <section className="min-w-0 flex-1 overflow-hidden rounded-[34px] border border-slate-200 bg-white/80 shadow-2xl shadow-slate-200/70 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-black/30">
          <div className="h-full overflow-y-auto p-4 sm:p-5 lg:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <Link
                  href="/admin/dashboard"
                  className="mb-3 inline-flex items-center gap-2 text-sm font-black text-slate-500 hover:text-indigo-600 dark:text-slate-400"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Dashboard
                </Link>

                <h1 className="text-2xl font-black sm:text-3xl">
                  Register User Data Add Page
                </h1>

                <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
                  Admin က တက္ကသိုလ်မှတ်ပုံတင်အမှတ် နှင့် အမည် ကို ကြိုတင်ထည့်ထားပါ။
                </p>
              </div>

              <div className="rounded-[22px] bg-indigo-600 px-5 py-3 text-sm font-black text-white shadow-lg shadow-indigo-500/25">
                Prefix: {PREFIX}
              </div>
            </div>

            <section className="grid gap-4 md:grid-cols-3">
              <StatCard
                title="Approved Data"
                value={students.length}
                icon={<Database />}
                color="from-indigo-500 to-violet-500"
              />
              <StatCard
                title="Filtered Result"
                value={filteredStudents.length}
                icon={<ListChecks />}
                color="from-emerald-500 to-green-400"
              />
              <StatCard
                title="System Status"
                value="Active"
                icon={<ShieldCheck />}
                color="from-pink-500 to-rose-400"
              />
            </section>

            <section className="mt-5 grid gap-5 xl:grid-cols-[430px_1fr]">
              <form
                onSubmit={handleSubmit}
                className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-950 dark:shadow-black/20"
              >
                <div className="mb-6 flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-[22px] bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">
                    <UserCheck className="h-7 w-7" />
                  </div>

                  <div>
                    <h2 className="text-xl font-black">
                      Add Approved Student
                    </h2>
                    <p className="text-sm font-semibold text-slate-400">
                      Only matched data can register.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <InputBlock label="University Prefix">
                    <input
                      value={PREFIX}
                      disabled
                      className="w-full rounded-[20px] border border-slate-200 bg-slate-100 px-4 py-3 text-sm font-black text-slate-500 outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                    />
                  </InputBlock>

                  <InputBlock label="တက္ကသိုလ်မှတ်ပုံတင်အမှတ်">
                    <div className="flex overflow-hidden rounded-[20px] border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900">
                      <span className="flex items-center border-r border-slate-200 px-4 text-xs font-black text-slate-500 dark:border-slate-800">
                        {PREFIX}
                      </span>

                      <input
                        value={number}
                        onChange={(e) => setNumber(e.target.value)}
                        placeholder="2532"
                        className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm font-bold outline-none placeholder:text-slate-400"
                      />
                    </div>

                    <p className="mt-2 rounded-2xl bg-indigo-50 px-4 py-3 text-xs font-black text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300">
                      Final ID: {finalStudentId}
                    </p>
                  </InputBlock>

                  <InputBlock label="အမည်">
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="AungPyaeSone"
                      className="w-full rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold outline-none placeholder:text-slate-400 focus:border-indigo-400 dark:border-slate-800 dark:bg-slate-900"
                    />
                  </InputBlock>

                  {message && (
                    <Alert type="success" text={message} />
                  )}

                  {error && (
                    <Alert type="error" text={error} />
                  )}

                  <button
                    disabled={loading || !number.trim() || !name.trim()}
                    className="flex w-full items-center justify-center gap-2 rounded-[22px] bg-slate-950 px-5 py-4 text-sm font-black text-white shadow-xl shadow-slate-900/20 transition hover:-translate-y-0.5 hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-slate-950 dark:hover:bg-indigo-500 dark:hover:text-white"
                  >
                    {loading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Plus className="h-5 w-5" />
                    )}
                    {loading ? "Adding..." : "Add Register Data"}
                  </button>
                </div>
              </form>

              <section className="overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-950 dark:shadow-black/20">
                <div className="border-b border-slate-200 p-5 dark:border-slate-800">
                  <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                    <div>
                      <h2 className="text-xl font-black">
                        Approved Register User Data
                      </h2>
                      <p className="mt-1 text-sm font-semibold text-slate-400">
                        Admin ထည့်ထားသော register ခွင့်ပြု data များ။
                      </p>
                    </div>

                    <div className="relative w-full xl:w-[320px]">
                      <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search ID or name..."
                        className="w-full rounded-[20px] border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm font-bold outline-none focus:border-indigo-400 dark:border-slate-800 dark:bg-slate-900"
                      />
                    </div>
                  </div>
                </div>

                {fetching ? (
                  <div className="flex h-[360px] items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
                  </div>
                ) : filteredStudents.length === 0 ? (
                  <div className="p-10 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[24px] bg-slate-100 text-slate-400 dark:bg-slate-900">
                      <Database className="h-8 w-8" />
                    </div>

                    <h3 className="mt-4 text-xl font-black">
                      No Register Data Found
                    </h3>

                    <p className="mt-1 text-sm font-bold text-slate-400">
                      Add student ID and name from the left form.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="hidden overflow-x-auto lg:block">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-black uppercase tracking-widest text-slate-400 dark:bg-slate-900">
                          <tr>
                            <th className="px-5 py-4">Student ID</th>
                            <th className="px-5 py-4">Name</th>
                            <th className="px-5 py-4">Created</th>
                            <th className="px-5 py-4 text-right">Status</th>
                          </tr>
                        </thead>

                        <tbody>
                          {filteredStudents.map((student) => (
                            <tr
                              key={student._id}
                              className="border-t border-slate-200 transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900"
                            >
                              <td className="px-5 py-4 font-black">
                                {student.studentId}
                              </td>
                              <td className="px-5 py-4 font-bold">
                                {student.name}
                              </td>
                              <td className="px-5 py-4 font-semibold text-slate-400">
                                {formatDate(student.createdAt)}
                              </td>
                              <td className="px-5 py-4 text-right">
                                <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-black text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300">
                                  <CheckCircle2 className="h-4 w-4" />
                                  Approved
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="grid gap-3 p-4 lg:hidden">
                      {filteredStudents.map((student) => (
                        <article
                          key={student._id}
                          className="rounded-[24px] border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="font-black">
                                {student.studentId}
                              </h3>
                              <p className="mt-1 text-sm font-bold text-slate-500 dark:text-slate-400">
                                {student.name}
                              </p>
                            </div>

                            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300">
                              Approved
                            </span>
                          </div>

                          <p className="mt-3 text-xs font-bold text-slate-400">
                            Created: {formatDate(student.createdAt)}
                          </p>
                        </article>
                      ))}
                    </div>
                  </>
                )}
              </section>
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

function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-950 dark:shadow-black/20">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-widest text-slate-400">
            {title}
          </p>
          <h3 className="mt-2 text-3xl font-black">{value}</h3>
        </div>

        <div
          className={`flex h-14 w-14 items-center justify-center rounded-[20px] bg-gradient-to-br ${color} text-white shadow-lg`}
        >
          <span className="[&_svg]:h-6 [&_svg]:w-6">{icon}</span>
        </div>
      </div>
    </div>
  );
}

function InputBlock({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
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
      className={`flex items-start gap-3 rounded-[20px] px-4 py-3 text-sm font-bold ${
        success
          ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300"
          : "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-300"
      }`}
    >
      {success ? (
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
      ) : (
        <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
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