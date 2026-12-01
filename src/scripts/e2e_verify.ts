import { chromium } from "playwright";
import fs from "fs";
import path from "path";
import JSZip from "jszip";

async function runEndToEndVerification() {
  console.log("🚀 Starting KitForge End-to-End Headless Browser & File Verification...");

  const screenshotsDir = path.resolve(process.cwd(), "test-artifacts");
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }

  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });

  const page = await context.newPage();

  try {
    // =========================================================================
    // 1. DASHBOARD VERIFICATION
    // =========================================================================
    console.log("➡️ [1/5] Visiting Dashboard (http://127.0.0.1:3000)...");
    await page.goto("http://127.0.0.1:3000", { waitUntil: "networkidle" });

    const dashboardTitle = await page.textContent("h1");
    console.log(`   Dashboard Header: "${dashboardTitle?.trim()}"`);
    await page.screenshot({ path: path.join(screenshotsDir, "1-dashboard.png") });

    // =========================================================================
    // 2. NEW PRODUCT WIZARD FLOW
    // =========================================================================
    console.log("➡️ [2/5] Navigating to New Product Wizard (/new)...");
    await page.goto("http://127.0.0.1:3000/new", { waitUntil: "networkidle" });
    await page.screenshot({ path: path.join(screenshotsDir, "2-wizard-step1.png") });

    // Select Interview Prep Kit
    console.log("   Selecting Interview Prep Kit...");
    await page.click('text="Select Interview Prep Kit"');
    await page.waitForTimeout(500);

    // Fill in Details in Step 2
    console.log("   Filling in Role Context & Tech Stack...");
    await page.fill('input[placeholder*="Senior Frontend Engineer"]', "Principal Cloud Architect");
    await page.selectOption("select", "3-6 years");
    await page.fill('input[placeholder*="Fintech"]', "Enterprise Distributed Systems");
    await page.fill('input[placeholder*="TypeScript, React"]', "Go, Kubernetes, AWS, Kafka, Terraform, System Design");

    await page.screenshot({ path: path.join(screenshotsDir, "3-wizard-step2.png") });

    // Generate Outline
    console.log("   Generating AI Outline...");
    await page.click('button:has-text("Generate Outline")');

    // Wait for Step 3 Review Outline
    await page.waitForSelector('text="Review & Approve Product Outline"', { timeout: 15000 });
    console.log("   Outline generated successfully!");
    await page.screenshot({ path: path.join(screenshotsDir, "4-wizard-step3-outline.png") });

    // Approve Outline
    console.log("   Approving Outline and triggering progressive generation...");
    await page.click('button:has-text("Approve Outline & Start Generation")');

    // Wait for Step 4 Progressive Generation to complete
    console.log("   Waiting for section-by-section generation to complete...");
    await page.waitForSelector('text="All Sections Generated Successfully!"', { timeout: 30000 });
    await page.screenshot({ path: path.join(screenshotsDir, "5-wizard-step4-completed.png") });

    // Click Open in Workspace Editor
    console.log("➡️ [3/5] Opening Workspace Editor...");
    await page.click('button:has-text("Open in Workspace Editor")');
    await page.waitForSelector('h2:has-text("Principal Cloud Architect")', { timeout: 15000 });
    await page.waitForTimeout(1000);

    // Verify 3-Pane Editor is rendered
    console.log("   Editor loaded. Testing AI Rewrite and Section Review...");
    await page.screenshot({ path: path.join(screenshotsDir, "6-workspace-editor.png") });

    // Click "Shorter" AI Action
    await page.click('button:has-text("Shorter")');
    await page.waitForTimeout(1000);
    console.log("   AI Rewrite action executed.");

    // Toggle Mark as Reviewed
    await page.click('button:has-text("Mark as Reviewed")');
    await page.waitForTimeout(500);
    console.log("   Marked active section as Reviewed.");

    // =========================================================================
    // 4. QUALITY GATE & EXPORT HUB FLOW
    // =========================================================================
    console.log("➡️ [4/5] Navigating to Quality Gate & Export Hub...");
    await page.click('a:has-text("Quality Gate & Export")');
    await page.waitForSelector('h1:has-text("Export & Quality Gate Hub")', { timeout: 15000 });
    await page.screenshot({ path: path.join(screenshotsDir, "7-export-hub-initial.png") });

    // Check if any check is pending and click Bulk Approve
    const bulkButton = page.locator('button:has-text("Mark All Reviewed & Unlock Export")');
    if (await bulkButton.isVisible()) {
      console.log("   Clicking 'Mark All Reviewed & Unlock Export' to pass Quality Gate...");
      await bulkButton.click();
      await page.waitForTimeout(1500);
    }

    await page.waitForSelector('text="Quality Gate Passed"', { timeout: 10000 });
    console.log("   Quality Gate PASSED!");
    await page.screenshot({ path: path.join(screenshotsDir, "8-export-hub-passed.png") });

    // Extract current Project ID from URL
    const url = page.url();
    const projectIdMatch = url.match(/\/projects\/([^\/]+)\/export/);
    if (!projectIdMatch) {
      throw new Error("Could not extract Project ID from URL: " + url);
    }
    const projectId = projectIdMatch[1];
    console.log(`   Active Project ID: ${projectId}`);

    // =========================================================================
    // 5. INSPECT DOWNLOADABLE FILES (PDF, DOCX, XLSX, CUSTOMER ZIP, FULL ZIP)
    // =========================================================================
    console.log("➡️ [5/5] Downloading and inspecting generated export files...");

    // 5.1 Test Master Designed PDF
    console.log("   Testing PDF generator endpoint (/api/projects/[id]/export/pdf)...");
    const pdfRes = await page.request.get(`http://127.0.0.1:3000/api/projects/${projectId}/export/pdf`);
    if (!pdfRes.ok()) throw new Error(`PDF export failed with status ${pdfRes.status()}`);
    const pdfBytes = await pdfRes.body();
    const pdfHeader = pdfBytes.subarray(0, 5).toString("utf-8");
    if (!pdfHeader.startsWith("%PDF")) {
      throw new Error("Invalid PDF header: " + pdfHeader);
    }
    console.log(`   ✅ Master PDF valid: ${pdfBytes.length} bytes, starts with "${pdfHeader}"`);
    fs.writeFileSync(path.join(screenshotsDir, "inspected_product.pdf"), pdfBytes);

    // 5.2 Test Editable DOCX
    console.log("   Testing DOCX generator endpoint (/api/projects/[id]/export/docx)...");
    const docxRes = await page.request.get(`http://127.0.0.1:3000/api/projects/${projectId}/export/docx`);
    if (!docxRes.ok()) throw new Error(`DOCX export failed with status ${docxRes.status()}`);
    const docxBytes = await docxRes.body();
    // Verify DOCX ZIP header (PK\x03\x04)
    if (docxBytes[0] !== 0x50 || docxBytes[1] !== 0x4b) {
      throw new Error("Invalid DOCX zip header");
    }
    const docxZip = await JSZip.loadAsync(docxBytes);
    if (!docxZip.file("word/document.xml")) {
      throw new Error("DOCX missing word/document.xml");
    }
    console.log(`   ✅ Editable DOCX valid: ${docxBytes.length} bytes, contains word/document.xml`);
    fs.writeFileSync(path.join(screenshotsDir, "inspected_templates.docx"), docxBytes);

    // 5.3 Test Customer-Only ZIP
    console.log("   Testing Customer-Only ZIP (/api/projects/[id]/export/customer-zip)...");
    const custZipRes = await page.request.get(`http://127.0.0.1:3000/api/projects/${projectId}/export/customer-zip`);
    if (!custZipRes.ok()) throw new Error(`Customer ZIP export failed with status ${custZipRes.status()}`);
    const custZipBytes = await custZipRes.body();
    const custZip = await JSZip.loadAsync(custZipBytes);
    const custFiles = Object.keys(custZip.files);
    console.log(`   Customer ZIP files: [ ${custFiles.join(", ")} ]`);

    // Verify isolation
    const hasSellerInCustomer = custFiles.some((f) => f.startsWith("seller/") || f.includes("topmate_listing"));
    if (hasSellerInCustomer) {
      throw new Error("SECURITY VIOLATION: Customer ZIP contains seller files!");
    }
    const hasStartHere = custFiles.includes("Start Here.pdf");
    if (!hasStartHere) {
      throw new Error("Customer ZIP missing 'Start Here.pdf'");
    }
    console.log("   ✅ Customer ZIP strictly isolated: zero /seller files, includes Start Here.pdf and editable templates.");
    fs.writeFileSync(path.join(screenshotsDir, "customer_topmate.zip"), custZipBytes);

    // 5.4 Test Full Creator Bundle ZIP (/customer + /seller)
    console.log("   Testing Full Creator Bundle ZIP (/api/projects/[id]/export/full-zip)...");
    const fullZipRes = await page.request.get(`http://127.0.0.1:3000/api/projects/${projectId}/export/full-zip`);
    if (!fullZipRes.ok()) throw new Error(`Full Bundle ZIP export failed with status ${fullZipRes.status()}`);
    const fullZipBytes = await fullZipRes.body();
    const fullZip = await JSZip.loadAsync(fullZipBytes);
    const fullFiles = Object.keys(fullZip.files);
    console.log(`   Full Bundle files count: ${fullFiles.length}`);

    const hasCustomerDir = fullFiles.some((f) => f.startsWith("customer/"));
    const hasSellerDir = fullFiles.some((f) => f.startsWith("seller/"));
    const hasListingMd = fullFiles.includes("seller/topmate_listing.md");
    const hasCoverPng = fullFiles.includes("seller/cover_1280x720.png");

    if (!hasCustomerDir || !hasSellerDir || !hasListingMd || !hasCoverPng) {
      throw new Error("Full bundle missing required customer or seller directories");
    }
    console.log("   ✅ Full Creator Bundle valid: includes /customer, /seller, listing copy, and 1280x720 cover card.");
    fs.writeFileSync(path.join(screenshotsDir, "full_creator_bundle.zip"), fullZipBytes);

    // 5.5 Test Placement Guide XLSX Tracker Generator
    console.log("   Testing XLSX Application Tracker generator directly...");
    const { generateApplicationTrackerXlsx } = await import("../lib/exporters/xlsx");
    const xlsxBytes = await generateApplicationTrackerXlsx("CareerPro", "Principal Cloud Architect");
    const xlsxZip = await JSZip.loadAsync(xlsxBytes);
    if (!xlsxZip.file("xl/workbook.xml")) {
      throw new Error("XLSX missing xl/workbook.xml");
    }
    console.log(`   ✅ XLSX Application Tracker valid: ${xlsxBytes.length} bytes, contains xl/workbook.xml`);
    fs.writeFileSync(path.join(screenshotsDir, "inspected_tracker.xlsx"), xlsxBytes);

    console.log("\n🎉 ALL FLOWS & FILES VERIFIED SUCCESSFULLY!");
    console.log(`📸 Screenshots & files saved to: ${screenshotsDir}`);
  } catch (err) {
    console.error("❌ Verification failed:", err);
    await page.screenshot({ path: path.join(screenshotsDir, "error_state.png") }).catch(() => {});
    process.exit(1);
  } finally {
    await browser.close();
  }
}

runEndToEndVerification();
