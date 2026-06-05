// file: app/admin/posts/page.tsx

import type React from "react";
import Image from "next/image";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  Download,
  FileSpreadsheet,
  FileText,
  Heart,
  MessageCircle,
  Newspaper,
  Printer,
  Search,
  Trash2,
} from "lucide-react";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Post from "@/models/Post";
import AdminSidebar from "@/components/admin/admin-sidebar";
import PrintUsersButton from "@/components/admin/print-users-button";

type Lang = "en" | "mm";

const PAGE_SIZE = 10;

const text = {
  en: {
    title: "Posts Management",
    subtitle: "Review posts and remove unwanted content.",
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
    excel: "Excel (.csv)",
    word: "Word (.doc)",
    web: "Web (.html)",
    exportPdf: "PDF (.pdf)",
    print: "Print",
    export: "Export",
    totalPosts: "Total Posts",
    filteredPosts: "Filtered Posts",
    totalLikes: "Total Likes",
    totalComments: "Total Comments",
    showing: "Showing",
    of: "of",
    page: "Page",
    previous: "Previous",
    next: "Next",
  },

  mm: {
    title: "ပို့စ်များ စီမံရန်",
    subtitle:
      "ပို့စ်များကို စစ်ဆေးပြီး မလိုအပ်သော content များကို ဖျက်နိုင်သည်။",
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
    excel: "Excel (.csv)",
    word: "Word (.doc)",
    web: "Web (.html)",
    exportPdf: "PDF (.pdf)",
    print: "Print",
    export: "Export",
    totalPosts: "ပို့စ်စုစုပေါင်း",
    filteredPosts: "ရှာထားသော ပို့စ်များ",
    totalLikes: "Like စုစုပေါင်း",
    totalComments: "Comment စုစုပေါင်း",
    showing: "ပြနေသည်",
    of: "ထဲမှ",
    page: "စာမျက်နှာ",
    previous: "ရှေ့သို့",
    next: "နောက်သို့",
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

function escapeHtml(value: any) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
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

function getLikesCount(post: any) {
  return Array.isArray(post.likes) ? post.likes.length : 0;
}

function getCommentsCount(post: any) {
  return Array.isArray(post.comments)
    ? post.comments.length
    : post.commentsCount || 0;
}

function csvCell(value: any) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

function csvDataUrl(posts: any[], t: typeof text.en) {
  const rows = [
    [t.author, "Email", t.category, t.content, t.likes, t.comments, t.date],
    ...posts.map((post) => {
      const author = post.author || {};

      return [
        author.name || t.unknownAlumni,
        author.email || "",
        post.category || t.general,
        post.content || "",
        String(getLikesCount(post)),
        String(getCommentsCount(post)),
        formatDate(post.createdAt),
      ];
    }),
  ];

  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");

  return `data:text/csv;charset=utf-8,${encodeURIComponent(`\uFEFF${csv}`)}`;
}

function exportHtml(posts: any[], t: typeof text.en) {
  const rows = posts
    .map((post) => {
      const author = post.author || {};

      return `
        <tr>
          <td>${escapeHtml(author.name || t.unknownAlumni)}</td>
          <td>${escapeHtml(author.email || "")}</td>
          <td>${escapeHtml(post.category || t.general)}</td>
          <td>${escapeHtml(post.content || "")}</td>
          <td>${escapeHtml(getLikesCount(post))}</td>
          <td>${escapeHtml(getCommentsCount(post))}</td>
          <td>${escapeHtml(formatDate(post.createdAt))}</td>
        </tr>`;
    })
    .join("");

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(t.title)}</title>
  <style>
    body{font-family:Arial,sans-serif;padding:24px;color:#0f172a}
    h1{font-size:24px;margin:0 0 18px}
    table{width:100%;border-collapse:collapse}
    th,td{border:1px solid #cbd5e1;padding:10px;text-align:left;font-size:13px;vertical-align:top}
    th{background:#f1f5f9;font-weight:700}
    tr:nth-child(even){background:#f8fafc}
  </style>
</head>
<body>
  <h1>${escapeHtml(t.title)}</h1>
  <table>
    <thead>
      <tr>
        <th>${escapeHtml(t.author)}</th>
        <th>Email</th>
        <th>${escapeHtml(t.category)}</th>
        <th>${escapeHtml(t.content)}</th>
        <th>${escapeHtml(t.likes)}</th>
        <th>${escapeHtml(t.comments)}</th>
        <th>${escapeHtml(t.date)}</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>`;
}

function wordDataUrl(posts: any[], t: typeof text.en) {
  return `data:application/msword;charset=utf-8,${encodeURIComponent(
    exportHtml(posts, t),
  )}`;
}

function htmlDataUrl(posts: any[], t: typeof text.en) {
  return `data:text/html;charset=utf-8,${encodeURIComponent(exportHtml(posts, t))}`;
}

function pdfEscape(value: any) {
  return String(value ?? "")
    .replace(/[^\x20-\x7E]/g, "?")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/[\r\n]+/g, " ");
}

function pdfText(value: any, max = 30) {
  const clean = String(value ?? "")
    .replace(/[\r\n]+/g, " ")
    .trim();
  return clean.length > max ? `${clean.slice(0, max - 3)}...` : clean;
}

function base64Encode(value: string) {
  return Buffer.from(value, "binary").toString("base64");
}

function pdfDataUrl(posts: any[], t: typeof text.en) {
  const pageWidth = 842;
  const pageHeight = 595;
  const margin = 32;
  const tableTop = 492;
  const rowHeight = 24;
  const colWidths = [110, 155, 85, 230, 45, 60, 90];
  const tableWidth = colWidths.reduce((sum, width) => sum + width, 0);

  const headerRow = [
    t.author,
    "Email",
    t.category,
    t.content,
    t.likes,
    t.comments,
    t.date,
  ];

  const dataRows = posts.map((post) => {
    const author = post.author || {};

    return [
      author.name || t.unknownAlumni,
      author.email || "",
      post.category || t.general,
      post.content || "",
      String(getLikesCount(post)),
      String(getCommentsCount(post)),
      formatDate(post.createdAt),
    ];
  });

  const rowsPerPage = 17;
  const pages: string[][][] = [];

  for (let i = 0; i < dataRows.length; i += rowsPerPage) {
    pages.push([headerRow, ...dataRows.slice(i, i + rowsPerPage)]);
  }

  if (pages.length === 0) pages.push([headerRow]);

  const colX = colWidths.reduce<number[]>(
    (acc, width) => [...acc, acc[acc.length - 1] + width],
    [margin],
  );

  const pageStreams = pages.map((pageRows, pageIndex) => {
    const tableHeight = pageRows.length * rowHeight;
    const commands: string[] = [];

    commands.push(
      "BT",
      "/F1 20 Tf",
      "0 0 0 rg",
      `${margin} 552 Td`,
      `(${pdfEscape(t.title)}) Tj`,
      "ET",
    );

    commands.push(
      "BT",
      "/F1 10 Tf",
      "0 0 0 rg",
      `${margin} 528 Td`,
      `(${pdfEscape(
        `Total posts: ${posts.length}    Page ${pageIndex + 1} of ${pages.length}`,
      )}) Tj`,
      "ET",
    );

    commands.push("0.94 0.96 0.99 rg");
    commands.push(
      `${margin} ${tableTop - rowHeight} ${tableWidth} ${rowHeight} re f`,
    );

    commands.push("0 0 0 RG");
    commands.push("0 0 0 rg");
    commands.push("0.7 w");

    for (let i = 0; i <= pageRows.length; i += 1) {
      const y = tableTop - i * rowHeight;
      commands.push(`${margin} ${y} m ${margin + tableWidth} ${y} l S`);
    }

    colX.forEach((x) => {
      commands.push(`${x} ${tableTop} m ${x} ${tableTop - tableHeight} l S`);
    });

    pageRows.forEach((row, rowIndex) => {
      row.forEach((cell, colIndex) => {
        const x = colX[colIndex] + 5;
        const y = tableTop - rowIndex * rowHeight - 16;
        const maxChars = [17, 26, 13, 40, 6, 8, 12][colIndex];

        commands.push(
          "BT",
          rowIndex === 0 ? "/F1 8 Tf" : "/F1 7 Tf",
          "0 0 0 rg",
          `${x} ${y} Td`,
          `(${pdfEscape(pdfText(cell, maxChars))}) Tj`,
          "ET",
        );
      });
    });

    return commands.join("\n");
  });

  let pdf = "%PDF-1.4\n";
  const objects: string[] = [];

  objects.push("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  const pageObjectNumbers = pageStreams.map((_, index) => 3 + index * 2);
  const fontObjectNumber = 3 + pageStreams.length * 2;

  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjectNumbers
      .map((num) => `${num} 0 R`)
      .join(" ")}] /Count ${pageStreams.length} >>\nendobj\n`,
  );

  pageStreams.forEach((stream, index) => {
    const pageObj = 3 + index * 2;
    const contentObj = pageObj + 1;

    objects.push(
      `${pageObj} 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 ${fontObjectNumber} 0 R >> >> /Contents ${contentObj} 0 R >>
endobj
`,
    );

    objects.push(
      `${contentObj} 0 obj
<< /Length ${stream.length} >>
stream
${stream}
endstream
endobj
`,
    );
  });

  objects.push(
    `${fontObjectNumber} 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
`,
  );

  const offsets = [0];

  objects.forEach((obj) => {
    offsets.push(pdf.length);
    pdf += obj;
  });

  const xrefOffset = pdf.length;

  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";

  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\n`;
  pdf += `startxref\n${xrefOffset}\n%%EOF`;

  return `data:application/pdf;base64,${base64Encode(pdf)}`;
}

function getPagination(currentPage: number, totalPages: number) {
  const pages: Array<number | "dots"> = [];

  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i += 1) pages.push(i);
    return pages;
  }

  pages.push(1);

  if (currentPage > 4) pages.push("dots");

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let i = start; i <= end; i += 1) pages.push(i);

  if (currentPage < totalPages - 3) pages.push("dots");

  pages.push(totalPages);
  return pages;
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
        page?: string;
        lang?: Lang;
      }>
    | {
        q?: string;
        category?: string;
        author?: string;
        from?: string;
        to?: string;
        page?: string;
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
    new Set(posts.map((post) => cleanText(post.category || t.general))),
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
        ]),
    ).values(),
  ).sort((a, b) => a.name.localeCompare(b.name));

  const filteredPosts = posts.filter((post) => {
    const author = post.author || {};
    const likesCount = getLikesCount(post);
    const commentsCount = getCommentsCount(post);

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
      (!selectedCategory ||
        (post.category || t.general) === selectedCategory) &&
      (!selectedAuthor || String(author._id) === selectedAuthor) &&
      isDateInRange(post.createdAt, selectedFrom, selectedTo)
    );
  });

  const totalPages = Math.max(Math.ceil(filteredPosts.length / PAGE_SIZE), 1);
  const requestedPage = Number(resolvedSearchParams.page || "1");
  const currentPage = Math.min(
    Math.max(Number.isFinite(requestedPage) ? requestedPage : 1, 1),
    totalPages,
  );
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedPosts = filteredPosts.slice(
    startIndex,
    startIndex + PAGE_SIZE,
  );

  const totalLikes = filteredPosts.reduce(
    (sum, post) => sum + getLikesCount(post),
    0,
  );
  const totalComments = filteredPosts.reduce(
    (sum, post) => sum + getCommentsCount(post),
    0,
  );

  const excelHref = csvDataUrl(filteredPosts, t);
  const wordHref = wordDataUrl(filteredPosts, t);
  const webHref = htmlDataUrl(filteredPosts, t);
  const pdfHref = pdfDataUrl(filteredPosts, t);
  const printHtml = exportHtml(filteredPosts, t);

  const makePageHref = (pageNumber: number) => {
    const params = new URLSearchParams();

    if (rawQ) params.set("q", rawQ);
    if (selectedCategory) params.set("category", selectedCategory);
    if (selectedAuthor) params.set("author", selectedAuthor);
    if (selectedFrom) params.set("from", selectedFrom);
    if (selectedTo) params.set("to", selectedTo);
    if (lang) params.set("lang", lang);
    params.set("page", String(pageNumber));

    return `/admin/posts?${params.toString()}`;
  };

  const pageNumbers = getPagination(currentPage, totalPages);
  const showingStart = filteredPosts.length === 0 ? 0 : startIndex + 1;
  const showingEnd = Math.min(startIndex + PAGE_SIZE, filteredPosts.length);

  return (
    <main className="min-h-screen bg-[#eef2f7] text-slate-950 dark:bg-slate-950 dark:text-white">
      <div className="flex min-h-screen">
        <AdminSidebar active="posts" lang={lang} />

        <section className="min-w-0 flex-1 px-4 pb-8 pt-20 sm:px-6 lg:px-8 lg:pt-8">
          <div className="mx-auto max-w-7xl space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title={t.totalPosts}
                value={posts.length}
                icon={<Newspaper />}
              />
              <StatCard
                title={t.filteredPosts}
                value={filteredPosts.length}
                icon={<Search />}
              />
              <StatCard
                title={t.totalLikes}
                value={totalLikes}
                icon={<Heart />}
              />
              <StatCard
                title={t.totalComments}
                value={totalComments}
                icon={<MessageCircle />}
              />
            </div>

            <div className="sticky top-3 z-30 rounded-[30px] border border-slate-200 bg-white/95 p-5 shadow-lg shadow-slate-200/60 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/95 dark:shadow-black/20">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                <div>
                  <h1 className="text-2xl font-black sm:text-3xl">{t.title}</h1>
                  <p className="mt-1 text-sm font-semibold text-slate-400">
                    {t.subtitle}
                  </p>
                </div>

                <div className="group relative inline-flex self-start xl:self-auto">
                  <div className="inline-flex rounded-2xl shadow-lg shadow-slate-900/20">
                    <a
                      href={excelHref}
                      download="posts.csv"
                      className="inline-flex items-center gap-2 rounded-l-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white transition hover:bg-indigo-600 dark:bg-white dark:text-slate-950 dark:hover:bg-indigo-100"
                    >
                      <Download size={16} />
                      {t.export}
                    </a>

                    <button
                      type="button"
                      className="rounded-r-2xl border-l border-white/15 bg-slate-950 px-3 py-3 text-sm font-black text-white transition hover:bg-indigo-600 dark:border-slate-300 dark:bg-white dark:text-slate-950 dark:hover:bg-indigo-100"
                    >
                      ▾
                    </button>
                  </div>

                  <div className="invisible absolute right-0 top-full z-40 mt-2 w-56 translate-y-1 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 opacity-0 shadow-2xl shadow-slate-300/60 transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 dark:border-slate-800 dark:bg-slate-950">
                    <ExportItem
                      href={excelHref}
                      fileName="posts.csv"
                      icon={<FileSpreadsheet size={16} />}
                      text={t.excel}
                    />
                    <ExportItem
                      href={wordHref}
                      fileName="posts.doc"
                      icon={<FileText size={16} />}
                      text={t.word}
                    />
                    <ExportItem
                      href={pdfHref}
                      fileName="posts.pdf"
                      icon={<FileText size={16} />}
                      text={t.exportPdf}
                    />
                    <ExportItem
                      href={webHref}
                      fileName="posts.html"
                      icon={<Printer size={16} />}
                      text={t.web}
                    />
                    <PrintUsersButton html={printHtml} />
                  </div>
                </div>
              </div>

              <form
                id="posts-filter-form"
                className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_1fr_1fr]"
              >
                <input type="hidden" name="lang" value={lang} />

                <div className="relative md:col-span-2 xl:col-span-1">
                  <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                  <input
                    name="q"
                    data-auto-submit="true"
                    defaultValue={rawQ}
                    placeholder={t.searchPlaceholder}
                    className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm font-bold outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                  />
                </div>

                <SelectBox name="category" defaultValue={selectedCategory}>
                  <option value="">{t.allCategories}</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </SelectBox>

                <SelectBox name="author" defaultValue={selectedAuthor}>
                  <option value="">{t.allAuthors}</option>
                  {authors.map((author) => (
                    <option key={author.id} value={author.id}>
                      {author.name}
                    </option>
                  ))}
                </SelectBox>

                <input
                  type="date"
                  name="from"
                  data-auto-submit="true"
                  defaultValue={selectedFrom}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                />

                <input
                  type="date"
                  name="to"
                  data-auto-submit="true"
                  defaultValue={selectedTo}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                />
              </form>

              <script
                dangerouslySetInnerHTML={{
                  __html: `
                    (() => {
                      const form = document.getElementById("posts-filter-form");
                      if (!form) return;

                      let timer;
                      const submitForm = () => {
                        const pageInput = form.querySelector('input[name="page"]');
                        if (pageInput) pageInput.remove();
                        form.requestSubmit();
                      };

                      form.querySelectorAll("select, input[type='date']").forEach((field) => {
                        field.addEventListener("change", submitForm);
                      });

                      const search = form.querySelector('input[name="q"]');
                      if (search) {
                        search.addEventListener("input", () => {
                          clearTimeout(timer);
                          timer = setTimeout(submitForm, 650);
                        });
                      }
                    })();
                  `,
                }}
              />
            </div>

            <div className="hidden overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 lg:block">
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
                    {paginatedPosts.map((post) => {
                      const author = post.author || {};
                      const likesCount = getLikesCount(post);
                      const commentsCount = getCommentsCount(post);

                      return (
                        <tr
                          key={String(post._id)}
                          className="border-t border-slate-100 transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-950"
                        >
                          <td className="px-6 py-4">
                            <AuthorCell author={author} t={t} />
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
                            <PostActions post={post} t={t} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {filteredPosts.length === 0 && <EmptyPosts t={t} />}
            </div>

            <div className="grid gap-3 lg:hidden">
              {paginatedPosts.map((post) => {
                const author = post.author || {};
                const likesCount = getLikesCount(post);
                const commentsCount = getCommentsCount(post);

                return (
                  <article
                    key={`mobile-${String(post._id)}`}
                    className="rounded-[26px] border border-slate-200 bg-white p-4 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <AuthorCell author={author} t={t} />
                      <Badge>{post.category || t.general}</Badge>
                    </div>

                    <p className="mt-4 line-clamp-4 text-sm font-semibold leading-6 text-slate-600 dark:text-slate-300">
                      {post.content || t.noContent}
                    </p>

                    <div className="mt-4 grid grid-cols-3 gap-3">
                      <MiniInfo label={t.likes} value={likesCount} />
                      <MiniInfo label={t.comments} value={commentsCount} />
                      <MiniInfo
                        label={t.date}
                        value={formatDate(post.createdAt)}
                      />
                    </div>

                    <div className="mt-4">
                      <PostActions post={post} t={t} mobile />
                    </div>
                  </article>
                );
              })}

              {filteredPosts.length === 0 && <EmptyPosts t={t} />}
            </div>

            {filteredPosts.length > 0 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                pageNumbers={pageNumbers}
                makePageHref={makePageHref}
                showingStart={showingStart}
                showingEnd={showingEnd}
                totalItems={filteredPosts.length}
                t={t}
              />
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function SelectBox({
  name,
  defaultValue,
  children,
}: {
  name: string;
  defaultValue: string;
  children: React.ReactNode;
}) {
  return (
    <select
      name={name}
      defaultValue={defaultValue}
      data-auto-submit="true"
      className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950"
    >
      {children}
    </select>
  );
}

function ExportItem({
  href,
  fileName,
  icon,
  text,
}: {
  href: string;
  fileName: string;
  icon: React.ReactNode;
  text: string;
}) {
  return (
    <a
      href={href}
      download={fileName}
      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-black text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
    >
      {icon}
      {text}
    </a>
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
    <div className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-widest text-slate-400">
            {title}
          </p>
          <h2 className="mt-3 text-3xl font-black">{value}</h2>
        </div>

        <div className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300 [&_svg]:h-6 [&_svg]:w-6">
          {icon}
        </div>
      </div>
    </div>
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

function AuthorCell({ author, t }: { author: any; t: typeof text.en }) {
  return (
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
  );
}

function PostActions({
  post,
  t,
  mobile,
}: {
  post: any;
  t: typeof text.en;
  mobile?: boolean;
}) {
  return (
    <div
      className={`flex gap-2 ${mobile ? "grid grid-cols-1" : "justify-end"}`}
    >
      <form action={deletePost} className="w-full">
        <input type="hidden" name="id" value={String(post._id)} />
        <button className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-500 px-4 py-2 text-xs font-black text-white hover:bg-red-600">
          <Trash2 size={14} />
          {t.delete}
        </button>
      </form>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-black text-slate-700 dark:bg-slate-950 dark:text-slate-300">
      {children}
    </span>
  );
}

function MiniInfo({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-950">
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
        {label}
      </p>
      <p className="mt-1 line-clamp-2 text-sm font-black">{value}</p>
    </div>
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

function Pagination({
  currentPage,
  totalPages,
  pageNumbers,
  makePageHref,
  showingStart,
  showingEnd,
  totalItems,
  t,
}: {
  currentPage: number;
  totalPages: number;
  pageNumbers: Array<number | "dots">;
  makePageHref: (page: number) => string;
  showingStart: number;
  showingEnd: number;
  totalItems: number;
  t: typeof text.en;
}) {
  return (
    <div className="rounded-[26px] border border-slate-200 bg-white p-4 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
          {t.showing} {showingStart}-{showingEnd} {t.of} {totalItems} • {t.page}{" "}
          {currentPage}/{totalPages}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <PageLink
            href={makePageHref(Math.max(currentPage - 1, 1))}
            disabled={currentPage === 1}
          >
            {t.previous}
          </PageLink>

          {pageNumbers.map((pageNumber, index) =>
            pageNumber === "dots" ? (
              <span
                key={`dots-${index}`}
                className="flex h-10 min-w-10 items-center justify-center rounded-xl px-3 text-sm font-black text-slate-400"
              >
                ...
              </span>
            ) : (
              <PageLink
                key={pageNumber}
                href={makePageHref(pageNumber)}
                active={pageNumber === currentPage}
              >
                {pageNumber}
              </PageLink>
            ),
          )}

          <PageLink
            href={makePageHref(Math.min(currentPage + 1, totalPages))}
            disabled={currentPage === totalPages}
          >
            {t.next}
          </PageLink>
        </div>
      </div>
    </div>
  );
}

function PageLink({
  href,
  active,
  disabled,
  children,
}: {
  href: string;
  active?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  if (disabled) {
    return (
      <span className="flex h-10 min-w-10 cursor-not-allowed items-center justify-center rounded-xl bg-slate-100 px-3 text-sm font-black text-slate-400 dark:bg-slate-950 dark:text-slate-600">
        {children}
      </span>
    );
  }

  return (
    <Link
      href={href}
      className={`flex h-10 min-w-10 items-center justify-center rounded-xl px-3 text-sm font-black transition ${
        active
          ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/25"
          : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800"
      }`}
    >
      {children}
    </Link>
  );
}
