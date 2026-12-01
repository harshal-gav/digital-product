import { MANDATORY_CONTENT_RULES } from "../common/content_rules";

export const RESUME_KIT_REVIEW_PROMPT = `
${MANDATORY_CONTENT_RULES}

Audit Resume Kit sections:
1. Verify no multi-column or graphics instructions exist in templates.
2. Confirm sample resumes use fictitious personas.
3. Check bullet formulas for metric placeholders.
4. Flag any claims promising specific ATS pass percentages or interview calls.
`.trim();
