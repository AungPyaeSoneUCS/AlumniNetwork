// file: app/admin/jobs/page.tsx

import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Briefcase,
  Building,
  Calendar,
  DollarSign,
  Eye,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Newspaper,
  Phone,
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
    .select("_id role")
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

  const remoteJobs = jobs.filter((job) =>
    job.location?.toLowerCase().includes("remote")
  ).length;

  const fullTimeJobs = jobs.filter((job) =>
    job.employmentType?.toLowerCase().includes("full")
  ).length;

  const partTimeJobs = jobs.filter((job) =>
    job.employmentType?.toLowerCase().includes("part")
  ).length;

  const totalJobs = jobs.length || 1;

  const stats = [
    {
      title: "All Jobs",
      value: jobs.length,
      icon: Briefcase,
      color: "from-indigo-500 to-violet-500",
      percent: 100,
    },
    {
      title: "Companies",
      value: companies,
      icon: Building,
      color: "from-blue-500 to-cyan-400",
      percent: Math.round((companies / totalJobs) * 100),
    },
    {
      title: "Locations",
      value: locations,
      icon: MapPin,
      color: "from-pink-500 to-rose-400",
      percent: Math.round((locations / totalJobs) * 100),
    },
    {
      title: "Current",
      value: currentJobs,
      icon: Calendar,
      color: "from-emerald-500 to-green-400",
      percent: Math.round((currentJobs / totalJobs) * 100),
    },
  ];

  const jobTypeData = [
    {
      label: "Current",
      value: currentJobs,
      percent: Math.round((currentJobs / totalJobs) * 100),
      color: "text-emerald-500",
    },
    {
      label: "Remote",
      value: remoteJobs,
      percent: Math.round((remoteJobs / totalJobs) * 100),
      color: "text-blue-500",
    },
    {
      label: "Full Time",
      value: fullTimeJobs,
      percent: Math.round((fullTimeJobs / totalJobs) * 100),
      color: "text-indigo-500",
    },
    {
      label: "Part Time",
      value: partTimeJobs,
      percent: Math.round((partTimeJobs / totalJobs) * 100),
      color: "text-pink-500",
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
            <SideLink href="/admin/dashboard" icon={<LayoutDashboard />} text="Dashboard" />
            <SideLink href="/admin/users" icon={<Users />} text="Users" />
            <SideLink href="/admin/jobs" icon={<Briefcase />} text="Jobs" active />
            <SideLink href="/admin/posts" icon={<Newspaper />} text="Posts" />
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

      {/* CONTENT */}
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

          {/* STATS */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${item.color} text-white`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>

                    <p className="text-3xl font-black">{item.value}</p>
                  </div>

                  <p className="mt-4 text-sm font-bold text-slate-400">
                    {item.title}
                  </p>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${item.color}`}
                      style={{ width: `${Math.min(item.percent, 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </section>

          {/* CHARTS */}
          <section className="mt-4 grid gap-4 xl:grid-cols-[1.25fr_0.75fr]">
            <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-xl font-black">Jobs Analytics</h2>

              <p className="mt-1 text-xs font-semibold text-slate-400">
                Companies, locations and employment activity.
              </p>

              <div className="mt-6 flex h-[260px] items-end justify-center gap-8">
                {stats.map((item) => (
                  <div key={item.title} className="text-center">
                    <div className="flex h-48 items-end justify-center">
                      <div
                        className={`w-20 rounded-t-[26px] bg-gradient-to-t ${item.color}`}
                        style={{
                          height: `${Math.max(item.value * 18, 42)}px`,
                        }}
                      />
                    </div>

                    <p className="mt-3 text-sm font-black">{item.title}</p>
                    <p className="text-xs font-bold text-slate-400">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-xl font-black">Job Type Overview</h2>

              <div className="mt-6 grid grid-cols-2 gap-4">
                {jobTypeData.map((item) => (
                  <CircleChart
                    key={item.label}
                    label={item.label}
                    value={item.value}
                    percent={item.percent}
                    color={item.color}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* JOB LIST */}
          <section className="mt-4 rounded-[24px] border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <h2 className="text-xl font-black">Jobs Management</h2>
              <p className="mt-1 text-xs font-semibold text-slate-400">
                Jobs are collected from alumni profile experience data.
              </p>
            </div>

            {jobs.length === 0 ? (
              <div className="p-10 text-center">
                <Briefcase className="mx-auto h-10 w-10 text-slate-400" />

                <h2 className="mt-4 text-xl font-black">No Jobs Found</h2>

                <p className="mt-1 text-sm font-bold text-slate-400">
                  Alumni job experience data will appear here.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 p-4 xl:grid-cols-2">
                {jobs.map((job, index) => (
                  <article
                    key={`${job.userId}-${index}`}
                    className="overflow-hidden rounded-[24px] border border-slate-200 bg-slate-50 transition hover:-translate-y-1 hover:bg-white hover:shadow-lg dark:border-slate-800 dark:bg-slate-800 dark:hover:bg-slate-900"
                  >
                    <div className="h-1.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-pink-500" />

                    <div className="p-5">
                      <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
                          <Briefcase size={22} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="line-clamp-1 text-base font-black">
                            {job.position || "Position not provided"}
                          </h3>

                          <p className="mt-1 line-clamp-1 text-sm font-bold text-slate-400">
                            {job.company || "Company not provided"}
                          </p>

                          <div className="mt-3 flex flex-wrap gap-2">
                            <Badge>{job.employmentType || "Type N/A"}</Badge>
                            {job.isCurrent && <Badge>Current</Badge>}
                            {job.location?.toLowerCase().includes("remote") && (
                              <Badge>Remote</Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        <InfoBox icon={<MapPin size={15} />} label="Location" value={job.location || "N/A"} />
                        <InfoBox icon={<DollarSign size={15} />} label="Salary" value={job.salary || "N/A"} />
                        <InfoBox icon={<Mail size={15} />} label="Email" value={job.email || "N/A"} />
                        <InfoBox icon={<Phone size={15} />} label="Phone" value={job.phone || "N/A"} />
                        <InfoBox icon={<Calendar size={15} />} label="Duration" value={getDuration(job)} />
                        <InfoBox icon={<Building size={15} />} label="Company" value={job.company || "N/A"} />
                      </div>

                      {job.description && (
                        <p className="mt-4 line-clamp-3 whitespace-pre-line rounded-2xl bg-white p-4 text-sm font-semibold leading-7 text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                          {job.description}
                        </p>
                      )}

                      <div className="mt-4 rounded-[20px] bg-white p-4 dark:bg-slate-900">
                        <p className="mb-3 text-[10px] font-black uppercase tracking-widest text-slate-400">
                          Posted By
                        </p>

                        <div className="flex items-center gap-3">
                          <Image
                            src={job.userImage || "/avatar.png"}
                            alt={job.userName}
                            width={44}
                            height={44}
                            className="h-11 w-11 rounded-2xl object-cover"
                          />

                          <div className="min-w-0 flex-1">
                            <h4 className="line-clamp-1 text-sm font-black">
                              {job.userName}
                            </h4>

                            <p className="line-clamp-1 text-xs font-bold text-slate-400">
                              {job.userDepartment || "Alumni"}
                              {job.userGraduatedYear
                                ? ` • ${job.userGraduatedYear}`
                                : ""}
                            </p>
                          </div>

                          <Link
                            href={`/admin/users/${job.userId}`}
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-black text-white transition hover:bg-indigo-700"
                          >
                            <Eye size={14} />
                            View
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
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
      className={`flex items-center gap-3 rounded-[18px] px-4 py-3 text-sm font-bold transition ${
        active
          ? "bg-slate-950 text-white shadow-md dark:bg-white dark:text-slate-950"
          : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
      }`}
    >
      <span className="h-4 w-4">{icon}</span>
      {text}
    </Link>
  );
}

function CircleChart({
  label,
  value,
  percent,
  color,
}: {
  label: string;
  value: number;
  percent: number;
  color: string;
}) {
  return (
    <div className={`rounded-[22px] bg-slate-50 p-4 text-center dark:bg-slate-800 ${color}`}>
      <div
        className="mx-auto flex h-24 w-24 items-center justify-center rounded-full"
        style={{
          background: `conic-gradient(currentColor ${Math.min(
            percent,
            100
          )}%, #e5e7eb 0)`,
        }}
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white dark:bg-slate-900">
          <span className="text-lg font-black">{percent}%</span>
        </div>
      </div>

      <p className="mt-3 text-sm font-black text-slate-900 dark:text-white">
        {label}
      </p>

      <p className="text-xs font-bold text-slate-400">{value} total</p>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-slate-100 px-3 py-1.5 text-[11px] font-black text-slate-600 dark:bg-slate-900 dark:text-slate-300">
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
    <div className="rounded-2xl bg-white px-4 py-3 dark:bg-slate-900">
      <div className="flex items-center gap-2 text-indigo-500">
        {icon}

        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
          {label}
        </p>
      </div>

      <p className="mt-1 break-words text-sm font-black">{value}</p>
    </div>
  );
}

function getDuration(job: Experience) {
  const start = job.startDate || "Unknown";
  const end = job.isCurrent ? "Current" : job.endDate || "Unknown";

  return `${start} - ${end}`;
}