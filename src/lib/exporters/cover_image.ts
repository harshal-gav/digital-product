import { chromium } from "playwright";

/**
 * Generates a crisp 1280x720 Topmate cover card PNG using Playwright.
 */
export async function generateCoverImage(
  title: string,
  targetRole: string,
  brandName: string,
  accentColor: string
): Promise<Buffer> {
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body {
      margin: 0;
      padding: 0;
      width: 1280px;
      height: 720px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      box-sizing: border-box;
      background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 60%, #31104b 100%);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: white;
      padding: 70px 80px;
    }
    .brand {
      font-size: 20px;
      font-weight: 800;
      letter-spacing: 3px;
      text-transform: uppercase;
      color: ${accentColor};
    }
    .main {
      max-width: 950px;
    }
    .badge {
      display: inline-block;
      padding: 8px 18px;
      background: rgba(255, 255, 255, 0.12);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 30px;
      font-size: 16px;
      font-weight: 700;
      letter-spacing: 1px;
      margin-bottom: 24px;
      color: #e2e8f0;
    }
    .title {
      font-size: 54px;
      font-weight: 900;
      line-height: 1.15;
      letter-spacing: -1px;
      text-shadow: 0 4px 20px rgba(0,0,0,0.5);
    }
    .subtitle {
      font-size: 24px;
      color: #94a3b8;
      margin-top: 18px;
      line-height: 1.4;
    }
    .footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid rgba(255, 255, 255, 0.15);
      padding-top: 24px;
      font-size: 16px;
      color: #64748b;
    }
    .tag {
      color: #38bdf8;
      font-weight: 600;
    }
  </style>
</head>
<body>
  <div>
    <div class="brand">${brandName}</div>
  </div>

  <div class="main">
    <div class="badge">TOPMATE EXCLUSIVE KIT</div>
    <div class="title">${title}</div>
    <div class="subtitle">Complete Master Guide • Editable DOCX Templates • Interview Frameworks</div>
  </div>

  <div class="footer">
    <div>Role: <span class="tag">${targetRole}</span></div>
    <div>Includes A4 PDF + Editable DOCX + Practice Sheets</div>
  </div>
</body>
</html>
`;

  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 720 },
    });
    await page.setContent(html, { waitUntil: "networkidle" });
    const screenshotBuffer = await page.screenshot({ type: "png" });
    return Buffer.from(screenshotBuffer);
  } finally {
    await browser.close();
  }
}
