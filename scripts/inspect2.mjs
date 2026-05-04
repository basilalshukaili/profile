import { chromium } from "playwright";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push("PAGE ERROR: " + e.message));
page.on("console", (m) => errors.push(`[${m.type()}] ${m.text()}`));
await page.goto("http://localhost:5173/", { waitUntil: "networkidle" });
await page.waitForTimeout(3000);

const r = await page.evaluate(() => {
  const all = Array.from(document.querySelectorAll("div"));
  const fixed = all.filter((d) => {
    const cs = window.getComputedStyle(d);
    return cs.position === "fixed";
  });
  return fixed.map((d) => {
    const r = d.getBoundingClientRect();
    return {
      cls: d.className.slice(0, 100),
      rect: `${r.left.toFixed(0)},${r.top.toFixed(0)} ${r.width.toFixed(0)}x${r.height.toFixed(0)}`,
      z: window.getComputedStyle(d).zIndex,
      bg: window.getComputedStyle(d).backgroundColor,
      dataAttr: Array.from(d.attributes).filter(a => a.name.startsWith("data-")).map(a => `${a.name}=${a.value}`).join(" "),
      childTags: Array.from(d.children).map(c => c.tagName).join(","),
    };
  });
});
console.log("Fixed-position divs:");
console.log(JSON.stringify(r, null, 2));
console.log("\n--- console / errors (first 30) ---");
for (const e of errors.slice(0, 30)) console.log(e);
await browser.close();
