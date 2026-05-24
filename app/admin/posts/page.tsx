// file: app/admin/posts/page.tsx

import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  Briefcase,
  Calendar,
  Eye,
  Heart,
  LayoutDashboard,
  MessageCircle,
  Newspaper,
  Search,
  Trash2,
  UserRound,
  Users,
} from "lucide-react";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Post from "@/models/Post";

export default async function AdminPostsPage() {
  const session = await auth();

  if (!session?.user?.email) redirect("/admin/login");

  await connectDB();

  const admin: any = await User.findOne({ email: session.user.email })
    .select("_id name email image role")
    .lean();

  if (!admin || admin.role !== "admin") redirect("/admin/login");

  const posts: any[] = await Post.find({})
    .sort({ createdAt: -1 })
    .populate("author", "name email image department graduatedYear")
    .lean();

  const totalLikes = posts.reduce(
    (sum, post) => sum + (Array.isArray(post.likes) ? post.likes.length : 0),
    0
  );

  const totalComments = posts.reduce(
    (sum, post) =>
      sum +
      (Array.isArray(post.comments)
        ? post.comments.length
        : post.commentsCount || 0),
    0
  );

  const editedPosts = posts.filter((post) => post.isEdited).length;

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
            <SideLink href="/admin/posts" icon={<Newspaper />} text="Posts" active />
            <SideLink href="/admin/messages" icon={<MessageCircle />} text="Messages" />
            <SideLink href="/admin/notifications" icon={<Bell />} text="Notifications" />
            <SideLink href="/jobs" icon={<Briefcase />} text="Jobs" />
          </nav>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 px-4 py-4 backdrop-blur-xl sm:px-6">
            <div className="flex items-center justify-between gap-4">
              <div className="hidden max-w-md flex-1 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:flex">
                <Search size={18} className="text-slate-400" />
                <input
                  placeholder="Search posts..."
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
                  Content Management
                </p>

                <h2 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">
                  Manage Posts
                </h2>

                <p className="mt-2 text-sm font-bold text-slate-500">
                  Review alumni feeds, reactions, comments, and post activity.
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
              <StatCard title="All Posts" value={posts.length} icon={<Newspaper />} />
              <StatCard title="Likes" value={totalLikes} icon={<Heart />} />
              <StatCard title="Comments" value={totalComments} icon={<MessageCircle />} />
              <StatCard title="Edited" value={editedPosts} icon={<Calendar />} />
            </section>

            {posts.length === 0 ? (
              <section className="rounded-[2rem] border border-slate-200 bg-white p-10 text-center shadow-sm">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[1.75rem] bg-slate-100 text-[#008B8B]">
                  <Newspaper size={36} />
                </div>

                <h2 className="mt-5 text-2xl font-black">No Posts Found</h2>

                <p className="mt-2 text-sm font-bold text-slate-500">
                  Alumni posts will appear here.
                </p>
              </section>
            ) : (
              <section className="grid gap-5 xl:grid-cols-2">
                {posts.map((post) => {
                  const author = post.author || {};
                  const commentsCount = Array.isArray(post.comments)
                    ? post.comments.length
                    : post.commentsCount || 0;
                  const likesCount = Array.isArray(post.likes)
                    ? post.likes.length
                    : 0;

                  return (
                    <article
                      key={String(post._id)}
                      className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                    >
                      <div className="h-2 bg-gradient-to-r from-[#00BFC4] via-[#25C9C8] to-[#008B8B]" />

                      <div className="p-5">
                        <div className="flex items-start gap-4">
                          <Image
                            src={author.image || "/avatar.png"}
                            alt={author.name || "Alumni"}
                            width={56}
                            height={56}
                            className="h-14 w-14 rounded-2xl object-cover shadow-sm"
                          />

                          <div className="min-w-0 flex-1">
                            <h3 className="line-clamp-1 text-base font-black text-slate-950">
                              {author.name || "Unknown Alumni"}
                            </h3>

                            <p className="line-clamp-1 text-xs font-bold text-slate-500">
                              {author.email || "No email"}
                            </p>

                            <div className="mt-2 flex flex-wrap gap-2">
                              <Badge>{post.category || "General"}</Badge>
                              {post.isEdited && <Badge>Edited</Badge>}
                            </div>
                          </div>

                          <span className="rounded-full bg-slate-100 px-3 py-2 text-xs font-black text-slate-600">
                            Post
                          </span>
                        </div>

                        <p className="mt-5 line-clamp-5 whitespace-pre-line break-words rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm font-bold leading-7 text-slate-700">
                          {post.content || "No content"}
                        </p>

                        <div className="mt-5 grid gap-3 sm:grid-cols-3">
                          <InfoBox
                            icon={<Calendar size={16} />}
                            label="Created"
                            value={formatDate(post.createdAt)}
                          />

                          <InfoBox
                            icon={<MessageCircle size={16} />}
                            label="Comments"
                            value={String(commentsCount)}
                          />

                          <InfoBox
                            icon={<Heart size={16} />}
                            label="Likes"
                            value={String(likesCount)}
                          />
                        </div>

                        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                          <Link
                            href={`/profile/${author._id}`}
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-black text-slate-700 transition hover:bg-white hover:shadow-md"
                          >
                            <Eye size={17} />
                            View Author
                          </Link>

                          <button
                            type="button"
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-red-500 px-4 py-3 text-sm font-black text-white shadow-lg transition hover:bg-red-600"
                          >
                            <Trash2 size={17} />
                            Delete Post
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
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

      <p className="mt-1 text-sm font-black text-slate-800">{value}</p>
    </div>
  );
}

function formatDate(value?: string | Date) {
  if (!value) return "-";

  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}