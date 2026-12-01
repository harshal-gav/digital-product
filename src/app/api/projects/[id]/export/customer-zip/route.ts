import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { evaluateQualityGate } from "@/lib/quality_gate";
import { generateCustomerZip } from "@/lib/exporters/zip";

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

    const zipBuffer = await generateCustomerZip({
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
    });

    return new Response(zipBuffer as any, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${encodeURIComponent(project.title)}_Customer_Topmate.zip"`,
      },
    });
  } catch (error: any) {
    console.error("[Customer ZIP export error]", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
