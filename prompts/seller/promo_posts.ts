import { MANDATORY_CONTENT_RULES } from "../common/content_rules";

export const SELLER_PROMO_PROMPT = `
${MANDATORY_CONTENT_RULES}

Generate 3 high-impact promotional launch posts:
1. LinkedIn (story-driven, value-first, problem -> solution)
2. Twitter/X (punchy, high-signal, bulleted benefits)
3. WhatsApp / Telegram / Discord Community announcement
`.trim();
