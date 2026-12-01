import { z } from "zod";

// ============================================================================
// Enums & Literals
// ============================================================================
export const ProductTypeEnum = z.enum([
  "RESUME_KIT",
  "INTERVIEW_PREP",
  "PLACEMENT_GUIDE",
]);
export type ProductType = z.infer<typeof ProductTypeEnum>;

export const ExperienceLevelEnum = z.enum(["fresher", "1-3 years", "3-6 years"]);
export type ExperienceLevel = z.infer<typeof ExperienceLevelEnum>;

export const ProjectStatusEnum = z.enum(["Draft", "Needs review", "Ready"]);
export type ProjectStatus = z.infer<typeof ProjectStatusEnum>;

export const SectionStatusEnum = z.enum(["unverified", "reviewed"]);
export type SectionStatus = z.infer<typeof SectionStatusEnum>;

// ============================================================================
// New Product Wizard Form Schema
// ============================================================================
export const NewProductInputSchema = z.object({
  type: ProductTypeEnum,
  targetRole: z.string().min(2, "Target role is required"),
  experienceLevel: ExperienceLevelEnum.default("fresher"),
  industry: z.string().min(2, "Industry is required"),
  skills: z.string().min(2, "At least one skill is required"),
  language: z.string().default("Simple Indian English"),
  notes: z.string().default(""),
  brandName: z.string().min(1, "Brand name is required").default("CareerPro"),
  accentColor: z.string().regex(/^#([0-9a-fA-F]{3}){1,2}$/, "Invalid hex color").default("#4f46e5"),
  theme: z.enum(["modern", "executive", "tech"]).default("modern"),

  // Type-specific inputs
  // Interview Prep:
  practiceQuestionsCount: z.number().int().min(20).max(100).default(50).optional(),
  studyPlanDays: z.enum(["7", "14", "30"]).default("14").optional(),

  // Placement Guide:
  targetBranch: z.string().optional().default("Computer Science / IT"),
  graduationYear: z.string().optional().default("2026"),
});

export type NewProductInput = z.infer<typeof NewProductInputSchema>;

// ============================================================================
// Outline Schema
// ============================================================================
export const OutlineSectionItemSchema = z.object({
  key: z.string().min(1),
  title: z.string().min(1),
  description: z.string(),
  isCode: z.boolean().default(false),
  estimatedItemsCount: z.number().optional(),
});

export const ProductOutlineSchema = z.object({
  title: z.string().min(1),
  overview: z.string(),
  sections: z.array(OutlineSectionItemSchema).min(3),
});

export type OutlineSectionItem = z.infer<typeof OutlineSectionItemSchema>;
export type ProductOutline = z.infer<typeof ProductOutlineSchema>;

// ============================================================================
// Section Generation & Review Schemas
// ============================================================================
export const GeneratedSectionOutputSchema = z.object({
  key: z.string(),
  title: z.string(),
  contentMarkdown: z.string().min(10),
  isCode: z.boolean().default(false),
  structuredData: z.record(z.string(), z.any()).optional(),
  detectedPlaceholders: z.array(z.string()).optional(),
  qualityFlags: z.array(z.string()).optional(),
});

export type GeneratedSectionOutput = z.infer<typeof GeneratedSectionOutputSchema>;

export const ReviewPassOutputSchema = z.object({
  flags: z.array(
    z.object({
      sectionKey: z.string(),
      severity: z.enum(["critical", "warning", "info"]),
      message: z.string(),
      suggestion: z.string().optional(),
    })
  ),
  overallAssessment: z.string(),
  isExportReady: z.boolean(),
});

export type ReviewPassOutput = z.infer<typeof ReviewPassOutputSchema>;

// ============================================================================
// Seller Assets Schema
// ============================================================================
export const SellerAssetSchema = z.object({
  titleOptions: z.array(z.string()).length(3),
  description: z.string().min(20),
  whatIncluded: z.string().min(20),
  whoFor: z.string().min(10),
  whoNotFor: z.string().min(10),
  faq: z.array(
    z.object({
      question: z.string(),
      answer: z.string(),
    })
  ).min(3),
  priceMin: z.number().int().positive().default(299),
  priceMax: z.number().int().positive().default(999),
  promoPosts: z.array(
    z.object({
      platform: z.enum(["LinkedIn", "Twitter/X", "Community/WhatsApp"]),
      content: z.string(),
    })
  ).length(3),
});

export type SellerAssetData = z.infer<typeof SellerAssetSchema>;

// ============================================================================
// Quality Gate Check Result
// ============================================================================
export interface QualityGateCheckItem {
  id: string;
  name: string;
  passed: boolean;
  severity: "error" | "warning";
  details: string;
  count?: number;
}

export interface QualityGateReport {
  isExportBlocked: boolean;
  totalSections: number;
  reviewedSections: number;
  unverifiedCount: number;
  unresolvedVerifyTokens: number;
  unresolvedPlaceholderTokens: number;
  untestedCodeSections: number;
  items: QualityGateCheckItem[];
}
