import { describe, it, expect } from "vitest";
import {
  NewProductInputSchema,
  ProductOutlineSchema,
  GeneratedSectionOutputSchema,
  SellerAssetSchema,
} from "@/lib/types";
import { evaluateQualityGate } from "@/lib/quality_gate";
import { generateCustomerZip, generateFullBundleZip } from "@/lib/exporters/zip";
import JSZip from "jszip";

describe("KitForge Schema Validation", () => {
  it("validates New Product Input schema correctly", () => {
    const valid = NewProductInputSchema.parse({
      type: "INTERVIEW_PREP",
      targetRole: "Staff Backend Engineer",
      experienceLevel: "3-6 years",
      industry: "Fintech",
      skills: "Go, Kubernetes, Kafka, Distributed Systems",
      language: "Simple Indian English",
      brandName: "CareerForge",
      accentColor: "#4f46e5",
      theme: "modern",
      practiceQuestionsCount: 50,
      studyPlanDays: "14",
    });
    expect(valid.targetRole).toBe("Staff Backend Engineer");
    expect(valid.practiceQuestionsCount).toBe(50);
  });

  it("rejects invalid form input when required fields are missing", () => {
    expect(() =>
      NewProductInputSchema.parse({
        type: "INTERVIEW_PREP",
        targetRole: "", // Empty role
        industry: "Tech",
        skills: "Python",
      })
    ).toThrow();
  });

  it("validates Product Outline schema with required sections", () => {
    const validOutline = ProductOutlineSchema.parse({
      title: "Senior SRE Interview Kit",
      overview: "Comprehensive preparation guide",
      sections: [
        { key: "role_overview", title: "Overview", description: "Role context", isCode: false },
        { key: "technical_questions", title: "Practice Questions", description: "50 questions", isCode: true },
        { key: "star_frameworks", title: "STAR Answers", description: "10 frameworks", isCode: false },
      ],
    });
    expect(validOutline.sections.length).toBe(3);
  });

  it("validates Generated Section schema", () => {
    const validSection = GeneratedSectionOutputSchema.parse({
      key: "core_tech",
      title: "Core Technical Questions",
      contentMarkdown: "# Core Technical\n\n### Practice Question 1\nHow does Redis handle persistence?",
      isCode: true,
    });
    expect(validSection.isCode).toBe(true);
  });
});

describe("KitForge Quality Gate Verification", () => {
  it("blocks export if any section is marked as unverified", () => {
    const sections = [
      {
        id: "1",
        key: "sec_1",
        title: "Overview",
        contentMarkdown: "# Overview\nRole breakdown for engineers.",
        status: "reviewed",
        isCode: false,
        codeTested: false,
      },
      {
        id: "2",
        key: "sec_2",
        title: "Practice Questions",
        contentMarkdown: "# Questions\nPractice question content.",
        status: "unverified", // Unverified!
        isCode: true,
        codeTested: false,
      },
    ];

    const report = evaluateQualityGate(sections);
    expect(report.isExportBlocked).toBe(true);
    expect(report.unverifiedCount).toBe(1);
    expect(report.items.find((i) => i.id === "all_sections_reviewed")?.passed).toBe(false);
  });

  it("blocks export if any [VERIFY] token remains in content", () => {
    const sections = [
      {
        id: "1",
        key: "sec_1",
        title: "Overview",
        contentMarkdown: "# Overview\nGoogle requires [VERIFY] for round 3 hiring committee approval.",
        status: "reviewed",
        isCode: false,
        codeTested: true,
      },
    ];

    const report = evaluateQualityGate(sections);
    expect(report.isExportBlocked).toBe(true);
    expect(report.unresolvedVerifyTokens).toBe(1);
    expect(report.items.find((i) => i.id === "no_verify_tokens")?.passed).toBe(false);
  });

  it("blocks export if generic [PLACEHOLDER] tokens remain", () => {
    const sections = [
      {
        id: "1",
        key: "sec_1",
        title: "Overview",
        contentMarkdown: "# Overview\nThe hiring manager is [PLACEHOLDER].",
        status: "reviewed",
        isCode: false,
        codeTested: true,
      },
    ];

    const report = evaluateQualityGate(sections);
    expect(report.isExportBlocked).toBe(true);
    expect(report.unresolvedPlaceholderTokens).toBe(1);
  });

  it("allows export when template tokens are in allowlist ([metric], [tool], [company], [X%])", () => {
    const sections = [
      {
        id: "1",
        key: "sec_1",
        title: "Bullet Formulas",
        contentMarkdown: "Refactored [project_name] using [tool], reducing latency by [metric]% at [company].",
        status: "reviewed",
        isCode: false,
        codeTested: true,
      },
    ];

    const report = evaluateQualityGate(sections);
    expect(report.isExportBlocked).toBe(false);
    expect(report.unresolvedPlaceholderTokens).toBe(0);
    expect(report.unresolvedVerifyTokens).toBe(0);
  });
});

