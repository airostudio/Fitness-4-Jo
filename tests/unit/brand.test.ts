import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BRAND, SITE_URL } from "@/lib/brand";

const walk = (d: string): string[] => readdirSync(d).flatMap((f) => { const p = path.join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });

describe("Balanced Body branding", () => {
  it("the misspelling 'BalanceBody' (missing the d) never appears in the app, public files or docs", () => {
    for (const f of [...walk("src"), ...walk("public").filter((p) => !/\.(png|webp)$/.test(p)), "README.md", "CLAUDE.md", "package.json", ...walk("docs")]) expect(readFileSync(f, "utf8"), f).not.toMatch(/BalanceBody|balancebody/i);
  });
  it("brand constants", () => { expect(BRAND.name).toBe("Balanced Body"); expect(BRAND.shortName).toBe("BalancedBody"); expect(BRAND.domain).toBe("balancedbody.fit"); expect(SITE_URL).toMatch(/^https?:\/\//); });
  it("the web manifest uses the new name and a maskable circular-logo icon set", () => {
    const m = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8"));
    expect(m.name).toBe(BRAND.name); expect(m.short_name).toBe(BRAND.shortName); expect(BRAND.shortName.length).toBeLessThanOrEqual(12);
    expect(m.icons.map((i: { purpose: string }) => i.purpose)).toEqual(expect.arrayContaining(["any", "maskable"]));
  });
  it("no user-facing 'JoStrong' remains in the app, public files or docs (storage identifiers stay lowercase on purpose)", () => {
    for (const f of [...walk("src"), ...walk("public").filter((p) => !/\.(png|webp)$/.test(p)), "README.md", "CLAUDE.md", ...walk("docs")]) {
      const text = readFileSync(f, "utf8").replace(/Formerly "JoStrong"/g, "").replace(/JoStrong prefix/g, "");
      expect(text, f).not.toMatch(/JoStrong/);
    }
  });
  it("the supplied logo is kept as the source, and every icon is built from it with the right dimensions", () => {
    expect(statSync("public/brand/balancedbody-logo.webp").size).toBeGreaterThan(10_000);
    const dims = (f: string) => { const b = readFileSync(`public/icons/${f}`); expect(b.subarray(1, 4).toString()).toBe("PNG"); return [b.readUInt32BE(16), b.readUInt32BE(20), b[25]] as const; };
    for (const [f, s] of [["icon-512.png", 512], ["maskable-512.png", 512], ["icon-192.png", 192], ["apple-touch-icon.png", 180], ["favicon-32.png", 32], ["favicon-48.png", 48]] as const) {
      const [w, h] = dims(f); expect([f, w, h]).toEqual([f, s, s]);
    }
    expect(dims("icon-192.png")[2]).toBe(6); // RGBA: the circular badge keeps transparent corners
  });
  it("favicon, Apple icon and manifest icons all point at files that exist", () => {
    const layout = readFileSync("src/app/layout.tsx", "utf8");
    for (const f of layout.match(/\/icons\/[\w.-]+\.png/g) ?? []) expect(() => statSync(`public${f}`), f).not.toThrow();
    for (const i of JSON.parse(readFileSync("public/manifest.webmanifest", "utf8")).icons) expect(() => statSync(`public${i.src}`), i.src).not.toThrow();
    expect(() => statSync("public/icons/icon.svg")).toThrow(); // the earlier placeholder logo is gone
  });
  it("persisted storage keys were NOT renamed (existing installs keep their data)", () => {
    expect(readFileSync("src/lib/store/persist.ts", "utf8")).toContain('createStore("jostrong", "kv")');
    expect(readFileSync("src/lib/store/persist.ts", "utf8")).toContain('"jostrong-prefs"');
  });
});
