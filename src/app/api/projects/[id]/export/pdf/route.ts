import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { generateProductPdf } from "@/lib/exporters/pdf";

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

    const pdfBuffer = await generateProductPdf({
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
    });

    return new Response(pdfBuffer as any, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${encodeURIComponent(project.title)}.pdf"`,
      },
    });
  } catch (error: any) {
    console.error("[Export PDF error]", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
