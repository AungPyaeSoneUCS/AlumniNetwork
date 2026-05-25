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
  const maxValue = Math.max(jobs.length, companies, locations, currentJobs, 1);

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
    <main className="h-screen overflow-hidden bg-[#eef2f7] p-4 text-slate-950 dark:bg-slate-950 dark:text-white">
      <div className="mx-auto flex h-full max-w-[1600px] gap-5 overflow-hidden">
        {/* LEFT ROUNDED SIDEBAR */}
        <aside className="hidden h-full w-[270px] shrink-0 flex-col justify-between rounded-[34px] border border-slate-200 bg-white p-5 shadow-2xl shadow-slate-200/70 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/30 lg:flex">
          <div>
            <div className="rounded-[28px] bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 p-6 text-white shadow-xl shadow-indigo-500/25">
              <p className="text-sm font-bold text-white/75">Admin</p>
              <h1 className="mt-2 text-2xl font-black">Alumni Panel</h1>
            </div>

            <nav className="mt-7 space-y-3">
              <SideLink href="/admin/dashboard" icon={<LayoutDashboard />} text="Dashboard" />
              <SideLink href="/admin/users" icon={<Users />} text="Users" />
              <SideLink href="/admin/jobs" icon={<Briefcase />} text="Jobs" active />
              <SideLink href="/admin/posts" icon={<Newspaper />} text="Posts" />
            </nav>
          </div>

          <Link
            href="/api/auth/signout"
            className="flex items-center gap-3 rounded-[22px] border border-red-200 bg-red-50 px-5 py-4 text-sm font-black text-red-500 transition hover:bg-red-500 hover:text-white dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
          >
            <LogOut className="h-5 w-5" />
            Logout
          </Link>
        </aside>

        {/* RIGHT ROUNDED CONTENT */}
        <section className="min-w-0 flex-1 overflow-hidden rounded-[34px] border border-slate-200 bg-white/80 shadow-2xl shadow-slate-200/70 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-black/30">
          <div className="h-full overflow-y-auto p-4 sm:p-5 lg:p-6">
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
                    className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/60 transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-950 dark:shadow-black/20"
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
                          {item.percent}% of jobs
                        </p>
                      </div>

                      <div
                        className={`flex h-14 w-14 items-center justify-center rounded-[20px] bg-gradient-to-br ${item.color} text-white shadow-lg`}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                    </div>

                    <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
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
            <section className="mt-5 grid gap-5 xl:grid-cols-[1.35fr_0.95fr]">
              <div className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-950 dark:shadow-black/20">
                <div className="mb-6">
                  <h2 className="text-2xl font-black">Jobs Analytics</h2>

                  <p className="mt-1 text-sm font-semibold text-slate-400">
                    Companies, locations and employment activity.
                  </p>
                </div>

                <div className="relative h-[310px]">
                  <div className="absolute inset-0">
                    {[100, 75, 50, 25, 0].map((number) => (
                      <div
                        key={number}
                        className="flex h-1/5 items-start gap-4 text-xs font-bold text-slate-400"
                      >
                        <span className="w-7">{number}</span>
                        <div className="mt-2 flex-1 border-t border-dashed border-slate-200 dark:border-slate-800" />
                      </div>
                    ))}
                  </div>

                  <div className="absolute bottom-0 left-14 right-4 flex h-[260px] items-end justify-around border-b border-slate-200 dark:border-slate-800">
                    {stats.map((item) => (
                      <div key={item.title} className="text-center">
                        <p className="mb-2 text-xs font-black">{item.value}</p>

                        <div
                          className={`mx-auto w-20 rounded-t-[26px] bg-gradient-to-t ${item.color} shadow-lg`}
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

              <div className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-950 dark:shadow-black/20">
                <h2 className="text-2xl font-black">Job Type Overview</h2>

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
            <section className="mt-5 overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-950 dark:shadow-black/20">
              <div className="border-b border-slate-200 px-6 py-5 dark:border-slate-800">
                <h2 className="text-2xl font-black">Jobs Management</h2>
                <p className="mt-1 text-sm font-semibold text-slate-400">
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
                      className="overflow-hidden rounded-[26px] border border-slate-200 bg-slate-50 transition hover:-translate-y-1 hover:bg-white hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-950"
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
                          <p className="mt-4 line-clamp-3 whitespace-pre-line rounded-2xl bg-white p-4 text-sm font-semibold leading-7 text-slate-600 dark:bg-slate-950 dark:text-slate-300">
                            {job.description}
                          </p>
                        )}

                        <div className="mt-4 rounded-[22px] bg-white p-4 dark:bg-slate-950">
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
      className={`flex items-center gap-3 rounded-[22px] px-5 py-4 text-sm font-black transition ${
        active
          ? "bg-slate-950 text-white shadow-xl shadow-slate-900/20 dark:bg-white dark:text-slate-950"
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800"
      }`}
    >
      <span className="[&_svg]:h-5 [&_svg]:w-5">{icon}</span>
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
    <div
      className={`rounded-[24px] bg-slate-50 p-5 text-center dark:bg-slate-900 ${color}`}
    >
      <div
        className="mx-auto flex h-28 w-28 items-center justify-center rounded-full"
        style={{
          background: `conic-gradient(currentColor ${Math.min(
            percent,
            100
          )}%, #e5e7eb 0)`,
        }}
      >
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white dark:bg-slate-950">
          <span className="text-lg font-black">{percent}%</span>
        </div>
      </div>

      <p className="mt-4 text-sm font-black text-slate-900 dark:text-white">
        {label}
      </p>

      <p className="text-xs font-bold text-slate-400">{value} total</p>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-slate-100 px-3 py-1.5 text-[11px] font-black text-slate-600 dark:bg-slate-950 dark:text-slate-300">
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
    <div className="rounded-2xl bg-white px-4 py-3 dark:bg-slate-950">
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