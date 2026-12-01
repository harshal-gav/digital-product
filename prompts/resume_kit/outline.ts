import { MANDATORY_CONTENT_RULES } from "../common/content_rules";

export const RESUME_KIT_OUTLINE_PROMPT = `
${MANDATORY_CONTENT_RULES}

Generate an outline for an ATS Resume Kit:
- 3 ATS-friendly resume templates (single column, selectable text, standard headings, no text in images)
- 2 clearly labelled SAMPLE resumes with obviously fictional people
- Cover letter templates (3), cold email and LinkedIn messages (5)
- Role-wise keyword list, 30 bullet-point formulas with placeholders such as [metric]
- Final resume checklist
`.trim();
