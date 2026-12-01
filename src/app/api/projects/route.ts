import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { NewProductInputSchema } from "@/lib/types";

export async function GET() {
  try {
    const projects = await prisma.project.findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        sections: {
          select: {
            id: true,
            status: true,
            isCode: true,
            codeTested: true,
          },
        },
      },
    });

    const formatted = projects.map((p) => {
      const totalSections = p.sections.length;
      const reviewedSections = p.sections.filter((s) => s.status === "reviewed").length;
      return {
        id: p.id,
        title: p.title,
        type: p.type,
        targetRole: p.targetRole,
        experienceLevel: p.experienceLevel,
        industry: p.industry,
        skills: p.skills,
        language: p.language,
        brandName: p.brandName,
        accentColor: p.accentColor,
        theme: p.theme,
        status: p.status,
        totalSections,
        reviewedSections,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      };
    });

    return NextResponse.json({ success: true, projects: formatted });
  } catch (error: any) {
    console.error("[GET /api/projects error]", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch projects" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validated = NewProductInputSchema.parse(body);

    const project = await prisma.project.create({
      data: {
        title: `${validated.targetRole} ${
          validated.type === "INTERVIEW_PREP"
            ? "Interview Prep Kit"
            : validated.type === "RESUME_KIT"
            ? "ATS Resume Kit"
            : "Placement Guide"
        }`,
        type: validated.type,
        targetRole: validated.targetRole,
        experienceLevel: validated.experienceLevel,
        industry: validated.industry,
        skills: validated.skills,
        language: validated.language,
        notes: validated.notes,
        brandName: validated.brandName,
        accentColor: validated.accentColor,
        theme: validated.theme,
        status: "Draft",
      },
    });

    return NextResponse.json({ success: true, project });
  } catch (error: any) {
    console.error("[POST /api/projects error]", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create project" },
      { status: 400 }
    );
  }
}
