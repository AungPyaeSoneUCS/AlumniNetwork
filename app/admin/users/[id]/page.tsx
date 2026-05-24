// file: app/admin/users/[id]/page.tsx

import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  Ban,
  Briefcase,
  Calendar,
  CheckCircle2,
  Globe,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Newspaper,
  Phone,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";

import { FaFacebook, FaGithub, FaLinkedin, FaTelegram } from "react-icons/fa6";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import UserModel from "@/models/User";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function AdminUserDetailsPage({ params }: PageProps) {
  const { id } = await params;

  const session = await auth();

  if (!session?.user?.email) redirect("/admin/login");

  await connectDB();

  const admin: any = await UserModel.findOne({ email: session.user.email })
    .select("_id role")
    .lean();

  if (!admin || admin.role !== "admin") redirect("/admin/login");

  const user: any = await UserModel.findById(id)
    .select(
      "_id name email image role isBlocked department graduatedYear bio contactInfo personalContact professionalContact socialLinks experiences skills projects createdAt isProfilePublic"
    )
    .lean();

  if (!user) notFound();

  const experiences = Array.isArray(user.experiences) ? user.experiences : [];
  const skills = Array.isArray(user.skills) ? user.skills : [];
  const projects = Array.isArray(user.projects) ? user.projects : [];

  return (
    <main className="min-h-screen overflow-hidden bg-[#f6f7fb] text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* SIDEBAR */}
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 flex-col justify-between border-r border-slate-200 bg-white px-4 py-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:flex">
        <div>
          <div className="mb-7 rounded-[22px] bg-gradient-to-br from-indigo-600 to-violet-600 px-5 py-5 text-white shadow-lg shadow-indigo-500/20">
            <p className="text-xs font-semibold text-white/70">Admin</p>
            <h1 className="mt-1 text-xl font-black">Alumni Panel</h1>
          </div>

          <nav className="space-y-2">
            <SideLink href="/admin/dashboard" icon={<LayoutDashboard />} text="Dashboard" />
            <SideLink href="/admin/users" icon={<Users />} text="Users" active />
            <SideLink href="/admin/jobs" icon={<Briefcase />} text="Jobs" />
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
          <div className="mb-4 flex items-center justify-between">
            <Link
              href="/admin/users"
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-2 text-sm font-black text-slate-700 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Users
            </Link>
          </div>

          {/* PROFILE TOP */}
          <section className="grid gap-4 xl:grid-cols-[0.85fr_1.15fr]">
            <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-col items-center text-center">
                <Image
                  src={user.image || "/avatar.png"}
                  alt={user.name || "User"}
                  width={120}
                  height={120}
                  className="h-28 w-28 rounded-[30px] object-cover shadow-lg"
                />

                <h1 className="mt-4 text-2xl font-black">
                  {user.name || "Unknown User"}
                </h1>

                <p className="mt-1 text-sm font-bold text-slate-400">
                  {user.email || "No email"}
                </p>

                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <RoleBadge role={user.role || "user"} />
                  <StatusBadge blocked={Boolean(user.isBlocked)} />
                  <Badge>
                    {user.isProfilePublic ? "Public Profile" : "Private Profile"}
                  </Badge>
                </div>
              </div>

              <div className="mt-6 grid gap-3">
                <InfoLine icon={<GraduationCap />} label="Department" value={user.department || "N/A"} />
                <InfoLine icon={<Calendar />} label="Graduated Year" value={user.graduatedYear || "-"} />
                <InfoLine icon={<Mail />} label="Email" value={user.email || "-"} />
                <InfoLine icon={<Phone />} label="Phone" value={user.contactInfo?.phone || user.personalContact?.phone || "-"} />
                <InfoLine icon={<MapPin />} label="Address" value={user.contactInfo?.address || user.personalContact?.address || "-"} />
              </div>
            </div>

            <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-xl font-black">Profile Overview</h2>

              <p className="mt-4 whitespace-pre-line rounded-2xl bg-slate-50 p-4 text-sm font-semibold leading-7 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {user.bio || "No bio added yet."}
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <MiniStat title="Experiences" value={experiences.length} />
                <MiniStat title="Skills" value={skills.length} />
                <MiniStat title="Projects" value={projects.length} />
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <InfoLine icon={<Briefcase />} label="Company" value={user.contactInfo?.company || user.professionalContact?.company || "-"} />
                <InfoLine icon={<User />} label="Position" value={user.contactInfo?.position || user.professionalContact?.position || "-"} />
              </div>
            </div>
          </section>

          {/* SOCIAL LINKS */}
          <section className="mt-4 rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-xl font-black">Social Accounts</h2>

            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <ModernSocialCard icon={<FaFacebook />} label="Facebook" value={user.socialLinks?.facebook} bg="bg-blue-50 dark:bg-blue-500/10" />
              <ModernSocialCard icon={<FaLinkedin />} label="LinkedIn" value={user.socialLinks?.linkedin} bg="bg-sky-50 dark:bg-sky-500/10" />
              <ModernSocialCard icon={<FaGithub />} label="GitHub" value={user.socialLinks?.github} bg="bg-slate-100 dark:bg-slate-800" />
              <ModernSocialCard icon={<FaTelegram />} label="Telegram" value={user.socialLinks?.telegram} bg="bg-cyan-50 dark:bg-cyan-500/10" />
            </div>
          </section>

          <section className="mt-4 grid gap-4 xl:grid-cols-2">
            <Panel title="Skills">
              <div className="flex flex-wrap gap-2">
                {skills.length > 0 ? (
                  skills.map((skill: string, index: number) => (
                    <Badge key={`${skill}-${index}`}>{skill}</Badge>
                  ))
                ) : (
                  <EmptyText>No skills added.</EmptyText>
                )}
              </div>
            </Panel>

            <Panel title="Experiences">
              <div className="space-y-3">
                {experiences.length > 0 ? (
                  experiences.map((item: any, index: number) => (
                    <div key={index} className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                      <h3 className="font-black">{item.position || "Position N/A"}</h3>
                      <p className="mt-1 text-sm font-bold text-slate-400">
                        {item.company || "Company N/A"}
                      </p>
                      <p className="mt-2 text-xs font-bold text-slate-400">
                        {item.startDate || "Unknown"} -{" "}
                        {item.isCurrent ? "Current" : item.endDate || "Unknown"}
                      </p>
                    </div>
                  ))
                ) : (
                  <EmptyText>No experiences added.</EmptyText>
                )}
              </div>
            </Panel>
          </section>

          <section className="mt-4">
            <Panel title="Projects">
              <div className="grid gap-3 md:grid-cols-2">
                {projects.length > 0 ? (
                  projects.map((item: any, index: number) => (
                    <div key={index} className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                      <h3 className="font-black">{item.title || item.name || "Project"}</h3>
                      <p className="mt-2 line-clamp-3 text-sm font-semibold text-slate-500 dark:text-slate-300">
                        {item.description || "No description"}
                      </p>
                    </div>
                  ))
                ) : (
                  <EmptyText>No projects added.</EmptyText>
                )}
              </div>
            </Panel>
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

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h2 className="mb-4 text-xl font-black">{title}</h2>
      {children}
    </div>
  );
}

