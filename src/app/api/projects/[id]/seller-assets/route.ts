import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { generateSellerAssets } from "@/lib/gemini";
import { NewProductInput } from "@/lib/types";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const asset = await prisma.sellerAsset.findUnique({
      where: { projectId: params.id },
    });
    return NextResponse.json({ success: true, asset });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const project = await prisma.project.findUnique({
      where: { id: params.id },
    });

    if (!project) {
      return NextResponse.json(
        { success: false, error: "Project not found" },
        { status: 404 }
      );
    }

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

    const asset = await prisma.sellerAsset.upsert({
      where: { projectId: params.id },
      create: {
        projectId: params.id,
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
      update: {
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

    return NextResponse.json({ success: true, asset });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
