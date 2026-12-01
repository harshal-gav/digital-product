import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { OutlineSectionItem } from "@/lib/types";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { sections, title } = (await req.json()) as {
      sections: OutlineSectionItem[];
      title?: string;
    };

    if (!sections || !Array.isArray(sections)) {
      return NextResponse.json(
        { success: false, error: "Sections array required" },
        { status: 400 }
      );
    }

    // Update title if provided
    if (title) {
      await prisma.project.update({
        where: { id: params.id },
        data: { title },
      });
    }

    // Delete existing sections to initialize approved outline
    await prisma.projectSection.deleteMany({
      where: { projectId: params.id },
    });

    // Bulk create sections with empty or placeholder content
    const created = await Promise.all(
      sections.map((sec, idx) =>
        prisma.projectSection.create({
          data: {
            projectId: params.id,
            key: sec.key,
            title: sec.title,
            order: idx,
            contentMarkdown: "",
            status: "unverified",
            isCode: sec.isCode || false,
            codeTested: false,
          },
        })
      )
    );

    return NextResponse.json({ success: true, sections: created });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
