// file: app/admin/users/graduated-years/page.tsx

import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import AdminSidebar from "@/components/admin/admin-sidebar";

type GraphItem = {
  label: string;
  value: number;
};

const COLORS = {
  yearBar: "bg-[#af00f5]",
};

function cleanText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function getDegree(user: any) {
  return cleanText(user?.degree || user?.department) || "Unknown";
}

function getGraduatedYear(user: any) {
  const year =
    user?.graduatedYear ||
    user?.graduationYear ||
    user?.graduateYear ||
    user?.year;

  return year ? String(year).trim() : "Unknown";
}

function exportCsv(items: GraphItem[], title: string) {
  const rows = [
    ["Title", title],
    [],
    ["Label", "Count"],
    ...items.map((item) => [item.label, String(item.value)]),
  ];

  return rows
    .map((row) =>
      row
        .map((cell) => `"${String(cell).replaceAll('"', '""')}"`)
        .join(","),
    )
    .join("\n");
}

function exportGraphHtml(items: GraphItem[], title: string, subtitle: string) {
  const max = Math.max(...items.map((item) => item.value), 1);

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 30px; background: #f8fafc; }
    h1 { margin-bottom: 6px; }
    p { color: #64748b; }
    .card { background: white; border-radius: 20px; padding: 24px; border: 1px solid #e2e8f0; }
    .row { margin: 16px 0; }
    .label { font-weight: 600; margin-bottom: 6px; }
    .bar-wrap { height: 28px; background: #e2e8f0; border-radius: 999px; overflow: hidden; }
    .bar { height: 100%; background: #af00f5; border-radius: 999px; }
  </style>
</head>
<body>
  <div class="card">
    <h1>${title}</h1>
    <p>${subtitle}</p>
    ${items
      .map(
        (item) => `
      <div class="row">
        <div class="label">${item.label} - ${item.value}</div>
        <div class="bar-wrap">
          <div class="bar" style="width:${(item.value / max) * 100}%"></div>
        </div>
      </div>
    `,
      )
      .join("")}
  </div>
</body>
</html>`;
}

function DownloadButton({
  href,
  fileName,
  children,
}: {
  href: string;
  fileName: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      download={fileName}
      className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700"
    >
      {children}
    </a>
  );
}

function VerticalGraphCard({
  title,
  subtitle,
  items,
  barClassName,
  axisX,
  axisY,
  csvContent,
  htmlContent,
  fileTitle,
  selectBox,
}: {
  title: string;
  subtitle: string;
  items: GraphItem[];
  barClassName: string;
  axisX: string;
  axisY: string;
  csvContent: string;
  htmlContent: string;
  fileTitle: string;
  selectBox: React.ReactNode;
}) {
  const maxValue = Math.max(...items.map((item) => item.value), 1);

  const csvHref = `data:text/csv;charset=utf-8,${encodeURIComponent(csvContent)}`;
  const htmlHref = `data:text/html;charset=utf-8,${encodeURIComponent(
    htmlContent,
  )}`;

  return (
    <div className="rounded-[28px] border border-white/70 bg-white p-5 shadow-sm sm:p-7">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <DownloadButton
            href={csvHref}
            fileName={`${fileTitle}.csv`}
          >
            CSV
          </DownloadButton>

          <DownloadButton
            href={htmlHref}
            fileName={`${fileTitle}.html`}
          >
            Web
          </DownloadButton>

          <a
            href="javascript:window.print()"
            className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:bg-slate-50"
          >
            Print
          </a>
        </div>
      </div>

      <div className="mb-6">{selectBox}</div>

      <div className="rounded-3xl bg-slate-50 p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-400">
          <span>{axisY}</span>
          <span>{axisX}</span>
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No data found.
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => {
              const percent = Math.round((item.value / maxValue) * 100);

              return (
                <div
                  key={item.label}
                  className="grid gap-2 sm:grid-cols-[160px_1fr_70px] sm:items-center"
                >
                  <div className="text-sm font-semibold text-slate-700">
                    {item.label}
                  </div>

                  <div className="h-5 overflow-hidden rounded-full bg-white ring-1 ring-slate-200">
                    <div
                      className={`h-full rounded-full ${barClassName}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>

                  <div className="text-sm font-bold text-slate-800">
                    {item.value}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default async function GraduatedYearsPage({
  searchParams,
}: {
  searchParams: Promise<{
    lang?: string;
    degree?: string;
  }>;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

  await connectDB();

  const params = await searchParams;
  const lang = params.lang === "mm" ? "mm" : "en";
  const selectedDegree = params.degree || "";

  const admin = await User.findById(session.user.id).lean();

  if (!admin || admin.role !== "admin") {
    redirect("/admin/login");
  }

  const users = await User.find({
    role: { $ne: "admin" },
  })
    .select("degree department graduatedYear graduationYear graduateYear year")
    .lean();

  const degreeOptions = Array.from(
    new Set(
      users
        .map((user) => getDegree(user))
        .filter((degree) => degree !== "Unknown"),
    ),
  ).sort();

  const filteredUsers = selectedDegree
    ? users.filter((user) => getDegree(user) === selectedDegree)
    : users;

  const yearMap = new Map<string, number>();

  filteredUsers.forEach((user) => {
    const year = getGraduatedYear(user);
    yearMap.set(year, (yearMap.get(year) || 0) + 1);
  });

  const graphItems = Array.from(yearMap.entries())
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => {
      if (a.label === "Unknown") return 1;
      if (b.label === "Unknown") return -1;
      return Number(a.label) - Number(b.label);
    });

  const title =
    lang === "mm"
      ? "ဘွဲ့ရခုနှစ်အလိုက် အရေအတွက်"
      : "Graduated Year Count";

  const subtitle =
    lang === "mm"
      ? "Admin မဟုတ်သော user များကိုသာ ထည့်တွက်ထားသည်။"
      : "Only normal users are counted. Admin accounts are excluded.";

  return (
    <main className="min-h-screen bg-[#eef2f7]">
      <div className="flex min-h-screen">
        <AdminSidebar active="users" lang={lang} />

        <section className="flex-1 p-4 pt-20 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <VerticalGraphCard
              title={title}
              subtitle={subtitle}
              items={graphItems}
              barClassName={COLORS.yearBar}
              axisY="Count"
              axisX="Graduated Year"
              csvContent={exportCsv(graphItems, title)}
              htmlContent={exportGraphHtml(graphItems, title, subtitle)}
              fileTitle="graduated-year-count"
              selectBox={
                <form className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
                  <input type="hidden" name="lang" value={lang} />

                  <select
                    name="degree"
                    defaultValue={selectedDegree}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 outline-none focus:border-slate-400"
                  >
                    <option value="">
                      {lang === "mm" ? "Degree အားလုံး" : "Any Degree"}
                    </option>

                    {degreeOptions.map((degree) => (
                      <option key={degree} value={degree}>
                        {degree}
                      </option>
                    ))}
                  </select>

                  <button
                    type="submit"
                    className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white"
                  >
                    {lang === "mm" ? "ရှာမည်" : "Apply"}
                  </button>

                  <Link
                    href={`/admin/users/graduated-years?lang=${lang}`}
                    className="rounded-2xl bg-slate-100 px-5 py-3 text-center text-sm font-semibold text-slate-700"
                  >
                    {lang === "mm" ? "ပြန်ရှင်းမည်" : "Reset"}
                  </Link>
                </form>
              }
            />
          </div>
        </section>
      </div>
    </main>
  );
}