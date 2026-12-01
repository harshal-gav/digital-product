import { MANDATORY_CONTENT_RULES } from "../common/content_rules";

export const RESUME_KIT_SECTION_PROMPT = `
${MANDATORY_CONTENT_RULES}

Generate ATS Resume Kit content.
- Ensure all templates are strictly single column with standard headings.
- Ensure sample resumes clearly state they are fictional benchmark candidates.
- Bullet formulas must strictly incorporate placeholders like [metric], [tool], [company], [action].
`.trim();
