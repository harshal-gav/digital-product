import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const original = await prisma.project.findUnique({
      where: { id: params.id },
      include: {
        sections: {
          orderBy: { order: "asc" },
        },
      },
    });

    if (!original) {
      return NextResponse.json(
        { success: false, error: "Original project not found" },
        { status: 404 }
      );
    }

    const duplicated = await prisma.project.create({
      data: {
        title: `Copy of ${original.title}`,
        type: original.type,
        targetRole: original.targetRole,
        experienceLevel: original.experienceLevel,
        industry: original.industry,
        skills: original.skills,
        language: original.language,
        notes: original.notes,
        brandName: original.brandName,
        accentColor: original.accentColor,
        theme: original.theme,
        status: "Draft",
        sections: {
          create: original.sections.map((s) => ({
            key: s.key,
            title: s.title,
            order: s.order,
            contentMarkdown: s.contentMarkdown,
            contentJson: s.contentJson,
            status: "unverified", // Duplicates start unverified
            reviewFlags: s.reviewFlags,
            isCode: s.isCode,
            codeTested: false,
          })),
        },
      },
    });

    return NextResponse.json({ success: true, project: duplicated });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
