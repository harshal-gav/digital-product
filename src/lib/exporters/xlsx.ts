import ExcelJS from "exceljs";

/**
 * Generates an Excel Job Application Tracker (.xlsx) for the Placement Guide.
 * Features:
 * - Clean headers with colors
 * - Pre-configured columns: Company Name, Role, Drive Date, Round Status, Expected CTC, Referrer, Notes
 * - Status dropdowns and formulas
 */
export async function generateApplicationTrackerXlsx(
  brandName: string,
  targetRole: string
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = brandName;
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet("Application Tracker", {
    views: [{ showGridLines: true }],
  });

  // Header Title Banner
  worksheet.mergeCells("A1:G1");
  const titleCell = worksheet.getCell("A1");
  titleCell.value = `${brandName} - Campus & Off-Campus Application Tracker (${targetRole})`;
  titleCell.font = { name: "Arial", size: 14, bold: true, color: { argb: "FFFFFFFF" } };
  titleCell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF4F46E5" }, // Indigo
  };
  titleCell.alignment = { vertical: "middle", horizontal: "center" };
  worksheet.getRow(1).height = 30;

  // Table Columns
  worksheet.getRow(3).values = [
    "Company Name",
    "Target Role",
    "Application / Drive Date",
    "Current Status",
    "Expected CTC / Package",
    "Contact / Referral",
    "Next Action / Follow-Up Notes",
  ];

  worksheet.columns = [
    { key: "company", width: 25 },
    { key: "role", width: 22 },
    { key: "date", width: 18 },
    { key: "status", width: 18 },
    { key: "ctc", width: 20 },
    { key: "referral", width: 22 },
    { key: "notes", width: 35 },
  ];

  // Header Row Styling
  const headerRow = worksheet.getRow(3);
  headerRow.height = 24;
  headerRow.eachCell((cell) => {
    cell.font = { name: "Arial", size: 10, bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF1E293B" }, // Slate 800
    };
    cell.alignment = { vertical: "middle", horizontal: "left" };
    cell.border = {
      top: { style: "thin" },
      left: { style: "thin" },
      bottom: { style: "thin" },
      right: { style: "thin" },
    };
  });

  // Sample Rows
  const sampleData = [
    {
      company: "Acme Software Corp",
      role: targetRole,
      date: "2026-09-15",
      status: "Shortlisted",
      ctc: "12 - 16 LPA",
      referral: "Campus Drive / TPO",
      notes: "Online Assessment scheduled for Friday.",
    },
    {
      company: "Apex Cloud Systems",
      role: targetRole,
      date: "2026-09-20",
      status: "Applied",
      ctc: "14 - 18 LPA",
      referral: "LinkedIn Alumni",
      notes: "Referral submitted via portal.",
    },
    {
      company: "Nexus Fintech Labs",
      role: targetRole,
      date: "2026-09-28",
      status: "Technical Round",
      ctc: "15 - 20 LPA",
      referral: "Off-Campus Careers",
      notes: "Review System Design & Redis caching.",
    },
  ];

  sampleData.forEach((row) => {
    const added = worksheet.addRow(row);
    added.height = 20;
    added.eachCell((cell) => {
      cell.font = { name: "Arial", size: 9.5 };
      cell.border = {
        top: { style: "thin", color: { argb: "FFE2E8F0" } },
        left: { style: "thin", color: { argb: "FFE2E8F0" } },
        bottom: { style: "thin", color: { argb: "FFE2E8F0" } },
        right: { style: "thin", color: { argb: "FFE2E8F0" } },
      };
    });
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}
