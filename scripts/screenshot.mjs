import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const URL = process.env.URL ?? "http://localhost:5173/";
const OUT = resolve(process.cwd(), "screenshots");
mkdirSync(OUT, { recursive: true });

const VIEWPORTS = [
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "mobile-375", width: 375, height: 812 },
];

// Section IDs from App.tsx → render order. Plus a "footer" position scrolling
// to the very bottom.
const STOPS = [
  { name: "01-hero", anchor: "#hero" },
  { name: "02-demo", anchor: "#demo" },
  { name: "03-capabilities", anchor: "#capabilities" },
  { name: "04-work", anchor: "#work" },
  { name: "05-process", anchor: "#process" },
  { name: "06-stack", anchor: "#stack" },
  { name: "07-contact", anchor: "#contact" },
  { name: "08-footer", anchor: "footer" },
];

const browser = await chromium.launch();
const errors = [];

for (const vp of VIEWPORTS) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(`[${vp.name}] PAGE ERROR: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`[${vp.name}] CONSOLE: ${m.text()}`);
  });

  console.log(`→ ${vp.name}: ${URL}`);
  await page.goto(URL, { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(1800); // fonts + initial reveal

  for (const stop of STOPS) {
    // Scroll natively (bypassing Lenis) so Playwright's wait is deterministic.
    await page.evaluate((anchor) => {
      const el = document.querySelector(anchor);
      if (!el) {
        window.scrollTo({ top: document.body.scrollHeight, behavior: "auto" });
        return;
      }
      const rect = el.getBoundingClientRect();
      window.scrollTo({ top: window.scrollY + rect.top, behavior: "auto" });
    }, stop.anchor);
    await page.waitForTimeout(1200); // settle scroll-triggered animations

    const path = `${OUT}/${vp.name}-${stop.name}.png`;
    await page.screenshot({ path, fullPage: false });
    console.log(`  ✓ ${path}`);
  }

  await context.close();
}

await browser.close();

if (errors.length) {
  console.log("\n--- RUNTIME ERRORS ---");
  for (const e of errors) console.log(e);
  process.exit(1);
} else {
  console.log("\nNo runtime errors caught.");
}
