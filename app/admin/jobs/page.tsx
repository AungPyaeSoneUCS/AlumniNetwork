// file: app/admin/jobs/page.tsx

import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  Briefcase,
  Building,
  Calendar,
  DollarSign,
  LayoutDashboard,
  Mail,
  MapPin,
  MessageCircle,
  Newspaper,
  Search,
  UserRound,
  Users,
} from "lucide-react";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

type Experience = {
  company?: string;
  position?: string;
  employmentType?: string;
  location?: string;
  phone?: string;
  email?: string;
  salary?: string;
  website?: string;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
  description?: string;
};

type JobItem = Experience & {
  userId: string;
  userName: string;
  userEmail: string;
  userImage?: string;
  userDepartment?: string;
  userGraduatedYear?: number | null;
};

export default async function AdminJobsPage() {
  const session = await auth();

  if (!session?.user?.email) redirect("/admin/login");

  await connectDB();

  const admin: any = await User.findOne({ email: session.user.email })
    .select("_id name email image role")
    .lean();

  if (!admin || admin.role !== "admin") redirect("/admin/login");

  const users: any[] = await User.find({})
    .sort({ createdAt: -1 })
    .select("_id name email image department graduatedYear experiences")
    .lean();

  const jobs: JobItem[] = users.flatMap((user) =>
    Array.isArray(user.experiences)
      ? user.experiences
          .filter(
            (job: Experience) =>
              job.company ||
              job.position ||
              job.employmentType ||
              job.location ||
              job.salary ||
              job.email ||
              job.phone ||
              job.website
          )
          .map((job: Experience) => ({
            ...job,
            userId: String(user._id),
            userName: user.name || "Unknown Alumni",
            userEmail: user.email || "",
            userImage: user.image || "",
            userDepartment: user.department || "",
            userGraduatedYear: user.graduatedYear || null,
          }))
      : []
  );

  const companies = new Set(jobs.map((job) => job.company).filter(Boolean)).size;
  const locations = new Set(jobs.map((job) => job.location).filter(Boolean)).size;
  const currentJobs = jobs.filter((job) => job.isCurrent).length;

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#ecfeff] via-white to-[#f8fafc] text-slate-950">
      <div className="flex min-h-screen">
        <aside className="hidden w-72 shrink-0 border-r border-slate-200 bg-white/90 p-6 shadow-xl backdrop-blur-xl lg:block">
          <Link href="/admin/dashboard" className="flex items-center gap-3">
            <div className="relative h-12 w-12 overflow-hidden rounded-2xl bg-white shadow-md">
              <Image
                src="/logo/logo-250.png"
                alt="Admin"
                fill
                sizes="48px"
                className="object-cover"
              />
            </div>

            <div>
              <h1 className="text-xl font-black text-slate-950">Admin</h1>
              <p className="text-xs font-bold text-slate-400">Alumni Panel</p>
            </div>
          </Link>

          <nav className="mt-10 space-y-2">
            <SideLink href="/admin/dashboard" icon={<LayoutDashboard />} text="Dashboard" />
            <SideLink href="/admin/users" icon={<Users />} text="Users" />
            <SideLink href="/admin/posts" icon={<Newspaper />} text="Posts" />
            <SideLink href="/admin/messages" icon={<MessageCircle />} text="Messages" />
            <SideLink href="/admin/notifications" icon={<Bell />} text="Notifications" />
            <SideLink href="/admin/jobs" icon={<Briefcase />} text="Jobs" active />
          </nav>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 px-4 py-4 backdrop-blur-xl sm:px-6">
            <div className="flex items-center justify-between gap-4">
              <div className="hidden max-w-md flex-1 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:flex">
                <Search size={18} className="text-slate-400" />
                <input
                  placeholder="Search jobs..."
                  disabled
                  className="w-full bg-transparent text-sm font-bold outline-none placeholder:text-slate-400"
                />
              </div>

              <div className="ml-auto flex items-center gap-3">
                <Link
                  href="/admin/dashboard"
                  className="rounded-2xl bg-[#00A8A8] px-4 py-2.5 text-sm font-black text-white shadow-lg"
                >
                  Dashboard
                </Link>

                <div className="flex items-center gap-3 rounded-2xl bg-white px-3 py-2 shadow-sm ring-1 ring-slate-200">
                  <Image
                    src={admin.image || "/avatar.png"}
                    alt={admin.name || "Admin"}
                    width={38}
                    height={38}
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
            <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-sm font-black uppercase tracking-widest text-[#008B8B]">
                  Job Management
                </p>

                <h2 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">
                  Jobs
                </h2>

                <p className="mt-2 text-sm font-bold text-slate-500">
                  Jobs are collected from alumni profile experience data.
                </p>
              </div>

              <Link
                href="/admin/dashboard"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-black text-slate-700 shadow-sm transition hover:bg-slate-50"
              >
                <ArrowLeft size={18} />
                Back
              </Link>
            </div>

            <section className="mb-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard title="All Jobs" value={jobs.length} icon={<Briefcase />} />
              <StatCard title="Companies" value={companies} icon={<Building />} />
              <StatCard title="Locations" value={locations} icon={<MapPin />} />
              <StatCard title="Current" value={currentJobs} icon={<Calendar />} />
            </section>

            {jobs.length === 0 ? (
              <section className="rounded-[2rem] border border-slate-200 bg-white p-10 text-center shadow-sm">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[1.75rem] bg-slate-100 text-[#008B8B]">
                  <Briefcase size={36} />
                </div>

                <h2 className="mt-5 text-2xl font-black">No Jobs Found</h2>

                <p className="mt-2 text-sm font-bold text-slate-500">
                  Alumni job experience data will appear here.
                </p>
              </section>
            ) : (
              <section className="grid gap-5 xl:grid-cols-2">
                {jobs.map((job, index) => (
                  <article
                    key={`${job.userId}-${index}`}
                    className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div className="h-2 bg-gradient-to-r from-[#00BFC4] via-[#25C9C8] to-[#008B8B]" />

                    <div className="p-5">
                      <div className="flex items-start gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#eef2ff] text-[#4f46e5] shadow-sm">
                          <Briefcase size={26} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="line-clamp-1 text-lg font-black text-slate-950">
                            {job.position || "Position not provided"}
                          </h3>

                          <p className="mt-1 line-clamp-1 text-sm font-bold text-slate-500">
                            {job.company || "Company not provided"}
                          </p>

                          <div className="mt-2 flex flex-wrap gap-2">
                            <Badge>{job.employmentType || "Type N/A"}</Badge>
                            {job.isCurrent && <Badge>Current</Badge>}
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        <InfoBox icon={<MapPin size={16} />} label="Location" value={job.location || "N/A"} />
                        <InfoBox icon={<DollarSign size={16} />} label="Salary" value={job.salary || "N/A"} />
                        <InfoBox icon={<Mail size={16} />} label="Email" value={job.email || "N/A"} />
                        <InfoBox icon={<Calendar size={16} />} label="Duration" value={getDuration(job)} />
                      </div>

                      {job.description && (
                        <p className="mt-5 line-clamp-3 whitespace-pre-line break-words rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm font-bold leading-7 text-slate-700">
                          {job.description}
                        </p>
                      )}

                      <div className="mt-5 rounded-[1.5rem] border border-slate-200 bg-slate-50 p-4">
                        <p className="mb-3 text-xs font-black uppercase tracking-widest text-[#008B8B]">
                          Posted By
                        </p>

                        <div className="flex items-center gap-4">
                          <Image
                            src={job.userImage || "/avatar.png"}
                            alt={job.userName}
                            width={52}
                            height={52}
                            className="h-13 w-13 rounded-2xl object-cover shadow-sm"
                          />

                          <div className="min-w-0 flex-1">
                            <h4 className="line-clamp-1 text-sm font-black text-slate-950">
                              {job.userName}
                            </h4>

                            <p className="line-clamp-1 text-xs font-bold text-slate-500">
                              {job.userEmail}
                            </p>

                            <p className="line-clamp-1 text-xs font-bold text-slate-400">
                              {job.userDepartment || "Alumni"}
                              {job.userGraduatedYear ? ` • ${job.userGraduatedYear}` : ""}
                            </p>
                          </div>

                          <Link
                            href={`/profile/${job.userId}`}
                            className="rounded-xl bg-white px-4 py-2 text-xs font-black text-[#008B8B] ring-1 ring-slate-200 transition hover:shadow-md"
                          >
                            Profile
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </section>
            )}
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
      <div className="flex items-center justify-between">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eef2ff] text-[#4f46e5]">
          {icon}
        </div>

        <p className="text-3xl font-black">{value}</p>
      </div>

      <p className="mt-5 text-sm font-bold text-slate-500">{title}</p>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-black text-slate-600">
      {children}
    </span>
  );
}

function InfoBox({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
      <div className="flex items-center gap-2 text-[#008B8B]">
        {icon}
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
          {label}
        </p>
      </div>

      <p className="mt-1 break-words text-sm font-black text-slate-800">
        {value}
      </p>
    </div>
  );
}

function getDuration(job: Experience) {
  const start = job.startDate || "Unknown";
  const end = job.isCurrent ? "Current" : job.endDate || "Unknown";

  return `${start} - ${end}`;
}