// file: app/admin/dashboard/page.tsx

import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Briefcase,
  LayoutDashboard,
  LogOut,
  Newspaper,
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

  const chartData = [
    {
      title: "Users",
      value: totalUsers,
      icon: Users,
      color: "from-blue-500 to-cyan-400",
      bg: "bg-blue-500",
      bars: [35, 50, 45, 70, 65, 90, 75],
    },
    {
      title: "Posts",
      value: totalPosts,
      icon: Newspaper,
      color: "from-pink-500 to-rose-400",
      bg: "bg-pink-500",
      bars: [25, 45, 75, 60, 85, 70, 95],
    },
    {
      title: "Jobs",
      value: totalJobs,
      icon: Briefcase,
      color: "from-emerald-500 to-green-400",
      bg: "bg-emerald-500",
      bars: [20, 35, 55, 45, 70, 60, 80],
    },
  ];

  return (
    <main className="min-h-screen overflow-hidden bg-[#f6f7fb] text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* FIXED SIDEBAR */}
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 flex-col justify-between border-r border-slate-200 bg-white px-4 py-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:flex">
        <div>
          <div className="mb-7 rounded-[22px] bg-gradient-to-br from-indigo-600 to-violet-600 px-5 py-5 text-white shadow-lg shadow-indigo-500/20">
            <p className="text-xs font-semibold text-white/70">Admin</p>
            <h1 className="mt-1 text-xl font-black">Alumni Panel</h1>
          </div>

          <nav className="space-y-2">
            {[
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
            ].map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-[18px] px-4 py-3 text-sm font-bold transition ${
                    item.active
                      ? "bg-slate-950 text-white shadow-md dark:bg-white dark:text-slate-950"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <Link
          href="/api/auth/signout"
          className="flex items-center gap-3 rounded-[18px] bg-red-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-600"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </Link>
      </aside>

      {/* RIGHT CONTENT */}
      <section className="h-screen overflow-y-auto lg:ml-64">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-5 lg:px-6">
          <div className="mb-4 flex items-center justify-between lg:hidden">
            <h1 className="text-xl font-black">Alumni Panel</h1>

            <Link
              href="/api/auth/signout"
              className="rounded-xl bg-red-500 px-4 py-2 text-xs font-bold text-white"
            >
              Logout
            </Link>
          </div>

          {/* TOP CHART CARDS */}
          <div className="grid gap-4 md:grid-cols-3">
            {chartData.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                        {item.title}
                      </p>

                      <h2 className="mt-1 text-3xl font-black">
                        {item.value}
                      </h2>
                    </div>

                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${item.color} text-white`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="mt-5 flex h-24 items-end gap-2">
                    {item.bars.map((bar, index) => (
                      <div
                        key={index}
                        className="flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                      >
                        <div
                          className={`w-full rounded-full bg-gradient-to-t ${item.color}`}
                          style={{ height: `${bar}%` }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* MAIN WINDOWS VIEW */}
          <div className="mt-4 grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
            <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-black">Analytics Overview</h2>
                  <p className="text-xs text-slate-400">
                    User, post and job data chart
                  </p>
                </div>
              </div>

              <div className="flex h-[330px] items-end justify-center gap-12">
                {chartData.map((item) => (
                  <div key={item.title} className="text-center">
                    <div className="flex h-64 items-end justify-center">
                      <div
                        className={`w-24 rounded-t-[26px] bg-gradient-to-t ${item.color} shadow-lg`}
                        style={{
                          height: `${Math.max(item.value * 12, 45)}px`,
                        }}
                      />
                    </div>

                    <p className="mt-3 text-sm font-black">{item.title}</p>
                    <p className="text-xs font-semibold text-slate-400">
                      {item.value} total
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-xl font-black">Data Comparison</h2>

              <div className="mt-7 space-y-6">
                {chartData.map((item) => (
                  <div key={item.title}>
                    <div className="mb-2 flex justify-between text-sm font-bold">
                      <span>{item.title}</span>
                      <span>{item.value}</span>
                    </div>

                    <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full ${item.bg}`}
                        style={{
                          width: `${Math.min(item.value * 8, 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 rounded-[20px] bg-slate-50 p-5 dark:bg-slate-800">
                <p className="text-xs font-bold uppercase text-slate-400">
                  Total Records
                </p>

                <h3 className="mt-2 text-4xl font-black">
                  {totalUsers + totalPosts + totalJobs}
                </h3>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}