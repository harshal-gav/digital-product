#!/usr/bin/env node
/**
 * Automated LinkedIn Poster (Frontend Interview Prep Kit - 30 LPA Master Edition)
 * 
 * Generates a high-converting, long-form LinkedIn post modeled after proven top-performing posts:
 *   - MANDATORY FIRST LINE: Catchy hook on cracking ₹30-50 LPA frontend roles + emoji
 *   - DEVELOPER REALITY: Solves the gap between junior syntax and senior architectural depth
 *   - HIGH-IMPACT PILLARS:
 *       ⚡ CORE JS & V8 INTERNALS (Event loop, GC Cheney scavenge, handwritten polyfills)
 *       ⚛️ REACT 18/19 FIBER (Double buffering, Concurrent mode, race-condition free custom hooks)
 *       🚀 FRONTEND SYSTEM DESIGN (Infinite feed virtualization, Autocomplete LRU cache, OT vs CRDT)
 *       🏆 MACHINE CODING & LEADERSHIP (Accessible focus-trapped modal, 10 STAR outage/tech-debt stories)
 *   - TOPMATE LAUNCH OFFER: 27-page comprehensive PDF available on Topmate for instant download
 *   - DETERMINISTIC ACTION LINK:
 *       📥 Download the Complete 30 LPA Frontend Master Kit on Topmate:
 *       https://topmate.io/careerpro/frontend-30lpa-interview-kit
 *   - 8 HIGH-PERFORMING HASHTAGS:
 *       #FrontendEngineering #ReactJS #JavaScript #TechInterviews #WebDevelopment #SystemDesign #SoftwareEngineering #CareerGrowth
 * 
 * Flags:
 *   --dry-run             - Generate the post but don't publish to LinkedIn
 *   --short               - Generate a compact post (700-950 chars) instead of standard long-form
 *   --long                - Explicit long-form flag (standard by default: 1100-1500 chars)
 *   --hourly              - Run in continuous daemon mode, posting once every hour (60 min)
 *   --loop <min>          - Run in continuous daemon mode every <min> minutes
 *   --no-company-pages    - Skip posting to company pages via Playwright
 *   --company-pages-only  - Only post to company pages, skip personal profile
 *   --headed              - Open real browser window during Playwright automation
 *   --headless            - Run browser in headless mode
 * 
 * Usage:
 *   node scripts/post-to-linkedin.js --dry-run
 *   node scripts/post-to-linkedin.js
 *   node scripts/post-to-linkedin.js --hourly
 */

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

// Load environment variables (.env.local or .env)
function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    for (const line of content.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const match = trimmed.match(/^([^=]+)=(.*)$/);
      if (match) {
        const key = match[1].trim();
        let val = match[2].trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        if (!process.env[key]) {
          process.env[key] = val;
        }
      }
    }
  } catch {}
}

loadEnvFile(path.resolve(__dirname, '../.env.local'));
loadEnvFile(path.resolve(__dirname, '../.env'));
loadEnvFile('/Users/harshalgavali/job-portal/.env');

const DRY_RUN = process.argv.includes('--dry-run');
const IS_SHORT = process.argv.includes('--short');
const IS_LONG = !IS_SHORT; // Default to long-form high-performing post structure
const IS_HOURLY = process.argv.includes('--hourly');
const SKIP_COMPANY_PAGES = process.argv.includes('--no-company-pages');
const COMPANY_PAGES_ONLY = process.argv.includes('--company-pages-only');
const LOOP_ARG_INDEX = process.argv.indexOf('--loop');
const LOOP_INTERVAL_MINUTES = IS_HOURLY
  ? 60
  : (LOOP_ARG_INDEX !== -1 && process.argv[LOOP_ARG_INDEX + 1] ? parseInt(process.argv[LOOP_ARG_INDEX + 1], 10) : null);

// ─── Config ──────────────────────────────────────────────────

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const LINKEDIN_ACCESS_TOKEN = process.env.LINKEDIN_ACCESS_TOKEN;
const LINKEDIN_PERSON_ID = process.env.LINKEDIN_PERSON_ID;
const LINKEDIN_ORG_ID = process.env.LINKEDIN_ORG_ID;

// Configurable Topmate product link for the Frontend Interview Master Kit
const TOPMATE_URL = process.env.TOPMATE_URL || 'https://topmate.io/harshal_gavali/2431205';

// Company pages managed by the LinkedIn account
const COMPANY_PAGES = [
  {
    name: 'Frontend Engineers FE',
    slug: 'frontend-engineers-fe',
    orgId: '144480977',
    adminUrl: 'https://www.linkedin.com/company/144480977/admin/page-posts/published/',
    dashboardUrl: 'https://www.linkedin.com/company/144480977/admin/dashboard/'
  },
  {
    name: 'Remote Frontend Developer Jobs',
    slug: 'remote-frontend-developer-jobs',
    orgId: '145381752',
    adminUrl: 'https://www.linkedin.com/company/145381752/admin/page-posts/published/',
    dashboardUrl: 'https://www.linkedin.com/company/145381752/admin/dashboard/'
  }
];

