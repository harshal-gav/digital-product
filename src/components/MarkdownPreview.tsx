import React from "react";
import { APP_CONFIG } from "@/config/app.config";

interface MarkdownPreviewProps {
  content: string;
  theme: "modern" | "executive" | "tech";
  accentColor?: string;
  brandName?: string;
  title?: string;
}

/**
 * Clean, safe Markdown & token renderer for KitForge A4 live preview.
 * Visually highlights allowlisted tokens vs actionable [VERIFY] and [PLACEHOLDER] tokens.
 */
export default function MarkdownPreview({
  content,
  theme,
  accentColor = "#4f46e5",
  brandName = "CareerPro",
  title = "Career Product Guide",
}: MarkdownPreviewProps) {
  const currentTheme =
    APP_CONFIG.themes.find((t) => t.id === theme) || APP_CONFIG.themes[0];

  const allowlist = new Set(
    APP_CONFIG.allowlistedTokens.map((t) => t.toLowerCase())
  );

  // Helper to render inline tokens and styles
  function renderInline(text: string) {
    // Process bracket tokens [VERIFY], [PLACEHOLDER], [metric], etc.
    const parts = text.split(/(\[[A-Za-z0-9_%-]+\]|\*\*.*?\*\*|\*.*?\*|`.*?`)/g);

    return parts.map((part, i) => {
      if (!part) return null;

      // Bold **text**
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i} className="font-bold">{part.slice(2, -2)}</strong>;
      }

      // Italic *text*
      if (part.startsWith("*") && part.endsWith("*")) {
        return <em key={i} className="italic">{part.slice(1, -1)}</em>;
      }

      // Inline code `text`
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code
            key={i}
            className="px-1.5 py-0.5 rounded text-xs font-mono bg-slate-100 text-slate-800 border border-slate-200"
          >
            {part.slice(1, -1)}
          </code>
        );
      }

      // Bracketed tokens
      if (part.startsWith("[") && part.endsWith("]")) {
        const lower = part.toLowerCase();
        if (lower === "[verify]") {
          return (
            <span
              key={i}
              className="inline-flex items-center px-1.5 py-0.2 rounded text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300 mx-0.5"
              title="Unverified claim: must be verified or removed before export"
            >
              ⚠️ {part}
            </span>
          );
        }

        if (lower.includes("placeholder")) {
          return (
            <span
              key={i}
              className="inline-flex items-center px-1.5 py-0.2 rounded text-[11px] font-bold bg-red-100 text-red-900 border border-red-300 mx-0.5"
              title="Missing information placeholder: blocks export"
            >
              ⛔ {part}
            </span>
          );
        }

        if (allowlist.has(lower)) {
          return (
            <span
              key={i}
              className="inline-flex items-center px-1.5 py-0.2 rounded text-[11px] font-medium bg-blue-50 text-blue-800 border border-blue-200 mx-0.5 font-mono"
              title="Allowlisted customer fill-in template token"
            >
              {part}
            </span>
          );
        }

        // Unknown bracket token
        return (
          <span
            key={i}
            className="inline-flex items-center px-1.5 py-0.2 rounded text-[11px] font-medium bg-purple-50 text-purple-800 border border-purple-200 mx-0.5 font-mono"
          >
            {part}
          </span>
        );
      }

      return part;
    });
  }

  // Parse lines into blocks (headings, code blocks, blockquotes, lists, tables, paragraphs)
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let inCodeBlock = false;
  let codeBlockContent: string[] = [];
  let codeLanguage = "";

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];

    // Code block toggle
    if (line.trim().startsWith("```")) {
      if (inCodeBlock) {
        // End code block
        elements.push(
          <div key={`code-${idx}`} className="my-4 rounded-lg overflow-hidden border border-slate-700 bg-slate-900 text-slate-100">
            {codeLanguage && (
              <div className="px-4 py-1.5 bg-slate-800 text-[11px] font-mono text-slate-400 uppercase tracking-wider border-b border-slate-700">
                {codeLanguage}
              </div>
            )}
            <pre className="p-4 text-xs font-mono overflow-x-auto leading-relaxed">
              <code>{codeBlockContent.join("\n")}</code>
            </pre>
          </div>
        );
        inCodeBlock = false;
        codeBlockContent = [];
        codeLanguage = "";
      } else {
        inCodeBlock = true;
        codeLanguage = line.trim().slice(3).trim();
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockContent.push(line);
      continue;
    }

    const trimmed = line.trim();

    // Headings
    if (trimmed.startsWith("# ")) {
      elements.push(
        <h1
          key={idx}
          className="text-2xl font-black mt-6 mb-3 pb-2 border-b border-slate-200"
          style={{ color: currentTheme.primaryColor }}
        >
          {renderInline(trimmed.slice(2))}
        </h1>
      );
      continue;
    }

    if (trimmed.startsWith("## ")) {
      elements.push(
        <h2
          key={idx}
          className="text-lg font-bold mt-5 mb-2.5"
          style={{ color: currentTheme.primaryColor }}
        >
          {renderInline(trimmed.slice(3))}
        </h2>
      );
      continue;
    }

    if (trimmed.startsWith("### ")) {
      elements.push(
        <h3 key={idx} className="text-base font-bold mt-4 mb-2 text-slate-900">
          {renderInline(trimmed.slice(4))}
        </h3>
      );
      continue;
    }

    if (trimmed.startsWith("#### ")) {
      elements.push(
        <h4 key={idx} className="text-sm font-semibold mt-3 mb-1.5 text-slate-800">
          {renderInline(trimmed.slice(5))}
        </h4>
      );
      continue;
    }

    // Horizontal Rule
    if (trimmed === "---" || trimmed === "***") {
      elements.push(<hr key={idx} className="my-5 border-slate-200" />);
      continue;
    }

    // Blockquote
    if (trimmed.startsWith("> ")) {
      elements.push(
        <blockquote
          key={idx}
          className="my-3 pl-4 py-2 border-l-4 bg-slate-50 text-slate-700 text-xs italic rounded-r"
          style={{ borderColor: accentColor }}
        >
          {renderInline(trimmed.slice(2))}
        </blockquote>
      );
      continue;
    }

    // Unordered List item
    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      elements.push(
        <li key={idx} className="text-xs text-slate-700 ml-4 list-disc my-1 leading-relaxed">
          {renderInline(trimmed.slice(2))}
        </li>
      );
      continue;
    }

    // Ordered List item
    const olMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
    if (olMatch) {
      elements.push(
        <li key={idx} className="text-xs text-slate-700 ml-4 list-decimal my-1 leading-relaxed">
          {renderInline(olMatch[2])}
        </li>
      );
      continue;
    }

    // Table rows (simple markdown table rendering)
    if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
      if (trimmed.includes("---")) continue; // Skip separator line
      const cells = trimmed
        .slice(1, -1)
        .split("|")
        .map((c) => c.trim());

      elements.push(
        <div key={idx} className="grid grid-cols-3 gap-2 py-1.5 px-2 text-xs border-b border-slate-200 bg-white even:bg-slate-50">
          {cells.map((c, ci) => (
            <div key={ci} className="font-medium text-slate-700">
              {renderInline(c)}
            </div>
          ))}
        </div>
      );
      continue;
    }

    // Empty line
    if (!trimmed) {
      continue;
    }

    // Standard paragraph
    elements.push(
      <p key={idx} className="text-xs text-slate-700 leading-relaxed my-2">
        {renderInline(trimmed)}
      </p>
    );
  }

  return (
    <div
      className={`a4-page-sheet text-slate-900 ${currentTheme.bgClass}`}
      style={{ fontFamily: currentTheme.fontFamily }}
    >
      {/* Document Header Simulation */}
      <div className="flex items-center justify-between pb-3 mb-6 border-b border-slate-200 text-[11px] text-slate-400">
        <span className="font-semibold uppercase tracking-wider" style={{ color: accentColor }}>
          {brandName}
        </span>
        <span className="truncate max-w-[250px]">{title}</span>
      </div>

      {/* Rendered Markdown Body */}
      <div className="space-y-1">{elements}</div>

      {/* Document Footer Simulation */}
      <div className="mt-12 pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-400">
        <span>Confidential & Prepared for Personal Career Preparation</span>
        <span>Page 1 of 1</span>
      </div>
    </div>
  );
}
