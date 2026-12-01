import { MANDATORY_CONTENT_RULES } from "../common/content_rules";

export const INTERVIEW_PREP_OUTLINE_PROMPT = `
${MANDATORY_CONTENT_RULES}

You are an expert technical interview bar raiser. Generate a comprehensive JSON outline for an Interview Prep Kit.
Target Role, Level, Industry, and Question count will be provided.

Structure required:
- Role overview and likely interview rounds
- Practice questions grouped by topic and difficulty (answer, explanation, common mistakes, follow-ups)
- 10 HR/behavioural questions with STAR answer frameworks
- 7, 14, or 30-day study plan and a one-page revision sheet

Output must be valid JSON adhering to ProductOutlineSchema.
`.trim();
