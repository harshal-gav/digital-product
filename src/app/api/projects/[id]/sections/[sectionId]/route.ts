import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string; sectionId: string } }
) {
  try {
    const body = await req.json();

    const updated = await prisma.projectSection.update({
      where: { id: params.sectionId },
      data: {
        ...(body.contentMarkdown !== undefined && {
          contentMarkdown: body.contentMarkdown,
        }),
        ...(body.title !== undefined && { title: body.title }),
        ...(body.status !== undefined && { status: body.status }),
        ...(body.isCode !== undefined && { isCode: body.isCode }),
        ...(body.codeTested !== undefined && { codeTested: body.codeTested }),
        ...(body.reviewFlags !== undefined && { reviewFlags: body.reviewFlags }),
      },
    });

    // Touch project updatedAt
    await prisma.project.update({
      where: { id: params.id },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json({ success: true, section: updated });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
