// Builds every app icon from the supplied Balanced Body logo (public/brand/balancedbody-logo.webp).
// The source is a 1254px circular badge with a transparent surround; we crop to the circle, then downscale in steps for crisp small sizes.
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";

const SRC = "public/brand/balancedbody-logo.webp";
const NAVY = "#060c2c"; // the badge's own background, used for the full-bleed (maskable / Apple) icons
// Square crop that contains the circle (measured from the source: circle spans x 20–1224, y 42–1228)
const CROP = { x: 14, y: 27, size: 1216 };

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(`<img id="i" src="data:image/webp;base64,${readFileSync(SRC).toString("base64")}">`);
await page.waitForFunction(() => document.getElementById("i").complete);

/** @returns base64 PNG */
async function render({ size, background = null, inset = 1 }) {
  return page.evaluate(async ({ size, background, inset, CROP }) => {
    const img = document.getElementById("i");
    // Step 1: crop to the circle's square at full resolution
    let cur = document.createElement("canvas"); cur.width = cur.height = CROP.size;
    cur.getContext("2d").drawImage(img, CROP.x, CROP.y, CROP.size, CROP.size, 0, 0, CROP.size, CROP.size);
    // Step 2: halve repeatedly until just above the target (much sharper than one big jump)
    const target = Math.round(size * inset);
    while (cur.width / 2 >= target) {
      const n = document.createElement("canvas"); n.width = n.height = Math.round(cur.width / 2);
      const g = n.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(cur, 0, 0, n.width, n.height); cur = n;
    }
    const out = document.createElement("canvas"); out.width = out.height = size;
    const g = out.getContext("2d"); g.imageSmoothingQuality = "high";
    if (background) { g.fillStyle = background; g.fillRect(0, 0, size, size); }
    const off = (size - target) / 2;
    g.drawImage(cur, off, off, target, target);
    return out.toDataURL("image/png").split(",")[1];
  }, { size, background, inset, CROP });
}
const write = async (name, opts) => { writeFileSync(`public/icons/${name}`, Buffer.from(await render(opts), "base64")); };

await write("icon-512.png", { size: 512 });
await write("icon-192.png", { size: 192 });
await write("favicon-32.png", { size: 32 });
await write("favicon-48.png", { size: 48 });
await write("apple-touch-icon.png", { size: 180, background: NAVY, inset: 0.92 }); // iOS ignores transparency, so give it the badge colour
await write("maskable-512.png", { size: 512, background: NAVY, inset: 0.8 });      // artwork kept inside the ~80% safe zone
await browser.close();
console.log("icons written");
