import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const versions = await prisma.projectVersion.findMany({
      where: { projectId: params.id },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ success: true, versions });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json().catch(() => ({}));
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

    const count = await prisma.projectVersion.count({
      where: { projectId: params.id },
    });

    const snapshot = {
      project: {
        title: project.title,
        status: project.status,
        brandName: project.brandName,
        accentColor: project.accentColor,
        theme: project.theme,
      },
      sections: project.sections.map((s) => ({
        key: s.key,
        title: s.title,
        order: s.order,
        contentMarkdown: s.contentMarkdown,
        status: s.status,
        isCode: s.isCode,
        codeTested: s.codeTested,
      })),
    };

    const version = await prisma.projectVersion.create({
      data: {
        projectId: params.id,
        versionNumber: count + 1,
        description: body.description || `Snapshot v${count + 1}`,
        snapshotJson: JSON.stringify(snapshot),
      },
    });

    return NextResponse.json({ success: true, version });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
