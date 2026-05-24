// file: app/admin/dashboard/page.tsx

import Link from "next/link";
import { redirect } from "next/navigation";

import {
  Briefcase,
  LayoutDashboard,
  LogOut,
  Newspaper,
  ShieldCheck,
  Users,
} from "lucide-react";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";

import User from "@/models/User";
import Post from "@/models/Post";
import Job from "@/models/Job";

export default async function AdminDashboardPage() {
  const session = await auth();

  if (!session?.user?.email) {
    redirect("/admin/login");
  }

  await connectDB();

  const admin: any = await User.findOne({
    email: session.user.email,
  })
    .select("_id name image role")
    .lean();

  if (!admin || admin.role !== "admin") {
    redirect("/admin/login");
  }

  const [totalUsers, totalAdmins, totalJobs, totalPosts] =
    await Promise.all([
      User.countDocuments({
        role: { $ne: "admin" },
      }),

      User.countDocuments({
        role: "admin",
      }),

      Job.countDocuments(),

      Post.countDocuments(),
    ]);

  const stats = [
    {
      title: "Users",
      value: totalUsers,
      icon: Users,
      color:
        "from-blue-500/20 to-cyan-500/20 border-blue-200 dark:border-blue-900",
      iconBg: "bg-blue-500",
      bars: [60, 90, 70, 95, 80],
    },

    {
      title: "Admins",
      value: totalAdmins,
      icon: ShieldCheck,
      color:
        "from-violet-500/20 to-purple-500/20 border-violet-200 dark:border-violet-900",
      iconBg: "bg-violet-500",
      bars: [40, 70, 60, 80, 55],
    },

    {
      title: "Jobs",
      value: totalJobs,
      icon: Briefcase,
      color:
        "from-emerald-500/20 to-green-500/20 border-emerald-200 dark:border-emerald-900",
      iconBg: "bg-emerald-500",
      bars: [30, 45, 70, 90, 85],
    },

    {
      title: "Posts",
      value: totalPosts,
      icon: Newspaper,
      color:
        "from-pink-500/20 to-rose-500/20 border-pink-200 dark:border-pink-900",
      iconBg: "bg-pink-500",
      bars: [20, 50, 80, 75, 95],
    },
  ];

  const sidebarItems = [
    {
      label: "Dashboard",
      icon: LayoutDashboard,
      href: "/admin/dashboard",
    },

    {
      label: "Users",
      icon: Users,
      href: "/admin/users",
    },

    {
      label: "Jobs",
      icon: Briefcase,
      href: "/admin/jobs",
    },

    {
      label: "Posts",
      icon: Newspaper,
      href: "/admin/posts",
    },
  ];

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-indigo-100 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950">
      <div className="flex min-h-screen">
        {/* SIDEBAR */}
        <aside className="hidden lg:flex w-72 flex-col justify-between border-r border-white/10 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl p-6">
          <div>
            <div className="mb-10">
              <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                Alumni Panel
              </h1>

              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Modern Admin Dashboard
              </p>
            </div>

            <nav className="space-y-3">
              {sidebarItems.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`group flex items-center gap-4 rounded-3xl px-5 py-4 transition-all duration-300 ${
                      item.label === "Dashboard"
                        ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xl shadow-indigo-500/20"
                        : "bg-white/70 text-slate-700 hover:bg-slate-100 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800"
                    }`}
                  >
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                        item.label === "Dashboard"
                          ? "bg-white/20"
                          : "bg-slate-100 dark:bg-slate-700"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>

                    <span className="text-[15px] font-semibold">
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <Link
            href="/api/auth/signout"
            className="flex items-center gap-4 rounded-3xl bg-red-500 px-5 py-4 text-white transition hover:bg-red-600"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20">
              <LogOut className="h-5 w-5" />
            </div>

            <span className="font-semibold">Logout</span>
          </Link>
        </aside>

        {/* MAIN */}
        <section className="flex-1 p-5 md:p-8 lg:p-10">
          {/* MOBILE TOP */}
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              Alumni Panel
            </h1>

            <Link
              href="/api/auth/signout"
              className="rounded-2xl bg-red-500 px-4 py-2 text-sm font-semibold text-white"
            >
              Logout
            </Link>
          </div>

          {/* HERO */}
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 p-8 md:p-10 text-white shadow-2xl">
            <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-white/10 blur-3xl" />

            <div className="absolute -bottom-20 left-10 h-52 w-52 rounded-full bg-white/10 blur-3xl" />

            <div className="relative z-10">
              <p className="text-sm uppercase tracking-[0.3em] text-white/70">
                Welcome Back
              </p>

              <h2 className="mt-3 text-4xl font-black md:text-5xl">
                {admin?.name || "Admin"}
              </h2>

              <p className="mt-4 max-w-2xl text-white/80">
                Manage alumni users, jobs, and community posts with a modern
                responsive dashboard.
              </p>
            </div>
          </div>

          {/* STATS */}
          <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className={`rounded-[2rem] border bg-gradient-to-br ${item.color} p-6 shadow-lg backdrop-blur-xl`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        {item.title}
                      </p>

                      <h3 className="mt-3 text-4xl font-black text-slate-900 dark:text-white">
                        {item.value}
                      </h3>
                    </div>

                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl ${item.iconBg} text-white shadow-lg`}
                    >
                      <Icon className="h-7 w-7" />
                    </div>
                  </div>

                  {/* GRAPH */}
                  <div className="mt-8 flex h-20 items-end gap-2">
                    {item.bars.map((bar, index) => (
                      <div
                        key={index}
                        className="flex-1 rounded-full bg-slate-900/10 dark:bg-white/10"
                      >
                        <div
                          className={`w-full rounded-full ${item.iconBg}`}
                          style={{
                            height: `${bar}%`,
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* ANALYTICS */}
          <div className="mt-10 grid gap-6 xl:grid-cols-3">
            {/* USERS GRAPH */}
            <div className="xl:col-span-2 rounded-[2rem] border border-white/10 bg-white/70 p-8 shadow-xl backdrop-blur-xl dark:bg-slate-900/70">
              <div className="mb-8 flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                    Users Growth
                  </h3>

                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Alumni platform activity
                  </p>
                </div>

                <div className="rounded-2xl bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                  Analytics
                </div>
              </div>

              <div className="flex h-72 items-end justify-between gap-4">
                {[40, 65, 55, 90, 75, 100, 85].map((height, index) => (
                  <div
                    key={index}
                    className="flex flex-1 flex-col items-center gap-3"
                  >
                    <div className="relative flex w-full items-end justify-center rounded-3xl bg-slate-100 dark:bg-slate-800">
                      <div
                        className="w-full rounded-3xl bg-gradient-to-t from-indigo-600 to-violet-500 transition-all duration-500"
                        style={{
                          height: `${height * 2}px`,
                        }}
                      />
                    </div>

                    <span className="text-xs font-semibold text-slate-500">
                      {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* ACTIVITY */}
            <div className="rounded-[2rem] border border-white/10 bg-white/70 p-8 shadow-xl backdrop-blur-xl dark:bg-slate-900/70">
              <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                Platform Activity
              </h3>

              <div className="mt-8 space-y-5">
                {[
                  {
                    title: "New Alumni Joined",
                    value: totalUsers,
                    color: "bg-blue-500",
                  },

                  {
                    title: "Published Posts",
                    value: totalPosts,
                    color: "bg-pink-500",
                  },

                  {
                    title: "Active Jobs",
                    value: totalJobs,
                    color: "bg-emerald-500",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-3xl bg-slate-100 p-5 dark:bg-slate-800"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          {item.title}
                        </p>

                        <h4 className="mt-2 text-3xl font-black text-slate-900 dark:text-white">
                          {item.value}
                        </h4>
                      </div>

                      <div
                        className={`h-4 w-4 rounded-full ${item.color}`}
                      />
                    </div>

                    <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{
                          width: `${Math.min(item.value * 10, 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}