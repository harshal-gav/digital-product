import { MANDATORY_CONTENT_RULES } from "../common/content_rules";

export const PLACEMENT_GUIDE_OUTLINE_PROMPT = `
${MANDATORY_CONTENT_RULES}

Generate an outline for a Campus Placement Master Guide:
- Target audience (branch, graduation year, role)
- Skills self-assessment, week-by-week roadmap, aptitude, coding or domain, and communication preparation
- Project ideas, resume and LinkedIn checklist, application tracker
`.trim();
