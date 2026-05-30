// file: app/admin/page.tsx

import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Lock,
  Newspaper,
  ShieldCheck,
  Users,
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
    <main className="min-h-screen overflow-hidden bg-[#eef2f7] px-4 py-6 text-slate-950 dark:bg-slate-950 dark:text-white sm:px-6 lg:px-8">
      <section className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-7xl items-center gap-8 lg:grid-cols-[1fr_0.95fr]">
        <div className="order-2 lg:order-1">
          <div className="rounded-[36px] border border-slate-200 bg-white p-4 shadow-2xl shadow-slate-300/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/30">
            <div className="relative overflow-hidden rounded-[28px] bg-slate-950">
              <div className="relative h-[330px] sm:h-[460px]">
                <Image
                  src="/images/admin.jpg"
                  alt="Admin welcome"
                  fill
                  priority
                  className="object-cover opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
              </div>

              <div className="absolute bottom-5 left-5 right-5 rounded-[26px] border border-white/10 bg-white/10 p-4 text-white backdrop-blur-xl">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase tracking-widest text-white/60">
                      Secure Portal
                    </p>
                    <h3 className="text-lg font-black">
                      Alumni Network Admin
                    </h3>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <MiniCard icon={<Users />} title="Users" text="Manage alumni" />
            <MiniCard icon={<Newspaper />} title="Posts" text="Review content" />
            <MiniCard icon={<Briefcase />} title="Jobs" text="Track careers" />
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <div className="rounded-[36px] border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-300/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/30 sm:p-8 lg:p-10">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-4 py-2 text-sm font-black text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300">
              <BarChart3 className="h-4 w-4" />
              Admin Control Center
            </div>

            <h1 className="text-4xl font-black leading-tight tracking-tight sm:text-5xl xl:text-6xl">
              Manage your{" "}
              <span className="text-indigo-600 dark:text-indigo-300">
                Alumni Network
              </span>
              .
            </h1>

            <p className="mt-5 max-w-xl text-base font-semibold leading-8 text-slate-500 dark:text-slate-400">
              Login to manage users, posts, jobs, register data, analytics and
              platform activities from one clean admin dashboard.
            </p>

            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              <Feature title="Fast" text="Clean dashboard" />
              <Feature title="Secure" text="Admin only" />
              <Feature title="Responsive" text="Mobile ready" />
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/admin/login"
                className="group inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-6 py-4 text-sm font-black text-white shadow-lg shadow-slate-900/20 transition hover:-translate-y-1 hover:bg-indigo-600 dark:bg-white dark:text-slate-950 dark:hover:bg-indigo-100"
              >
                <Lock className="h-4 w-4" />
                Login as Admin
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </Link>

              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 px-6 py-4 text-sm font-black text-slate-700 transition hover:-translate-y-1 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Back to Home
              </Link>
            </div>

            {session?.user?.email && (
              <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
                You are logged in, but this account does not have admin
                permission.
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

function MiniCard({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-[26px] border border-slate-200 bg-white p-4 shadow-lg shadow-slate-300/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300 [&_svg]:h-5 [&_svg]:w-5">
        {icon}
      </div>
      <h3 className="font-black">{title}</h3>
      <p className="mt-1 text-sm font-semibold text-slate-400">{text}</p>
    </div>
  );
}

function Feature({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950">
      <p className="font-black">{title}</p>
      <p className="mt-1 text-xs font-bold text-slate-400">{text}</p>
    </div>
  );
}