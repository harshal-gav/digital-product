import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(
  req: Request,
  { params }: { params: { id: string; versionId: string } }
) {
  try {
    const version = await prisma.projectVersion.findUnique({
      where: { id: params.versionId },
    });

    if (!version || version.projectId !== params.id) {
      return NextResponse.json(
        { success: false, error: "Version not found" },
        { status: 404 }
      );
    }

    const snapshot = JSON.parse(version.snapshotJson);

    // Delete existing sections and recreate from snapshot
    await prisma.projectSection.deleteMany({
      where: { projectId: params.id },
    });

    await Promise.all(
      snapshot.sections.map((sec: any) =>
        prisma.projectSection.create({
          data: {
            projectId: params.id,
            key: sec.key,
            title: sec.title,
            order: sec.order,
            contentMarkdown: sec.contentMarkdown,
            status: sec.status || "unverified",
            isCode: sec.isCode || false,
            codeTested: sec.codeTested || false,
          },
        })
      )
    );

    // Restore project attributes if available
    if (snapshot.project) {
      await prisma.project.update({
        where: { id: params.id },
        data: {
          title: snapshot.project.title,
          brandName: snapshot.project.brandName,
          accentColor: snapshot.project.accentColor,
          theme: snapshot.project.theme,
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: `Restored to version ${version.versionNumber}`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
