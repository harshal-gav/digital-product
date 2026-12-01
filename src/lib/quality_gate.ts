import { APP_CONFIG } from "@/config/app.config";
import { QualityGateReport, QualityGateCheckItem } from "./types";

interface SectionToCheck {
  id: string;
  key: string;
  title: string;
  contentMarkdown: string;
  status: string; // "unverified" | "reviewed"
  isCode: boolean;
  codeTested: boolean;
  reviewFlags?: string | null;
}

/**
 * Scans a project's sections and determines whether it passes the Quality Gate for export.
 * Strict rules:
 * 1. All sections MUST be marked as 'reviewed' (no 'unverified' allowed).
 * 2. NO [VERIFY] tokens allowed anywhere in content.
 * 3. NO unallowlisted [PLACEHOLDER] tokens allowed anywhere.
 * 4. Code answers must be flagged and confirmed tested.
 */
export function evaluateQualityGate(sections: SectionToCheck[]): QualityGateReport {
  const items: QualityGateCheckItem[] = [];
  const allowlist = new Set(APP_CONFIG.allowlistedTokens.map((t) => t.toLowerCase()));

  let unverifiedCount = 0;
  let unresolvedVerifyTokens = 0;
  let unresolvedPlaceholderTokens = 0;
  let untestedCodeSections = 0;

  // Regex to match any bracketed tokens like [VERIFY], [PLACEHOLDER], [something]
  const bracketRegex = /\[([A-Za-z0-9_%-]+)\]/g;

  sections.forEach((sec) => {
    // 1. Status Check
    if (sec.status !== "reviewed") {
      unverifiedCount++;
    }

    // 2. Code Testing Check
    if (sec.isCode && !sec.codeTested) {
      untestedCodeSections++;
    }

    // 3. Scan tokens
    const text = sec.contentMarkdown;
    let match;
    while ((match = bracketRegex.exec(text)) !== null) {
      const fullToken = match[0];
      const lower = fullToken.toLowerCase();

      if (lower === "[verify]") {
        unresolvedVerifyTokens++;
      } else if (lower.includes("placeholder")) {
        unresolvedPlaceholderTokens++;
      } else if (!allowlist.has(lower)) {
        // Unknown bracketed placeholder that isn't in allowlist
        unresolvedPlaceholderTokens++;
      }
    }
  });

  // Check 1: All sections reviewed
  items.push({
    id: "all_sections_reviewed",
    name: "Section Review Status",
    passed: unverifiedCount === 0,
    severity: "error",
    details:
      unverifiedCount === 0
        ? `All ${sections.length} sections marked as reviewed.`
        : `${unverifiedCount} section(s) still marked as 'unverified'. All sections must be reviewed before export.`,
    count: unverifiedCount,
  });

  // Check 2: No [VERIFY] tokens
  items.push({
    id: "no_verify_tokens",
    name: "Unverified Claims ([VERIFY])",
    passed: unresolvedVerifyTokens === 0,
    severity: "error",
    details:
      unresolvedVerifyTokens === 0
        ? "No unverified company claims found."
        : `Found ${unresolvedVerifyTokens} unresolved [VERIFY] token(s). Confirm or remove them before export.`,
    count: unresolvedVerifyTokens,
  });

  // Check 3: No unapproved [PLACEHOLDER] tokens
  items.push({
    id: "no_placeholder_tokens",
    name: "Missing Information ([PLACEHOLDER])",
    passed: unresolvedPlaceholderTokens === 0,
    severity: "error",
    details:
      unresolvedPlaceholderTokens === 0
        ? "No missing information placeholders found (template fill-in tokens like [metric] are approved)."
        : `Found ${unresolvedPlaceholderTokens} unapproved placeholder(s). Fill in the required details before export.`,
    count: unresolvedPlaceholderTokens,
  });

  // Check 4: Code manual test confirmation
  items.push({
    id: "code_answers_tested",
    name: "Code Answers Manual Testing",
    passed: untestedCodeSections === 0,
    severity: "warning",
    details:
      untestedCodeSections === 0
        ? "All code snippets and algorithms have been marked as tested."
        : `${untestedCodeSections} code section(s) pending manual testing confirmation.`,
    count: untestedCodeSections,
  });

  // Block export if ANY error-level check fails
  const isExportBlocked =
    unverifiedCount > 0 ||
    unresolvedVerifyTokens > 0 ||
    unresolvedPlaceholderTokens > 0;

  return {
    isExportBlocked,
    totalSections: sections.length,
    reviewedSections: sections.length - unverifiedCount,
    unverifiedCount,
    unresolvedVerifyTokens,
    unresolvedPlaceholderTokens,
    untestedCodeSections,
    items,
  };
}
