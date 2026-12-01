import { MANDATORY_CONTENT_RULES } from "../common/content_rules";

export const INTERVIEW_PREP_REVIEW_PROMPT = `
${MANDATORY_CONTENT_RULES}

Review pass for Interview Prep Kit:
1. Detect duplicate questions across sections.
2. Flag weak or shallow answers that lack practical trade-offs.
3. Flag any company hiring process stated as fact without [VERIFY].
4. Flag any job guarantee claims or unverified salary claims.
`.trim();
