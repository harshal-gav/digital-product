import { Document, Packer, Paragraph, TextRun, HeadingLevel } from "docx";

interface ProjectForDocx {
  title: string;
  brandName: string;
  sections: Array<{
    title: string;
    contentMarkdown: string;
  }>;
}

/**
 * Generates an ATS-friendly editable DOCX document using the docx library.
 * Strict rules:
 * - Single column layout
 * - Selectable text
 * - Standard headings (Heading 1, Heading 2)
 * - Zero text inside images or floating tables
 */
export async function generateProductDocx(project: ProjectForDocx): Promise<Buffer> {
  const docParagraphs: Paragraph[] = [];

  // Title Paragraph
  docParagraphs.push(
    new Paragraph({
      text: project.title,
      heading: HeadingLevel.TITLE,
      spacing: { after: 200 },
    })
  );

  docParagraphs.push(
    new Paragraph({
      children: [
        new TextRun({
          text: `Provided by ${project.brandName} • Editable ATS-Friendly Format`,
          italics: true,
          color: "64748B",
          size: 20,
        }),
      ],
      spacing: { after: 400 },
    })
  );

  for (const sec of project.sections) {
    // Section Heading
    docParagraphs.push(
      new Paragraph({
        text: sec.title,
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 300, after: 150 },
      })
    );

    // Parse Markdown lines into docx paragraphs
    const lines = sec.contentMarkdown.split("\n");
    for (const line of lines) {
      const trimmed = line.trim();

      if (!trimmed) continue;

      if (trimmed.startsWith("## ")) {
        docParagraphs.push(
          new Paragraph({
            text: trimmed.slice(3),
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 200, after: 100 },
          })
        );
      } else if (trimmed.startsWith("### ")) {
        docParagraphs.push(
          new Paragraph({
            text: trimmed.slice(4),
            heading: HeadingLevel.HEADING_3,
            spacing: { before: 150, after: 80 },
          })
        );
      } else if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
        docParagraphs.push(
          new Paragraph({
            children: [new TextRun(trimmed.slice(2))],
            bullet: { level: 0 },
            spacing: { after: 60 },
          })
        );
      } else if (trimmed.startsWith("> ")) {
        docParagraphs.push(
          new Paragraph({
            children: [
              new TextRun({
                text: trimmed.slice(2),
                italics: true,
                color: "475569",
              }),
            ],
            spacing: { before: 100, after: 100 },
          })
        );
      } else if (!trimmed.startsWith("```")) {
        docParagraphs.push(
          new Paragraph({
            children: [new TextRun(trimmed)],
            spacing: { after: 120 },
          })
        );
      }
    }
  }

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: docParagraphs,
      },
    ],
  });

  return await Packer.toBuffer(doc);
}
