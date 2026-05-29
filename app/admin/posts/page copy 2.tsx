// file: app/admin/posts/page.tsx

import type React from "react";
import Image from "next/image";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  Briefcase,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Newspaper,
  Printer,
  Search,
  Trash2,
  UserCheck,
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

function cleanText(value: any) {
  return typeof value === "string" ? value.trim() : "";
}

function formatDate(value?: string | Date) {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function isDateInRange(value: any, from: string, to: string) {
  if (!from && !to) return true;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;

  const current = new Date(date.toDateString());

  if (from) {
    const fromDate = new Date(from);
    if (current < fromDate) return false;
  }

  if (to) {
    const toDate = new Date(to);
    if (current > toDate) return false;
  }

  return true;
}

function csvDataUrl(posts: any[]) {
  const rows = [
    ["Author", "Email", "Category", "Content", "Likes", "Comments", "Created Date"],
    ...posts.map((post) => {
      const author = post.author || {};
      const likesCount = Array.isArray(post.likes) ? post.likes.length : 0;
      const commentsCount = Array.isArray(post.comments)
        ? post.comments.length
        : post.commentsCount || 0;

      return [
        author.name || "Unknown Alumni",
        author.email || "",
        post.category || "General",
        post.content || "",
        String(likesCount),
        String(commentsCount),
        formatDate(post.createdAt),
      ];
    }),
  ];

  const csv = rows
    .map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");

  return `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;
}

function wordDataUrl(posts: any[]) {
  const rows = posts
    .map((post) => {
      const author = post.author || {};
      const likesCount = Array.isArray(post.likes) ? post.likes.length : 0;
      const commentsCount = Array.isArray(post.comments)
        ? post.comments.length
        : post.commentsCount || 0;

      return `
        <tr>
          <td>${author.name || "Unknown Alumni"}</td>
          <td>${author.email || ""}</td>
          <td>${post.category || "General"}</td>
          <td>${post.content || ""}</td>
          <td>${likesCount}</td>
          <td>${commentsCount}</td>
          <td>${formatDate(post.createdAt)}</td>
        </tr>
      `;
    })
    .join("");

  const html = `
    <html>
      <head><meta charset="utf-8" /></head>
      <body>
        <h1>Posts Export</h1>
        <table border="1" cellspacing="0" cellpadding="8">
          <tr>
            <th>Author</th>
            <th>Email</th>
            <th>Category</th>
            <th>Content</th>
            <th>Likes</th>
            <th>Comments</th>
            <th>Created Date</th>
          </tr>
          ${rows}
        </table>
      </body>
    </html>
  `;

  return `data:application/msword;charset=utf-8,${encodeURIComponent(html)}`;
}

export default async function AdminPostsPage({
  searchParams,
}: {
  searchParams?:
    | Promise<{
        q?: string;
        category?: string;
        author?: string;
        from?: string;
        to?: string;
      }>
    | {
        q?: string;
        category?: string;
        author?: string;
        from?: string;
        to?: string;
      };
}) {
  const resolvedSearchParams = await Promise.resolve(searchParams || {});

  const rawQ = cleanText(resolvedSearchParams.q);
  const q = rawQ.toLowerCase();
  const selectedCategory = cleanText(resolvedSearchParams.category);
  const selectedAuthor = cleanText(resolvedSearchParams.author);
  const selectedFrom = cleanText(resolvedSearchParams.from);
  const selectedTo = cleanText(resolvedSearchParams.to);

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

  const categories = Array.from(
    new Set(posts.map((post) => cleanText(post.category || "General")))
  ).sort((a, b) => a.localeCompare(b));

  const authors = Array.from(
    new Map(
      posts
        .map((post) => post.author)
        .filter(Boolean)
        .map((author: any) => [
          String(author._id),
          {
            id: String(author._id),
            name: author.name || "Unknown Alumni",
          },
        ])
    ).values()
  ).sort((a, b) => a.name.localeCompare(b.name));

  const filteredPosts = posts.filter((post) => {
    const author = post.author || {};
    const likesCount = Array.isArray(post.likes) ? post.likes.length : 0;
    const commentsCount = Array.isArray(post.comments)
      ? post.comments.length
      : post.commentsCount || 0;

    const searchable = [
      post.content,
      post.category,
      author.name,
      author.email,
      String(likesCount),
      String(commentsCount),
    ]
      .map((value) => cleanText(value).toLowerCase())
      .join(" ");

    return (
      (!q || searchable.includes(q)) &&
      (!selectedCategory || (post.category || "General") === selectedCategory) &&
      (!selectedAuthor || String(author._id) === selectedAuthor) &&
      isDateInRange(post.createdAt, selectedFrom, selectedTo)
    );
  });

  const excelHref = csvDataUrl(filteredPosts);
  const wordHref = wordDataUrl(filteredPosts);

  return (
    <main className="min-h-screen bg-[#eef2f7] text-slate-950 dark:bg-slate-950 dark:text-white">
      <div className="grid min-h-screen lg:grid-cols-[280px_1fr]">
        <aside className="hidden border-r border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="rounded-[28px] bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 p-6 text-white shadow-xl">
              <p className="text-sm font-bold text-white/75">Admin</p>
              <h1 className="mt-2 text-2xl font-black">Alumni Panel</h1>
            </div>

            <nav className="mt-7 space-y-3">
              <SideLink href="/admin/dashboard" icon={<LayoutDashboard />} text="Dashboard" />
              <SideLink href="/admin/users" icon={<Users />} text="Users Analytics" />
              <SideLink href="/admin/manage-users" icon={<UserCheck />} text="Manage Users" />
              <SideLink href="/admin/jobs" icon={<Briefcase />} text="Jobs" />
              <SideLink href="/admin/posts" icon={<Newspaper />} text="Posts" active />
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

        <section className="p-4 sm:p-6 lg:p-8">
          <div className="mb-5 rounded-[30px] border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <h1 className="text-3xl font-black">Posts Management</h1>
                <p className="mt-1 text-sm font-semibold text-slate-400">
                  Review posts, open authors, and remove unwanted content.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <a
                  href={excelHref}
                  download="posts.csv"
                  className="inline-flex items-center gap-2 rounded-2xl bg-green-600 px-4 py-2 text-xs font-black text-white hover:bg-green-700"
                >
                  <FileSpreadsheet size={15} />
                  Excel
                </a>

                <a
                  href={wordHref}
                  download="posts.doc"
                  className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2 text-xs font-black text-white hover:bg-blue-700"
                >
                  <FileText size={15} />
                  Word
                </a>

                <a
                  href={wordHref}
                  download="posts.html"
                  className="inline-flex items-center gap-2 rounded-2xl bg-red-600 px-4 py-2 text-xs font-black text-white hover:bg-red-700"
                >
                  <Printer size={15} />
                  PDF
                </a>

                <a
                  href={excelHref}
                  download="posts.csv"
                  className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-4 py-2 text-xs font-black text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950"
                >
                  <Download size={15} />
                  Export
                </a>
              </div>
            </div>

            <form className="mt-5 grid gap-3 xl:grid-cols-[1.5fr_1fr_1fr_1fr_1fr_auto]">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                <input
                  name="q"
                  defaultValue={rawQ}
                  placeholder="Search content, author, category..."
                  className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm font-bold outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                />
              </div>

              <select
                name="category"
                defaultValue={selectedCategory}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none dark:border-slate-800 dark:bg-slate-950"
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              <select
                name="author"
                defaultValue={selectedAuthor}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none dark:border-slate-800 dark:bg-slate-950"
              >
                <option value="">All Authors</option>
                {authors.map((author) => (
                  <option key={author.id} value={author.id}>
                    {author.name}
                  </option>
                ))}
              </select>

              <input
                type="date"
                name="from"
                defaultValue={selectedFrom}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none dark:border-slate-800 dark:bg-slate-950"
              />

              <input
                type="date"
                name="to"
                defaultValue={selectedTo}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none dark:border-slate-800 dark:bg-slate-950"
              />

              <button className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white hover:bg-indigo-600 dark:bg-white dark:text-slate-950">
                Filter
              </button>
            </form>
          </div>

          <div className="hidden overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 lg:block">
            <table className="min-w-full">
              <thead className="bg-slate-50 dark:bg-slate-950">
                <tr>
                  <TableHead>Author</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Content</TableHead>
                  <TableHead align="center">Likes</TableHead>
                  <TableHead align="center">Comments</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead align="right">Actions</TableHead>
                </tr>
              </thead>

              <tbody>
                {filteredPosts.map((post) => {
                  const author = post.author || {};
                  const likesCount = Array.isArray(post.likes)
                    ? post.likes.length
                    : 0;
                  const commentsCount = Array.isArray(post.comments)
                    ? post.comments.length
                    : post.commentsCount || 0;

                  return (
                    <tr
                      key={String(post._id)}
                      className="border-t border-slate-100 transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-950"
                    >
                      <td className="px-6 py-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <Image
                            src={author.image || "/avatar.png"}
                            alt={author.name || "Alumni"}
                            width={44}
                            height={44}
                            className="h-11 w-11 rounded-2xl object-cover"
                          />

                          <div className="min-w-0">
                            <p className="line-clamp-1 text-sm font-black">
                              {author.name || "Unknown Alumni"}
                            </p>
                            <p className="line-clamp-1 text-xs font-bold text-slate-400">
                              {author.email || "No email"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <Badge>{post.category || "General"}</Badge>
                      </td>

                      <td className="max-w-[420px] px-6 py-4">
                        <p className="line-clamp-2 text-sm font-semibold leading-6 text-slate-600 dark:text-slate-300">
                          {post.content || "No content"}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-center text-sm font-black">
                        {likesCount}
                      </td>

                      <td className="px-6 py-4 text-center text-sm font-black">
                        {commentsCount}
                      </td>

                      <td className="px-6 py-4 text-sm font-black">
                        {formatDate(post.createdAt)}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/admin/users/${author._id}`}
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-black text-white hover:bg-indigo-700"
                          >
                            <Eye size={14} />
                            View
                          </Link>

                          <form action={deletePost}>
                            <input
                              type="hidden"
                              name="id"
                              value={String(post._id)}
                            />

                            <button className="inline-flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2 text-xs font-black text-white hover:bg-red-600">
                              <Trash2 size={14} />
                              Delete
                            </button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {filteredPosts.length === 0 && <EmptyPosts />}
          </div>

          <div className="grid gap-3 lg:hidden">
            {filteredPosts.map((post) => {
              const author = post.author || {};
              const likesCount = Array.isArray(post.likes)
                ? post.likes.length
                : 0;
              const commentsCount = Array.isArray(post.comments)
                ? post.comments.length
                : post.commentsCount || 0;

              return (
                <article
                  key={String(post._id)}
                  className="rounded-[26px] border border-slate-200 bg-white p-4 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center gap-3">
                    <Image
                      src={author.image || "/avatar.png"}
                      alt={author.name || "Alumni"}
                      width={44}
                      height={44}
                      className="h-11 w-11 rounded-2xl object-cover"
                    />

                    <div>
                      <h3 className="text-sm font-black">
                        {author.name || "Unknown Alumni"}
                      </h3>
                      <p className="text-xs font-bold text-slate-400">
                        {formatDate(post.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <Badge>{post.category || "General"}</Badge>
                  </div>

                  <p className="mt-4 line-clamp-4 rounded-2xl bg-slate-50 p-4 text-sm font-semibold leading-7 text-slate-600 dark:bg-slate-950 dark:text-slate-300">
                    {post.content || "No content"}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <MiniInfo label="Likes" value={likesCount} />
                    <MiniInfo label="Comments" value={commentsCount} />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <Link
                      href={`/admin/users/${author._id}`}
                      className="rounded-xl bg-indigo-600 px-3 py-2 text-center text-xs font-black text-white"
                    >
                      View
                    </Link>

                    <form action={deletePost}>
                      <input
                        type="hidden"
                        name="id"
                        value={String(post._id)}
                      />

                      <button className="w-full rounded-xl bg-red-500 px-3 py-2 text-xs font-black text-white">
                        Delete
                      </button>
                    </form>
                  </div>
                </article>
              );
            })}

            {filteredPosts.length === 0 && <EmptyPosts />}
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
          ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
          : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
      }`}
    >
      <span className="[&_svg]:h-5 [&_svg]:w-5">{icon}</span>
      {text}
    </Link>
  );
}

function TableHead({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "center" | "right";
}) {
  return (
    <th
      className={`px-6 py-4 ${
        align === "right"
          ? "text-right"
          : align === "center"
          ? "text-center"
          : "text-left"
      } text-xs font-black uppercase tracking-widest text-slate-400`}
    >
      {children}
    </th>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-black text-slate-700 dark:bg-slate-950 dark:text-slate-300">
      {children}
    </span>
  );
}

function MiniInfo({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-950">
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-sm font-black">{value}</p>
    </div>
  );
}

function EmptyPosts() {
  return (
    <div className="p-10 text-center">
      <Newspaper className="mx-auto h-10 w-10 text-slate-400" />
      <h2 className="mt-4 text-xl font-black">No Posts Found</h2>
      <p className="mt-1 text-sm font-bold text-slate-400">
        Alumni posts will appear here.
      </p>
    </div>
  );
}