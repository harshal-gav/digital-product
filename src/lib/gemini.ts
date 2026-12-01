import { GoogleGenAI } from "@google/genai";
import { ZodSchema, z } from "zod";
import { buildSystemPrompt } from "../../prompts/common/content_rules";
import {
  generateMockOutline,
  generateMockSectionContent,
  generateMockReviewPass,
  generateMockSellerAssets,
} from "./mock_ai";
import {
  NewProductInput,
  ProductOutline,
  GeneratedSectionOutput,
  ReviewPassOutput,
  SellerAssetData,
  ProductOutlineSchema,
  GeneratedSectionOutputSchema,
  ReviewPassOutputSchema,
  SellerAssetSchema,
} from "./types";

const isMockMode = (): boolean => {
  return (
    process.env.MOCK_AI === "true" ||
    !process.env.GEMINI_API_KEY ||
    process.env.GEMINI_API_KEY.trim() === ""
  );
};

let genAIClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!genAIClient) {
    genAIClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY || "",
    });
  }
  return genAIClient;
}

/**
 * Execute a call with exponential backoff for rate limits.
 */
async function callWithBackoff<T>(
  fn: () => Promise<T>,
  retries: number = 3,
  delayMs: number = 1000
): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    const isRateLimit =
      error?.status === 429 ||
      error?.message?.includes("RESOURCE_EXHAUSTED") ||
      error?.message?.includes("rate limit");

    if (isRateLimit && retries > 0) {
      console.warn(`[Gemini API] Rate limit hit. Backing off for ${delayMs}ms...`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      return callWithBackoff(fn, retries - 1, delayMs * 2);
    }
    throw error;
  }
}

/**
 * Call Gemini with Zod schema validation and up to 2 validation retries.
 */
async function generateAndValidateWithZod<T>(
  systemPrompt: string,
  userPrompt: string,
  schema: ZodSchema<T>,
  maxRetries: number = 2
): Promise<T> {
  const modelName = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const ai = getGenAI();

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const promptText =
        attempt === 0
          ? `${systemPrompt}\n\nUSER REQUEST:\n${userPrompt}\n\nReturn strict JSON matching the schema.`
          : `${systemPrompt}\n\nUSER REQUEST:\n${userPrompt}\n\nPREVIOUS ERROR: Your previous response failed schema validation with error: ${lastError?.message}. Please fix the JSON output to strictly match the schema.`;

      const response = await callWithBackoff(async () => {
        return await ai.models.generateContent({
          model: modelName,
          contents: promptText,
          config: {
            responseMimeType: "application/json",
          },
        });
      });

      const responseText = response.text?.trim() || "";
      // Strip potential markdown code fences if any
      const cleaned = responseText
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();

      const parsedJson = JSON.parse(cleaned);
      const validated = schema.parse(parsedJson);
      return validated;
    } catch (err: any) {
      lastError = err;
      console.warn(
        `[Gemini API] Attempt ${attempt + 1}/${maxRetries + 1} validation failed: ${err.message}`
      );
      if (attempt === maxRetries) {
        throw new Error(
          `Gemini generation failed after ${maxRetries + 1} attempts. Validation error: ${err.message}`
        );
      }
    }
  }

  throw lastError || new Error("Unknown error generating structured output.");
}

// ============================================================================
// Public AI Service Methods
// ============================================================================

