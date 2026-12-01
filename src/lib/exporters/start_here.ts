import { chromium } from "playwright";

/**
 * Generates the customer "Start Here.pdf" onboarding guide.
 */
export async function generateStartHerePdf(
  brandName: string,
  title: string,
  accentColor: string
): Promise<Buffer> {
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Start Here - Onboarding Guide</title>
  <style>
    @page { size: A4; margin: 20mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a; line-height: 1.6; }
    .header { border-bottom: 2px solid ${accentColor}; padding-bottom: 5mm; margin-bottom: 8mm; }
    .brand { font-size: 11pt; font-weight: 800; color: ${accentColor}; text-transform: uppercase; letter-spacing: 1.5px; }
    .title { font-size: 22pt; font-weight: 900; margin-top: 2mm; margin-bottom: 1mm; }
    .subtitle { font-size: 11pt; color: #475569; }
    .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 4mm; padding: 5mm; margin-bottom: 5mm; }
    .step-number { display: inline-block; width: 6mm; height: 6mm; border-radius: 50%; background: ${accentColor}; color: white; text-align: center; line-height: 6mm; font-size: 9pt; font-weight: bold; margin-right: 2mm; }
    h3 { font-size: 12pt; font-weight: 700; margin-top: 0; }
    p { font-size: 9.5pt; color: #334155; margin: 1.5mm 0; }
    ul { font-size: 9.5pt; color: #334155; padding-left: 5mm; margin: 2mm 0; }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">${brandName}</div>
    <div class="title">Start Here: How to Get Maximum Results</div>
    <div class="subtitle">Quick-start instructions for your new digital career toolkit: <strong>${title}</strong></div>
  </div>

  <div class="card">
    <h3><span class="step-number">1</span> Explore Your Package Contents</h3>
    <p>Your download contains both presentation and editable files:</p>
    <ul>
      <li><strong>Master PDF Guide</strong>: Complete, comprehensive guide formatted for reading, revision, and printing.</li>
      <li><strong>Editable DOCX / Excel Files</strong>: Use these templates directly to customize practice checklists and formulas with your own metrics.</li>
    </ul>
  </div>

  <div class="card">
    <h3><span class="step-number">2</span> How to Replace Template Tokens</h3>
    <p>Throughout the templates, you will find bracketed placeholders such as <code>[metric]</code>, <code>[tool]</code>, <code>[company]</code>, and <code>[X%]</code>.</p>
    <p>Replace each placeholder with your actual quantified achievements (e.g., replace <em>"reduced latency by [metric]%"</em> with <em>"reduced latency by 35%"</em>).</p>
  </div>

  <div class="card">
    <h3><span class="step-number">3</span> Recommended 14-Day Preparation Routine</h3>
    <ul>
      <li><strong>Days 1-4</strong>: Complete the diagnostic assessment and technical practice questions.</li>
      <li><strong>Days 5-8</strong>: Rehearse the STAR behavioral answers aloud using the structured templates.</li>
      <li><strong>Days 9-12</strong>: Adapt the ATS resume bullets and cold outreach templates to target roles.</li>
      <li><strong>Final 48 Hours</strong>: Review the one-page revision cheat sheet.</li>
    </ul>
  </div>

  <div style="margin-top: 10mm; border-top: 1px solid #e2e8f0; padding-top: 4mm; font-size: 8.5pt; color: #94a3b8; display: flex; justify-content: space-between;">
    <span>Customer Success & Support: ${brandName}</span>
    <span>Best of luck with your preparation!</span>
  </div>
</body>
</html>
`;

  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle" });
    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "15mm", bottom: "15mm", left: "15mm", right: "15mm" },
    });
    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close();
  }
}
