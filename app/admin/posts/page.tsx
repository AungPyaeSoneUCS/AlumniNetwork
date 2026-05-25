// file: app/admin/posts/page.tsx

import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  Briefcase,
  Calendar,
  Eye,
  Heart,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Newspaper,
  Trash2,
  Users,
} from "lucide-react";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Post from "@/models/Post";

async function deletePost(formData: FormData) {
  "use server";

  const id = String(formData.get("id") || "");

  if (!id) return;

  const session = await auth();

  if (!session?.user?.email) redirect("/admin/login");

  await connectDB();

  const admin: any = await User.findOne({ email: session.user.email })
    .select("_id role")
    .lean();

  if (!admin || admin.role !== "admin") redirect("/admin/login");

  await Post.findByIdAndDelete(id);

  revalidatePath("/admin/posts");
  revalidatePath("/admin/dashboard");
}

export default async function AdminPostsPage() {
  const session = await auth();

  if (!session?.user?.email) redirect("/admin/login");

  await connectDB();

  const admin: any = await User.findOne({ email: session.user.email })
    .select("_id role")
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

  const now = new Date();

  const dailyPosts = posts.filter((post) => {
    const date = new Date(post.createdAt);
    return date.toDateString() === now.toDateString();
  }).length;

  const monthlyPosts = posts.filter((post) => {
    const date = new Date(post.createdAt);
    return (
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear()
    );
  }).length;

  const yearlyPosts = posts.filter((post) => {
    const date = new Date(post.createdAt);
    return date.getFullYear() === now.getFullYear();
  }).length;

  const totalPosts = posts.length || 1;
  const reactionTotal = totalLikes + totalComments || 1;

  const stats = [
    {
      title: "All Posts",
      value: posts.length,
      icon: Newspaper,
      color: "from-indigo-500 to-violet-500",
      percent: 100,
    },
    {
      title: "Likes",
      value: totalLikes,
      icon: Heart,
      color: "from-pink-500 to-rose-400",
      percent: Math.round((totalLikes / reactionTotal) * 100),
    },
    {
      title: "Comments",
      value: totalComments,
      icon: MessageCircle,
      color: "from-blue-500 to-cyan-400",
      percent: Math.round((totalComments / reactionTotal) * 100),
    },
    {
      title: "Edited",
      value: editedPosts,
      icon: Calendar,
      color: "from-emerald-500 to-green-400",
      percent: Math.round((editedPosts / totalPosts) * 100),
    },
  ];

  const timelineStats = [
    {
      title: "Daily",
      value: dailyPosts,
      color: "from-blue-500 to-cyan-400",
    },
    {
      title: "Monthly",
      value: monthlyPosts,
      color: "from-pink-500 to-rose-400",
    },
    {
      title: "Yearly",
      value: yearlyPosts,
      color: "from-emerald-500 to-green-400",
    },
  ];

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
            <SideLink href="/admin/users" icon={<Users />} text="Users" />
            <SideLink href="/admin/jobs" icon={<Briefcase />} text="Jobs" />
            <SideLink href="/admin/posts" icon={<Newspaper />} text="Posts" active />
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

          <section className="mt-4 grid gap-4 xl:grid-cols-[1.25fr_0.75fr]">
            <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-xl font-black">Posts Timeline</h2>

              <p className="mt-1 text-xs font-semibold text-slate-400">
                Daily, monthly and yearly post activity.
              </p>

              <div className="mt-6 flex h-[260px] items-end justify-center gap-10">
                {timelineStats.map((item) => (
                  <div key={item.title} className="text-center">
                    <div className="flex h-48 items-end justify-center">
                      <div
                        className={`w-24 rounded-t-[26px] bg-gradient-to-t ${item.color}`}
                        style={{
                          height: `${Math.max(item.value * 18, 42)}px`,
                        }}
                      />
                    </div>

                    <p className="mt-3 text-sm font-black">{item.title}</p>
                    <p className="text-xs font-bold text-slate-400">
                      {item.value} posts
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-xl font-black">Circle Overview</h2>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <CircleChart
                  label="Likes"
                  value={totalLikes}
                  percent={Math.round((totalLikes / reactionTotal) * 100)}
                  color="text-pink-500"
                />

                <CircleChart
                  label="Comments"
                  value={totalComments}
                  percent={Math.round((totalComments / reactionTotal) * 100)}
                  color="text-blue-500"
                />

                <CircleChart
                  label="Edited"
                  value={editedPosts}
                  percent={Math.round((editedPosts / totalPosts) * 100)}
                  color="text-emerald-500"
                />

                <CircleChart
                  label="Yearly"
                  value={yearlyPosts}
                  percent={Math.round((yearlyPosts / totalPosts) * 100)}
                  color="text-indigo-500"
                />
              </div>
            </div>
          </section>

          <section className="mt-4 overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <h2 className="text-xl font-black">Posts Management</h2>
              <p className="mt-1 text-xs font-semibold text-slate-400">
                Review posts, open authors, and remove unwanted content.
              </p>
            </div>

            {posts.length === 0 ? (
              <div className="p-10 text-center">
                <Newspaper className="mx-auto h-10 w-10 text-slate-400" />

                <h2 className="mt-4 text-xl font-black">No Posts Found</h2>

                <p className="mt-1 text-sm font-bold text-slate-400">
                  Alumni posts will appear here.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 p-4 xl:grid-cols-2">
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
                      className="overflow-hidden rounded-[24px] border border-slate-200 bg-slate-50 transition hover:-translate-y-1 hover:bg-white hover:shadow-lg dark:border-slate-800 dark:bg-slate-800 dark:hover:bg-slate-900"
                    >
                      <div className="h-1.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-pink-500" />

                      <div className="p-5">
                        <div className="flex items-start gap-4">
                          <Image
                            src={author.image || "/avatar.png"}
                            alt={author.name || "Alumni"}
                            width={48}
                            height={48}
                            className="h-12 w-12 rounded-2xl object-cover"
                          />

                          <div className="min-w-0 flex-1">
                            <h3 className="line-clamp-1 text-base font-black">
                              {author.name || "Unknown Alumni"}
                            </h3>

                            <p className="line-clamp-1 text-xs font-bold text-slate-400">
                              {author.email || "No email"}
                            </p>

                            <div className="mt-3 flex flex-wrap gap-2">
                              <Badge>{post.category || "General"}</Badge>
                              {post.isEdited && <Badge>Edited</Badge>}
                            </div>
                          </div>
                        </div>

                        <p className="mt-4 line-clamp-4 whitespace-pre-line rounded-2xl bg-white p-4 text-sm font-semibold leading-7 text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                          {post.content || "No content"}
                        </p>

                        <div className="mt-4 grid gap-3 sm:grid-cols-3">
                          <InfoBox
                            icon={<Calendar size={15} />}
                            label="Created"
                            value={formatDate(post.createdAt)}
                          />

                          <InfoBox
                            icon={<MessageCircle size={15} />}
                            label="Comments"
                            value={String(commentsCount)}
                          />

                          <InfoBox
                            icon={<Heart size={15} />}
                            label="Likes"
                            value={String(likesCount)}
                          />
                        </div>

                        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                          <Link
                            href={`/admin/users/${author._id}`}
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-black text-white transition hover:bg-indigo-700"
                          >
                            <Eye size={16} />
                            View Author
                          </Link>

                          <form action={deletePost} className="flex-1">
                            <input type="hidden" name="id" value={String(post._id)} />

                            <button
                              type="submit"
                              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-red-500 px-4 py-3 text-sm font-black text-white transition hover:bg-red-600"
                            >
                              <Trash2 size={16} />
                              Delete Post
                            </button>
                          </form>
                        </div>
                      </div>
                    </article>
                  );
                })}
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

      <p className="mt-1 text-sm font-black">{value}</p>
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