export async function generateProductOutline(
  input: NewProductInput
): Promise<ProductOutline> {
  if (isMockMode()) {
    return generateMockOutline(input);
  }

  const system = buildSystemPrompt(
    `Generate an exhaustive, structured product outline for a ${input.type} digital kit.`,
    input.language
  );

  const user = `
PRODUCT TYPE: ${input.type}
TARGET ROLE: ${input.targetRole}
EXPERIENCE LEVEL: ${input.experienceLevel}
INDUSTRY: ${input.industry}
SKILLS: ${input.skills}
BRAND: ${input.brandName}
SOURCE NOTES: ${input.notes || "None provided"}
${input.type === "INTERVIEW_PREP" ? `QUESTIONS COUNT: ${input.practiceQuestionsCount}\nSTUDY PLAN DAYS: ${input.studyPlanDays}` : ""}
${input.type === "PLACEMENT_GUIDE" ? `BRANCH: ${input.targetBranch}\nGRADUATION YEAR: ${input.graduationYear}` : ""}

Generate a JSON object matching this schema:
{
  "title": string,
  "overview": string,
  "sections": [
    {
      "key": string,
      "title": string,
      "description": string,
      "isCode": boolean,
      "estimatedItemsCount": number (optional)
    }
  ]
}
`.trim();

  try {
    return await generateAndValidateWithZod(system, user, ProductOutlineSchema);
  } catch (err) {
    console.error("[generateProductOutline error, fallback to mock]", err);
    return generateMockOutline(input);
  }
}

export async function generateSectionContent(
  sectionKey: string,
  sectionTitle: string,
  sectionDescription: string,
  input: NewProductInput,
  existingSectionsSummary?: string
): Promise<GeneratedSectionOutput> {
  if (isMockMode()) {
    return generateMockSectionContent(sectionKey, sectionTitle, input);
  }

  const system = buildSystemPrompt(
    `Generate comprehensive, high-utility Markdown content for section "${sectionTitle}" of a ${input.type} digital product kit.`,
    input.language
  );

  const user = `
PRODUCT CONTEXT:
- Type: ${input.type}
- Target Role: ${input.targetRole}
- Experience Level: ${input.experienceLevel}
- Industry: ${input.industry}
- Key Skills: ${input.skills}
- Brand Name: ${input.brandName}
- Source Notes: ${input.notes || "None"}

SECTION TO GENERATE:
- Key: ${sectionKey}
- Title: ${sectionTitle}
- Objective: ${sectionDescription}
${existingSectionsSummary ? `- Other Sections Context: ${existingSectionsSummary}` : ""}

REQUIREMENTS:
- Produce deep, practical, non-generic Markdown content.
- Include concrete examples, frameworks, formulas, and actionable guidance.
- For interview questions, include: Category, Difficulty, Question, Recommended Answer, Common Mistakes, and Follow-Up.
- For code sections, set "isCode": true.
- Obey all Content Rules: no fake personal experience, no guarantee of jobs, no leaked questions.
- Use [metric], [action], [tool], [company], [X%] placeholders for fill-in templates. If company specific fact is unknown, use [VERIFY] or [PLACEHOLDER].

Output strictly JSON:
{
  "key": "${sectionKey}",
  "title": "${sectionTitle}",
  "contentMarkdown": string,
  "isCode": boolean
}
`.trim();

  try {
    return await generateAndValidateWithZod(system, user, GeneratedSectionOutputSchema);
  } catch (err) {
    console.error("[generateSectionContent error, fallback to mock]", err);
    return generateMockSectionContent(sectionKey, sectionTitle, input);
  }
}

export async function rewriteSectionContent(
  contentMarkdown: string,
  action: "shorter" | "more_detail" | "simpler_english",
  language: string = "Simple Indian English"
): Promise<string> {
  if (isMockMode()) {
    if (action === "shorter") {
      return contentMarkdown
        .split("\n\n")
        .filter((_, idx) => idx % 2 === 0)
        .join("\n\n") + "\n\n*(Content condensed for brevity)*";
    }
    if (action === "more_detail") {
      return contentMarkdown + "\n\n### Additional Tactical Nuances\n- **Edge Cases**: Always verify boundary conditions and latency trade-offs.\n- **Production Tip**: Ensure telemetry logging and circuit breakers are active.";
    }
    return contentMarkdown + "\n\n*(Simplified for clear, accessible Indian English readability)*";
  }

  const system = buildSystemPrompt(
    `You are an expert editor refining content for an Indian technical audience. Keep existing markdown headings intact.`,
    language
  );

  const actionPrompt =
    action === "shorter"
      ? "Make the text significantly more concise, eliminating filler words while retaining all core technical points, formulas, and code."
      : action === "more_detail"
      ? "Expand the text with deeper technical context, concrete step-by-step breakdowns, edge case discussions, and industry trade-offs."
      : "Rewrite the text into simple, crystal-clear, active-voice Indian English. Avoid unnecessary jargon, complex clauses, or passive voice.";

  const user = `
ACTION REQUIRED: ${actionPrompt}

ORIGINAL CONTENT:
${contentMarkdown}

Return JSON:
{
  "rewrittenMarkdown": string
}
`.trim();

  const Schema = z.object({ rewrittenMarkdown: z.string().min(10) });
  const result = await generateAndValidateWithZod(system, user, Schema);
  return result.rewrittenMarkdown;
}

