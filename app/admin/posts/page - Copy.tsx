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
  Menu,
  Newspaper,
  Printer,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  X,
} from "lucide-react";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Post from "@/models/Post";

type Lang = "en" | "mm";

const text = {
  en: {
    admin: "Admin",
    alumniPanel: "Alumni Panel",
    dashboard: "Dashboard",
    usersAnalytics: "Users Analytics",
    manageUsers: "Manage Users",
    jobs: "Jobs",
    posts: "Posts",
    registerData: "Register Data",
    logout: "Logout",
    english: "English",
    myanmar: "Myanmar",

    title: "Posts Management",
    subtitle: "Review posts, open authors, and remove unwanted content.",
    searchPlaceholder: "Search content, author, category...",
    allCategories: "All Categories",
    allAuthors: "All Authors",
    filter: "Filter",
    author: "Author",
    category: "Category",
    content: "Content",
    likes: "Likes",
    comments: "Comments",
    date: "Date",
    actions: "Actions",
    view: "View",
    delete: "Delete",
    noPosts: "No Posts Found",
    noPostsText: "Alumni posts will appear here.",
    unknownAlumni: "Unknown Alumni",
    noEmail: "No email",
    general: "General",
    noContent: "No content",
    excel: "Excel",
    word: "Word",
    pdf: "PDF",
    export: "Export",
  },

  mm: {
    admin: "အက်မင်",
    alumniPanel: "Alumni Panel",
    dashboard: "Dashboard",
    usersAnalytics: "အသုံးပြုသူ စာရင်းဇယား",
    manageUsers: "အသုံးပြုသူ စီမံရန်",
    jobs: "အလုပ်အကိုင်များ",
    posts: "ပို့စ်များ",
    registerData: "မှတ်ပုံတင်ဒေတာ",
    logout: "ထွက်ရန်",
    english: "English",
    myanmar: "မြန်မာ",

    title: "ပို့စ်များ စီမံရန်",
    subtitle:
      "ပို့စ်များကို စစ်ဆေး၊ author ကို ကြည့်ရှု၊ မလိုအပ်သော content များကို ဖျက်နိုင်သည်။",
    searchPlaceholder: "Content၊ author၊ category ဖြင့် ရှာရန်...",
    allCategories: "Category အားလုံး",
    allAuthors: "Author အားလုံး",
    filter: "ရှာမည်",
    author: "Author",
    category: "Category",
    content: "Content",
    likes: "Likes",
    comments: "Comments",
    date: "ရက်စွဲ",
    actions: "လုပ်ဆောင်ချက်",
    view: "ကြည့်ရန်",
    delete: "ဖျက်ရန်",
    noPosts: "ပို့စ် မတွေ့ပါ",
    noPostsText: "Alumni posts ရှိလာပါက ဒီနေရာတွင် ပြပါမည်။",
    unknownAlumni: "အမည်မရှိသော Alumni",
    noEmail: "Email မရှိပါ",
    general: "General",
    noContent: "Content မရှိပါ",
    excel: "Excel",
    word: "Word",
    pdf: "PDF",
    export: "Export",
  },
};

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