if (!GEMINI_API_KEY) {
  console.error('❌ Missing GEMINI_API_KEY environment variable');
  process.exit(1);
}

// Resilient list of Gemini models to cycle through if quota/overload occurs
const GEMINI_MODELS = [
  'gemini-2.5-flash',
  'gemini-flash-latest',
  'gemini-2.5-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-2.5-pro'
];

// High-performing creative themes engineered for maximum viral conversion on LinkedIn
const CREATIVE_THEMES = [
  {
    name: 'Cracking Any Frontend Interview without Months of Random LeetCode',
    angle: 'Most frontend engineers grind LeetCode arrays and trees for months, only to get rejected in the first 20 minutes of a frontend interview. Top product firms (Swiggy, Uber, Razorpay, Google, Zepto, Atlassian) test V8 garbage collection, Fiber double buffering, Critical Rendering Path, and Frontend System Design. This master guide condenses the exact architecture required to crack any frontend interview.',
    hookStyle: 'Scroll-stopping reality check on why grinding generic DSA is the wrong strategy for frontend interviews.'
  },
  {
    name: 'The Architectural Depth Required to Clear Senior Frontend Interviews',
    angle: 'A developer knows how to use useEffect and useCallback. An architect knows why useCallback can degrade performance, how Fiber queues work units across lanes, and how to prevent layout thrashing in 60fps feeds. We packaged the complete blueprint with production polyfills, system design templates, and STAR behavioral answers on Topmate.',
    hookStyle: 'High-contrast comparison showing the exact technical depth that impresses hiring panels.'
  },
  {
    name: 'Why 90% of Frontend Candidates Fail the Machine Coding Round',
    angle: 'Interviewers do not want a quick prototype. They evaluate WAI-ARIA accessibility, focus-trapping inside modal dialogs, scroll-lock without layout shift, and race-condition prevention in search inputs. Our master kit gives you copy-pasteable production implementations tested in real product company interviews.',
    hookStyle: 'Tactical warning on machine coding round elimination criteria and how to pass effortlessly.'
  },
  {
    name: 'The Complete Frontend Interview Master Blueprint',
    angle: 'Stop opening 40 disparate browser tabs and outdated Medium articles. Everything needed to clear every round at top tech companies is compiled into one exhaustive master guide: V8 internals, React 18/19 concurrent rendering, Web Vitals optimization, System Design (Infinite Feed, Autocomplete, Collaborative Canvas), and 10 leadership STAR stories.',
    hookStyle: 'Value-packed announcement of an all-in-one comprehensive guide available immediately on Topmate.'
  },
  {
    name: 'The Essential Career Investment That Transforms Your Interview Outcomes',
    angle: 'Clearing your dream frontend engineering interview permanently elevates your career trajectory. Why spend 6 months second-guessing interview requirements when you can download the battle-tested preparation blueprint for less than the cost of a weekend pizza? Available now on Topmate.',
    hookStyle: 'High-ROI investment framing comparing a small Topmate guide purchase to landing top frontend offers.'
  }
];

// Top-performing tech hashtags
const DEFAULT_HASHTAGS = [
  '#FrontendEngineering',
  '#ReactJS',
  '#JavaScript',
  '#TechInterviews',
  '#WebDevelopment',
  '#SystemDesign',
  '#SoftwareEngineering',
  '#CareerGrowth'
];

const FALLBACK_HOOKS = [
  'Cracking any frontend engineer interview at top product firms is not about memorizing LeetCode - it is about architectural depth! 🚀💻🔥',
  'Want to clear the Frontend Interview at Swiggy, Uber, or Google? The Complete Frontend Master Blueprint is now live on Topmate! ⚡💎🎯',
  'Why do some frontend engineers clear top company interviews effortlessly? The secret is architectural maturity. 💡📈🚀',
  'Stop juggling 30 scattered tabs to prepare for frontend interviews - our Master Kit covers every single round! 🛑📘✨'
];

// ─── Gemini Prompt Builder ───────────────────────────────────

