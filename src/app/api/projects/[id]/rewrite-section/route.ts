import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { rewriteSectionContent } from "@/lib/gemini";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { sectionId, action } = (await req.json()) as {
      sectionId: string;
      action: "shorter" | "more_detail" | "simpler_english";
    };

    const section = await prisma.projectSection.findUnique({
      where: { id: sectionId },
      include: { project: true },
    });

    if (!section || section.projectId !== params.id) {
      return NextResponse.json(
        { success: false, error: "Section not found" },
        { status: 404 }
      );
    }

    const rewritten = await rewriteSectionContent(
      section.contentMarkdown,
      action,
      section.project.language
    );

    const updated = await prisma.projectSection.update({
      where: { id: sectionId },
      data: {
        contentMarkdown: rewritten,
        status: "unverified", // Rewritten content needs fresh review
      },
    });

    return NextResponse.json({ success: true, section: updated });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
