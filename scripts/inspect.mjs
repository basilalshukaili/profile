import { chromium } from "playwright";

const URL = process.env.URL ?? "http://localhost:5173/";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
page.on("pageerror", (e) => console.log("PAGE ERROR:", e.message));
page.on("console", (m) => {
  if (["warning", "error"].includes(m.type())) console.log(`[${m.type()}]`, m.text());
});

await page.goto(URL, { waitUntil: "networkidle", timeout: 30000 });
await page.waitForTimeout(2500);

const result = await page.evaluate(() => {
  const out = {};
  const canvases = Array.from(document.querySelectorAll("canvas"));
  out.canvasCount = canvases.length;
  out.canvasInfo = canvases.map((c, i) => {
    const r = c.getBoundingClientRect();
    const cs = window.getComputedStyle(c);
    return {
      i,
      size: `${c.width}x${c.height}`,
      rect: `${r.left.toFixed(0)},${r.top.toFixed(0)} ${r.width.toFixed(0)}x${r.height.toFixed(0)}`,
      zIndex: cs.zIndex,
      position: cs.position,
      parentClass: c.parentElement?.className?.slice(0, 80),
      grandparentClass: c.parentElement?.parentElement?.className?.slice(0, 100),
    };
  });

  // Look for the hero scene wrapper
  const heroWrapper = document.querySelector('[data-scene="hero"]');
  out.heroWrapperExists = !!heroWrapper;
  if (heroWrapper) {
    const hr = heroWrapper.getBoundingClientRect();
    const hcs = window.getComputedStyle(heroWrapper);
    out.heroWrapperRect = `${hr.left.toFixed(0)},${hr.top.toFixed(0)} ${hr.width.toFixed(0)}x${hr.height.toFixed(0)}`;
    out.heroWrapperZ = hcs.zIndex;
    out.heroWrapperPosition = hcs.position;
    out.heroWrapperHasCanvas = !!heroWrapper.querySelector("canvas");
  }

  const canvas = document.querySelector("canvas");
  out.canvasExists = !!canvas;
  if (canvas) {
    out.canvasSize = `${canvas.width}x${canvas.height}`;
    out.canvasClientSize = `${canvas.clientWidth}x${canvas.clientHeight}`;
    const rect = canvas.getBoundingClientRect();
    out.canvasRect = `${rect.left.toFixed(0)},${rect.top.toFixed(0)} ${rect.width.toFixed(0)}x${rect.height.toFixed(0)}`;
    const cs = window.getComputedStyle(canvas);
    out.canvasZ = cs.zIndex;
    out.canvasPosition = cs.position;
    out.canvasOpacity = cs.opacity;
    out.canvasDisplay = cs.display;
    out.canvasParent = canvas.parentElement?.outerHTML?.slice(0, 200);

    // Try to read a pixel from the WebGL context to see if anything is rendered
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (gl) {
      out.glAvail = true;
      // Sample center pixel
      const px = new Uint8Array(4);
      try {
        gl.readPixels(canvas.width / 2, canvas.height / 2, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        out.centerPx = `rgba(${px[0]}, ${px[1]}, ${px[2]}, ${px[3]})`;
      } catch (e) {
        out.glReadErr = String(e);
      }
    } else {
      out.glAvail = false;
    }
  }

  const html = document.documentElement;
  const body = document.body;
  out.htmlBg = window.getComputedStyle(html).backgroundColor;
  out.bodyBg = window.getComputedStyle(body).backgroundColor;
  return out;
});

console.log(JSON.stringify(result, null, 2));
await browser.close();
