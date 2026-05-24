// file: app/admin/posts/page.tsx

import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Eye,
  MessageCircle,
  Newspaper,
  Trash2,
  UserRound,
} from "lucide-react";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";

import User from "@/models/User";
import Post from "@/models/Post";

export default async function AdminPostsPage() {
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

  const posts: any[] = await Post.find({})
    .sort({ createdAt: -1 })
    .populate("author", "name email image department graduatedYear")
    .lean();

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#94EFEE] px-4 py-6 text-slate-950">
      <GradientBackground />

      <div className="relative z-10 mx-auto max-w-7xl">
        <header className="mb-6 overflow-hidden rounded-[2rem] border border-white/70 bg-white/85 p-5 shadow-2xl backdrop-blur-xl">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-[1.5rem] bg-gradient-to-r from-[#00BFC4] to-[#008B8B] text-white shadow-xl">
                <Newspaper size={30} />
              </div>

              <div>
                <p className="text-sm font-black uppercase tracking-widest text-[#008B8B]">
                  Admin Panel
                </p>

                <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-950">
                  Manage Posts
                </h1>

                <p className="mt-1 text-sm font-bold text-slate-500">
                  Total Posts: {posts.length}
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

        {posts.length === 0 ? (
          <section className="rounded-[2rem] border border-white/70 bg-white/85 p-10 text-center shadow-2xl backdrop-blur-xl">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[1.75rem] bg-[#F8FFFF] text-[#008B8B] shadow-lg">
              <Newspaper size={36} />
            </div>

            <h2 className="mt-5 text-2xl font-black text-slate-950">
              No Posts Found
            </h2>

            <p className="mt-2 text-sm font-bold text-slate-500">
              Alumni posts will appear here.
            </p>
          </section>
        ) : (
          <section className="grid gap-5 lg:grid-cols-2">
            {posts.map((post) => {
              const author = post.author || {};

              return (
                <article
                  key={String(post._id)}
                  className="overflow-hidden rounded-[2rem] border border-white/70 bg-white/85 shadow-2xl backdrop-blur-xl transition hover:-translate-y-1 hover:bg-white hover:shadow-[0_24px_60px_rgba(0,139,139,0.18)]"
                >
                  <div className="h-2 bg-gradient-to-r from-[#00BFC4] via-[#25C9C8] to-[#008B8B]" />

                  <div className="p-5">
                    <div className="flex items-start gap-4">
                      <img
                        src={author.image || "/avatar.png"}
                        alt={author.name || "Alumni"}
                        className="h-14 w-14 rounded-2xl object-cover shadow-md"
                      />

                      <div className="min-w-0 flex-1">
                        <h2 className="line-clamp-1 text-base font-black text-slate-950">
                          {author.name || "Unknown Alumni"}
                        </h2>

                        <p className="line-clamp-1 text-xs font-bold text-slate-500">
                          {author.email || "No email"}
                        </p>

                        <div className="mt-2 flex flex-wrap gap-2">
                          <Badge text={post.category || "General"} />
                          {post.isEdited && <Badge text="Edited" />}
                        </div>
                      </div>

                      <span className="rounded-full bg-[#F8FFFF] px-3 py-2 text-xs font-black text-[#008B8B] ring-1 ring-[#25C9C8]/20">
                        Post
                      </span>
                    </div>

                    <p className="mt-5 line-clamp-5 whitespace-pre-line break-words rounded-2xl border border-[#25C9C8]/15 bg-[#F8FFFF] p-4 text-sm font-bold leading-7 text-slate-700">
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
                        value={String(
                          Array.isArray(post.comments)
                            ? post.comments.length
                            : post.commentsCount || 0
                        )}
                      />

                      <InfoBox
                        icon={<UserRound size={16} />}
                        label="Likes"
                        value={String(Array.isArray(post.likes) ? post.likes.length : 0)}
                      />
                    </div>

                    <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                      <Link
                        href={`/profile/${author._id}`}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-[#25C9C8]/20 bg-[#F8FFFF] px-4 py-3 text-sm font-black text-[#008B8B] transition hover:bg-white hover:shadow-md"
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
    </main>
  );
}

function Badge({ text }: { text: string }) {
  return (
    <span className="rounded-full bg-[#94EFEE]/60 px-3 py-1 text-[11px] font-black text-[#008B8B] ring-1 ring-[#25C9C8]/20">
      {text}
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
    <div className="rounded-2xl border border-[#25C9C8]/15 bg-white px-4 py-3">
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