import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { evaluateQualityGate } from "@/lib/quality_gate";
import { generateFullBundleZip } from "@/lib/exporters/zip";
import { generateSellerAssets } from "@/lib/gemini";
import { NewProductInput } from "@/lib/types";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const project = await prisma.project.findUnique({
      where: { id: params.id },
      include: {
        sections: { orderBy: { order: "asc" } },
        sellerAsset: true,
      },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // STRICT QUALITY GATE CHECK
    const report = evaluateQualityGate(project.sections);
    if (report.isExportBlocked) {
      return NextResponse.json(
        {
          success: false,
          error: "Export blocked by Quality Gate. Unreviewed sections or unverified tokens remain.",
          report,
        },
        { status: 403 }
      );
    }

    // Ensure seller asset exists
    let sellerAsset = project.sellerAsset;
    if (!sellerAsset) {
      const input: NewProductInput = {
        type: project.type as any,
        targetRole: project.targetRole,
        experienceLevel: project.experienceLevel as any,
        industry: project.industry,
        skills: project.skills,
        language: project.language,
        notes: project.notes,
        brandName: project.brandName,
        accentColor: project.accentColor,
        theme: project.theme as any,
        practiceQuestionsCount: 50,
        studyPlanDays: "14",
        targetBranch: "Computer Science",
        graduationYear: "2026",
      };
      const generated = await generateSellerAssets(input);
      sellerAsset = await prisma.sellerAsset.create({
        data: {
          projectId: project.id,
          titleOptions: JSON.stringify(generated.titleOptions),
          description: generated.description,
          whatIncluded: generated.whatIncluded,
          whoFor: generated.whoFor,
          whoNotFor: generated.whoNotFor,
          faq: JSON.stringify(generated.faq),
          priceMin: generated.priceMin,
          priceMax: generated.priceMax,
          promoPosts: JSON.stringify(generated.promoPosts),
        },
      });
    }

    const zipBuffer = await generateFullBundleZip(
      {
        id: project.id,
        title: project.title,
        type: project.type,
        targetRole: project.targetRole,
        experienceLevel: project.experienceLevel,
        industry: project.industry,
        skills: project.skills,
        brandName: project.brandName,
        accentColor: project.accentColor,
        theme: project.theme as any,
        sections: project.sections,
      },
      sellerAsset
    );

    return new Response(zipBuffer as any, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${encodeURIComponent(project.title)}_Complete_Bundle.zip"`,
      },
    });
  } catch (error: any) {
    console.error("[Full ZIP export error]", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
