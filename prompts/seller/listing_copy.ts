import { MANDATORY_CONTENT_RULES } from "../common/content_rules";

export const SELLER_LISTING_PROMPT = `
${MANDATORY_CONTENT_RULES}

Generate high-converting Topmate listing copy:
- 3 compelling title variants
- Exhaustive description with bullet points
- What is included in the package
- Who this is for and who it is NOT for
- 3 comprehensive FAQs
- Suggested price range (INR) clearly labelled as an untested estimate
`.trim();
