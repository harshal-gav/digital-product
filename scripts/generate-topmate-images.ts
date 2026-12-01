import { chromium } from "playwright";
import * as path from "path";

async function generateTopmateImages() {
  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    // -------------------------------------------------------------
    // 1. COVER IMAGE: 1280 x 780 px
    // -------------------------------------------------------------
    const coverHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Topmate Cover</title>
  <style>
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      width: 1280px;
      height: 780px;
      overflow: hidden;
      background-color: #060911;
      background-image: 
        radial-gradient(circle at 12% 22%, rgba(56, 189, 248, 0.18) 0%, transparent 45%),
        radial-gradient(circle at 82% 35%, rgba(139, 92, 246, 0.25) 0%, transparent 50%),
        radial-gradient(circle at 50% 95%, rgba(16, 185, 129, 0.12) 0%, transparent 50%),
        linear-gradient(rgba(255, 255, 255, 0.025) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.025) 1px, transparent 1px);
      background-size: 100% 100%, 100% 100%, 100% 100%, 48px 48px, 48px 48px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #ffffff;
      display: flex;
      padding: 56px 72px;
      position: relative;
    }

    /* Ambient glow bar on top */
    .top-glow-line {
      position: absolute;
      top: 0;
      left: 8%;
      right: 8%;
      height: 3px;
      background: linear-gradient(90deg, transparent, #38bdf8, #818cf8, #c084fc, transparent);
      box-shadow: 0 0 24px #818cf8;
    }

    .container {
      display: flex;
      width: 100%;
      height: 100%;
      justify-content: space-between;
      align-items: center;
      z-index: 10;
    }

    /* Left Content Column */
    .left-col {
      width: 710px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      height: 100%;
    }

    .header-badges {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .badge-topmate {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: rgba(56, 189, 248, 0.12);
      border: 1px solid rgba(56, 189, 248, 0.4);
      border-radius: 9999px;
      padding: 7px 18px;
      font-size: 13px;
      font-weight: 800;
      letter-spacing: 1.5px;
      color: #38bdf8;
      text-transform: uppercase;
    }

    .pulse-dot {
      width: 8px;
      height: 8px;
      background: #38bdf8;
      border-radius: 50%;
      box-shadow: 0 0 10px #38bdf8;
    }

    .badge-edition {
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 9999px;
      padding: 7px 18px;
      font-size: 13px;
      font-weight: 700;
      color: #cbd5e1;
      letter-spacing: 0.5px;
    }

    .hero-title-section {
      margin-top: 14px;
    }

    .main-title {
      font-size: 56px;
      font-weight: 900;
      line-height: 1.08;
      letter-spacing: -1.5px;
    }

    .title-white {
      color: #ffffff;
      text-shadow: 0 2px 20px rgba(255,255,255,0.15);
    }

    .title-gradient {
      background: linear-gradient(135deg, #38bdf8 0%, #818cf8 45%, #c084fc 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      filter: drop-shadow(0 4px 24px rgba(129, 140, 248, 0.35));
    }

    .subtitle {
      font-size: 19px;
      color: #94a3b8;
      line-height: 1.45;
      margin-top: 14px;
      font-weight: 400;
      max-width: 680px;
    }

    .subtitle b {
      color: #f1f5f9;
      font-weight: 700;
    }

    /* 4 Pillar Grid */
    .pillars-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-top: 20px;
    }

    .pillar-card {
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.09);
      border-radius: 12px;
      padding: 12px 16px;
      display: flex;
      align-items: center;
      gap: 12px;
      backdrop-filter: blur(10px);
    }

    .pillar-icon {
      width: 38px;
      height: 38px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 19px;
      flex-shrink: 0;
    }

    .pillar-icon.js { background: rgba(234, 179, 8, 0.15); border: 1px solid rgba(234, 179, 8, 0.3); }
    .pillar-icon.react { background: rgba(56, 189, 248, 0.15); border: 1px solid rgba(56, 189, 248, 0.3); }
    .pillar-icon.arch { background: rgba(168, 85, 247, 0.15); border: 1px solid rgba(168, 85, 247, 0.3); }
    .pillar-icon.code { background: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.3); }

    .pillar-text h4 {
      font-size: 14px;
      font-weight: 700;
      color: #f8fafc;
      letter-spacing: -0.2px;
    }

    .pillar-text p {
      font-size: 11px;
      color: #64748b;
      margin-top: 2px;
    }

    /* Footer trust bar */
    .trust-footer {
      display: flex;
      align-items: center;
      gap: 24px;
      padding-top: 18px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
    }

    .trust-item {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      font-weight: 600;
      color: #cbd5e1;
    }

    .trust-item svg {
      color: #38bdf8;
    }

    /* Right Mockup Column */
    .right-col {
      width: 410px;
      display: flex;
      justify-content: center;
      align-items: center;
      position: relative;
    }

    .mockup-ambient-glow {
      position: absolute;
      width: 320px;
      height: 320px;
      background: radial-gradient(circle, rgba(139, 92, 246, 0.35) 0%, rgba(56, 189, 248, 0.15) 50%, transparent 75%);
      filter: blur(40px);
      z-index: 1;
    }

    /* 3D Master Ebook Mockup */
    .book-wrapper {
      position: relative;
      perspective: 1200px;
      z-index: 10;
    }

    .book-mockup {
      width: 310px;
      height: 470px;
      background: linear-gradient(145deg, #131b2e 0%, #0d121f 55%, #1d1240 100%);
      border-radius: 14px;
      border: 1px solid rgba(129, 140, 248, 0.45);
      box-shadow: 
        -18px 25px 50px rgba(0, 0, 0, 0.85),
        0 0 60px rgba(129, 140, 248, 0.25),
        inset 1px 1px 0 rgba(255, 255, 255, 0.2);
      transform: rotateY(-13deg) rotateX(5deg);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 32px 28px;
      position: relative;
      overflow: hidden;
    }

    .book-mockup::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 14px;
      background: linear-gradient(90deg, rgba(255,255,255,0.18) 0%, rgba(0,0,0,0.4) 100%);
      border-right: 1px solid rgba(255,255,255,0.08);
    }

    .book-badge-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-left: 10px;
    }

    .book-tag {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      color: #38bdf8;
      background: rgba(56, 189, 248, 0.15);
      border: 1px solid rgba(56, 189, 248, 0.35);
      padding: 4px 10px;
      border-radius: 6px;
    }

    .book-pages-chip {
      font-size: 11px;
      font-weight: 700;
      color: #f1f5f9;
      background: rgba(255,255,255,0.1);
      padding: 4px 8px;
      border-radius: 6px;
    }

    .book-center {
      padding-left: 10px;
      text-align: left;
    }

    .book-sub {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 2px;
      color: #94a3b8;
      text-transform: uppercase;
    }

    .book-title {
      font-size: 26px;
      font-weight: 900;
      line-height: 1.15;
      color: #ffffff;
      margin-top: 8px;
      letter-spacing: -0.5px;
    }

    .book-title span {
      background: linear-gradient(135deg, #38bdf8 0%, #c084fc 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .book-desc {
      font-size: 11px;
      color: #94a3b8;
      margin-top: 10px;
      line-height: 1.4;
    }

    .book-footer {
      padding-left: 10px;
      border-top: 1px solid rgba(255,255,255,0.1);
      padding-top: 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .book-author {
      font-size: 11px;
      color: #cbd5e1;
      font-weight: 600;
    }

    .book-gold-seal {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background: linear-gradient(135deg, #f59e0b, #d97706);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 0 15px rgba(245, 158, 11, 0.5);
      font-size: 17px;
      color: #ffffff;
    }

    /* Floating badges around mockup */
    .floating-pill {
      position: absolute;
      background: rgba(15, 23, 42, 0.92);
      border: 1px solid rgba(56, 189, 248, 0.4);
      box-shadow: 0 12px 32px rgba(0,0,0,0.7);
      backdrop-filter: blur(14px);
      padding: 8px 16px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      gap: 10px;
      z-index: 25;
    }

    .floating-pill.pill-1 {
      top: -12px;
      right: -15px;
      border-color: rgba(16, 185, 129, 0.5);
    }

    .floating-pill.pill-2 {
      bottom: -10px;
      left: -28px;
      border-color: rgba(139, 92, 246, 0.5);
    }

    .floating-pill-icon {
      font-size: 18px;
    }

    .floating-pill-text {
      text-align: left;
    }

    .floating-pill-title {
      font-size: 12px;
      font-weight: 800;
      color: #ffffff;
    }

    .floating-pill-sub {
      font-size: 10px;
      color: #94a3b8;
    }
  </style>
</head>
<body>
  <div class="top-glow-line"></div>
  <div class="container">
    <!-- Left Column -->
    <div class="left-col">
      <div>
        <div class="header-badges">
          <div class="badge-topmate">
            <div class="pulse-dot"></div>
            TOPMATE EXCLUSIVE
          </div>
          <div class="badge-edition">COMPLETE 2026 EDITION</div>
        </div>

        <div class="hero-title-section">
          <h1 class="main-title">
            <span class="title-white">Frontend Interview</span><br>
            <span class="title-gradient">Master Kit</span>
          </h1>
          <p class="subtitle">
            The complete, battle-tested playbook for <b>cracking any frontend engineering interview</b> — from core runtime internals to real-world system design.
          </p>
        </div>

        <div class="pillars-grid">
          <div class="pillar-card">
            <div class="pillar-icon js">⚡</div>
            <div class="pillar-text">
              <h4>JavaScript & V8 Engine</h4>
              <p>Event loop, microtasks, memory & GC</p>
            </div>
          </div>
          <div class="pillar-card">
            <div class="pillar-icon react">⚛️</div>
            <div class="pillar-text">
              <h4>React 18 / 19 Architecture</h4>
              <p>Fiber, concurrent mode & hydration</p>
            </div>
          </div>
          <div class="pillar-card">
            <div class="pillar-icon arch">📐</div>
            <div class="pillar-text">
              <h4>Frontend System Design</h4>
              <p>Virtualization, state, caching & scale</p>
            </div>
          </div>
          <div class="pillar-card">
            <div class="pillar-icon code">💻</div>
            <div class="pillar-text">
              <h4>Machine Coding & STAR</h4>
              <p>Production widgets & behavioral rounds</p>
            </div>
          </div>
        </div>
      </div>

      <div class="trust-footer">
        <div class="trust-item">
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          Comprehensive Master Guide
        </div>
        <div class="trust-item">
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          Zero Fluff • Real-World Code
        </div>
        <div class="trust-item">
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
          Instant Digital Download
        </div>
      </div>
    </div>

    <!-- Right Column (3D Ebook Mockup) -->
    <div class="right-col">
      <div class="mockup-ambient-glow"></div>
      <div class="book-wrapper">
        <div class="book-mockup">
          <div class="book-badge-row">
            <div class="book-tag">HANDBOOK</div>
            <div class="book-pages-chip">COMPLETE EDITION</div>
          </div>

          <div class="book-center">
            <div class="book-sub">ENGINEERING PLAYBOOK</div>
            <div class="book-title">
              Frontend<br>
              Interview<br>
              <span>Master Kit</span>
            </div>
            <div class="book-desc">
              Cracking Any Frontend Interview with Deep Architecture & Real-World Code.
            </div>
          </div>

          <div class="book-footer">
            <div class="book-author">By Senior Staff Engineers</div>
            <div class="book-gold-seal">★</div>
          </div>
        </div>

        <!-- Floating badges -->
        <div class="floating-pill pill-1">
          <div class="floating-pill-icon">🔥</div>
          <div class="floating-pill-text">
            <div class="floating-pill-title">Top Rated</div>
            <div class="floating-pill-sub">Interview Framework</div>
          </div>
        </div>

        <div class="floating-pill pill-2">
          <div class="floating-pill-icon">🚀</div>
          <div class="floating-pill-text">
            <div class="floating-pill-title">100% Practical</div>
            <div class="floating-pill-sub">Architecture & Patterns</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>
`;

    // -------------------------------------------------------------
    // 2. THUMBNAIL IMAGE: 600 x 600 px
    // -------------------------------------------------------------
    const thumbHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Topmate Thumbnail</title>
  <style>
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      width: 600px;
      height: 600px;
      overflow: hidden;
      background-color: #060913;
      background-image: 
        radial-gradient(circle at 20% 20%, rgba(56, 189, 248, 0.24) 0%, transparent 45%),
        radial-gradient(circle at 80% 80%, rgba(139, 92, 246, 0.28) 0%, transparent 50%),
        radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.12) 0%, transparent 40%),
        linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
      background-size: 100% 100%, 100% 100%, 100% 100%, 36px 36px, 36px 36px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #ffffff;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 38px 40px;
      position: relative;
    }

    /* Ambient top highlight */
    .top-glow {
      position: absolute;
      top: 0;
      left: 15%;
      right: 15%;
      height: 2px;
      background: linear-gradient(90deg, transparent, #38bdf8, #818cf8, transparent);
      box-shadow: 0 0 16px #38bdf8;
    }

    .top-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .pill-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: rgba(56, 189, 248, 0.15);
      border: 1px solid rgba(56, 189, 248, 0.4);
      border-radius: 9999px;
      padding: 5px 14px;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 1px;
      color: #38bdf8;
      text-transform: uppercase;
    }

    .dot {
      width: 6px;
      height: 6px;
      background: #38bdf8;
      border-radius: 50%;
      box-shadow: 0 0 8px #38bdf8;
    }

    .page-count {
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.18);
      border-radius: 9999px;
      padding: 5px 12px;
      font-size: 12px;
      font-weight: 700;
      color: #cbd5e1;
    }

    /* Center Hero */
    .center-content {
      text-align: center;
      margin: auto 0;
    }

    .hero-title {
      font-size: 44px;
      font-weight: 900;
      line-height: 1.05;
      letter-spacing: -1.2px;
    }

    .t-white {
      color: #ffffff;
      text-shadow: 0 2px 14px rgba(255,255,255,0.2);
    }

    .t-cyan {
      color: #38bdf8;
      text-shadow: 0 2px 20px rgba(56, 189, 248, 0.4);
    }

    .t-grad {
      background: linear-gradient(135deg, #818cf8 0%, #c084fc 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      filter: drop-shadow(0 4px 18px rgba(129, 140, 248, 0.4));
    }

    .subtitle-badge {
      display: inline-block;
      margin-top: 14px;
      padding: 6px 16px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 8px;
      font-size: 13px;
      font-weight: 700;
      color: #e2e8f0;
      letter-spacing: 0.5px;
    }

    /* Core Stack Chips */
    .stack-chips {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-top: 20px;
    }

    .chip-row {
      display: flex;
      justify-content: center;
      gap: 8px;
    }

    .chip {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 8px;
      padding: 7px 12px;
      font-size: 12px;
      font-weight: 600;
      color: #cbd5e1;
      display: flex;
      align-items: center;
      gap: 6px;
      backdrop-filter: blur(8px);
    }

    .chip b {
      color: #ffffff;
    }

    /* Bottom Trust Bar */
    .bottom-bar {
      background: linear-gradient(135deg, rgba(56, 189, 248, 0.1) 0%, rgba(139, 92, 246, 0.15) 100%);
      border: 1px solid rgba(139, 92, 246, 0.3);
      border-radius: 12px;
      padding: 12px 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .bottom-tag {
      font-size: 13px;
      font-weight: 800;
      color: #f8fafc;
      letter-spacing: -0.2px;
    }

    .bottom-sub {
      font-size: 11px;
      font-weight: 600;
      color: #38bdf8;
    }
  </style>
</head>
<body>
  <div class="top-glow"></div>

  <div class="top-bar">
    <div class="pill-badge">
      <div class="dot"></div>
      TOPMATE GUIDE
    </div>
    <div class="page-count">
      ★ COMPLETE EDITION
    </div>
  </div>

  <div class="center-content">
    <h1 class="hero-title">
      <div class="t-white">FRONTEND</div>
      <div class="t-cyan">INTERVIEW</div>
      <div class="t-grad">MASTER KIT</div>
    </h1>

    <div class="subtitle-badge">
      CRACK ANY FRONTEND INTERVIEW
    </div>

    <div class="stack-chips">
      <div class="chip-row">
        <div class="chip">⚡ <b>JS & V8 Engine</b></div>
        <div class="chip">⚛️ <b>React 18 / 19</b></div>
      </div>
      <div class="chip-row">
        <div class="chip">📐 <b>System Design</b></div>
        <div class="chip">💻 <b>Machine Coding</b></div>
      </div>
    </div>
  </div>

  <div class="bottom-bar">
    <div class="bottom-tag">ZERO FLUFF • BATTLE-TESTED</div>
    <div class="bottom-sub">INSTANT ACCESS ➔</div>
  </div>
</body>
</html>
`;

    // 1. Render Cover Exact 1280x780
    console.log("Rendering Cover Image (1280x780)...");
    const coverPage1x = await browser.newPage({
      viewport: { width: 1280, height: 780 },
      deviceScaleFactor: 1,
    });
    await coverPage1x.setContent(coverHtml, { waitUntil: "networkidle" });
    const cover1xPath = path.join(process.cwd(), "topmate_cover_1280x780.png");
    await coverPage1x.screenshot({ path: cover1xPath, type: "png" });
    console.log(`Saved exact 1280x780 Cover: ${cover1xPath}`);
    await coverPage1x.close();

    // 1b. Render Cover Retina 2560x1560
    const coverPage2x = await browser.newPage({
      viewport: { width: 1280, height: 780 },
      deviceScaleFactor: 2,
    });
    await coverPage2x.setContent(coverHtml, { waitUntil: "networkidle" });
    const cover2xPath = path.join(process.cwd(), "topmate_cover_retina_2x.png");
    await coverPage2x.screenshot({ path: cover2xPath, type: "png" });
    console.log(`Saved Retina Cover: ${cover2xPath}`);
    await coverPage2x.close();

    // 2. Render Thumbnail Exact 600x600
    console.log("Rendering Thumbnail Image (600x600)...");
    const thumbPage1x = await browser.newPage({
      viewport: { width: 600, height: 600 },
      deviceScaleFactor: 1,
    });
    await thumbPage1x.setContent(thumbHtml, { waitUntil: "networkidle" });
    const thumb1xPath = path.join(process.cwd(), "topmate_thumbnail_600x600.png");
    await thumbPage1x.screenshot({ path: thumb1xPath, type: "png" });
    console.log(`Saved exact 600x600 Thumbnail: ${thumb1xPath}`);
    await thumbPage1x.close();

    // 2b. Render Thumbnail Retina 1200x1200
    const thumbPage2x = await browser.newPage({
      viewport: { width: 600, height: 600 },
      deviceScaleFactor: 2,
    });
    await thumbPage2x.setContent(thumbHtml, { waitUntil: "networkidle" });
    const thumb2xPath = path.join(process.cwd(), "topmate_thumbnail_retina_2x.png");
    await thumbPage2x.screenshot({ path: thumb2xPath, type: "png" });
    console.log(`Saved Retina Thumbnail: ${thumb2xPath}`);
    await thumbPage2x.close();

    console.log("All Topmate images successfully generated!");
  } finally {
    await browser.close();
  }
}

generateTopmateImages().catch((err) => {
  console.error("Error generating images:", err);
  process.exit(1);
});
