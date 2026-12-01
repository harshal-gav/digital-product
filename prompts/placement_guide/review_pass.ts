import { MANDATORY_CONTENT_RULES } from "../common/content_rules";

export const PLACEMENT_GUIDE_REVIEW_PROMPT = `
${MANDATORY_CONTENT_RULES}

Review Campus Placement Guide:
1. Flag any guaranteed placement or referral claims.
2. Ensure timeline schedules are realistic.
3. Check for any missing prerequisites or broken links.
`.trim();
