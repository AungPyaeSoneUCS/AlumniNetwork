// file: app/admin/dashboard/page.tsx

import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Briefcase,
  Database,
  LayoutDashboard,
  LogOut,
  Newspaper,
  TrendingUp,
  Users,
} from "lucide-react";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Post from "@/models/Post";
import Job from "@/models/Job";

export default async function AdminDashboardPage() {
  const session = await auth();

  if (!session?.user?.email) redirect("/admin/login");

  await connectDB();

  const admin: any = await User.findOne({ email: session.user.email })
    .select("_id role")
    .lean();

  if (!admin || admin.role !== "admin") redirect("/admin/login");

  const [totalUsers, totalPosts, totalJobs] = await Promise.all([
    User.countDocuments({ role: { $ne: "admin" } }),
    Post.countDocuments(),
    Job.countDocuments(),
  ]);

  const totalRecords = totalUsers + totalPosts + totalJobs;
  const maxValue = Math.max(totalUsers, totalPosts, totalJobs, 1);

  const chartData = [
    {
      title: "Users",
      label: "Total Users",
      value: totalUsers,
      href: "/admin/users",
      icon: Users,
      color: "from-blue-500 to-cyan-400",
      bg: "bg-blue-500",
    },
    {
      title: "Posts",
      label: "Total Posts",
      value: totalPosts,
      href: "/admin/posts",
      icon: Newspaper,
      color: "from-pink-500 to-rose-400",
      bg: "bg-pink-500",
    },
    {
      title: "Jobs",
      label: "Total Jobs",
      value: totalJobs,
      href: "/admin/jobs",
      icon: Briefcase,
      color: "from-emerald-500 to-green-400",
      bg: "bg-emerald-500",
    },
  ];

  const sidebarLinks = [
    {
      label: "Dashboard",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
      active: true,
    },
    {
      label: "Users",
      href: "/admin/users",
      icon: Users,
    },
    {
      label: "Jobs",
      href: "/admin/jobs",
      icon: Briefcase,
    },
    {
      label: "Posts",
      href: "/admin/posts",
      icon: Newspaper,
    },
  ];

  return (
    <main className="min-h-screen bg-[#eef2f7] p-4 text-slate-950 dark:bg-slate-950 dark:text-white">
      <div className="mx-auto flex min-h-[calc(100vh-2rem)] max-w-[1600px] gap-5">
        {/* LEFT ROUNDED SIDEBAR */}
        <aside className="sticky top-4 hidden h-[calc(100vh-2rem)] w-[270px] shrink-0 flex-col justify-between rounded-[34px] border border-slate-200 bg-white p-5 shadow-2xl shadow-slate-200/70 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/30 lg:flex">
          <div>
            <div className="rounded-[28px] bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 p-6 text-white shadow-xl shadow-indigo-500/25">
              <p className="text-sm font-bold text-white/75">Admin</p>
              <h1 className="mt-2 text-2xl font-black">Alumni Panel</h1>
            </div>

            <nav className="mt-7 space-y-3">
              {sidebarLinks.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-[22px] px-5 py-4 text-sm font-black transition ${
                      item.active
                        ? "bg-slate-950 text-white shadow-xl shadow-slate-900/20 dark:bg-white dark:text-slate-950"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                );
              })}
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

        {/* RIGHT ROUNDED CONTENT BOX */}
        <section className="min-w-0 flex-1 overflow-hidden rounded-[34px] border border-slate-200 bg-white/80 shadow-2xl shadow-slate-200/70 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-black/30">
          <div className="h-[calc(100vh-2rem)] overflow-y-auto p-4 sm:p-5 lg:p-6">
            <div className="mb-4 flex items-center justify-between lg:hidden">
              <h1 className="text-xl font-black">Alumni Panel</h1>

              <Link
                href="/api/auth/signout"
                className="rounded-xl bg-red-500 px-4 py-2 text-xs font-bold text-white"
              >
                Logout
              </Link>
            </div>

            {/* TOP CARDS */}
            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {chartData.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.title}
                    href={item.href}
                    className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/60 transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-950 dark:shadow-black/20"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xs font-black uppercase tracking-widest text-slate-400">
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
                        className={`flex h-14 w-14 items-center justify-center rounded-[20px] bg-gradient-to-br ${item.color} text-white shadow-lg`}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                    </div>
                  </Link>
                );
              })}

              <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-950 dark:shadow-black/20">
                <div className="flex items-start justify-between">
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

            {/* CHART AREA */}
            <section className="mt-5 grid gap-5 xl:grid-cols-[1.35fr_0.95fr]">
              <div className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-950 dark:shadow-black/20">
                <div className="mb-6">
                  <h2 className="text-2xl font-black">Analytics Overview</h2>
                  <p className="mt-1 text-sm font-semibold text-slate-400">
                    User, post and job data overview
                  </p>
                </div>

                <div className="relative h-[330px]">
                  <div className="absolute inset-0">
                    {[20, 15, 10, 5, 0].map((number) => (
                      <div
                        key={number}
                        className="flex h-1/5 items-start gap-4 text-xs font-bold text-slate-400"
                      >
                        <span className="w-6">{number}</span>
                        <div className="mt-2 flex-1 border-t border-dashed border-slate-200 dark:border-slate-800" />
                      </div>
                    ))}
                  </div>

                  <div className="absolute bottom-0 left-12 right-4 flex h-[280px] items-end justify-around border-b border-slate-200 dark:border-slate-800">
                    {chartData.map((item) => (
                      <div key={item.title} className="text-center">
                        <p className="mb-2 text-xs font-black">{item.value}</p>

                        <div
                          className={`mx-auto w-24 rounded-t-[26px] bg-gradient-to-t ${item.color} shadow-lg`}
                          style={{
                            height: `${Math.max(
                              (item.value / maxValue) * 190,
                              item.value === 0 ? 4 : 42
                            )}px`,
                          }}
                        />

                        <p className="mt-3 text-sm font-black">{item.title}</p>
                        <p className="text-xs font-semibold text-slate-400">
                          {item.value} total
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-950 dark:shadow-black/20">
                <h2 className="text-2xl font-black">Data Comparison</h2>

                <div className="mt-8 space-y-7">
                  {chartData.map((item) => (
                    <div key={item.title}>
                      <div className="mb-3 flex justify-between text-sm font-black">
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

                <div className="mt-10 flex items-center justify-between rounded-[24px] bg-slate-50 p-6 shadow-inner dark:bg-slate-900">
                  <div>
                    <p className="text-xs font-black uppercase tracking-widest text-slate-400">
                      Total Records
                    </p>

                    <h3 className="mt-2 text-4xl font-black">
                      {totalRecords}
                    </h3>

                    <p className="mt-2 text-sm font-semibold text-slate-400">
                      All data in system
                    </p>
                  </div>

                  <div className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300">
                    <TrendingUp className="h-7 w-7" />
                  </div>
                </div>
              </div>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}