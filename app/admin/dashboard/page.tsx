// file: app/admin/dashboard/page.tsx

import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Briefcase,
  CheckCircle2,
  Database,
  Newspaper,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Post from "@/models/Post";
import Job from "@/models/Job";
import ApprovedStudent from "@/models/ApprovedStudent";
import AdminSidebar from "@/components/admin/admin-sidebar";

type Lang = "en" | "mm";

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams?:
    | Promise<{
        lang?: Lang;
      }>
    | {
        lang?: Lang;
      };
}) {
  const resolvedSearchParams = await Promise.resolve(searchParams || {});
  const lang: Lang = resolvedSearchParams.lang === "mm" ? "mm" : "en";

  const session = await auth();

  if (!session?.user?.email) redirect("/admin/login");

  await connectDB();

  const admin: any = await User.findOne({ email: session.user.email })
    .select("_id role name email")
    .lean();

  if (!admin || admin.role !== "admin") redirect("/admin/login");

  const [totalUsers, totalPosts, totalJobs, totalRegisterData] =
    await Promise.all([
      User.countDocuments({ role: { $ne: "admin" } }),
      Post.countDocuments(),
      Job.countDocuments(),
      ApprovedStudent.countDocuments(),
    ]);

  const totalRecords =
    totalUsers + totalPosts + totalJobs + totalRegisterData;

  const maxValue = Math.max(
    totalUsers,
    totalPosts,
    totalJobs,
    totalRegisterData,
    1
  );

  const chartData = [
    {
      title: "Users",
      label: "Total Users",
      value: totalUsers,
      href: `/admin/users?lang=${lang}`,
      icon: Users,
      color: "from-blue-500 to-cyan-400",
      bg: "bg-blue-500",
    },
    {
      title: "Posts",
      label: "Total Posts",
      value: totalPosts,
      href: `/admin/posts?lang=${lang}`,
      icon: Newspaper,
      color: "from-pink-500 to-rose-400",
      bg: "bg-pink-500",
    },
    {
      title: "Jobs",
      label: "Total Jobs",
      value: totalJobs,
      href: `/admin/jobs?lang=${lang}`,
      icon: Briefcase,
      color: "from-emerald-500 to-green-400",
      bg: "bg-emerald-500",
    },
    {
      title: "Register Data",
      label: "Approved Students",
      value: totalRegisterData,
      href: `/admin/register-users?lang=${lang}`,
      icon: UserCheck,
      color: "from-violet-500 to-indigo-400",
      bg: "bg-violet-500",
    },
  ];

  return (
    <main className="min-h-screen bg-[#eef2f7] text-slate-950 dark:bg-slate-950 dark:text-white">
      <div className="flex min-h-screen">
        <AdminSidebar active="dashboard" lang={lang} />

        <section className="min-w-0 flex-1">
          <div className="px-4 pb-8 pt-20 sm:px-6 lg:px-8 lg:pt-8">
            <div className="mx-auto max-w-7xl space-y-5">
              <section className="rounded-[32px] border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20 sm:p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.25em] text-indigo-500">
                      Admin Dashboard
                    </p>
                    <h1 className="mt-2 text-3xl font-black sm:text-4xl">
                      Welcome back{admin?.name ? `, ${admin.name}` : ""}
                    </h1>
                    <p className="mt-2 text-sm font-semibold text-slate-500 dark:text-slate-400">
                      Monitor users, posts, jobs and approved register data from one clean dashboard.
                    </p>
                  </div>

                  <Link
                    href={`/admin/register-users?lang=${lang}`}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 text-sm font-black text-white transition hover:bg-indigo-600 dark:bg-white dark:text-slate-950 dark:hover:bg-indigo-500 dark:hover:text-white"
                  >
                    <UserCheck className="h-5 w-5" />
                    Manage Register Data
                  </Link>
                </div>
              </section>

              <section className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-5">
                {chartData.map((item) => {
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.title}
                      href={item.href}
                      className="group rounded-[28px] border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-black uppercase tracking-widest text-slate-400">
                            {item.title}
                          </p>

                          <h2 className="mt-3 text-4xl font-black">
                            {item.value}
                          </h2>

                          <p className="mt-2 text-sm font-semibold text-slate-500 dark:text-slate-400">
                            {item.label}
                          </p>
                        </div>

                        <div
                          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-[20px] bg-gradient-to-br ${item.color} text-white shadow-lg transition group-hover:scale-110`}
                        >
                          <Icon className="h-6 w-6" />
                        </div>
                      </div>
                    </Link>
                  );
                })}

                <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest text-slate-400">
                        Total Records
                      </p>

                      <h2 className="mt-3 text-4xl font-black">
                        {totalRecords}
                      </h2>

                      <p className="mt-2 text-sm font-semibold text-slate-500 dark:text-slate-400">
                        All Data
                      </p>
                    </div>

                    <div className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300">
                      <Database className="h-6 w-6" />
                    </div>
                  </div>
                </div>
              </section>

              <section className="grid gap-5 xl:grid-cols-[1.35fr_0.95fr]">
                <div className="rounded-[30px] border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20 sm:p-6">
                  <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="text-2xl font-black">
                        Analytics Overview
                      </h2>
                      <p className="mt-1 text-sm font-semibold text-slate-400">
                        Users, posts, jobs and register data overview
                      </p>
                    </div>

                    <div className="rounded-2xl bg-indigo-50 px-4 py-3 text-sm font-black text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300">
                      Total: {totalRecords}
                    </div>
                  </div>

                  <div className="relative h-[340px] overflow-hidden">
                    <div className="absolute inset-0">
                      {[100, 75, 50, 25, 0].map((number) => (
                        <div
                          key={number}
                          className="flex h-1/5 items-start gap-4 text-xs font-bold text-slate-400"
                        >
                          <span className="w-7">{number}%</span>
                          <div className="mt-2 flex-1 border-t border-dashed border-slate-200 dark:border-slate-800" />
                        </div>
                      ))}
                    </div>

                    <div className="absolute bottom-0 left-12 right-2 flex h-[285px] items-end justify-around gap-3 border-b border-slate-200 dark:border-slate-800">
                      {chartData.map((item) => (
                        <div
                          key={item.title}
                          className="flex min-w-[60px] flex-1 flex-col items-center text-center"
                        >
                          <p className="mb-2 text-xs font-black">
                            {item.value}
                          </p>

                          <div
                            className={`w-full max-w-[86px] rounded-t-[24px] bg-gradient-to-t ${item.color} shadow-lg`}
                            style={{
                              height: `${Math.max(
                                (item.value / maxValue) * 205,
                                item.value === 0 ? 4 : 44
                              )}px`,
                            }}
                          />

                          <p className="mt-3 line-clamp-1 text-xs font-black sm:text-sm">
                            {item.title}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-[30px] border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20 sm:p-6 xl:sticky xl:top-8 xl:self-start">
                  <h2 className="text-2xl font-black">Data Comparison</h2>
                  <p className="mt-1 text-sm font-semibold text-slate-400">
                    Current system summary
                  </p>

                  <div className="mt-7 space-y-6">
                    {chartData.map((item) => (
                      <div key={item.title}>
                        <div className="mb-3 flex justify-between gap-4 text-sm font-black">
                          <span>{item.title}</span>
                          <span>{item.value}</span>
                        </div>

                        <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className={`h-full rounded-full ${item.bg}`}
                            style={{
                              width: `${Math.max(
                                (item.value / maxValue) * 100,
                                item.value === 0 ? 0 : 8
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8 rounded-[24px] bg-slate-50 p-5 shadow-inner dark:bg-slate-950">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-black uppercase tracking-widest text-slate-400">
                          Register Status
                        </p>

                        <h3 className="mt-2 text-3xl font-black">
                          {totalRegisterData}
                        </h3>

                        <p className="mt-1 text-sm font-semibold text-slate-400">
                          Approved students ready to register
                        </p>
                      </div>

                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[22px] bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">
                        <CheckCircle2 className="h-7 w-7" />
                      </div>
                    </div>

                    <Link
                      href={`/admin/register-users?lang=${lang}`}
                      className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 text-sm font-black text-white transition hover:bg-indigo-600 dark:bg-white dark:text-slate-950 dark:hover:bg-indigo-500 dark:hover:text-white"
                    >
                      <UserCheck className="h-5 w-5" />
                      Manage Register Data
                    </Link>
                  </div>

                  <div className="mt-5 flex items-center justify-between rounded-[24px] bg-slate-50 p-5 shadow-inner dark:bg-slate-950">
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest text-slate-400">
                        Total Records
                      </p>

                      <h3 className="mt-2 text-3xl font-black">
                        {totalRecords}
                      </h3>

                      <p className="mt-1 text-sm font-semibold text-slate-400">
                        All data in system
                      </p>
                    </div>

                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[22px] bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300">
                      <TrendingUp className="h-7 w-7" />
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
