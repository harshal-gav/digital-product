import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { generateProductOutline } from "@/lib/gemini";
import { NewProductInput } from "@/lib/types";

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

    const body = await req.json().catch(() => ({}));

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
      practiceQuestionsCount: body.practiceQuestionsCount || 50,
      studyPlanDays: body.studyPlanDays || "14",
      targetBranch: body.targetBranch || "Computer Science",
      graduationYear: body.graduationYear || "2026",
    };

    const outline = await generateProductOutline(input);

    return NextResponse.json({ success: true, outline });
  } catch (error: any) {
    console.error("[generate outline error]", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
