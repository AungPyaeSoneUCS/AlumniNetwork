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
    .select("_id name email role")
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
      bars: [30, 55, 40, 75, 60, 90, 70],
    },
    {
      title: "Posts",
      value: totalPosts,
      icon: Newspaper,
      color: "from-pink-500 to-rose-400",
      bars: [20, 45, 70, 55, 80, 65, 95],
    },
    {
      title: "Jobs",
      value: totalJobs,
      icon: Briefcase,
      color: "from-emerald-500 to-green-400",
      bars: [15, 35, 50, 45, 65, 55, 75],
    },
  ];

  return (
    <main className="min-h-screen bg-slate-100 dark:bg-slate-950">
      {/* LEFT FIXED SIDEBAR */}
      <aside className="fixed left-0 top-0 hidden h-screen w-72 flex-col justify-between border-r border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900 lg:flex">
        <div>
          <div className="mb-10 rounded-[28px] bg-gradient-to-br from-indigo-600 to-violet-600 p-6 text-white">
            <p className="text-sm opacity-80">Admin</p>
            <h1 className="mt-1 text-2xl font-black">Alumni Panel</h1>
          </div>

          <nav className="space-y-3">
            <Link
              href="/admin/dashboard"
              className="flex items-center gap-4 rounded-[24px] bg-indigo-600 px-5 py-4 font-semibold text-white shadow-lg shadow-indigo-500/30"
            >
              <LayoutDashboard className="h-5 w-5" />
              Dashboard
            </Link>

            <Link
              href="/admin/users"
              className="flex items-center gap-4 rounded-[24px] px-5 py-4 font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Users className="h-5 w-5" />
              Users
            </Link>

            <Link
              href="/admin/jobs"
              className="flex items-center gap-4 rounded-[24px] px-5 py-4 font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Briefcase className="h-5 w-5" />
              Jobs
            </Link>

            <Link
              href="/admin/posts"
              className="flex items-center gap-4 rounded-[24px] px-5 py-4 font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Newspaper className="h-5 w-5" />
              Posts
            </Link>
          </nav>
        </div>

        <Link
          href="/api/auth/signout"
          className="flex items-center gap-4 rounded-[24px] bg-red-500 px-5 py-4 font-semibold text-white transition hover:bg-red-600"
        >
          <LogOut className="h-5 w-5" />
          Logout
        </Link>
      </aside>

      {/* RIGHT SCROLLABLE CONTENT */}
      <section className="min-h-screen lg:ml-72">
        <div className="h-screen overflow-y-auto p-5 md:p-8 lg:p-10">
          <div className="mb-8 lg:hidden">
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              Alumni Panel
            </h1>
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            {chartData.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-[32px] bg-white p-6 shadow-xl dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-500">
                        {item.title}
                      </p>
                      <h2 className="mt-2 text-4xl font-black text-slate-900 dark:text-white">
                        {item.value}
                      </h2>
                    </div>

                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${item.color} text-white`}
                    >
                      <Icon className="h-7 w-7" />
                    </div>
                  </div>

                  <div className="mt-8 flex h-40 items-end gap-3">
                    {item.bars.map((bar, index) => (
                      <div
                        key={index}
                        className="flex-1 rounded-full bg-slate-100 dark:bg-slate-800"
                      >
                        <div
                          className={`rounded-full bg-gradient-to-t ${item.color}`}
                          style={{ height: `${bar}%` }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 grid gap-6 xl:grid-cols-2">
            <div className="rounded-[32px] bg-white p-8 shadow-xl dark:bg-slate-900">
              <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                Users & Posts Chart
              </h3>

              <div className="mt-10 space-y-6">
                {[
                  { name: "Users", value: totalUsers, color: "bg-blue-500" },
                  { name: "Posts", value: totalPosts, color: "bg-pink-500" },
                  { name: "Jobs", value: totalJobs, color: "bg-emerald-500" },
                ].map((item) => (
                  <div key={item.name}>
                    <div className="mb-2 flex justify-between text-sm font-semibold text-slate-600 dark:text-slate-300">
                      <span>{item.name}</span>
                      <span>{item.value}</span>
                    </div>

                    <div className="h-4 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{
                          width: `${Math.min(item.value * 8, 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[32px] bg-white p-8 shadow-xl dark:bg-slate-900">
              <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                Data Overview
              </h3>

              <div className="mt-8 flex items-end justify-center gap-8">
                {chartData.map((item) => (
                  <div key={item.title} className="text-center">
                    <div className="flex h-64 items-end">
                      <div
                        className={`w-20 rounded-t-[28px] bg-gradient-to-t ${item.color}`}
                        style={{
                          height: `${Math.max(item.value * 14, 30)}px`,
                        }}
                      />
                    </div>

                    <p className="mt-4 font-bold text-slate-700 dark:text-slate-200">
                      {item.title}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}