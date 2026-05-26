// file: app/admin/page.tsx

import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
  LayoutDashboard,
} from "lucide-react";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

export default async function AdminPage() {
  const session = await auth();

  if (session?.user?.email) {
    await connectDB();

    const admin = await User.findOne({ email: session.user.email })
      .select("role")
      .lean();

    if (admin && admin.role === "admin") {
      redirect("/admin/dashboard");
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,#6366f1_0,transparent_35%),radial-gradient(circle_at_bottom_right,#ec4899_0,transparent_30%)] opacity-40" />
      <div className="absolute left-10 top-10 h-72 w-72 animate-pulse rounded-full bg-indigo-500/20 blur-3xl" />
      <div className="absolute bottom-10 right-10 h-72 w-72 animate-pulse rounded-full bg-pink-500/20 blur-3xl" />

      <section className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl items-center gap-10 lg:grid-cols-2">
        {/* Left Photo */}
        <div className="group relative order-2 lg:order-1">
          <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-30 blur-2xl transition duration-500 group-hover:opacity-60" />

          <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/10 p-3 shadow-2xl backdrop-blur-xl transition duration-500 hover:-translate-y-2 hover:shadow-indigo-500/30">
            <div className="relative h-[360px] overflow-hidden rounded-[1.5rem] sm:h-[460px]">
              <Image
                src="/public/images/admin.jpg"
                alt="Admin welcome"
                fill
                priority
                className="object-cover transition duration-700 group-hover:scale-110"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent" />

              <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-xl">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-300">Secure Admin Portal</p>
                    <h3 className="font-bold">Alumni Network Control</h3>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="absolute -right-4 top-10 hidden rounded-2xl border border-white/10 bg-white/10 p-4 shadow-xl backdrop-blur-xl transition duration-500 hover:scale-105 sm:block">
            <Users className="mb-2 h-6 w-6 text-indigo-300" />
            <p className="text-sm font-semibold">Manage Users</p>
          </div>

          <div className="absolute -left-4 bottom-16 hidden rounded-2xl border border-white/10 bg-white/10 p-4 shadow-xl backdrop-blur-xl transition duration-500 hover:scale-105 sm:block">
            <LayoutDashboard className="mb-2 h-6 w-6 text-pink-300" />
            <p className="text-sm font-semibold">Dashboard</p>
          </div>
        </div>

        {/* Right Text */}
        <div className="order-1 space-y-7 text-center lg:order-2 lg:text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-4 py-2 text-sm font-semibold text-indigo-200 shadow-lg shadow-indigo-500/10">
            <Sparkles className="h-4 w-4" />
            Welcome to Admin Panel
          </div>

          <h1 className="animate-[fadeUp_0.8s_ease-out] text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl lg:text-7xl">
            Control Your{" "}
            <span className="bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">
              Alumni Network
            </span>
          </h1>

          <p className="mx-auto max-w-xl animate-[fadeUp_1s_ease-out] text-base leading-8 text-slate-300 sm:text-lg lg:mx-0">
            Login to manage alumni users, posts, messages, notifications,
            reports, and platform settings from one powerful admin dashboard.
          </p>

          <div className="grid gap-4 sm:grid-cols-3">
            {[
              ["Users", "Manage alumni"],
              ["Posts", "Review content"],
              ["Security", "Admin only"],
            ].map(([title, desc]) => (
              <div
                key={title}
                className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:bg-white/15"
              >
                <p className="font-bold">{title}</p>
                <p className="mt-1 text-xs text-slate-400">{desc}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-col items-center gap-4 sm:flex-row lg:justify-start">
            <Link
              href="/admin/login"
              className="group inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-pink-500 px-7 py-4 text-sm font-bold text-white shadow-xl shadow-indigo-500/25 transition duration-300 hover:-translate-y-1 hover:shadow-pink-500/30"
            >
              <Lock className="h-4 w-4" />
              Login as Admin
              <ArrowRight className="h-4 w-4 transition duration-300 group-hover:translate-x-1" />
            </Link>

            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-2xl border border-white/10 bg-white/10 px-7 py-4 text-sm font-bold text-white backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:bg-white/15"
            >
              Back to Home
            </Link>
          </div>

          {session?.user?.email && (
            <div className="rounded-2xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-200">
              You are logged in, but this account does not have admin
              permission.
            </div>
          )}
        </div>
      </section>
    </main>
  );
}