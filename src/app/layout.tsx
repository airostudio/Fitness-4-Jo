import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { AppProvider } from "@/lib/store/provider";
import { AppShell } from "@/components/shell";
import { BRAND, SITE_URL } from "@/lib/brand";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: BRAND.name, template: `%s · ${BRAND.name}` },
  description: BRAND.description,
  openGraph: { siteName: BRAND.name, title: BRAND.name, description: BRAND.description, type: "website", url: SITE_URL },
  manifest: "/manifest.webmanifest",
  applicationName: BRAND.name,
  appleWebApp: { capable: true, title: BRAND.shortName, statusBarStyle: "default" },
  icons: { icon: [{ url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" }, { url: "/icons/favicon-48.png", sizes: "48x48", type: "image/png" }, { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }], apple: "/icons/apple-touch-icon.png" },
  robots: { index: false, follow: false }, // private app – keep out of search engines
};
export const viewport: Viewport = {
  width: "device-width", initialScale: 1, viewportFit: "cover",
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#F9F7F2" }, { media: "(prefers-color-scheme: dark)", color: "#141A16" }],
};

// Applies Jo's saved look (theme, text size, contrast, motion) before first paint to avoid a flash.
const PREF_SCRIPT = `try{var p=JSON.parse(localStorage.getItem("jostrong-prefs")||"{}"),r=document.documentElement;
var t=p.theme==="dark"||(p.theme!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light";
r.dataset.theme=t;r.dataset.contrast=p.highContrast?"high":"normal";r.dataset.motion=p.reducedMotion==="on"?"reduce":p.reducedMotion==="off"?"full":"system";
if(p.textScale)r.style.setProperty("--text-scale",String(p.textScale/100));}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-AU" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: PREF_SCRIPT }} /></head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-fg">Skip to content</a>
        <AppProvider><AppShell>{children}</AppShell></AppProvider>
      </body>
    </html>
  );
}
