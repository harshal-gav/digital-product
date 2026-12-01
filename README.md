# KitForge 🛠️
> **Private Career Digital Product Generator & Topmate Packaging Studio**

**KitForge** is a private, local-only creator tool engineered to help you design, generate, review, edit, and package high-value career digital products using AI. It produces polished customer deliverables (print-safe A4 PDFs, editable ATS-friendly DOCX templates, and XLSX application trackers) alongside full Topmate marketing packages (listing copy, 1280x720 cover cards, free sample previews, and launch posts).

---

## Key Features

1. **One-File App Configuration**:
   - The product name, branding, allowlisted template tokens, default locale, and themes are managed in a single file: [`src/config/app.config.ts`](file:///Users/harshalgavali/Digital%20Product/src/config/app.config.ts).
2. **Local & Private by Design**:
   - Binds strictly to `127.0.0.1` (localhost).
   - Saved locally in an embedded SQLite database managed with Prisma.
   - No external storefront, payments, user accounts, or scraping.
3. **Official Gemini SDK & Zero-Cost Mock AI Mode**:
   - Official `@google/genai` integration executed strictly server-side.
   - Built-in zero-cost `MOCK_AI=true` mode for instant offline execution without an API key.
4. **4-Stage Generation Pipeline**:
   - **Step 1: Outline Generation** (Structured JSON outline).
   - **Step 2: User Approval Gate** (Edit titles, descriptions, or reorder before generation).
   - **Step 3: Section-by-Section Progressive Synthesis** (Validated with Zod; auto-saves each section as it completes; auto-retry up to 2 times).
   - **Step 4: Resilience & Resume** (Resume interrupted generation without regenerating finished sections).
5. **Three-Pane Workspace Editor**:
   - Left: Section tree with review status and flags.
   - Center: Rich Markdown editor with toolbar, autosave, section regeneration, and 1-click AI rewrites (*Shorter*, *More Detail*, *Simpler Indian English*).
   - Right: Live A4 page preview with 3 switchable themes (*Modern Minimal*, *Executive Serif*, *Tech Slate*).
6. **Strict Quality Gate**:
   - Technical answers default to `unverified`.
   - Pre-export scan blocks download if any unresolved `[VERIFY]` or `[PLACEHOLDER]` tokens exist or if any section is unreviewed.
   - Intentional buyer fill-in tokens (`[metric]`, `[action]`, `[tool]`, `[company]`, `[X%]`) are allowlisted and do not block export.
7. **Strict Customer Isolation**:
   - **Customer ZIP**: Exactly the file uploaded to Topmate. Contains only the designed PDF, "Start Here" PDF, and editable templates. Strictly excludes seller copy, review flags, or internal notes.
   - **Full Bundle ZIP**: Contains both `/customer` and `/seller` (Topmate listing copy, pricing guide, 1280x720 cover PNG, sample preview PDF, and 3 promotional posts).

---

## Tech Stack

- **Framework**: Next.js 14 (App Router), TypeScript (Strict Mode)
- **Styling**: Tailwind CSS, Lucide React Icons
- **Database**: SQLite with Prisma ORM
- **Validation**: Zod (100% schema validation on inputs and AI outputs)
- **Document Generation**:
  - **PDF & Cover Image**: Playwright Headless Chromium (pixel-perfect A4 pagination and 1280x720 PNG cards)
  - **DOCX**: The `docx` library (ATS-friendly, single-column, standard headings)
  - **XLSX**: `exceljs` (Application Tracker with color-coded stages)
  - **ZIP Packaging**: `jszip`

---

## Getting Started

### 1. Prerequisites
- Node.js v20+
- npm v10+

### 2. Environment Variables
KitForge uses a local `.env.local` file. Copy the example:
```bash
cp .env.example .env.local
```

Settings in `.env.local`:
```ini
# Local SQLite Database URL
DATABASE_URL="file:./dev.db"

# Google Gemini API Key (optional if MOCK_AI=true)
GEMINI_API_KEY=""

# Recommended Model (e.g. gemini-2.5-flash)
GEMINI_MODEL="gemini-2.5-flash"

# Set to "true" to run offline without an API key
MOCK_AI="true"
```

### 3. Database Initialization
Push the Prisma schema to create the local SQLite database:
```bash
npx prisma generate
npx prisma db push
```

### 4. Running the App
Run the local production server:
```bash
npm run build
npx next start -p 3000 -H 127.0.0.1
```
Or run the development server:
```bash
npm run dev
```
Open **[http://127.0.0.1:3000](http://127.0.0.1:3000)** in your browser.

---

## Changing the Product Name

To change the product name from "KitForge" to your personal brand name, edit [`src/config/app.config.ts`](file:///Users/harshalgavali/Digital%20Product/src/config/app.config.ts):

```typescript
export const APP_CONFIG = {
  name: "MyCustomBrand", // Change here!
  tagline: "Career Digital Product Generator",
  // ...
};
```
The entire application (Navbar, Dashboard, Document Headers, Cover Sheets, and Exporters) updates automatically.

---

## Supported Product Types

### 1. AI Resume Kit
- **3 ATS-Friendly Resume Templates**: Single-column, selectable plain text, standard headings, zero tables/images (PDF and editable DOCX).
- **2 Sample Resumes**: Clearly labelled benchmark resumes for fictional candidates (*Rohan Sharma*, *Priya Deshmukh*).
- **3 Cover Letter Templates**: Standard technical, transition/rapid learner, and senior leadership.
- **5 Outreach Scripts**: LinkedIn recruiter DM, hiring manager outreach, founder cold email, post-interview value-add, alumni referral.
- **30 Metric-Driven Bullet Formulas**: Performance, architecture, and collaboration formulas with `[metric]` placeholders.
- **20-Point ATS Checklist**: Pre-submission audit.

### 2. Interview Prep Kit
- **Role Architecture**: Breakdown of screening, technical rounds, system design, and cultural fit.
- **Practice Questions**: Grouped by topic and difficulty, each including Answer, Explanation, Common Mistakes, and Follow-Up.
- **10 STAR Frameworks**: Behavioral and leadership answers formatted as Situation, Task, Action, Result.
- **7, 14, or 30-Day Study Plan**: Day-by-day sprint roadmap + 1-page revision cheat sheet.

### 3. Placement Guide
- **Target Audience Diagnostics**: Skills assessment rubric across DSA, domain, fundamentals, and communication.
- **12-Week Strategic Roadmap**: Phase-by-phase study plan.
- **Coding & Core Subjects**: High-frequency questions across DBMS, OS, Computer Networks, and DSA.
- **3 Capstone Project Blueprints**: Architecture diagrams and bullet formulations.
- **Excel Application Tracker (`.xlsx`)**: Pre-formatted spreadsheet with status dropdowns and formula tracking.

---

## How to Upload Output to Topmate

When your product passes the Quality Gate, visit the **Export Hub** (`/projects/[id]/export`):

1. **Download the Customer ZIP (`*_Customer_Topmate.zip`)**:
   - On Topmate, navigate to **Services / Digital Products** > **Add New Digital Product**.
   - Under **Upload File**, upload the `*_Customer_Topmate.zip` file directly.
   - *Security Note*: This ZIP contains only the customer-facing PDF, editable templates, and "Start Here" guide. It never includes internal review flags or seller copy.
2. **Copy Listing Copy**:
   - In the KitForge Export Hub, copy one of the **3 Title Options**.
   - Copy the formatted **Description** (includes What's Included, Who It's For, and FAQs) and paste it into Topmate's description field.
3. **Upload the Branded Cover Image**:
   - In the Full Creator Bundle ZIP (`/seller/cover_1280x720.png`), find the high-resolution 1280x720 cover card.
   - Upload it as your Topmate product banner/thumbnail.
4. **Set Your Pricing**:
   - Check the **Suggested Price Range** in KitForge (e.g. ₹399 – ₹999).
   - Set an early-bird tier for your first 25 customers on Topmate to gather initial reviews.
5. **Launch with Promotional Posts**:
   - In KitForge, copy the pre-written **LinkedIn**, **Twitter/X**, and **Community** launch posts to kick off your marketing campaign.

---

## Testing & Verification

Run the full automated test suite (Zod validation, Quality Gate checks, customer isolation, and retry/resume):
```bash
npx vitest run
```

Run the Playwright headless browser verification and file inspection script:
```bash
npx tsx src/scripts/e2e_verify.ts
```
Screenshots and inspected files will be saved in `test-artifacts/`.