function csvDataUrl(posts: any[], t: typeof text.en) {
  const rows = [
    [t.author, "Email", t.category, t.content, t.likes, t.comments, t.date],
    ...posts.map((post) => {
      const author = post.author || {};
      const likesCount = Array.isArray(post.likes) ? post.likes.length : 0;
      const commentsCount = Array.isArray(post.comments)
        ? post.comments.length
        : post.commentsCount || 0;

      return [
        author.name || t.unknownAlumni,
        author.email || "",
        post.category || t.general,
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

function wordDataUrl(posts: any[], t: typeof text.en) {
  const rows = posts
    .map((post) => {
      const author = post.author || {};
      const likesCount = Array.isArray(post.likes) ? post.likes.length : 0;
      const commentsCount = Array.isArray(post.comments)
        ? post.comments.length
        : post.commentsCount || 0;

      return `
        <tr>
          <td>${author.name || t.unknownAlumni}</td>
          <td>${author.email || ""}</td>
          <td>${post.category || t.general}</td>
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
        <h1>${t.title}</h1>
        <table border="1" cellspacing="0" cellpadding="8">
          <tr>
            <th>${t.author}</th>
            <th>Email</th>
            <th>${t.category}</th>
            <th>${t.content}</th>
            <th>${t.likes}</th>
            <th>${t.comments}</th>
            <th>${t.date}</th>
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
        lang?: Lang;
      }>
    | {
        q?: string;
        category?: string;
        author?: string;
        from?: string;
        to?: string;
        lang?: Lang;
      };
}) {
  const resolvedSearchParams = await Promise.resolve(searchParams || {});

  const rawQ = cleanText(resolvedSearchParams.q);
  const q = rawQ.toLowerCase();
  const selectedCategory = cleanText(resolvedSearchParams.category);
  const selectedAuthor = cleanText(resolvedSearchParams.author);
  const selectedFrom = cleanText(resolvedSearchParams.from);
  const selectedTo = cleanText(resolvedSearchParams.to);
  const lang: Lang = resolvedSearchParams.lang === "mm" ? "mm" : "en";
  const t = text[lang];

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
    new Set(posts.map((post) => cleanText(post.category || t.general)))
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
            name: author.name || t.unknownAlumni,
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
      (!selectedCategory || (post.category || t.general) === selectedCategory) &&
      (!selectedAuthor || String(author._id) === selectedAuthor) &&
      isDateInRange(post.createdAt, selectedFrom, selectedTo)
    );
  });

  const excelHref = csvDataUrl(filteredPosts, t);
  const wordHref = wordDataUrl(filteredPosts, t);

  return (
    <main className="min-h-screen bg-[#eef2f7] text-slate-950 dark:bg-slate-950 dark:text-white">
      <input id="admin-sidebar-toggle" type="checkbox" className="peer hidden" />

      <label
        htmlFor="admin-sidebar-toggle"
        className="fixed left-4 top-4 z-[70] flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl bg-white text-slate-900 shadow-xl ring-1 ring-slate-200 transition hover:bg-slate-50 dark:bg-slate-900 dark:text-white dark:ring-slate-800"
      >
        <Menu className="h-5 w-5" />
      </label>

      <label
        htmlFor="admin-sidebar-toggle"
        className="pointer-events-none fixed inset-0 z-40 bg-black/40 opacity-0 transition peer-checked:pointer-events-auto peer-checked:opacity-100"
      />

      <aside className="fixed left-0 top-0 z-50 flex h-screen w-[280px] -translate-x-full flex-col justify-between border-r border-slate-200 bg-white p-5 shadow-2xl transition-transform duration-300 peer-checked:translate-x-0 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <div className="mb-4 flex justify-end">
            <label
              htmlFor="admin-sidebar-toggle"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
            >
              <X className="h-4 w-4" />
            </label>
          </div>

          <div className="rounded-[28px] bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 p-6 text-white shadow-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
                <ShieldCheck className="h-6 w-6" />
              </div>

              <div>
                <p className="text-xs font-black uppercase tracking-widest text-white/70">
                  {t.admin}
                </p>
                <h1 className="text-2xl font-black">{t.alumniPanel}</h1>
              </div>
            </div>
          </div>

          <nav className="mt-7 space-y-3">
            <SideLink
              href="/admin/dashboard"
              icon={<LayoutDashboard />}
              text={t.dashboard}
            />
            <SideLink
              href={`/admin/users?lang=${lang}`}
              icon={<Users />}
              text={t.usersAnalytics}
            />
            <SideLink
              href={`/admin/manage-users?lang=${lang}`}
              icon={<UserCheck />}
              text={t.manageUsers}
            />
            <SideLink
              href={`/admin/jobs?lang=${lang}`}
              icon={<Briefcase />}
              text={t.jobs}
            />
            <SideLink
              href={`/admin/posts?lang=${lang}`}
              icon={<Newspaper />}
              text={t.posts}
              active
            />
            <SideLink
              href={`/admin/register-users?lang=${lang}`}
              icon={<FileSpreadsheet />}
              text={t.registerData}
            />
          </nav>

          <div className="mt-6 rounded-[22px] border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-950">
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/admin/posts?lang=en"
                className={`rounded-2xl px-3 py-2 text-center text-xs font-black transition ${
                  lang === "en"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-500 hover:bg-white dark:hover:bg-slate-900"
                }`}
              >
                {t.english}
              </Link>

              <Link
                href="/admin/posts?lang=mm"
                className={`rounded-2xl px-3 py-2 text-center text-xs font-black transition ${
                  lang === "mm"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-500 hover:bg-white dark:hover:bg-slate-900"
                }`}
              >
                {t.myanmar}
              </Link>
            </div>
          </div>
        </div>

        <Link
          href="/api/auth/signout"
          className="flex items-center gap-3 rounded-[22px] border border-red-200 bg-red-50 px-5 py-4 text-sm font-black text-red-500 transition hover:bg-red-500 hover:text-white dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
        >
          <LogOut className="h-5 w-5" />
          {t.logout}
        </Link>
      </aside>

      <section className="min-w-0 p-4 pt-20 sm:p-6 sm:pt-20 lg:p-8 lg:pt-20">
        <div className="mb-5 rounded-[30px] border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <h1 className="text-2xl font-black sm:text-3xl">{t.title}</h1>
              <p className="mt-1 text-sm font-semibold text-slate-400">
                {t.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href={excelHref}
                download="posts.csv"
                className="inline-flex items-center gap-2 rounded-2xl bg-green-600 px-4 py-2 text-xs font-black text-white hover:bg-green-700"
              >
                <FileSpreadsheet size={15} />
                {t.excel}
              </a>

              <a
                href={wordHref}
                download="posts.doc"
                className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2 text-xs font-black text-white hover:bg-blue-700"
              >
                <FileText size={15} />
                {t.word}
              </a>

              <a
                href={wordHref}
                download="posts.html"
                className="inline-flex items-center gap-2 rounded-2xl bg-red-600 px-4 py-2 text-xs font-black text-white hover:bg-red-700"
              >
                <Printer size={15} />
                {t.pdf}
              </a>

              <a
                href={excelHref}
                download="posts.csv"
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-4 py-2 text-xs font-black text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950"
              >
                <Download size={15} />
                {t.export}
              </a>
            </div>
          </div>

          <form className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_1fr_1fr_auto]">
            <input type="hidden" name="lang" value={lang} />

            <div className="relative md:col-span-2 xl:col-span-1">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                name="q"
                defaultValue={rawQ}
                placeholder={t.searchPlaceholder}
                className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm font-bold outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
              />
            </div>

            <select
              name="category"
              defaultValue={selectedCategory}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none dark:border-slate-800 dark:bg-slate-950"
            >
              <option value="">{t.allCategories}</option>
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
              <option value="">{t.allAuthors}</option>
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

            <button className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white hover:bg-indigo-600 dark:bg-white dark:text-slate-950 md:col-span-2 xl:col-span-1">
              {t.filter}
            </button>
          </form>
        </div>

        <div className="overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900">
          <div className="w-full overflow-x-auto">
            <table className="min-w-[980px]">
              <thead className="bg-slate-50 dark:bg-slate-950">
                <tr>
                  <TableHead>{t.author}</TableHead>
                  <TableHead>{t.category}</TableHead>
                  <TableHead>{t.content}</TableHead>
                  <TableHead align="center">{t.likes}</TableHead>
                  <TableHead align="center">{t.comments}</TableHead>
                  <TableHead>{t.date}</TableHead>
                  <TableHead align="right">{t.actions}</TableHead>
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
                            alt={author.name || t.unknownAlumni}
                            width={44}
                            height={44}
                            className="h-11 w-11 rounded-2xl object-cover"
                          />

                          <div className="min-w-0">
                            <p className="line-clamp-1 text-sm font-black">
                              {author.name || t.unknownAlumni}
                            </p>
                            <p className="line-clamp-1 text-xs font-bold text-slate-400">
                              {author.email || t.noEmail}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <Badge>{post.category || t.general}</Badge>
                      </td>

                      <td className="max-w-[420px] px-6 py-4">
                        <p className="line-clamp-2 text-sm font-semibold leading-6 text-slate-600 dark:text-slate-300">
                          {post.content || t.noContent}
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
                            href={`/admin/users/${author._id}?lang=${lang}`}
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-black text-white hover:bg-indigo-700"
                          >
                            <Eye size={14} />
                            {t.view}
                          </Link>

                          <form action={deletePost}>
                            <input
                              type="hidden"
                              name="id"
                              value={String(post._id)}
                            />

                            <button className="inline-flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2 text-xs font-black text-white hover:bg-red-600">
                              <Trash2 size={14} />
                              {t.delete}
                            </button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filteredPosts.length === 0 && <EmptyPosts t={t} />}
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

function EmptyPosts({ t }: { t: typeof text.en }) {
  return (
    <div className="p-10 text-center">
      <Newspaper className="mx-auto h-10 w-10 text-slate-400" />
      <h2 className="mt-4 text-xl font-black">{t.noPosts}</h2>
      <p className="mt-1 text-sm font-bold text-slate-400">{t.noPostsText}</p>
    </div>
  );
}