function buildPrompt(theme, isLong, randomSalt) {
  if (isLong) {
    return `You are an elite principal frontend architect, tech career strategist, and viral copywriter who crafts high-converting, deeply technical LinkedIn posts that sell digital career guides to software engineers.

Write a HIGH-PERFORMING, ENGAGING, EMOJI-RICH, LONG-FORM LinkedIn post (strictly 1100 to 1450 characters) designed to SELL the "Frontend Interview Master Kit (Cracking Any Frontend Interview)" comprehensive guide available on Topmate.

---
TODAY'S ANGLE:
- Theme: ${theme.name}
- Core Angle: ${theme.angle}
- Tone: ${theme.hookStyle}
(Random seed key: ${randomSalt} - use only for stylistic variety, never mention this number in the post text)

---
WINNING POST BLUEPRINT (FOLLOW EVERY STEP STRICTLY):

1. THE FIRST LINE (MANDATORY CATCHY HOOK) & TOP LINK:
- First line: Must be a single scroll-stopping sentence or question highlighting cracking frontend engineer interviews at top product companies (Swiggy, Razorpay, Uber, Google, Zepto, CRED, Atlassian).
- Include multiple vibrant emojis (e.g., 🚀💻🔥, ⚡💎🎯, or 🛑📘✨).
- Immediately after the first line (at the top, so readers see it without expanding "See more"), include the Topmate product link:
  📥 Grab the Frontend Interview Master Kit here: ${TOPMATE_URL}
- Examples for the first line:
  "Cracking any frontend engineer interview at top tech firms is not about grinding LeetCode - it is about architectural depth! 🚀💻🔥"
  "Why do 90% of frontend candidates fail the Machine Coding and System Design rounds at top product companies? ⚡💎🎯"

2. THE DEVELOPER REALITY & THE GAP (2-3 punchy sentences):
- Describe why experienced developers get stuck: they know React syntax, but struggle when interviewers drill into V8 Cheney scavenge GC, Fiber double buffering, forced synchronous layout thrashing, and DOM recycling. 🤦‍♂️⏳
- Announce the solution: An exhaustive Master Guide built from real Tier-1 evaluation rubrics that covers all frontend interview rounds in full technical depth! 📘⚡💡

3. TRANSITION LINE (WITH EMOJIS):
- Exactly: "Here is what is packed inside this master blueprint: 👇✨" or "Here is why ambitious developers are downloading this master kit: 👇🚀"

4. 4 HIGH-IMPACT VALUE PILLARS (PACKED WITH EMOJIS & UPPERCASE HEADERS):
Each pillar must start with 1-2 eye-catching emojis, an UPPERCASE title, followed by a colon and a punchy description:
- ⚡ V8 & EVENT LOOP DEEP DIVE: Microtask draining order, Cheney's scavenge GC, SPA memory leak fixes, and handwritten polyfills for promiseAll, debounce, and deepClone! 💻🎯
- ⚛️ REACT 18/19 FIBER ARCHITECTURE: Concurrent rendering, WorkLoop internals, useTransition vs useDeferredValue, and custom hooks with AbortController race-condition prevention! 🚀💎
- 🌐 FRONTEND SYSTEM DESIGN: Complete blueprints for Infinite Feed virtualization with ResizeObserver, Autocomplete multi-tier LRU caching, and Collaborative Canvas OT vs CRDT! 🏗️✨
- 🏆 MACHINE CODING & STAR LEADERSHIP: Accessible focus-trapped modal dialogs, recursive comment trees, plus senior STAR behavioral outage and tech-debt scenarios! 🛡️👥

5. THE NO-BRAINER TOPMATE PURCHASE PITCH:
- Dedicated high-energy section selling the Topmate download! 💰💎
- Why spend months stressed and guessing interview rubrics when you can get the proven master blueprint for less than the cost of a weekend pizza? 🤷‍♂️📈
- Instant download with lifetime access directly on Topmate! 📥💵

6. CALL TO ACTION & ACTION LINK (PRESERVE EXACTLY THIS):
📥 Download the Complete Frontend Master Kit on Topmate:
${TOPMATE_URL}

7. HASHTAGS (8 TARGETED HASHTAGS AT THE VERY END):
#FrontendEngineering #ReactJS #JavaScript #TechInterviews #WebDevelopment #SystemDesign #SoftwareEngineering #CareerGrowth

---
CRITICAL RULES FOR LINKEDIN API:
- EMOJIS: Use LOTS of engaging, modern emojis throughout the entire post (🔥, 🚀, 💻, ⚡, 🌍, 🎯, 💰, ✨, 🛑, 💎, ⏳, 🤝, 📈, 🔓, 💵, 📘) to make it thumb-stopping and visually captivating!
- LENGTH: Strictly 1100 to 1450 characters total - optimal for dwell time, mobile readability, and LinkedIn algorithm push.
- NO MARKDOWN: Absolutely NO **bold**, NO *italics*, NO backticks.
- NO PARENTHESES: DO NOT use parentheses. Use dashes - or commas instead. LinkedIn API truncates on parentheses.
- Generous paragraph spacing with blank lines between sections for effortless mobile scanning.
- Output the post strictly between these delimiters:
===POST_START===
[Full text of the LinkedIn post here]
===POST_END===`;
  }

  return `You are an elite principal frontend architect and tech career copywriter.

Write a punchy, high-converting, EMOJI-RICH LinkedIn post (strictly 750 to 950 characters) designed to SELL the "Frontend Interview Master Kit (Cracking Any Frontend Interview)" guide on Topmate.

---
TODAY'S ANGLE:
- Theme: ${theme.name}
- Core Angle: ${theme.angle}
- Tone: ${theme.hookStyle}
(Random seed key: ${randomSalt})

---
CRITICAL POST STRUCTURE:
1. THE FIRST LINE & TOP LINK: Catchy hook on cracking frontend engineer interviews at top product firms with vibrant emojis (e.g., 🚀💻🔥 or ⚡💎🎯), immediately followed on the next block by the Topmate link:
   📥 Grab the Frontend Interview Master Kit here: ${TOPMATE_URL}
2. THE ARCHITECTURAL GAP: Explain that cracking top interviews requires V8 runtime internals, React Fiber double buffering, and System Design windowing - not just basic syntax.
3. VALUE PILLARS (WITH EMOJIS):
- ⚡ V8 & RUNTIME INTERNALS: Event Loop, GC Cheney scavenge, and handwritten polyfills! 💻✨
- ⚛️ REACT 18/19 FIBER: Concurrent rendering, WorkLoop, and custom hooks with AbortController! 🎯
- 🌐 FRONTEND SYSTEM DESIGN: Infinite Feed virtualization and Typeahead LRU caching blueprints! 🚀
- 🏆 MACHINE CODING: Accessible focus-trapped modal dialogs and 10 STAR behavioral answers! 🛡️
4. THE TOPMATE OFFER: Instant download on Topmate for less than a pizza. Land top offers with confidence! 💰💎
5. LINK:
📥 Download the Complete Frontend Master Kit on Topmate:
${TOPMATE_URL}
6. HASHTAGS:
#FrontendEngineering #ReactJS #JavaScript #TechInterviews #WebDevelopment #SystemDesign #SoftwareEngineering #CareerGrowth

---
CRITICAL RULES:
- EMOJIS: Use lots of vibrant emojis (🔥, 🚀, 💻, ⚡, 🌍, 🎯, 💰, ✨, 🛑, 💎, 📘) throughout!
- NO MARKDOWN: Absolutely NO **bold**, NO *italics*, NO backticks.
- NO PARENTHESES: DO NOT use parentheses. Use dashes - or commas instead.
- Output the post strictly between these delimiters:
===POST_START===
[Full text of the LinkedIn post here]
===POST_END===`;
}

