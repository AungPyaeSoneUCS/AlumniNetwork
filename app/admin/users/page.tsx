// file: app/admin/users/page.tsx

import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  Mail,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";

import User from "@/models/User";

export default async function AdminUsersPage() {
  const session = await auth();

  if (!session?.user?.email) {
    redirect("/admin/login");
  }

  await connectDB();

  const admin: any = await User.findOne({
    email: session.user.email,
  })
    .select("_id role")
    .lean();

  if (!admin || admin.role !== "admin") {
    redirect("/admin/login");
  }

  const users: any[] = await User.find({})
    .sort({ createdAt: -1 })
    .select(`
      name
      email
      image
      role
      department
      graduatedYear
      createdAt
      isProfilePublic
    `)
    .lean();

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#94EFEE] px-4 py-6 text-slate-950">
      <GradientBackground />

      <div className="relative z-10 mx-auto max-w-7xl">
        <header className="mb-6 overflow-hidden rounded-[2rem] border border-white/70 bg-white/85 p-5 shadow-2xl backdrop-blur-xl">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-[1.5rem] bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-xl">
                <Users size={30} />
              </div>

              <div>
                <p className="text-sm font-black uppercase tracking-widest text-[#008B8B]">
                  Admin Panel
                </p>

                <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-950">
                  Manage Users
                </h1>

                <p className="mt-1 text-sm font-bold text-slate-500">
                  Total Users: {users.length}
                </p>
              </div>
            </div>

            <Link
              href="/admin/dashboard"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#00BFC4] to-[#008B8B] px-5 py-3 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <ArrowLeft size={18} />
              Dashboard
            </Link>
          </div>
        </header>

        <section className="overflow-hidden rounded-[2rem] border border-white/70 bg-white/85 shadow-2xl backdrop-blur-xl">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="border-b border-[#25C9C8]/15 bg-[#F8FFFF]/90">
                <tr>
                  <th className="px-6 py-5 text-left text-xs font-black uppercase tracking-widest text-slate-500">
                    User
                  </th>

                  <th className="px-6 py-5 text-left text-xs font-black uppercase tracking-widest text-slate-500">
                    Department
                  </th>

                  <th className="px-6 py-5 text-left text-xs font-black uppercase tracking-widest text-slate-500">
                    Year
                  </th>

                  <th className="px-6 py-5 text-left text-xs font-black uppercase tracking-widest text-slate-500">
                    Role
                  </th>

                  <th className="px-6 py-5 text-left text-xs font-black uppercase tracking-widest text-slate-500">
                    Visibility
                  </th>

                  <th className="px-6 py-5 text-right text-xs font-black uppercase tracking-widest text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr
                    key={String(user._id)}
                    className="border-b border-[#25C9C8]/10 transition hover:bg-[#F8FFFF]/70"
                  >
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-4">
                        <img
                          src={user.image || "/avatar.png"}
                          alt={user.name || "User"}
                          className="h-14 w-14 rounded-2xl object-cover shadow-md"
                        />

                        <div className="min-w-0">
                          <h2 className="line-clamp-1 text-sm font-black text-slate-950">
                            {user.name || "Unknown User"}
                          </h2>

                          <div className="mt-1 flex items-center gap-2 text-xs font-bold text-slate-500">
                            <Mail size={13} />
                            <span className="line-clamp-1">
                              {user.email}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <span className="rounded-full bg-[#F8FFFF] px-3 py-2 text-xs font-black text-slate-700 ring-1 ring-[#25C9C8]/15">
                        {user.department || "N/A"}
                      </span>
                    </td>

                    <td className="px-6 py-5 text-sm font-black text-slate-700">
                      {user.graduatedYear || "-"}
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-black ${
                          user.role === "admin"
                            ? "bg-[#94EFEE] text-[#008B8B]"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {user.role === "admin" ? (
                          <ShieldCheck size={14} />
                        ) : (
                          <UserCheck size={14} />
                        )}

                        {user.role || "user"}
                      </span>
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`rounded-full px-3 py-2 text-xs font-black ${
                          user.isProfilePublic
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {user.isProfilePublic ? "Public" : "Private"}
                      </span>
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/profile/${user._id}`}
                          className="rounded-xl bg-[#F8FFFF] px-4 py-2 text-xs font-black text-[#008B8B] ring-1 ring-[#25C9C8]/15 transition hover:bg-white"
                        >
                          View
                        </Link>

                        <button className="flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2 text-xs font-black text-white shadow-md transition hover:bg-red-600">
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {users.length === 0 && (
            <div className="p-10 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[1.75rem] bg-[#F8FFFF] text-[#008B8B] shadow-lg">
                <Users size={36} />
              </div>

              <h2 className="mt-5 text-2xl font-black text-slate-950">
                No Users Found
              </h2>

              <p className="mt-2 text-sm font-bold text-slate-500">
                Alumni users will appear here.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function GradientBackground() {
  return (
    <>
      <div className="absolute inset-0 -z-10 bg-[#94EFEE]" />

      <div className="absolute left-0 top-0 -z-10 h-80 w-80 rounded-full bg-white/45 blur-3xl" />

      <div className="absolute bottom-0 right-0 -z-10 h-96 w-96 rounded-full bg-[#25C9C8]/40 blur-3xl" />

      <div className="absolute left-1/2 top-1/3 -z-10 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-white/25 blur-3xl" />
    </>
  );
}