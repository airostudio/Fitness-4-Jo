import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BRAND, SITE_URL } from "@/lib/brand";

const walk = (d: string): string[] => readdirSync(d).flatMap((f) => { const p = path.join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });

describe("BalanceBody branding", () => {
  it("brand constants", () => { expect(BRAND.name).toBe("BalanceBody"); expect(BRAND.domain).toBe("balancedbody.fit"); expect(SITE_URL).toMatch(/^https?:\/\//); });
  it("the web manifest uses the new name and a maskable circular-logo icon set", () => {
    const m = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8"));
    expect(m.name).toBe(BRAND.name); expect(m.short_name).toBe(BRAND.name);
    expect(m.icons.map((i: { purpose: string }) => i.purpose)).toEqual(expect.arrayContaining(["any", "maskable"]));
  });
  it("no user-facing 'JoStrong' remains in the app, public files or docs (storage identifiers stay lowercase on purpose)", () => {
    for (const f of [...walk("src"), ...walk("public").filter((p) => !/\.(png|webp)$/.test(p)), "README.md", "CLAUDE.md", ...walk("docs")]) {
      const text = readFileSync(f, "utf8").replace(/Formerly "JoStrong"/g, "").replace(/JoStrong prefix/g, "");
      expect(text, f).not.toMatch(/JoStrong/);
    }
  });
  it("the logo is a circle with an accessible name and is referenced for favicon and PWA", () => {
    const svg = readFileSync("public/icons/icon.svg", "utf8");
    expect(svg).toMatch(/<circle[^>]*r="248"/); expect(svg).toMatch(/aria-label="BalanceBody logo/);
    expect(readFileSync("src/app/layout.tsx", "utf8")).toContain("/icons/icon.svg");
  });
  it("persisted storage keys were NOT renamed (existing installs keep their data)", () => {
    expect(readFileSync("src/lib/store/persist.ts", "utf8")).toContain('createStore("jostrong", "kv")');
    expect(readFileSync("src/lib/store/persist.ts", "utf8")).toContain('"jostrong-prefs"');
  });
});
