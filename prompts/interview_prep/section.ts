import { MANDATORY_CONTENT_RULES } from "../common/content_rules";

export const INTERVIEW_PREP_SECTION_PROMPT = `
${MANDATORY_CONTENT_RULES}

Generate deep, high-utility technical interview content for this specific section.
- Questions MUST include: Category, Difficulty, Question, Recommended Answer, Common Mistakes to Avoid, and Interviewer Follow-Up.
- Mark code sections with "isCode": true.
- Label all technical queries as "Practice Questions", never leaked or proprietary questions.
- Use [metric], [tool], [company] placeholders where candidate-specific inputs are needed.
`.trim();
