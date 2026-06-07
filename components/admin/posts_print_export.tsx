// file: components/admin/posts_print_export.tsx

"use client";

import { useMemo, useState } from "react";
import {
  ChevronDown,
  Download,
  FileSpreadsheet,
  FileText,
  Printer,
} from "lucide-react";

export type PostExportRow = {
  no: number;
  author: string;
  email: string;
  category: string;
  content: string;
  likes: string | number;
  comments: string | number;
  date: string;
};

type ExportLabels = {
  title: string;
  author: string;
  email: string;
  category: string;
  content: string;
  likes: string;
  comments: string;
  date: string;
  noPosts: string;
  noContent: string;
  excel: string;
  web: string;
  exportPdf: string;
  print: string;
  export: string;
};

function escapeHtml(value: unknown) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function csvCell(value: unknown) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

function downloadBlob(content: BlobPart, fileName: string, type: string) {
  const blob =
    content instanceof Blob ? content : new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function buildCsv(rows: PostExportRow[], labels: ExportLabels) {
  const tableRows = [
    [
      "No",
      labels.author,
      labels.email,
      labels.category,
      labels.content,
      labels.likes,
      labels.comments,
      labels.date,
    ],
    ...rows.map((row) => [
      String(row.no),
      row.author,
      row.email,
      row.category,
      row.content || labels.noContent,
      String(row.likes),
      String(row.comments),
      row.date,
    ]),
  ];

  return `\uFEFF${tableRows.map((row) => row.map(csvCell).join(",")).join("\r\n")}`;
}

function buildExportHtml(
  rows: PostExportRow[],
  labels: ExportLabels,
  autoPrint = false,
) {
  const bodyRows = rows
    .map(
      (row) => `
        <tr>
          <td class="center">${row.no}</td>
          <td>${escapeHtml(row.author)}</td>
          <td>${escapeHtml(row.email)}</td>
          <td><span class="badge">${escapeHtml(row.category)}</span></td>
          <td class="content">${escapeHtml(row.content || labels.noContent)}</td>
          <td class="center strong">${escapeHtml(row.likes)}</td>
          <td class="center strong">${escapeHtml(row.comments)}</td>
          <td>${escapeHtml(row.date)}</td>
        </tr>`,
    )
    .join("");

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(labels.title)}</title>
  <style>
    *{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
    body{margin:0;background:#f1f5f9;color:#0f172a;font-family:Arial,Helvetica,sans-serif;padding:18px}
    .print-button{margin:0 0 12px;border:0;border-radius:12px;background:linear-gradient(135deg,#25C9C8,#008B8B);color:white;font-weight:900;padding:10px 16px;cursor:pointer;box-shadow:0 8px 20px rgba(0,139,139,.24)}
    .sheet{max-width:1200px;margin:0 auto;background:white;border:1px solid #cbd5e1;border-radius:18px;overflow:hidden;box-shadow:0 18px 50px rgba(15,23,42,.12)}
    .hero{background:linear-gradient(135deg,#25C9C8,#008B8B);color:white;padding:20px 22px}
    .hero h1{font-size:24px;line-height:1.2;margin:0;font-weight:900;color:white}
    .hero p{margin:6px 0 0;font-size:13px;font-weight:700;color:#d9fffb}
    .body{padding:16px;background:white;overflow-x:auto}
    table{width:100%;border-collapse:collapse;table-layout:fixed;background:white;border:1px solid #cbd5e1}
    th,td{border:1px solid #cbd5e1;padding:9px 8px;text-align:left;font-size:12px;vertical-align:top;word-break:break-word;color:#0f172a}
    th{background:#e0fafa!important;color:#075985!important;font-weight:900;text-transform:uppercase;letter-spacing:.04em}
    tr:nth-child(even) td{background:#f8fafc!important}
    .center{text-align:center}.strong{font-weight:900}.content{line-height:1.45}.badge{display:inline-block;border-radius:999px;background:#e0fafa;color:#008B8B;font-weight:900;padding:3px 7px}.footer{padding:0 16px 16px;color:#64748b;font-size:11px;font-weight:700}
    @media print{body{background:white;padding:0}.print-button{display:none}.sheet{max-width:none;border:0;border-radius:0;box-shadow:none}.body{padding:0;overflow:visible}@page{size:landscape;margin:12mm}}
  </style>
</head>
<body>
  <button class="print-button" onclick="window.focus();window.print()">${escapeHtml(labels.print)}</button>
  <main class="sheet">
    <section class="hero">
      <h1>${escapeHtml(labels.title)}</h1>
      <p>Total: ${rows.length} • Alumni Network Admin Export</p>
    </section>
    <section class="body">
      <table>
        <thead>
          <tr>
            <th style="width:44px">No</th>
            <th style="width:150px">${escapeHtml(labels.author)}</th>
            <th style="width:190px">${escapeHtml(labels.email)}</th>
            <th style="width:100px">${escapeHtml(labels.category)}</th>
            <th>${escapeHtml(labels.content)}</th>
            <th style="width:70px">${escapeHtml(labels.likes)}</th>
            <th style="width:90px">${escapeHtml(labels.comments)}</th>
            <th style="width:110px">${escapeHtml(labels.date)}</th>
          </tr>
        </thead>
        <tbody>${bodyRows || `<tr><td colspan="8" class="center strong">${escapeHtml(labels.noPosts)}</td></tr>`}</tbody>
      </table>
    </section>
    <p class="footer">Alumni Network Admin Export</p>
  </main>
  ${
    autoPrint
      ? `<script>
          window.addEventListener("load", function () {
            setTimeout(function () {
              window.focus();
              window.print();
            }, 450);
          });
        </script>`
      : ""
  }
</body>
</html>`;
}

function pdfEscape(value: unknown) {
  return String(value ?? "")
    .replace(/[^\x20-\x7E]/g, "?")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/[\r\n\t]+/g, " ");
}

function pdfText(value: unknown, max = 30) {
  const clean = String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();
  return clean.length > max
    ? `${clean.slice(0, Math.max(0, max - 3))}...`
    : clean;
}

function toLatin1Bytes(value: string) {
  const bytes = new Uint8Array(value.length);
  for (let i = 0; i < value.length; i += 1)
    bytes[i] = value.charCodeAt(i) & 0xff;
  return bytes;
}

function buildPdf(rows: PostExportRow[], labels: ExportLabels) {
  const pageWidth = 842;
  const pageHeight = 595;
  const margin = 28;
  const tableTop = 488;
  const rowHeight = 25;
  const colWidths = [32, 120, 165, 88, 235, 50, 70, 74];
  const tableWidth = colWidths.reduce((sum, width) => sum + width, 0);
  const headerRow = [
    "No",
    labels.author,
    labels.email,
    labels.category,
    labels.content,
    labels.likes,
    labels.comments,
    labels.date,
  ];
  const dataRows = rows.map((row) => [
    String(row.no),
    row.author,
    row.email,
    row.category,
    row.content || labels.noContent,
    String(row.likes),
    String(row.comments),
    row.date,
  ]);
  const rowsPerPage = 17;
  const pages: string[][][] = [];

  for (let i = 0; i < dataRows.length; i += rowsPerPage)
    pages.push([headerRow, ...dataRows.slice(i, i + rowsPerPage)]);
  if (pages.length === 0) pages.push([headerRow]);

  const colX = colWidths.reduce<number[]>(
    (acc, width) => [...acc, acc[acc.length - 1] + width],
    [margin],
  );
  const pageStreams = pages.map((pageRows, pageIndex) => {
    const tableHeight = pageRows.length * rowHeight;
    const commands: string[] = [];

    commands.push(
      "0.145 0.788 0.784 rg",
      `${margin} 528 ${tableWidth} 40 re f`,
      "BT",
      "/F1 18 Tf",
      "1 1 1 rg",
      `${margin + 12} 552 Td`,
      `(${pdfEscape(labels.title)}) Tj`,
      "ET",
      "BT",
      "/F1 9 Tf",
      "1 1 1 rg",
      `${margin + 12} 536 Td`,
      `(${pdfEscape(`Total: ${rows.length}   Page ${pageIndex + 1} of ${pages.length}`)}) Tj`,
      "ET",
      "0.878 0.980 0.980 rg",
      `${margin} ${tableTop - rowHeight} ${tableWidth} ${rowHeight} re f`,
      "0.82 0.90 0.94 RG",
      "0.7 w",
    );

    for (let i = 0; i <= pageRows.length; i += 1) {
      const y = tableTop - i * rowHeight;
      commands.push(`${margin} ${y} m ${margin + tableWidth} ${y} l S`);
    }

    colX.forEach((x) =>
      commands.push(`${x} ${tableTop} m ${x} ${tableTop - tableHeight} l S`),
    );

    pageRows.forEach((row, rowIndex) => {
      row.forEach((cell, colIndex) => {
        const x = colX[colIndex] + 4;
        const y = tableTop - rowIndex * rowHeight - 16;
        const maxChars = [4, 18, 27, 12, 38, 6, 8, 11][colIndex];
        commands.push(
          "BT",
          rowIndex === 0 ? "/F1 7.5 Tf" : "/F1 7 Tf",
          rowIndex === 0 ? "0.028 0.365 0.416 rg" : "0.06 0.09 0.16 rg",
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
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjectNumbers.map((num) => `${num} 0 R`).join(" ")}] /Count ${pageStreams.length} >>\nendobj\n`,
  );

  pageStreams.forEach((stream, index) => {
    const pageObj = 3 + index * 2;
    const contentObj = pageObj + 1;
    objects.push(
      `${pageObj} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 ${fontObjectNumber} 0 R >> >> /Contents ${contentObj} 0 R >>\nendobj\n`,
    );
    objects.push(
      `${contentObj} 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`,
    );
  });

  objects.push(
    `${fontObjectNumber} 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n`,
  );

  const offsets = [0];
  objects.forEach((obj) => {
    offsets.push(pdf.length);
    pdf += obj;
  });
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([toLatin1Bytes(pdf)], { type: "application/pdf" });
}

export default function PostsPrintExport({
  rows,
  labels,
}: {
  rows: PostExportRow[];
  labels: ExportLabels;
}) {
  const [open, setOpen] = useState(false);

  const safeRows = useMemo(() => rows || [], [rows]);

  const exportCsv = () =>
    downloadBlob(
      buildCsv(safeRows, labels),
      "posts.csv",
      "text/csv;charset=utf-8",
    );
  const exportWeb = () =>
    downloadBlob(
      buildExportHtml(safeRows, labels),
      "posts.html",
      "text/html;charset=utf-8",
    );
  const exportPdf = () =>
    downloadBlob(buildPdf(safeRows, labels), "posts.pdf", "application/pdf");

  const printPosts = () => {
    const printWindow = window.open("", "_blank", "width=1200,height=800");
    if (!printWindow) return;
    printWindow.document.open();
    printWindow.document.write(buildExportHtml(safeRows, labels, true));
    printWindow.document.close();
  };

  const buttonClass =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#25C9C8] to-[#008B8B] px-3 py-2 text-xs font-black text-white shadow-sm transition hover:scale-[1.02] hover:shadow-md";
  const itemClass =
    "block w-full rounded-lg px-3 py-2 text-left text-xs font-black text-slate-700 transition hover:bg-[#E0FAFA] hover:text-[#008B8B]";

  return (
    <div className="relative z-[80] flex flex-wrap items-center gap-2 overflow-visible lg:justify-end">
      <button type="button" onClick={exportCsv} className={buttonClass}>
        <FileSpreadsheet className="h-4 w-4" />
        {labels.excel}
      </button>

      <button type="button" onClick={exportPdf} className={buttonClass}>
        <FileText className="h-4 w-4" />
        {labels.exportPdf}
      </button>

      <button type="button" onClick={printPosts} className={buttonClass}>
        <Printer className="h-4 w-4" />
        {labels.print}
      </button>

      <button type="button" onClick={exportWeb} className={buttonClass}>
        <Download className="h-4 w-4" />
        {labels.web}
      </button>

      <div className="relative overflow-visible">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-3 py-2 text-xs font-black text-white shadow-sm transition hover:bg-slate-800"
        >
          {labels.export}
          <ChevronDown className="h-4 w-4" />
        </button>

        {open && (
          <div className="absolute right-0 top-full z-[999] mt-2 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white p-1 shadow-2xl">
            <button type="button" onClick={exportCsv} className={itemClass}>
              {labels.excel}
            </button>
            <button type="button" onClick={exportPdf} className={itemClass}>
              {labels.exportPdf}
            </button>
            <button type="button" onClick={printPosts} className={itemClass}>
              {labels.print}
            </button>
            <button type="button" onClick={exportWeb} className={itemClass}>
              {labels.web}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