function InfoLine({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300 [&_svg]:h-5 [&_svg]:w-5">
        {icon}
      </span>

      <div className="min-w-0">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
          {label}
        </p>
        <p className="line-clamp-1 text-sm font-black">{value}</p>
      </div>
    </div>
  );
}

function MiniStat({ title, value }: { title: string; value: number }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4 text-center dark:bg-slate-800">
      <p className="text-3xl font-black">{value}</p>
      <p className="mt-1 text-xs font-bold text-slate-400">{title}</p>
    </div>
  );
}

function ModernSocialCard({
  icon,
  label,
  value,
  bg,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string;
  bg: string;
}) {
  return (
    <div className="overflow-hidden rounded-[22px] border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className={`p-5 ${bg}`}>
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-xl text-indigo-600 shadow-sm dark:bg-slate-900">
          {icon}
        </div>

        <h3 className="mt-4 text-base font-black">{label}</h3>

        {value ? (
          <Link
            href={value}
            target="_blank"
            className="mt-2 line-clamp-1 block text-sm font-bold text-slate-500 hover:text-indigo-600 dark:text-slate-400"
          >
            {value}
          </Link>
        ) : (
          <p className="mt-2 text-sm font-bold text-slate-400">Not connected</p>
        )}
      </div>
    </div>
  );
}

function RoleBadge({ role }: { role: string }) {
  const isAdmin = role === "admin";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-black ${
        isAdmin
          ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
          : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
      }`}
    >
      {isAdmin ? <ShieldCheck size={13} /> : <User size={13} />}
      {role}
    </span>
  );
}

function StatusBadge({ blocked }: { blocked: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-black ${
        blocked
          ? "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300"
          : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
      }`}
    >
      {blocked ? <Ban size={13} /> : <CheckCircle2 size={13} />}
      {blocked ? "Blocked" : "Active"}
    </span>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex rounded-full bg-slate-100 px-3 py-1.5 text-xs font-black text-slate-700 dark:bg-slate-800 dark:text-slate-300">
      {children}
    </span>
  );
}

function EmptyText({ children }: { children: React.ReactNode }) {
  return <p className="text-sm font-bold text-slate-400">{children}</p>;
}