// ─── Gemini AI Generation ───────────────────────────────────

async function generatePostWithGemini() {
  const theme = CREATIVE_THEMES[Math.floor(Math.random() * CREATIVE_THEMES.length)];
  const randomSalt = Math.floor(Math.random() * 900000 + 100000);
  const prompt = buildPrompt(theme, IS_LONG, randomSalt);

  for (const model of GEMINI_MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(`   Trying model: ${model} (attempt ${attempt}/2, angle: "${theme.name}")...`);
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                temperature: 0.85,
                topP: 0.95,
                maxOutputTokens: 8192,
                thinkingConfig: {
                  thinkingBudget: 512,
                },
              },
            }),
          }
        );

        if (!res.ok) {
          const errText = await res.text();
          console.warn(`   ⚠️ Gemini ${model} HTTP ${res.status}: ${errText.substring(0, 150)}`);
          if ((res.status === 429 || res.status === 503) && attempt < 2) {
            await new Promise(r => setTimeout(r, 6000));
            continue;
          }
          break;
        }

        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) {
          console.warn(`   ⚠️ Gemini ${model} returned empty content.`);
          break;
        }

        // Extract post using delimiters with safe fallback
        let post = text.trim();
        if (post.includes('===POST_START===')) {
          post = post.split('===POST_START===')[1];
          if (post.includes('===POST_END===')) {
            post = post.split('===POST_END===')[0];
          }
        }
        post = post.replace(/===+POST_START===+/gi, '').replace(/===+POST_END===+/gi, '').trim();

        if (post.length < 150) {
          console.warn(`   ⚠️ Generated post too short (${post.length} chars). Retrying...`);
          continue;
        }

        // Guarantee strictly the proper link and hook format
        post = enforceAllowedLinks(post);

        return post;
      } catch (err) {
        console.warn(`   ⚠️ Exception calling Gemini model ${model}: ${err.message}`);
      }
    }
  }

  throw new Error('Failed to generate post after exhausting available Gemini models');
}

