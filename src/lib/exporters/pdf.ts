import { chromium } from "playwright";
import { APP_CONFIG } from "@/config/app.config";

interface ProjectForPdf {
  title: string;
  type: string;
  targetRole: string;
  experienceLevel: string;
  industry: string;
  skills: string;
  brandName: string;
  accentColor: string;
  theme: "modern" | "executive" | "tech";
  sections: Array<{
    title: string;
    contentMarkdown: string;
    order: number;
  }>;
}

/**
 * Generates an A4 production PDF using Playwright headless Chromium.
 * Features:
 * - Branded cover page
 * - Table of contents
 * - Pagination header and footer ("Page X of Y")
 * - 3 Design Themes
 * - Avoids clipped text with CSS break-inside rules
 */
export async function generateProductPdf(
  project: ProjectForPdf,
  options?: { isSample?: boolean }
): Promise<Buffer> {
  const currentTheme =
    APP_CONFIG.themes.find((t) => t.id === project.theme) ||
    APP_CONFIG.themes[0];

  const sectionsToRender = options?.isSample
    ? project.sections.slice(0, Math.max(1, Math.ceil(project.sections.length * 0.2)))
    : project.sections;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(project.title)}</title>
  <style>
    @page {
      size: A4;
      margin: 20mm 15mm 20mm 15mm;
      @bottom-right {
        content: counter(page);
        font-size: 9pt;
        color: #64748b;
      }
    }
    
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    body {
      font-family: ${currentTheme.fontFamily};
      color: #0f172a;
      line-height: 1.5;
      font-size: 9.5pt;
      margin: 0;
      padding: 0;
      background: white;
    }

    /* Page breaks */
    .page-break {
      page-break-before: always;
      break-before: page;
    }

    .no-break {
      page-break-inside: avoid;
      break-inside: avoid;
    }

    /* Cover Page */
    .cover-page {
      min-height: 230mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 25mm 10mm 10mm 10mm;
      page-break-after: always;
      break-after: page;
    }

    .cover-brand {
      font-size: 13pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 2px;
      color: ${project.accentColor};
    }

    .cover-title {
      font-size: 26pt;
      font-weight: 900;
      line-height: 1.15;
      color: #0f172a;
      margin-top: 15mm;
      margin-bottom: 8mm;
    }

    .cover-subtitle {
      font-size: 12pt;
      color: #475569;
      line-height: 1.5;
    }

    .cover-badges {
      margin-top: 10mm;
      display: flex;
      gap: 3mm;
    }

    .badge {
      display: inline-block;
      padding: 2mm 4mm;
      font-size: 8.5pt;
      font-weight: 700;
      border-radius: 3mm;
      background: #f1f5f9;
      color: #334155;
    }

    .badge-primary {
      background: ${project.accentColor}15;
      color: ${project.accentColor};
      border: 1px solid ${project.accentColor}30;
    }

    .cover-footer {
      border-top: 1px solid #e2e8f0;
      padding-top: 5mm;
      font-size: 8pt;
      color: #94a3b8;
      display: flex;
      justify-content: space-between;
    }

    /* Headings */
    h1 {
      font-size: 16pt;
      font-weight: 800;
      color: ${currentTheme.primaryColor};
      margin-top: 8mm;
      margin-bottom: 4mm;
      border-bottom: 2px solid ${project.accentColor}30;
      padding-bottom: 2mm;
      page-break-after: avoid;
    }

    h2 {
      font-size: 13pt;
      font-weight: 700;
      color: #1e293b;
      margin-top: 6mm;
      margin-bottom: 3mm;
      page-break-after: avoid;
    }

    h3 {
      font-size: 11pt;
      font-weight: 700;
      color: #334155;
      margin-top: 4mm;
      margin-bottom: 2mm;
      page-break-after: avoid;
    }

    h4 {
      font-size: 10pt;
      font-weight: 700;
      color: #475569;
      margin-top: 3mm;
      margin-bottom: 1.5mm;
      page-break-after: avoid;
    }

    p {
      margin: 2mm 0;
      color: #334155;
    }

    /* Callout Boxes */
    .callout {
      margin: 4mm 0;
      padding: 3.5mm 4.5mm;
      border-radius: 2mm;
      page-break-inside: avoid;
      font-size: 9pt;
      line-height: 1.5;
    }

    .callout-tip {
      background: #f0fdf4;
      border-left: 3.5px solid #16a34a;
      color: #166534;
    }

    .callout-highlight {
      background: #eef2ff;
      border-left: 3.5px solid #4f46e5;
      color: #3730a3;
    }

    .callout-warning {
      background: #fffbeb;
      border-left: 3.5px solid #d97706;
      color: #92400e;
    }

    /* Blockquotes */
    blockquote {
      margin: 4mm 0;
      padding: 3mm 4mm;
      background: #f8fafc;
      border-left: 3px solid ${project.accentColor};
      border-radius: 0 2mm 2mm 0;
      font-style: italic;
      color: #334155;
      page-break-inside: avoid;
    }

    /* Code blocks */
    pre {
      background: #0f172a;
      color: #f8fafc;
      padding: 4mm;
      border-radius: 2mm;
      font-family: 'JetBrains Mono', Courier, monospace;
      font-size: 8pt;
      overflow-x: hidden;
      white-space: pre-wrap;
      word-wrap: break-word;
      page-break-inside: avoid;
      margin: 3mm 0;
    }

    code {
      font-family: 'JetBrains Mono', Courier, monospace;
      font-size: 8.5pt;
      background: #f1f5f9;
      color: #0f172a;
      padding: 0.5mm 1.5mm;
      border-radius: 1mm;
    }

    pre code {
      background: transparent;
      color: inherit;
      padding: 0;
    }

    /* Tables */
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 4mm 0;
      font-size: 8.5pt;
      page-break-inside: avoid;
    }

    th, td {
      border: 1px solid #cbd5e1;
      padding: 2.5mm 3mm;
      text-align: left;
    }

    th {
      background: #f1f5f9;
      font-weight: 700;
      color: #0f172a;
    }

    /* Table of contents */
    .toc {
      page-break-after: always;
      padding-top: 10mm;
    }

    .toc-item {
      display: flex;
      justify-content: space-between;
      padding: 2.5mm 0;
      border-bottom: 1px dotted #cbd5e1;
      font-size: 9.5pt;
    }

    /* Template Placeholder tag styling */
    .template-token {
      display: inline-block;
      padding: 0.5mm 1.5mm;
      font-size: 8pt;
      font-family: monospace;
      background: #eff6ff;
      color: #1d4ed8;
      border: 1px solid #bfdbfe;
      border-radius: 1mm;
    }
  </style>
