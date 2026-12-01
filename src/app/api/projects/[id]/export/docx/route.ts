import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { generateProductDocx } from "@/lib/exporters/docx";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const project = await prisma.project.findUnique({
      where: { id: params.id },
      include: {
        sections: { orderBy: { order: "asc" } },
      },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const docxBuffer = await generateProductDocx({
      title: project.title,
      brandName: project.brandName,
      sections: project.sections,
    });

    return new Response(docxBuffer as any, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${encodeURIComponent(project.title)}.docx"`,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
