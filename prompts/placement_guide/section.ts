import { MANDATORY_CONTENT_RULES } from "../common/content_rules";

export const PLACEMENT_GUIDE_SECTION_PROMPT = `
${MANDATORY_CONTENT_RULES}

Generate comprehensive Campus Placement Guide content.
- Detail week-by-week milestones and concrete deliverables.
- Include structured formulas, diagnostic self-assessment rubrics, and project blueprints.
- Do not state company campus drive dates as fact without [VERIFY].
`.trim();