describe("KitForge Exporter Isolation & Packaging", () => {
  const dummyProject = {
    id: "test-proj-1",
    title: "Full Stack Interview Kit",
    type: "INTERVIEW_PREP",
    targetRole: "Full Stack Engineer",
    experienceLevel: "1-3 years",
    industry: "SaaS",
    skills: "React, Node.js",
    brandName: "CareerPro",
    accentColor: "#4f46e5",
    theme: "modern" as const,
    sections: [
      {
        title: "1. Overview",
        contentMarkdown: "# Overview\n\nRole guide and practice roadmap.",
        order: 0,
      },
    ],
  };

  it("strictly excludes /seller files and internal notes from the Customer ZIP", async () => {
    const customerZipBuffer = await generateCustomerZip(dummyProject);
    const unzipped = await JSZip.loadAsync(customerZipBuffer);
    const fileNames = Object.keys(unzipped.files);

    // Must NOT contain seller directory or seller files
    expect(fileNames.some((f) => f.startsWith("seller/"))).toBe(false);
    expect(fileNames.some((f) => f.includes("topmate_listing"))).toBe(false);
    expect(fileNames.some((f) => f.includes("pricing_guide"))).toBe(false);
    expect(fileNames.some((f) => f.includes("promo"))).toBe(false);

    // Must contain customer essentials
    expect(fileNames.some((f) => f.endsWith(".pdf"))).toBe(true);
    expect(fileNames.includes("Start Here.pdf")).toBe(true);
    expect(fileNames.some((f) => f.endsWith(".docx"))).toBe(true);
  });

  it("packages both /customer and /seller files cleanly in the Full Bundle ZIP", async () => {
    const sellerAsset = {
      titleOptions: JSON.stringify(["Title 1", "Title 2", "Title 3"]),
      description: "Great kit for engineers",
      whatIncluded: "PDF and DOCX",
      whoFor: "Engineers",
      whoNotFor: "Shortcuts",
      faq: JSON.stringify([{ question: "Q1", answer: "A1" }]),
      priceMin: 399,
      priceMax: 999,
      promoPosts: JSON.stringify([{ platform: "LinkedIn", content: "Post 1" }]),
    };

    const fullZipBuffer = await generateFullBundleZip(dummyProject, sellerAsset);
    const unzipped = await JSZip.loadAsync(fullZipBuffer);
    const fileNames = Object.keys(unzipped.files);

    // Must contain both /customer and /seller
    expect(fileNames.some((f) => f.startsWith("customer/"))).toBe(true);
    expect(fileNames.some((f) => f.startsWith("seller/"))).toBe(true);

    // Verify individual seller assets
    expect(fileNames.includes("seller/topmate_listing.md")).toBe(true);
    expect(fileNames.includes("seller/pricing_guide.md")).toBe(true);
    expect(fileNames.includes("seller/cover_1280x720.png")).toBe(true);
    expect(fileNames.includes("seller/free_sample_preview.pdf")).toBe(true);
    expect(fileNames.includes("seller/promotional_posts.md")).toBe(true);
  });

  it("packages Placement Application Tracker.xlsx for Placement Guide projects", async () => {
    const placementProject = {
      ...dummyProject,
      id: "placement-proj-1",
      title: "Campus to Corporate Placement Guide",
      type: "PLACEMENT_GUIDE",
    };

    const customerZipBuffer = await generateCustomerZip(placementProject);
    const unzipped = await JSZip.loadAsync(customerZipBuffer);
    const fileNames = Object.keys(unzipped.files);

    expect(fileNames.includes("Placement Application Tracker.xlsx")).toBe(true);
  });

  it("packages editable DOCX and PDF for AI Resume Kit", async () => {
    const resumeProject = {
      ...dummyProject,
      id: "resume-proj-1",
      title: "Senior Full Stack ATS Resume Kit",
      type: "RESUME_KIT",
    };

    const customerZipBuffer = await generateCustomerZip(resumeProject);
    const unzipped = await JSZip.loadAsync(customerZipBuffer);
    const fileNames = Object.keys(unzipped.files);

    expect(fileNames.some((f) => f.endsWith(".docx"))).toBe(true);
    expect(fileNames.some((f) => f.endsWith(".pdf"))).toBe(true);
  });
});

describe("KitForge Retry and Resume Resilience", () => {
  it("retries invalid output up to 2 times and succeeds when valid output is provided", async () => {
    let attempts = 0;
    const mockGeneratorWithRetry = async () => {
      attempts++;
      if (attempts < 3) {
        // Return invalid schema
        return { key: "invalid" };
      }
      return {
        key: "valid_section",
        title: "Valid Title",
        contentMarkdown: "# Valid content markdown here",
        isCode: false,
      };
    };

    let result: any = null;
    let error: any = null;

    for (let i = 0; i <= 2; i++) {
      try {
        const raw = await mockGeneratorWithRetry();
        result = GeneratedSectionOutputSchema.parse(raw);
        break;
      } catch (err) {
        error = err;
      }
    }

    expect(attempts).toBe(3);
    expect(result).not.toBeNull();
    expect(result.key).toBe("valid_section");
  });

  it("identifies unfinished sections and resumes without regenerating finished ones", () => {
    const existingDbSections = [
      { id: "s1", key: "sec_1", title: "Overview", contentMarkdown: "# Full overview markdown content" },
      { id: "s2", key: "sec_2", title: "Practice Questions", contentMarkdown: "# Full practice questions markdown content" },
      { id: "s3", key: "sec_3", title: "STAR Answers", contentMarkdown: "" }, // Unfinished!
      { id: "s4", key: "sec_4", title: "Study Plan", contentMarkdown: "" }, // Unfinished!
    ];

    // Determine completed keys
    const completedKeys = existingDbSections
      .filter((s) => s.contentMarkdown && s.contentMarkdown.length > 20)
      .map((s) => s.key);

    expect(completedKeys).toEqual(["sec_1", "sec_2"]);

    // Next section to generate is index 2 (s3)
    const nextIndex = existingDbSections.findIndex((s) => !completedKeys.includes(s.key));
    expect(nextIndex).toBe(2);
    expect(existingDbSections[nextIndex].id).toBe("s3");

    // Sections remaining to generate
    const remainingSections = existingDbSections.filter((s) => !completedKeys.includes(s.key));
    expect(remainingSections.length).toBe(2);
    expect(remainingSections.map((s) => s.id)).toEqual(["s3", "s4"]);
  });
});
