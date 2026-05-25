// file: app/admin/dashboard/page.tsx

import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Bell,
  Briefcase,
  Calendar,
  Database,
  LayoutDashboard,
  LogOut,
  Moon,
  Newspaper,
  Search,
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
    .select("_id name email image role")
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
      icon: Users,
      color: "from-blue-500 to-cyan-400",
      bg: "bg-blue-500",
      soft: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300",
    },
    {
      title: "Posts",
      label: "Total Posts",
      value: totalPosts,
      icon: Newspaper,
      color: "from-pink-500 to-rose-400",
      bg: "bg-pink-500",
      soft: "bg-pink-50 text-pink-600 dark:bg-pink-500/10 dark:text-pink-300",
    },
    {
      title: "Jobs",
      label: "Total Jobs",
      value: totalJobs,
      icon: Briefcase,
      color: "from-emerald-500 to-green-400",
      bg: "bg-emerald-500",
      soft:
        "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300",
    },
    {
      title: "Total Records",
      label: "All Data",
      value: totalRecords,
      icon: Database,
      color: "from-violet-500 to-purple-400",
      bg: "bg-violet-500",
      soft:
        "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300",
    },
  ];

  const comparisonData = chartData.slice(0, 3);

  const bottomCards = [
    {
      title: "Active Users",
      value: totalUsers,
      text: "100% of total users",
      icon: Users,
      color: "from-blue-500 to-cyan-400",
    },
    {
      title: "Posts This Month",
      value: totalPosts,
      text: "Community activity",
      icon: Newspaper,
      color: "from-pink-500 to-rose-400",
    },
    {
      title: "Daily Jobs",
      value: totalJobs,
      text: "Available career data",
      icon: Calendar,
      color: "from-emerald-500 to-green-400",
    },
    {
      title: "Engagement Rate",
      value:
        totalPosts > 0
          ? `${Math.min(Math.round((totalUsers / totalPosts) * 100), 100)}%`
          : "0%",
      text: "Users vs posts",
      icon: TrendingUp,
      color: "from-violet-500 to-purple-400",
    },
  ];

  return (
    <main className="min-h-screen overflow-hidden bg-[#f6f8fc] text-slate-950 dark:bg-slate-950 dark:text-white">
      {/* LEFT SIDEBAR */}
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-[290px] border-r border-slate-200 bg-white px-5 py-5 dark:border-slate-800 dark:bg-slate-900 lg:flex lg:flex-col">
        <div className="rounded-[24px] bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 p-6 text-white shadow-xl shadow-indigo-500/20">
          <div className="mb-6 flex h-10 w-10 items-center justify-center rounded-2xl bg-white/20">
            <ShieldIcon />
          </div>

          <p className="text-sm font-bold text-white/80">Admin</p>
          <h1 className="mt-1 text-2xl font-black">Alumni Panel</h1>
        </div>

        <nav className="mt-7 space-y-3">
          <SideLink href="/admin/dashboard" icon={<LayoutDashboard />} text="Dashboard" active />
          <SideLink href="/admin/users" icon={<Users />} text="Users" />
          <SideLink href="/admin/jobs" icon={<Briefcase />} text="Jobs" />
          <SideLink href="/admin/posts" icon={<Newspaper />} text="Posts" />
        </nav>

        <div className="mt-auto">
          <Link
            href="/api/auth/signout"
            className="flex items-center gap-3 rounded-[18px] border border-red-200 bg-red-50 px-4 py-3 text-sm font-black text-red-500 transition hover:bg-red-500 hover:text-white dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Link>
        </div>
      </aside>

      {/* RIGHT CONTENT */}
      <section className="h-screen overflow-y-auto lg:ml-[290px]">
        {/* TOP BAR */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 px-4 py-4 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/85 sm:px-6">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 lg:hidden"
              >
                <LayoutDashboard className="h-5 w-5" />
              </button>

              <div className="hidden w-[360px] items-center gap-3 rounded-[18px] border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-950 sm:flex">
                <Search className="h-5 w-5 text-slate-400" />
                <input
                  disabled
                  placeholder="Search anything..."
                  className="w-full bg-transparent text-sm font-semibold outline-none placeholder:text-slate-400"
                />
                <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-black text-slate-400 dark:bg-slate-800">
                  Ctrl /
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-slate-700 shadow-sm ring-1 ring-slate-200 dark:bg-slate-950 dark:text-slate-200 dark:ring-slate-800"
              >
                <Bell className="h-5 w-5" />
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-black text-white">
                  3
                </span>
              </button>

              <button
                type="button"
                className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-slate-700 shadow-sm ring-1 ring-slate-200 dark:bg-slate-950 dark:text-slate-200 dark:ring-slate-800"
              >
                <Moon className="h-5 w-5" />
              </button>

              <div className="hidden h-10 w-px bg-slate-200 dark:bg-slate-800 sm:block" />

              <div className="flex items-center gap-3">
                <Image
                  src={admin.image || "/avatar.png"}
                  alt={admin.name || "Admin"}
                  width={42}
                  height={42}
                  className="h-11 w-11 rounded-2xl object-cover ring-1 ring-slate-200 dark:ring-slate-800"
                />

                <div className="hidden sm:block">
                  <p className="text-sm font-black">{admin.name || "Admin"}</p>
                  <p className="text-xs font-bold text-slate-400">
                    Administrator
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
          {/* TOP STATS */}
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {chartData.map((item, index) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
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
                      className={`flex h-16 w-16 items-center justify-center rounded-[22px] ${item.soft}`}
                    >
                      <Icon className="h-7 w-7" />
                    </div>
                  </div>

                  <div className="mt-7 flex items-center gap-2 text-xs font-bold">
                    <span
                      className={
                        index === 2 ? "text-slate-400" : "text-emerald-500"
                      }
                    >
                      {index === 2 ? "—" : "↑"}{" "}
                      {index === 0 ? "20%" : index === 1 ? "30%" : index === 2 ? "0%" : "25%"}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      from last month
                    </span>
                  </div>
                </div>
              );
            })}
          </section>

          {/* MAIN ANALYTICS */}
          <section className="mt-5 grid gap-5 xl:grid-cols-[1.35fr_0.95fr]">
            <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-black">Analytics Overview</h2>
                  <p className="mt-1 text-sm font-semibold text-slate-400">
                    User, post and job data overview
                  </p>
                </div>

                <div className="hidden items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-500 dark:border-slate-800 dark:text-slate-300 sm:flex">
                  <Calendar className="h-4 w-4" />
                  This Year
                </div>
              </div>

              <div className="relative h-[330px]">
                <div className="absolute inset-x-0 top-0 h-full">
                  {[20, 15, 10, 5, 0].map((number) => (
                    <div
                      key={number}
                      className="flex h-1/5 items-start gap-4 text-xs font-semibold text-slate-400"
                    >
                      <span className="w-6">{number}</span>
                      <div className="mt-2 flex-1 border-t border-dashed border-slate-200 dark:border-slate-800" />
                    </div>
                  ))}
                </div>

                <div className="absolute bottom-0 left-12 right-4 flex h-[280px] items-end justify-around border-b border-slate-200 dark:border-slate-800">
                  {comparisonData.map((item) => (
                    <div key={item.title} className="text-center">
                      <p className="mb-2 text-xs font-black">{item.value}</p>

                      <div
                        className={`mx-auto w-28 rounded-t-[24px] bg-gradient-to-t ${item.color} shadow-lg`}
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

            <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-2xl font-black">Data Comparison</h2>

              <div className="mt-8 space-y-7">
                {comparisonData.map((item) => (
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

              <div className="mt-10 flex items-center justify-between rounded-[22px] bg-slate-50 p-6 dark:bg-slate-800">
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-slate-400">
                    Total Records
                  </p>

                  <h3 className="mt-2 text-4xl font-black">{totalRecords}</h3>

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

          {/* BOTTOM MINI CARDS */}
          <section className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {bottomCards.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="flex items-center gap-4 rounded-[22px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-[20px] bg-gradient-to-br ${item.color} text-white`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
                      {item.title}
                    </p>
                    <h3 className="text-2xl font-black">{item.value}</h3>
                    <p className="text-xs font-semibold text-slate-400">
                      {item.text}
                    </p>
                  </div>

                  <MiniSpark />
                </div>
              );
            })}
          </section>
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
      className={`flex items-center gap-3 rounded-[18px] px-5 py-4 text-sm font-black transition ${
        active
          ? "bg-slate-950 text-white shadow-lg shadow-slate-900/10 dark:bg-white dark:text-slate-950"
          : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
      }`}
    >
      <span className="[&_svg]:h-5 [&_svg]:w-5">{icon}</span>
      {text}
    </Link>
  );
}

function MiniSpark() {
  return (
    <svg
      viewBox="0 0 80 36"
      className="hidden h-10 w-20 text-indigo-500 sm:block"
      fill="none"
    >
      <path
        d="M4 30C16 31 18 8 31 12C44 16 42 33 55 28C66 24 66 5 76 7"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
      <path
        d="M12 3L19 6V11C19 15.5 16.1 19.7 12 21C7.9 19.7 5 15.5 5 11V6L12 3Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M12 8V13"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M12 16H12.01"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}