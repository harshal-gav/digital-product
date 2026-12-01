import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { runReviewPass } from "@/lib/gemini";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const project = await prisma.project.findUnique({
      where: { id: params.id },
      include: {
        sections: {
          orderBy: { order: "asc" },
        },
      },
    });

    if (!project) {
      return NextResponse.json(
        { success: false, error: "Project not found" },
        { status: 404 }
      );
    }

    const reviewResult = await runReviewPass(
      project.sections.map((s) => ({
        key: s.key,
        title: s.title,
        contentMarkdown: s.contentMarkdown,
      })),
      project.language
    );

    // Attach review flags to sections
    for (const section of project.sections) {
      const sectionFlags = reviewResult.flags.filter(
        (f) => f.sectionKey === section.key
      );
      await prisma.projectSection.update({
        where: { id: section.id },
        data: {
          reviewFlags:
            sectionFlags.length > 0 ? JSON.stringify(sectionFlags) : null,
        },
      });
    }

    // Update project status if review completed
    await prisma.project.update({
      where: { id: params.id },
      data: {
        status: reviewResult.isExportReady ? "Needs review" : "Draft",
      },
    });

    return NextResponse.json({ success: true, report: reviewResult });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
