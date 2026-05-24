// file: app/admin/users/[id]/page.tsx

import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  ArrowLeft,
  Ban,
  Briefcase,
  Calendar,
  CheckCircle2,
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

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import UserModel from "@/models/User";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

async function updateUserStatus(formData: FormData) {
  "use server";

  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "");

  const session = await auth();

  if (!session?.user?.email) redirect("/admin/login");

  await connectDB();

  const admin: any = await UserModel.findOne({ email: session.user.email })
    .select("_id role")
    .lean();

  if (!admin || admin.role !== "admin") redirect("/admin/login");

  await UserModel.findByIdAndUpdate(id, {
    isBlocked: status === "blocked",
  });

  revalidatePath(`/admin/users/${id}`);
  revalidatePath("/admin/users");
}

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
      "_id name email image role isBlocked department graduatedYear bio contactInfo personalContact professionalContact experiences skills projects createdAt isProfilePublic"
    )
    .lean();

  if (!user) notFound();

  const experiences = Array.isArray(user.experiences) ? user.experiences : [];
  const skills = Array.isArray(user.skills) ? user.skills : [];
  const projects = Array.isArray(user.projects) ? user.projects : [];

  const profilePercent = Math.min(
    [
      user.name,
      user.email,
      user.image,
      user.bio,
      user.department,
      user.graduatedYear,
      skills.length,
      experiences.length,
      projects.length,
    ].filter(Boolean).length * 12,
    100
  );

  const degreePercent = user.graduatedYear ? 100 : 35;
  const activePercent = user.isBlocked ? 20 : 100;

  return (
    <main className="min-h-screen overflow-hidden bg-[#f6f7fb] text-slate-900 dark:bg-slate-950 dark:text-white">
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
          className="flex items-center gap-3 rounded-[18px] bg-red-500 px-4 py-3 text-sm font-bold text-white"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </Link>
      </aside>

      <section className="h-screen overflow-y-auto lg:ml-64">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-5 lg:px-6">
          <Link
            href="/admin/users"
            className="mb-4 inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-2 text-sm font-black text-slate-700 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Users
          </Link>

          <section className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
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
                </div>
              </div>

              <form action={updateUserStatus} className="mt-6 grid grid-cols-2 gap-3">
                <input type="hidden" name="id" value={String(user._id)} />

                <button
                  name="status"
                  value="active"
                  className="rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-black text-white hover:bg-emerald-600"
                >
                  Unblock / Active
                </button>

                <button
                  name="status"
                  value="blocked"
                  className="rounded-2xl bg-red-500 px-4 py-3 text-sm font-black text-white hover:bg-red-600"
                >
                  Block
                </button>
              </form>

              <div className="mt-6 grid gap-3">
                <InfoLine icon={<GraduationCap />} label="Department" value={user.department || "N/A"} />
                <InfoLine icon={<Calendar />} label="Graduated Year" value={user.graduatedYear || "-"} />
                <InfoLine icon={<Mail />} label="Email" value={user.email || "-"} />
                <InfoLine icon={<Phone />} label="Phone" value={user.contactInfo?.phone || user.personalContact?.phone || "-"} />
                <InfoLine icon={<MapPin />} label="Address" value={user.contactInfo?.address || user.personalContact?.address || "-"} />
              </div>
            </div>

            <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-xl font-black">Account Analytics</h2>

              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <CircleChart label="Profile" percent={profilePercent} value={`${profilePercent}%`} color="text-indigo-500" />
                <CircleChart label="Degree" percent={degreePercent} value={user.graduatedYear || "N/A"} color="text-blue-500" />
                <CircleChart label="Status" percent={activePercent} value={user.isBlocked ? "Blocked" : "Active"} color={user.isBlocked ? "text-red-500" : "text-emerald-500"} />
              </div>

              <div className="mt-6 space-y-4">
                <Bar label="Experiences" value={experiences.length} color="bg-indigo-500" />
                <Bar label="Skills" value={skills.length} color="bg-blue-500" />
                <Bar label="Projects" value={projects.length} color="bg-emerald-500" />
              </div>

              <p className="mt-5 whitespace-pre-line rounded-2xl bg-slate-50 p-4 text-sm font-semibold leading-7 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {user.bio || "No bio added yet."}
              </p>
            </div>
          </section>

          <section className="mt-4 grid gap-4 xl:grid-cols-3">
            <Panel title="Skills">
              <div className="flex flex-wrap gap-2">
                {skills.length ? skills.map((skill: string, i: number) => <Badge key={i}>{skill}</Badge>) : <EmptyText>No skills added.</EmptyText>}
              </div>
            </Panel>

            <Panel title="Experiences">
              <div className="space-y-3">
                {experiences.length ? experiences.map((item: any, i: number) => (
                  <div key={i} className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                    <h3 className="font-black">{item.position || "Position N/A"}</h3>
                    <p className="text-sm font-bold text-slate-400">{item.company || "Company N/A"}</p>
                  </div>
                )) : <EmptyText>No experiences added.</EmptyText>}
              </div>
            </Panel>

            <Panel title="Projects">
              <div className="space-y-3">
                {projects.length ? projects.map((item: any, i: number) => (
                  <div key={i} className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                    <h3 className="font-black">{item.title || item.name || "Project"}</h3>
                    <p className="mt-1 line-clamp-2 text-sm font-semibold text-slate-400">
                      {item.description || "No description"}
                    </p>
                  </div>
                )) : <EmptyText>No projects added.</EmptyText>}
              </div>
            </Panel>
          </section>
        </div>
      </section>
    </main>
  );
}

function SideLink({ href, icon, text, active }: { href: string; icon: React.ReactNode; text: string; active?: boolean }) {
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

function CircleChart({ label, percent, value, color }: { label: string; percent: number; value: string | number; color: string }) {
  return (
    <div className={`rounded-[22px] bg-slate-50 p-4 text-center dark:bg-slate-800 ${color}`}>
      <div
        className="mx-auto flex h-24 w-24 items-center justify-center rounded-full"
        style={{ background: `conic-gradient(currentColor ${Math.min(percent, 100)}%, #e5e7eb 0)` }}
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white dark:bg-slate-900">
          <span className="text-sm font-black">{value}</span>
        </div>
      </div>
      <p className="mt-3 text-sm font-black text-slate-900 dark:text-white">{label}</p>
    </div>
  );
}

function Bar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="mb-2 flex justify-between text-sm font-black">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(value * 20, 100)}%` }} />
      </div>
    </div>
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

function InfoLine({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300 [&_svg]:h-5 [&_svg]:w-5">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</p>
        <p className="line-clamp-1 text-sm font-black">{value}</p>
      </div>
    </div>
  );
}

function RoleBadge({ role }: { role: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1.5 text-xs font-black text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
      {role === "admin" ? <ShieldCheck size={13} /> : <User size={13} />}
      {role}
    </span>
  );
}

function StatusBadge({ blocked }: { blocked: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-black ${
      blocked ? "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300" : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
    }`}>
      {blocked ? <Ban size={13} /> : <CheckCircle2 size={13} />}
      {blocked ? "Blocked" : "Active"}
    </span>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex rounded-full bg-slate-100 px-3 py-1.5 text-xs font-black text-slate-700 dark:bg-slate-800 dark:text-slate-300">{children}</span>;
}

function EmptyText({ children }: { children: React.ReactNode }) {
  return <p className="text-sm font-bold text-slate-400">{children}</p>;
}