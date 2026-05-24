// file: app/admin/dashboard/page.tsx

import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Bell,
  Briefcase,
  LayoutDashboard,
  MessageCircle,
  Newspaper,
  ShieldCheck,
  Users,
} from "lucide-react";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Post from "@/models/Post";
import Message from "@/models/Message";
import Notification from "@/models/Notification";

export default async function AdminDashboardPage() {
  const session = await auth();

  if (!session?.user?.email) {
    redirect("/admin/login");
  }

  await connectDB();

  const admin: any = await User.findOne({
    email: session.user.email,
  })
    .select("_id name email image role")
    .lean();

  if (!admin || admin.role !== "admin") {
    redirect("/admin/login");
  }

  const [totalUsers, totalAdmins, totalPosts, totalMessages, totalNotifications] =
    await Promise.all([
      User.countDocuments({ role: { $ne: "admin" } }),
      User.countDocuments({ role: "admin" }),
      Post.countDocuments({}),
      Message.countDocuments({}),
      Notification.countDocuments({}),
    ]);

  const recentUsers: any[] = await User.find({})
    .sort({ createdAt: -1 })
    .limit(6)
    .select("name email image role department graduatedYear createdAt")
    .lean();

  const cards = [
    {
      title: "Total Users",
      value: totalUsers,
      icon: Users,
      href: "/admin/users",
    },
    {
      title: "Admins",
      value: totalAdmins,
      icon: ShieldCheck,
      href: "/admin/users",
    },
    {
      title: "Posts",
      value: totalPosts,
      icon: Newspaper,
      href: "/admin/posts",
    },
    {
      title: "Messages",
      value: totalMessages,
      icon: MessageCircle,
      href: "/admin/messages",
    },
    {
      title: "Notifications",
      value: totalNotifications,
      icon: Bell,
      href: "/admin/notifications",
    },
    {
      title: "Jobs",
      value: "View",
      icon: Briefcase,
      href: "/jobs",
    },
  ];

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#94EFEE] px-4 py-6 text-slate-950 sm:py-8">
      <GradientBackground />

      <div className="relative z-10 mx-auto w-full max-w-7xl">
        <header className="mb-6 overflow-hidden rounded-[2rem] border border-white/70 bg-white/85 p-5 shadow-2xl backdrop-blur-xl sm:p-7">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-[1.5rem] bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-xl">
                <LayoutDashboard size={30} />
              </div>

              <div>
                <p className="text-sm font-black uppercase tracking-widest text-[#008B8B]">
                  Admin Panel
                </p>

                <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                  Dashboard
                </h1>

                <p className="mt-1 text-sm font-bold text-slate-500">
                  Welcome, {admin.name || admin.email}
                </p>
              </div>
            </div>

            <Link
              href="/feeds"
              className="rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-5 py-3 text-center text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              Back to App
            </Link>
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <Link
                key={card.title}
                href={card.href}
                className="group overflow-hidden rounded-[2rem] border border-white/70 bg-white/85 p-5 shadow-xl backdrop-blur-xl transition hover:-translate-y-1 hover:bg-white hover:shadow-2xl"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-lg transition group-hover:scale-110">
                    <Icon size={26} />
                  </div>

                  <span className="rounded-full bg-[#F8FFFF] px-3 py-1 text-xs font-black text-[#008B8B] ring-1 ring-[#25C9C8]/20">
                    Manage
                  </span>
                </div>

                <p className="mt-6 text-sm font-black uppercase tracking-widest text-slate-400">
                  {card.title}
                </p>

                <h2 className="mt-2 text-4xl font-black text-slate-950">
                  {card.value}
                </h2>
              </Link>
            );
          })}
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
          <div className="rounded-[2rem] border border-white/70 bg-white/85 p-5 shadow-xl backdrop-blur-xl">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-2xl font-black text-slate-950">
                Recent Users
              </h2>

              <Link
                href="/admin/users"
                className="rounded-xl bg-[#F8FFFF] px-4 py-2 text-xs font-black text-[#008B8B] ring-1 ring-[#25C9C8]/20 transition hover:bg-white"
              >
                View All
              </Link>
            </div>

            <div className="mt-5 space-y-3">
              {recentUsers.map((user) => (
                <div
                  key={String(user._id)}
                  className="flex items-center gap-3 rounded-2xl border border-[#25C9C8]/15 bg-[#F8FFFF] p-3"
                >
                  <img
                    src={user.image || "/avatar.png"}
                    alt={user.name || "User"}
                    className="h-12 w-12 rounded-2xl object-cover shadow-sm"
                  />

                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-1 text-sm font-black text-slate-900">
                      {user.name || "Unknown User"}
                    </h3>

                    <p className="line-clamp-1 text-xs font-bold text-slate-500">
                      {user.email}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-black ${
                      user.role === "admin"
                        ? "bg-[#94EFEE] text-[#008B8B]"
                        : "bg-white text-slate-500"
                    }`}
                  >
                    {user.role || "user"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/70 bg-white/85 p-5 shadow-xl backdrop-blur-xl">
            <h2 className="text-2xl font-black text-slate-950">
              Quick Actions
            </h2>

            <div className="mt-5 grid gap-3">
              <QuickAction href="/admin/users" icon={<Users />} text="Manage Users" />
              <QuickAction href="/admin/posts" icon={<Newspaper />} text="Manage Posts" />
              <QuickAction href="/admin/messages" icon={<MessageCircle />} text="View Messages" />
              <QuickAction href="/admin/notifications" icon={<Bell />} text="Notifications" />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function QuickAction({
  href,
  icon,
  text,
}: {
  href: string;
  icon: React.ReactNode;
  text: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-2xl border border-[#25C9C8]/15 bg-[#F8FFFF] px-4 py-3 text-sm font-black text-slate-700 transition hover:-translate-y-0.5 hover:bg-white hover:text-[#008B8B] hover:shadow-md"
    >
      <span className="text-[#008B8B]">{icon}</span>
      {text}
    </Link>
  );
}

function GradientBackground() {
  return (
    <>
      <div className="absolute inset-0 -z-10 bg-[#94EFEE]" />
      <div className="absolute left-0 top-0 -z-10 h-80 w-80 rounded-full bg-white/45 blur-3xl" />
      <div className="absolute bottom-0 right-0 -z-10 h-96 w-96 rounded-full bg-[#25C9C8]/40 blur-3xl" />
      <div className="absolute left-1/2 top-1/3 -z-10 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-white/25 blur-3xl" />
      <div className="absolute inset-x-0 top-0 -z-10 h-4 bg-[#25C9C8]" />
    </>
  );
}