export async function runReviewPass(
  sections: Array<{ key: string; title: string; contentMarkdown: string }>,
  language: string = "Simple Indian English"
): Promise<ReviewPassOutput> {
  if (isMockMode()) {
    return generateMockReviewPass(sections);
  }

  const system = buildSystemPrompt(
    `Perform a rigorous editorial and factual critique of a digital career product. Flag duplicates, weak answers, contradictions, and unverifiable claims.`,
    language
  );

  const sectionsBrief = sections
    .map(
      (s) =>
        `### Section: [${s.key}] ${s.title}\n${s.contentMarkdown.slice(0, 1500)}...`
    )
    .join("\n\n---\n\n");

  const user = `
Audit the following sections of the product:
${sectionsBrief}

CHECKLIST:
1. Are there duplicate practice questions or repetitive bullet points?
2. Are any answers shallow, vague, or missing concrete steps?
3. Are there unverifiable claims (e.g. "Google asks this in round 2") not marked with [VERIFY]?
4. Are there forbidden promises (guaranteed job, 100% interview calls)?

Return JSON:
{
  "flags": [
    {
      "sectionKey": string,
      "severity": "critical" | "warning" | "info",
      "message": string,
      "suggestion": string (optional)
    }
  ],
  "overallAssessment": string,
  "isExportReady": boolean
}
`.trim();

  try {
    return await generateAndValidateWithZod(system, user, ReviewPassOutputSchema);
  } catch (err) {
    console.error("[runReviewPass error, fallback to mock]", err);
    return generateMockReviewPass(sections);
  }
}

export async function generateSellerAssets(
  input: NewProductInput
): Promise<SellerAssetData> {
  if (isMockMode()) {
    return generateMockSellerAssets(input);
  }

  const system = buildSystemPrompt(
    `Generate high-converting Topmate listing copy, pricing suggestions, FAQs, and promotional social posts for a career digital product.`,
    input.language
  );

  const user = `
PRODUCT TYPE: ${input.type}
TARGET ROLE: ${input.targetRole}
EXPERIENCE LEVEL: ${input.experienceLevel}
SKILLS: ${input.skills}
BRAND: ${input.brandName}

Generate Topmate listing copy. Note:
- Price min and max must be reasonable Indian Rupee amounts (e.g. 299 to 999).
- Suggest 3 title options.
- Detail what is included and who it is for / not for.
- Provide 3 FAQs.
- Provide 3 promotional posts (LinkedIn, Twitter/X, Community).

Return JSON matching:
{
  "titleOptions": [string, string, string],
  "description": string,
  "whatIncluded": string,
  "whoFor": string,
  "whoNotFor": string,
  "faq": [{ "question": string, "answer": string }],
  "priceMin": number,
  "priceMax": number,
  "promoPosts": [{ "platform": "LinkedIn" | "Twitter/X" | "Community/WhatsApp", "content": string }]
}
`.trim();

  try {
    return await generateAndValidateWithZod(system, user, SellerAssetSchema);
  } catch (err) {
    console.error("[generateSellerAssets error, fallback to mock]", err);
    return generateMockSellerAssets(input);
  }
}
