import type { Metadata, Viewport } from "next";
import { Alexandria, IBM_Plex_Mono } from "next/font/google";
import Script from "next/script";
import "../styles/globals.css";
import { site } from "@/lib/content/site-content";
import {
  buildPersonJsonLd,
  buildWebSiteJsonLd,
  encodeJsonLd,
} from "@/lib/seo/json-ld";
import { getContentApproval } from "@/lib/content/content-approval";

/**
 * Root layout — applies fonts, lang/dir, the global token layer, and
 * the Person + WebSite JSON-LD payload. Sub-layouts in
 * `(public)/layout.tsx` and `admin/(protected)/layout.tsx` attach
 * skip links, headers, and per-surface metadata.
 *
 * Only APPROVED rows from `docs/approvals/content-approval.md` flow
 * into the Person payload — PENDING fields are dropped at the builder
 * level. The WebSite payload reflects the public site only; admin
 * routes use `buildAdminMetadata()` which emits `noindex, nofollow`.
 */
const sans = Alexandria({
  subsets: ["arabic", "latin"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans-loaded",
  fallback: ["Noto Sans Arabic", "system-ui", "sans-serif"],
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
  variable: "--font-mono-loaded",
  fallback: ["SFMono-Regular", "Consolas", "monospace"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#070707",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  metadataBase: site.url ? new URL(site.url) : undefined,
  title: {
    default: site.name,
    template: `%s · ${site.name}`,
  },
  description: site.tagline,
  applicationName: site.name,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: site.name,
    description: site.tagline,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: site.name,
    description: site.tagline,
  },
  icons: {
    icon: [{ url: "/favicon.ico" }],
  },
};

function buildSiteUrl(): string {
  return site.url ?? "http://localhost:3000";
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const base = buildSiteUrl();
  const approval = getContentApproval();

  const personPayload = buildPersonJsonLd({
    name: site.name,
    jobTitle: site.role,
    description: site.tagline,
    url: base,
    email: approval.contact.email?.status === "APPROVED" ? approval.contact.email.value : undefined,
    telephone:
      approval.contact.phone?.status === "APPROVED" ? approval.contact.phone.value : undefined,
    social: approval.social,
  });

  const webSitePayload = buildWebSiteJsonLd({
    name: site.name,
    url: base,
    description: site.tagline,
    inLanguage: "en",
  });

  return (
    <html lang="en" dir="ltr" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        {children}
        <Script
          id="ld-person"
          type="application/ld+json"
          // `strategy="beforeInteractive"` ensures search engines see
          // the JSON-LD on first byte. The script is a single inline
          // payload; it does not need deferred execution.
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: encodeJsonLd(personPayload) }}
        />
        <Script
          id="ld-website"
          type="application/ld+json"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: encodeJsonLd(webSitePayload) }}
        />
      </body>
    </html>
  );
}