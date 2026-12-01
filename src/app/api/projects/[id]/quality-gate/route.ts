import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { evaluateQualityGate } from "@/lib/quality_gate";

export async function GET(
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

    const report = evaluateQualityGate(project.sections);

    // If completely passed, update project status to Ready
    if (!report.isExportBlocked && project.status !== "Ready") {
      await prisma.project.update({
        where: { id: params.id },
        data: { status: "Ready" },
      });
    }

    return NextResponse.json({ success: true, report });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
