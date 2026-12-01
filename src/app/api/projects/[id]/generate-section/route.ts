import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { generateSectionContent } from "@/lib/gemini";
import { NewProductInput } from "@/lib/types";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { sectionId, description } = (await req.json()) as {
      sectionId: string;
      description?: string;
    };

    const project = await prisma.project.findUnique({
      where: { id: params.id },
      include: { sections: true },
    });

    if (!project) {
      return NextResponse.json(
        { success: false, error: "Project not found" },
        { status: 404 }
      );
    }

    const section = project.sections.find((s) => s.id === sectionId);
    if (!section) {
      return NextResponse.json(
        { success: false, error: "Section not found" },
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

    // Summarize finished sections for AI context
    const completedSummaries = project.sections
      .filter((s) => s.id !== sectionId && s.contentMarkdown.length > 50)
      .map((s) => `[${s.key}] ${s.title}`)
      .join(", ");

    const output = await generateSectionContent(
      section.key,
      section.title,
      description || section.title,
      input,
      completedSummaries
    );

    // Save immediately to DB
    const updated = await prisma.projectSection.update({
      where: { id: section.id },
      data: {
        contentMarkdown: output.contentMarkdown,
        isCode: output.isCode ?? section.isCode,
        status: "unverified", // Starts unverified per Quality Gate rules
      },
    });

    return NextResponse.json({ success: true, section: updated });
  } catch (error: any) {
    console.error("[generate-section error]", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
