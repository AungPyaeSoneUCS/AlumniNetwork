// file: app/admin/dashboard/page.tsx

import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Briefcase,
  LayoutDashboard,
  LogOut,
  Newspaper,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Post from "@/models/Post";

export default async function AdminDashboardPage() {
  const session = await auth();
  if (!session?.user?.email) redirect("/admin/login");

  await connectDB();

  const admin: any = await User.findOne({ email: session.user.email })
    .select("_id name email image role")
    .lean();

  if (!admin || admin.role !== "admin") redirect("/admin/login");

  const [totalUsers, totalAdmins, totalPosts] = await Promise.all([
    User.countDocuments({ role: { $ne: "admin" } }),
    User.countDocuments({ role: "admin" }),
    Post.countDocuments({}),
  ]);

  const recentUsers: any[] = await User.find({})
    .sort({ createdAt: -1 })
    .limit(5)
    .select("name email image role department graduatedYear createdAt")
    .lean();

  return (
    <main className="h-screen overflow-hidden bg-gradient-to-br from-[#ecfeff] via-white to-[#f8fafc] text-slate-950">
      <div className="flex h-full">
        <aside className="fixed left-0 top-0 hidden h-screen w-72 border-r border-slate-200 bg-white p-6 shadow-xl lg:block">
          <Link href="/admin/dashboard" className="flex items-center gap-3">
            <div className="relative h-12 w-12 overflow-hidden rounded-2xl bg-white shadow-md">
              <Image
                src="/logo/logo-250.png"
                alt="Admin"
                fill
                sizes="48px"
                className="object-cover"
                priority
              />
            </div>

            <div>
              <h1 className="text-xl font-black">Admin</h1>
              <p className="text-xs font-bold text-slate-400">Alumni Panel</p>
            </div>
          </Link>

          <nav className="mt-10 space-y-2">
            <SideLink href="/admin/dashboard" icon={<LayoutDashboard />} text="Dashboard" active />
            <SideLink href="/admin/users" icon={<Users />} text="Users" />
            <SideLink href="/admin/jobs" icon={<Briefcase />} text="Jobs" />
            <SideLink href="/admin/posts" icon={<Newspaper />} text="Posts" />
          </nav>

          <div className="absolute bottom-6 left-6 right-6">
            <Link
              href="/login"
              className="flex items-center justify-center gap-2 rounded-2xl bg-red-500 px-4 py-3 text-sm font-black text-white shadow-lg transition hover:bg-red-600"
            >
              <LogOut size={18} />
              Logout
            </Link>
          </div>
        </aside>

        <section className="h-full min-w-0 flex-1 overflow-y-auto lg:ml-72">
          <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 px-4 py-4 backdrop-blur-xl sm:px-6">
            <div className="flex items-center justify-between gap-4">
              <div className="hidden max-w-md flex-1 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:flex">
                <Search size={18} className="text-slate-400" />
                <input
                  placeholder="Search admin panel..."
                  className="w-full bg-transparent text-sm font-bold outline-none placeholder:text-slate-400"
                />
              </div>

              <div className="ml-auto flex items-center gap-3">
                <Link
                  href="/feeds"
                  className="rounded-2xl bg-[#00A8A8] px-4 py-2.5 text-sm font-black text-white shadow-lg"
                >
                  Back to App
                </Link>

                <div className="flex items-center gap-3 rounded-2xl bg-white px-3 py-2 shadow-sm ring-1 ring-slate-200">
                  <Image
                    src={admin.image || "/avatar.png"}
                    alt={admin.name || "Admin"}
                    width={40}
                    height={40}
                    className="h-10 w-10 rounded-xl object-cover"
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

          <div className="p-4 sm:p-6">
            <div className="mb-6">
              <p className="text-sm font-black uppercase tracking-widest text-[#008B8B]">
                Overview
              </p>

              <h2 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">
                Dashboard
              </h2>
            </div>

            <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard title="Users" value={totalUsers} icon={<Users />} />
              <StatCard title="Admins" value={totalAdmins} icon={<ShieldCheck />} />
              <StatCard title="Jobs" value={totalUsers} icon={<Briefcase />} />
              <StatCard title="Posts" value={totalPosts} icon={<Newspaper />} />
            </section>

            <section className="mt-6 grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
              <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-black">Recent Users</h3>

                  <Link
                    href="/admin/users"
                    className="text-sm font-black text-[#008B8B]"
                  >
                    View all
                  </Link>
                </div>

                <div className="mt-5 space-y-3">
                  {recentUsers.map((user) => (
                    <div
                      key={String(user._id)}
                      className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-3"
                    >
                      <Image
                        src={user.image || "/avatar.png"}
                        alt={user.name || "User"}
                        width={48}
                        height={48}
                        className="h-12 w-12 rounded-2xl object-cover"
                      />

                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 text-sm font-black">
                          {user.name || "Unknown User"}
                        </p>

                        <p className="line-clamp-1 text-xs font-bold text-slate-500">
                          {user.email}
                        </p>
                      </div>

                      <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-[#008B8B]">
                        {user.role || "user"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-xl font-black">System Summary</h3>

                <div className="mt-5 space-y-3">
                  <SummaryRow label="Users" value={totalUsers} />
                  <SummaryRow label="Admins" value={totalAdmins} />
                  <SummaryRow label="Posts" value={totalPosts} />
                </div>
              </div>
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
          ? "bg-[#eef2ff] text-[#4f46e5]"
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
      }`}
    >
      <span className="h-5 w-5">{icon}</span>
      {text}
    </Link>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eef2ff] text-[#4f46e5]">
        {icon}
      </div>

      <p className="mt-6 text-sm font-bold text-slate-500">{title}</p>
      <h3 className="mt-2 text-4xl font-black">{value}</h3>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
      <span className="text-sm font-bold text-slate-500">{label}</span>
      <span className="text-lg font-black">{value}</span>
    </div>
  );
}