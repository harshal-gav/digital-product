import JSZip from "jszip";
import { generateProductPdf } from "./pdf";
import { generateStartHerePdf } from "./start_here";
import { generateProductDocx } from "./docx";
import { generateCoverImage } from "./cover_image";
import { generateApplicationTrackerXlsx } from "./xlsx";

interface ProjectForZip {
  id: string;
  title: string;
  type: string;
  targetRole: string;
  experienceLevel: string;
  industry: string;
  skills: string;
  brandName: string;
  accentColor: string;
  theme: "modern" | "executive" | "tech";
  sections: Array<{
    title: string;
    contentMarkdown: string;
    order: number;
  }>;
}

interface SellerAssetForZip {
  titleOptions: string; // JSON
  description: string;
  whatIncluded: string;
  whoFor: string;
  whoNotFor: string;
  faq: string; // JSON
  priceMin: number;
  priceMax: number;
  promoPosts: string; // JSON
}

/**
 * Creates Customer-Only ZIP (the exact package uploaded to Topmate).
 * Guaranteed to NOT contain any /seller files, review flags, or internal notes.
 */
export async function generateCustomerZip(project: ProjectForZip): Promise<Buffer> {
  const zip = new JSZip();
  const cleanTitle = sanitizeFilename(project.title);

  // 1. Full Designed Product PDF
  const pdfBuffer = await generateProductPdf(project);
  zip.file(`${cleanTitle}.pdf`, pdfBuffer);

  // 2. Start Here Onboarding PDF
  const startHereBuffer = await generateStartHerePdf(
    project.brandName,
    project.title,
    project.accentColor
  );
  zip.file("Start Here.pdf", startHereBuffer);

  // 3. Editable DOCX Templates
  const docxBuffer = await generateProductDocx({
    title: project.title,
    brandName: project.brandName,
    sections: project.sections,
  });
  zip.file(`${cleanTitle} - Editable Templates.docx`, docxBuffer);

  // 4. If Placement Guide, include XLSX Application Tracker
  if (project.type === "PLACEMENT_GUIDE") {
    const xlsxBuffer = await generateApplicationTrackerXlsx(
      project.brandName,
      project.targetRole
    );
    zip.file("Placement Application Tracker.xlsx", xlsxBuffer);
  }

  const output = await zip.generateAsync({
    type: "nodebuffer",
    compression: "DEFLATE",
    compressionOptions: { level: 9 },
  });

  return output;
}

/**
 * Creates Full Bundle ZIP containing /customer and /seller directories.
 */
export async function generateFullBundleZip(
  project: ProjectForZip,
  sellerAsset: SellerAssetForZip
): Promise<Buffer> {
  const zip = new JSZip();
  const cleanTitle = sanitizeFilename(project.title);

  // ==========================================
  // /customer directory
  // ==========================================
  const customerFolder = zip.folder("customer")!;

  const pdfBuffer = await generateProductPdf(project);
  customerFolder.file(`${cleanTitle}.pdf`, pdfBuffer);

  const startHereBuffer = await generateStartHerePdf(
    project.brandName,
    project.title,
    project.accentColor
  );
  customerFolder.file("Start Here.pdf", startHereBuffer);

  const docxBuffer = await generateProductDocx({
    title: project.title,
    brandName: project.brandName,
    sections: project.sections,
  });
  customerFolder.file(`${cleanTitle} - Editable Templates.docx`, docxBuffer);

  if (project.type === "PLACEMENT_GUIDE") {
    const xlsxBuffer = await generateApplicationTrackerXlsx(
      project.brandName,
      project.targetRole
    );
    customerFolder.file("Placement Application Tracker.xlsx", xlsxBuffer);
  }

  // ==========================================
  // /seller directory
  // ==========================================
  const sellerFolder = zip.folder("seller")!;

  // 1. Topmate Listing Copy Markdown
  const titles = JSON.parse(sellerAsset.titleOptions || "[]");
  const faqs = JSON.parse(sellerAsset.faq || "[]");
  const listingMd = `
# Topmate Listing Copy & Marketing Assets

## 3 Title Options (Choose one for your Topmate product page):
${titles.map((t: string, i: number) => `${i + 1}. **${t}**`).join("\n")}

---

## Product Description:
${sellerAsset.description}

---

## What Is Included:
${sellerAsset.whatIncluded}

---

## Who This Is For:
${sellerAsset.whoFor}

## Who This Is NOT For:
${sellerAsset.whoNotFor}

---

## Frequently Asked Questions (FAQ):
${faqs
  .map(
    (f: { question: string; answer: string }, i: number) =>
      `### Q${i + 1}: ${f.question}\n**A**: ${f.answer}`
  )
  .join("\n\n")}
`.trim();
  sellerFolder.file("topmate_listing.md", listingMd);

  // 2. Pricing Guide Markdown
  const pricingMd = `
# Pricing Recommendation Guide

> **IMPORTANT**: The price range below is an **untested estimate** based on current career digital product benchmarks in the Indian creator economy. Adjust according to your audience size, urgency, and promotional bundles.

- **Suggested Range**: ₹${sellerAsset.priceMin} – ₹${sellerAsset.priceMax}
- **Launch Strategy**: Start with an early-bird tier at ₹${sellerAsset.priceMin} for the first 25 buyers to collect testimonials and reviews, then increase to ₹${sellerAsset.priceMax}.
`.trim();
  sellerFolder.file("pricing_guide.md", pricingMd);

  // 3. Topmate 1280x720 Cover PNG
  const coverBuffer = await generateCoverImage(
    project.title,
    project.targetRole,
    project.brandName,
    project.accentColor
  );
  sellerFolder.file("cover_1280x720.png", coverBuffer);

  // 4. Free Sample Preview PDF (~10% content)
  const samplePdfBuffer = await generateProductPdf(project, { isSample: true });
  sellerFolder.file("free_sample_preview.pdf", samplePdfBuffer);

  // 5. Promotional Social Posts Markdown
  const promoPosts = JSON.parse(sellerAsset.promoPosts || "[]");
  const promoMd = `
# Launch Promotional Posts

${promoPosts
  .map(
    (p: { platform: string; content: string }) =>
      `## ${p.platform} Post\n\`\`\`text\n${p.content}\n\`\`\``
  )
  .join("\n\n---\n\n")}
`.trim();
  sellerFolder.file("promotional_posts.md", promoMd);

  const output = await zip.generateAsync({
    type: "nodebuffer",
    compression: "DEFLATE",
    compressionOptions: { level: 9 },
  });

  return output;
}

function sanitizeFilename(title: string): string {
  return title.replace(/[^a-zA-Z0-9_-]/g, "_").replace(/_+/g, "_").slice(0, 50);
}