// ─── Enforcement & Sanitization Helpers ──────────────────────

function enforceAllowedLinks(text) {
  let cleaned = text;

  // 1. Remove all raw URLs
  cleaned = cleaned.replace(/https?:\/\/[^\s\n]*/gi, '');

  // 2. Remove any variations of link CTA header lines preceding URLs to prevent duplicate headers
  cleaned = cleaned.replace(/^(📥|🔍|👉|⚡|🚀|🔗|\*|-)?\s*(grab the frontend.*master kit.*|get the frontend.*master kit.*|download the complete.*master kit.*|download the complete 30 lpa frontend master kit on topmate|download the complete frontend master kit on topmate|get the guide on topmate|get it on topmate|buy on topmate|download on topmate|explore active roles|upgrade to pro access here):?\s*$/gim, '');

  // 3. Separate hashtags from post content
  const rawLines = cleaned.split('\n');
  const nonHashLines = [];
  const hashTags = [];

  for (const line of rawLines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (trimmed.startsWith('#')) {
      const tags = trimmed.match(/#[a-zA-Z0-9_]+/g);
      if (tags) hashTags.push(...tags);
    } else {
      const lower = trimmed.toLowerCase();
      // Skip leftover URL fragments
      if (lower.includes('topmate.io') || lower.includes('https://') || lower.includes('http://')) {
        continue;
      }
      nonHashLines.push(trimmed);
    }
  }

  // 4. Ensure the first line contains a solid hook
  if (nonHashLines.length > 0) {
    const firstLine = nonHashLines[0];
    const hasHook = /(frontend|30\s*lpa|interview|system\s+design)/i.test(firstLine);

    if (!hasHook) {
      nonHashLines[0] = FALLBACK_HOOKS[Math.floor(Math.random() * FALLBACK_HOOKS.length)];
    }
  } else {
    nonHashLines.push(FALLBACK_HOOKS[Math.floor(Math.random() * FALLBACK_HOOKS.length)]);
  }

  // 5. Place hook, top direct link, and remaining body paragraphs
  const hookLine = nonHashLines[0];
  const topLinkBlock = `📥 Grab the Frontend Interview Master Kit here: ${TOPMATE_URL}`;
  const remainingLines = nonHashLines.slice(1);
  const bodySections = [hookLine, topLinkBlock, ...remainingLines].filter(Boolean);
  const bodyText = bodySections.join('\n\n');

  // 6. Action links block at bottom formatted with high-converting emojis
  const linksBlock = `📥 Download the Complete Frontend Master Kit on Topmate:\n${TOPMATE_URL}`;

  // 7. Combine extracted hashtags with top-performing defaults, keeping 8 unique tags
  const combinedTags = [...hashTags, ...DEFAULT_HASHTAGS];
  const uniqueTags = Array.from(new Set(combinedTags.map(t => t.trim()))).filter(Boolean).slice(0, 8);
  const tagString = uniqueTags.join(' ');

  // Construct final post: Catchy hook & body -> Action links -> 8 High-performing hashtags
  return `${bodyText}\n\n${linksBlock}\n\n${tagString}`.trim();
}

function sanitizeForLinkedIn(text) {
  // Replace Markdown links: [text](url) -> text - url
  let safeText = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 - $2');
  // Strip bold markdown delimiters: **bold** -> bold
  safeText = safeText.replace(/\*\*([^*]+)\*\*/g, '$1');
  // Strip isolated markdown italic formatting like _italic_ without stripping underscores inside words or URLs (e.g. harshal_gavali)
  safeText = safeText.replace(/(^|[\s\n])_([a-zA-Z0-9\s]+)_([\s\n]|$)/g, '$1$2$3');
  // Strip characters LinkedIn API rejects or truncates on (preserve underscores):
  // * ~ < > ` [ ] ( )
  safeText = safeText.replace(/[*~<>`[\]()]/g, '');
  safeText = safeText.replace(/\r/g, '');
  return safeText.trim();
}

async function postToLinkedIn(text, authorUrn, accessToken) {
  const safeText = sanitizeForLinkedIn(text);

  const payload = {
    author: authorUrn,
    commentary: safeText,
    visibility: 'PUBLIC',
    distribution: {
      feedDistribution: 'MAIN_FEED',
      targetEntities: [],
      thirdPartyDistributionChannels: [],
    },
    lifecycleState: 'PUBLISHED',
    isReshareDisabledByAuthor: false,
  };

  const res = await fetch('https://api.linkedin.com/rest/posts', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'X-Restli-Protocol-Version': '2.0.0',
      'LinkedIn-Version': '202608',
    },
    body: JSON.stringify(payload),
  });

  if (res.status === 201 || res.status === 200) {
    const postId = res.headers.get('x-restli-id') || res.headers.get('x-linkedin-id') || 'unknown';
    return { success: true, postId };
  }

  const errBody = await res.text();
  throw new Error(`LinkedIn API error: ${res.status} ${errBody}`);
}

// ─── Playwright Automated Company Page Poster ────────────────

function hydrateLinkedInAuthSession() {
  const authPath = path.resolve(__dirname, '../data/linkedin-auth.json');
  const dataDir = path.dirname(authPath);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const envAuth = process.env.LINKEDIN_AUTH_JSON || process.env.LINKEDIN_AUTH_DATA;
  if (envAuth && !fs.existsSync(authPath)) {
    try {
      console.log('💧 Hydrating LinkedIn auth session from environment variable...');
      fs.writeFileSync(authPath, envAuth.trim());
    } catch (err) {
      console.warn('⚠️ Could not write auth session from env:', err.message);
    }
  }

  return authPath;
}

async function postToCompanyPagesWithPlaywright(postText) {
  const authFile = hydrateLinkedInAuthSession();

  if (!fs.existsSync(authFile)) {
    console.log('ℹ️  Skipping Playwright company page posting: No session file found at data/linkedin-auth.json');
    return { successCount: 0, totalPages: COMPANY_PAGES.length };
  }

  console.log('\n🎭 Starting Playwright automated company page poster...');
  console.log(`📋 Target Company Pages (${COMPANY_PAGES.length}):`);
  COMPANY_PAGES.forEach((p, idx) => console.log(`   ${idx + 1}. ${p.name}`));

  // Browser launch mode (headed by default for local reliability, headless if specified)
  const hasHeadedFlag = process.argv.includes('--headed') || process.env.HEADED === 'true';
  const hasHeadlessFlag = process.argv.includes('--headless') || process.env.HEADLESS === 'true';
  const isHeadless = hasHeadlessFlag || (process.env.CI === 'true' && !hasHeadedFlag);

  console.log(`🖥️  Browser mode: ${isHeadless ? 'HEADLESS' : 'HEADED (visible window)'}`);

  const browser = await chromium.launch({
    headless: isHeadless,
    slowMo: isHeadless ? 30 : 100,
    args: isHeadless
      ? ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
      : ['--start-maximized']
  });

  let successCount = 0;

  try {
    const context = await browser.newContext({
      storageState: authFile,
      viewport: isHeadless ? { width: 1280, height: 800 } : null,
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
    });
    const page = await context.newPage();

    // 1. Session warmup on feed
    console.log('🔐 Verifying LinkedIn session on feed...');
    try {
      await page.goto('https://www.linkedin.com/feed/', { waitUntil: 'domcontentloaded', timeout: 35000 });
      await page.waitForTimeout(3000);
    } catch (e) {
      console.warn('   ⚠️ Feed navigation timeout or slow network, continuing...');
    }

    if (page.url().includes('/login') || page.url().includes('/authwall') || page.url().includes('/checkpoint/')) {
      console.error('❌ LinkedIn session expired or challenge detected! Please re-login via `npm run linkedin:login`.');
      await browser.close();
      return { successCount: 0, totalPages: COMPANY_PAGES.length };
    }

    const cleanText = sanitizeForLinkedIn(postText);

    // 2. Post to each company page
    for (let i = 0; i < COMPANY_PAGES.length; i++) {
      const comp = COMPANY_PAGES[i];
      console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
      console.log(`🏢 [${i + 1}/${COMPANY_PAGES.length}] Target Company Page: ${comp.name}`);
      console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

      if (i > 0) {
        console.log('   ⏳ Waiting 12s before posting to next company page to avoid rate limits...');
        await page.waitForTimeout(12000);
      }

      try {
        console.log(`   Navigating to admin page posts: ${comp.adminUrl}...`);
        await page.goto(comp.adminUrl, { waitUntil: 'domcontentloaded', timeout: 35000 });
        await page.waitForTimeout(4000);

        // Check if "Start a post" button is directly available
        let startBtn = await page.$('button:has-text("Start a post"), button.share-box-feed-entry__trigger, div[role="button"]:has-text("Start a post")');

        // Fallback: If not on page-posts, try dashboard
        if (!startBtn) {
          console.log(`   Trying dashboard fallback for ${comp.name}...`);
          await page.goto(comp.dashboardUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
          await page.waitForTimeout(4000);

          const createBtn = await page.$('button:has-text("Create"), a:has-text("Create")');
          if (createBtn) {
            await createBtn.click();
            await page.waitForTimeout(1500);
            startBtn = await page.$('span:has-text("Start a post"), div:has-text("Start a post"), [role="dialog"] button:has-text("Start a post")');
          }
        }

        if (!startBtn) {
          throw new Error(`Could not locate "Start a post" button on ${comp.name} admin page.`);
        }

        console.log('   Clicking "Start a post" button...');
        await startBtn.click();
        await page.waitForTimeout(2500);

        // Find the modal and editor
        const modal = await page.$('.share-box-v2__modal, [role="dialog"]');
        if (!modal) {
          throw new Error(`Share modal did not open on ${comp.name}.`);
        }

        const editor = await modal.$('div.ql-editor[contenteditable="true"], div[aria-label="Text editor for creating content"], div[role="textbox"]');
        if (!editor) {
          throw new Error(`Text editor inside modal did not open on ${comp.name}.`);
        }

        console.log('   Focusing post editor and inserting content...');
        await editor.click();
        await page.waitForTimeout(500);

        // Insert full post text
        await page.keyboard.insertText(cleanText);
        await page.waitForTimeout(2000);

        // Locate real Post submit button scoped strictly to primary action
        const postBtn = await modal.$('button.share-actions__primary-action');
        if (!postBtn) {
          throw new Error(`"Post" button not found inside share modal on ${comp.name}.`);
        }

        const isPostReady = await postBtn.evaluate(btn => !btn.disabled && btn.getAttribute('aria-disabled') !== 'true');
        if (!isPostReady) {
          throw new Error(`"Post" button remained disabled after inserting content on ${comp.name}.`);
        }

        // Click real Post button
        console.log('   🚀 Submitting post to ' + comp.name + '...');
        await postBtn.click();

        // Wait for modal to dismiss and success confirmation toast
        console.log('   ⏳ Waiting for post publication confirmation...');
        let isPublished = false;

        for (let waitSec = 0; waitSec < 15; waitSec++) {
          await page.waitForTimeout(1000);
          const state = await page.evaluate(() => {
            const alerts = Array.from(document.querySelectorAll('.artdeco-toast-item, .artdeco-inline-feedback, [role="alert"]'))
              .map(a => (a.innerText || '').toLowerCase());
            const hasSuccess = alerts.some(t => t.includes('post successful') || t.includes('shared') || t.includes('published'));
            const shareModal = document.querySelector('.share-box-v2__modal');
            return { hasSuccess, modalGone: !shareModal };
          });

          if (state.hasSuccess || state.modalGone) {
            isPublished = true;
            break;
          }
        }

        if (!isPublished) {
          throw new Error(`Modal did not close or publish confirmation timed out on ${comp.name}.`);
        }

        console.log(`   ✅ Successfully published post to company page "${comp.name}"!`);
        successCount++;
      } catch (err) {
        console.error(`   ❌ Failed to post on "${comp.name}":`, err.message);
        // Attempt to dismiss modal if stuck
        try {
          await page.keyboard.press('Escape');
          const discardBtn = await page.$('button:has-text("Discard")');
          if (discardBtn) await discardBtn.click();
        } catch (_) {}
      }
    }

    // Save updated session state
    try {
      await context.storageState({ path: authFile });
    } catch (_) {}

  } finally {
    await browser.close().catch(() => {});
  }

  return { successCount, totalPages: COMPANY_PAGES.length };
}

// ─── Main Execution ──────────────────────────────────────────

async function runSinglePostingCycle() {
  console.log('\n🚀 Starting LinkedIn Post Cycle...');
  console.log(`⏰ Current Timestamp: ${new Date().toISOString()}`);
  console.log('═'.repeat(65));
  if (DRY_RUN) console.log('⚠️  DRY RUN MODE - will not publish to LinkedIn\n');
  if (IS_LONG) {
    console.log('📝 Long-form mode active (1,100-1,500 characters, high-engagement layout)\n');
  } else {
    console.log('📝 Compact mode active (700-950 characters)\n');
  }

  // 1. Generate single post with Gemini AI
  console.log('🤖 Generating LinkedIn post with Gemini AI...');
  const post = await generatePostWithGemini();

  console.log('\n📄 Generated LinkedIn Post:');
  console.log('─'.repeat(65));
  console.log(sanitizeForLinkedIn(post));
  console.log('─'.repeat(65));
  console.log(`Length: ${post.length} chars`);

  if (DRY_RUN) {
    console.log('\n✅ LinkedIn DRY RUN complete. Post successfully generated!');
    console.log('\n📋 Configured Target Destinations:');
    if (!COMPANY_PAGES_ONLY && LINKEDIN_ACCESS_TOKEN && (LINKEDIN_PERSON_ID || LINKEDIN_ORG_ID)) {
      console.log('   🔹 LinkedIn REST API targets:');
      if (LINKEDIN_PERSON_ID) console.log(`      - Personal Profile (urn:li:person:${LINKEDIN_PERSON_ID})`);
      if (LINKEDIN_ORG_ID) console.log(`      - Organization (urn:li:organization:${LINKEDIN_ORG_ID})`);
    }
    if (!SKIP_COMPANY_PAGES) {
      console.log('   🔹 Playwright Company Pages:');
      COMPANY_PAGES.forEach((p, idx) => console.log(`      ${idx + 1}. ${p.name} (${p.adminUrl})`));
    }
    return;
  }

  let totalPublished = 0;

  // 2. Discover and publish to configured LinkedIn REST API accounts
  if (!COMPANY_PAGES_ONLY) {
    const accounts = [];

    // Primary Account
    if (LINKEDIN_ACCESS_TOKEN && (LINKEDIN_PERSON_ID || LINKEDIN_ORG_ID)) {
      accounts.push({
        token: LINKEDIN_ACCESS_TOKEN,
        personId: LINKEDIN_PERSON_ID,
        orgId: LINKEDIN_ORG_ID,
        name: 'Primary Account'
      });
    }

    // Additional Accounts (e.g., LINKEDIN_ACCESS_TOKEN_2, _3, etc.)
    let idx = 2;
    while (process.env[`LINKEDIN_ACCESS_TOKEN_${idx}`]) {
      const pId = process.env[`LINKEDIN_PERSON_ID_${idx}`];
      const oId = process.env[`LINKEDIN_ORG_ID_${idx}`];
      if (pId || oId) {
        accounts.push({
          token: process.env[`LINKEDIN_ACCESS_TOKEN_${idx}`],
          personId: pId,
          orgId: oId,
          name: `Account ${idx}`
        });
      }
      idx++;
    }

    if (accounts.length > 0) {
      console.log(`\n📤 Publishing post via REST API to ${accounts.length} LinkedIn account(s)...`);

      for (const acc of accounts) {
        console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
        console.log(`➡️  Target Account (REST API): ${acc.name}`);
        console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

        // Target URNs for this account
        const targets = [];
        if (acc.personId) targets.push({ type: 'Personal Profile', urn: `urn:li:person:${acc.personId}` });
        if (acc.orgId) targets.push({ type: 'Company Page', urn: `urn:li:organization:${acc.orgId}` });

        for (let i = 0; i < targets.length; i++) {
          const target = targets[i];
          if (i > 0) {
            console.log('   ⏳ Waiting 10s before publishing to next target...');
            await new Promise(r => setTimeout(r, 10000));
          }

          try {
            console.log(`\n   Posting to ${target.type} (${target.urn})...`);
            const res = await postToLinkedIn(post, target.urn, acc.token);
            console.log(`   ✅ Successfully posted! Post ID: ${res.postId}`);
            totalPublished++;
          } catch (err) {
            if (err.message.includes('AUTHENTICATION_FAILED') || err.message.includes('RESTRICTED_MEMBER') || err.message.includes('401')) {
              console.warn(`   ⚠️ Authentication failed for ${acc.name} (${target.type}): Account token is expired or restricted.`);
              console.warn(`   💡 Run 'npm run linkedin:auth' to re-authenticate this account.`);
            } else {
              console.error(`   ❌ Failed to post to ${target.type}: ${err.message}`);
            }
          }
        }
      }
    }
  }

  // 3. Publish to Company Pages via Playwright
  if (!SKIP_COMPANY_PAGES) {
    const pwResult = await postToCompanyPagesWithPlaywright(post);
    totalPublished += pwResult.successCount;
  }

  if (totalPublished > 0) {
    console.log(`\n🎉 Successfully published post to LinkedIn (${totalPublished} destination(s))!`);
  } else {
    console.error('\n❌ No posts were published successfully.');
    if (!LOOP_INTERVAL_MINUTES) {
      process.exit(1);
    }
  }

  console.log('\n✅ LinkedIn posting complete!');
}

async function main() {
  if (LOOP_INTERVAL_MINUTES) {
    console.log(`🔁 Hourly continuous loop mode enabled: running every ${LOOP_INTERVAL_MINUTES} minutes.`);
    while (true) {
      try {
        await runSinglePostingCycle();
      } catch (err) {
        console.error('❌ Cycle encountered an error:', err.message || err);
      }
      const nextTime = new Date(Date.now() + LOOP_INTERVAL_MINUTES * 60 * 1000).toLocaleTimeString();
      console.log(`\n⏳ Next hourly cycle will run in ${LOOP_INTERVAL_MINUTES} minutes (at ${nextTime}). Sleeping...`);
      await new Promise(r => setTimeout(r, LOOP_INTERVAL_MINUTES * 60 * 1000));
    }
  } else {
    await runSinglePostingCycle();
  }
}

main().catch((err) => {
  console.error('❌ Fatal error:', err);
  process.exit(1);
});