</head>
<body>

  <!-- COVER PAGE -->
  <div class="cover-page">
    <div>
      <div class="cover-brand">${escapeHtml(project.brandName)}</div>
      <div class="cover-title">${escapeHtml(project.title)}</div>
      <div class="cover-subtitle">
        Comprehensive master digital guide engineered for ${escapeHtml(project.targetRole)} — Cracking Any Frontend Interview.
        ${options?.isSample ? "<br><strong style='color:#b45309;'>[FREE SAMPLE PREVIEW - 10% CONTENT]</strong>" : ""}
      </div>
      <div class="cover-badges">
        <span class="badge badge-primary">FRONTEND INTERVIEW MASTER KIT</span>
        <span class="badge">CRACKING ANY FRONTEND INTERVIEW</span>
        <span class="badge">${escapeHtml(project.industry)}</span>
      </div>
    </div>

    <div class="cover-footer">
      <span>Personal Career Kit • Built with KitForge</span>
      <span>${new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</span>
    </div>
  </div>

  <!-- TABLE OF CONTENTS -->
  <div class="toc">
    <h1>Table of Contents</h1>
    ${sectionsToRender
      .map(
        (sec, idx) => `
      <div class="toc-item">
        <span><strong>${idx + 1}.</strong> ${escapeHtml(sec.title)}</span>
        <span style="color: #94a3b8;">Section ${idx + 1}</span>
      </div>
    `
      )
      .join("")}
  </div>

  <!-- SECTION CONTENTS -->
  ${sectionsToRender
    .map(
      (sec, idx) => `
    <div class="${idx > 0 ? "page-break" : ""}">
      ${markdownToSimpleHtml(sec.contentMarkdown)}
    </div>
  `
    )
    .join("")}

</body>
</html>
`;

  // Launch Playwright Chromium
  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle" });
    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      displayHeaderFooter: true,
      margin: {
        top: "22mm",
        bottom: "22mm",
        left: "15mm",
        right: "15mm",
      },
      headerTemplate: `
        <div style="font-size: 7.5pt; color: #94a3b8; width: 100%; padding: 0 15mm; display: flex; justify-content: space-between; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
          <span>${escapeHtml(project.brandName)} • ${escapeHtml(project.title)}</span>
          <span>${escapeHtml(project.targetRole)}</span>
        </div>
      `,
      footerTemplate: `
        <div style="font-size: 7.5pt; color: #94a3b8; width: 100%; padding: 0 15mm; display: flex; justify-content: space-between; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
          <span>Personal Career Kit • ${escapeHtml(project.industry)}</span>
          <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>
        </div>
      `,
    });

    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close();
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatInline(text: string): string {
  if (!text) return "";
  let formatted = escapeHtml(text);

  // Bold: **text**
  formatted = formatted.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");

  // Italic: *text*
  formatted = formatted.replace(/(?<!\*)\*(?!\*)(.*?)(?<!\*)\*(?!\*)/g, "<em>$1</em>");

  // Inline code: `code`
  formatted = formatted.replace(/`([^`]+)`/g, "<code>$1</code>");

  // Callout tags or template tokens like [VERIFY], [metric], [30 LPA TIP]
  formatted = formatted.replace(
    /(\[[A-Za-z0-9_% -]+\])/g,
    `<span class="template-token">$1</span>`
  );

  return formatted;
}

function markdownToSimpleHtml(markdown: string): string {
  let trimmedMarkdown = markdown.trim();
  if (trimmedMarkdown.endsWith("---")) {
    trimmedMarkdown = trimmedMarkdown.slice(0, -3).trim();
  }
  const lines = trimmedMarkdown.split("\n");
  const output: string[] = [];
  let inCode = false;
  let codeBuffer: string[] = [];
  let inTable = false;
  let tableRows: string[][] = [];
  let inList: "ul" | "ol" | null = null;
  let inBlockquote = false;
  let blockquoteType: "tip" | "warning" | "highlight" | "quote" = "highlight";
  let blockquoteBuffer: string[] = [];

  function closeList() {
    if (inList) {
      output.push(inList === "ul" ? "</ul>" : "</ol>");
      inList = null;
    }
  }

  function closeTable() {
    if (inTable && tableRows.length > 0) {
      const header = tableRows[0];
      const body = tableRows.slice(1);
      let tableHtml = '<table class="no-break"><thead><tr>';
      header.forEach((h) => {
        tableHtml += `<th>${formatInline(h.trim())}</th>`;
      });
      tableHtml += "</tr></thead><tbody>";
      body.forEach((row) => {
        tableHtml += "<tr>";
        row.forEach((cell) => {
          tableHtml += `<td>${formatInline(cell.trim())}</td>`;
        });
        tableHtml += "</tr>";
      });
      tableHtml += "</tbody></table>";
      output.push(tableHtml);
      tableRows = [];
      inTable = false;
    }
  }

  function closeBlockquote() {
    if (inBlockquote && blockquoteBuffer.length > 0) {
      const fullText = blockquoteBuffer.join(" ").trim();
      if (blockquoteType === "tip") {
        output.push(
          `<div class="callout callout-tip no-break">💡 <strong>Senior Insight:</strong> ${formatInline(fullText)}</div>`
        );
      } else if (blockquoteType === "warning") {
        output.push(
          `<div class="callout callout-warning no-break">⚠️ <strong>Critical Pitfall:</strong> ${formatInline(fullText)}</div>`
        );
      } else {
        output.push(
          `<div class="callout callout-highlight no-break">📌 <strong>Key Takeaway:</strong> ${formatInline(fullText)}</div>`
        );
      }
      blockquoteBuffer = [];
      inBlockquote = false;
      blockquoteType = "highlight";
    }
  }

  for (const line of lines) {
    const trimmed = line.trim();

    // Code block handling
    if (trimmed.startsWith("```")) {
      closeList();
      closeTable();
      closeBlockquote();
      if (inCode) {
        output.push(
          `<pre class="no-break"><code>${escapeHtml(codeBuffer.join("\n"))}</code></pre>`
        );
        inCode = false;
        codeBuffer = [];
      } else {
        inCode = true;
      }
      continue;
    }

    if (inCode) {
      codeBuffer.push(line);
      continue;
    }

    // Blockquote handling (groups multiple lines into one clean callout)
    if (trimmed.startsWith(">")) {
      closeList();
      closeTable();
      const rawContent = trimmed.replace(/^>\s*/, "").trim();

      if (!inBlockquote) {
        inBlockquote = true;
        blockquoteBuffer = [];
        if (rawContent.includes("[!TIP]") || rawContent.includes("30 LPA TIP") || rawContent.includes("ARCHITECT TIP")) {
          blockquoteType = "tip";
        } else if (rawContent.includes("[!WARNING]") || rawContent.includes("PITFALL") || rawContent.includes("COMMON MISTAKE")) {
          blockquoteType = "warning";
        } else {
          blockquoteType = "highlight";
        }
      }

      // Filter out alert markers like [!TIP]
      const cleaned = rawContent
        .replace(/\[!(TIP|WARNING|IMPORTANT|NOTE)\]/g, "")
        .replace(/\*\*(30 LPA Senior Insight|Critical Pitfall|Senior Insight):\*\*/g, "")
        .trim();

      if (cleaned) {
        blockquoteBuffer.push(cleaned);
      }
      continue;
    } else {
      closeBlockquote();
    }

    // Table rows
    if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
      closeList();
      if (trimmed.includes("---")) {
        // Divider row, skip
        continue;
      }
      const cells = trimmed
        .split("|")
        .slice(1, -1)
        .map((c) => c.trim());
      inTable = true;
      tableRows.push(cells);
      continue;
    } else {
      closeTable();
    }

    // Empty lines
    if (!trimmed) {
      closeList();
      continue;
    }

    // Headings
    if (trimmed.startsWith("# ")) {
      closeList();
      output.push(`<h1>${formatInline(trimmed.slice(2))}</h1>`);
      continue;
    }
    if (trimmed.startsWith("## ")) {
      closeList();
      output.push(`<h2>${formatInline(trimmed.slice(3))}</h2>`);
      continue;
    }
    if (trimmed.startsWith("### ")) {
      closeList();
      output.push(`<h3>${formatInline(trimmed.slice(4))}</h3>`);
      continue;
    }
    if (trimmed.startsWith("#### ")) {
      closeList();
      output.push(`<h4>${formatInline(trimmed.slice(5))}</h4>`);
      continue;
    }

    // Ordered list
    const olMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
    if (olMatch) {
      if (inList !== "ol") {
        closeList();
        inList = "ol";
        output.push("<ol>");
      }
      output.push(`<li>${formatInline(olMatch[2])}</li>`);
      continue;
    }

    // Unordered list
    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      if (inList !== "ul") {
        closeList();
        inList = "ul";
        output.push("<ul>");
      }
      output.push(`<li>${formatInline(trimmed.slice(2))}</li>`);
      continue;
    }

    // Horizontal rule
    if (trimmed === "---") {
      closeList();
      output.push(`<hr style="border:0; border-top:1px solid #cbd5e1; margin:4mm 0;" />`);
      continue;
    }

    // Paragraph
    closeList();
    output.push(`<p>${formatInline(trimmed)}</p>`);
  }

  closeList();
  closeTable();
  closeBlockquote();

  return output.join("\n");
}
