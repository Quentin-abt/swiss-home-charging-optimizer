import { ImageResponse } from "next/og";

import { getStaticTranslator } from "@/i18n/static-translator";

import { TARIFFS_YEAR } from "@/lib/data/tariffs";

/**
 * Share image (Open Graph and Twitter), 1200×630, generated at build time
 * with next/og: site name and icon, the tenant's question and a short,
 * sourced tagline. Colors are the design tokens (docs/design.md). It uses
 * next/og's built-in font, because ImageResponse needs TTF/OTF files.
 */

const size = { width: 1200, height: 630 };

/** Alt text translated from fr.json (generateImageMetadata, not a constant). */
export async function generateImageMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getStaticTranslator(locale);
  return [
    { id: "share", alt: t("ShareImage.alt"), size, contentType: "image/png" },
  ];
}

/** lucide "plug-zap" (ISC licence), same icon as the site header. */
function PlugZap() {
  return (
    <svg
      width="56"
      height="56"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#ffffff"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z" />
      <path d="m2 22 3-3" />
      <path d="M7.5 13.5 10 11" />
      <path d="M10.5 16.5 13 14" />
      <path d="m18 3-4 4h6l-4 4" />
    </svg>
  );
}

export default async function ShareImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getStaticTranslator(locale);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 72px",
        background: "#ffffff",
        borderTop: "16px solid #1f5d3f",
        color: "#15191d",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 88,
            height: 88,
            borderRadius: 20,
            background: "#1f5d3f",
          }}
        >
          <PlugZap />
        </div>
        <div style={{ fontSize: 40, fontWeight: 700 }}>{t("Layout.brand")}</div>
      </div>
      <div
        style={{
          fontSize: 58,
          fontWeight: 700,
          lineHeight: 1.15,
          letterSpacing: "-0.01em",
        }}
      >
        {/* Plain text: the highlight tag is only styled on the web page. */}
        {t.markup("HomePage.title", { highlight: (chunks) => chunks })}
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 30,
          color: "#555d65",
          paddingTop: 24,
          borderTop: "2px solid #d9ddda",
        }}
      >
        {t("ShareImage.tagline", { year: String(TARIFFS_YEAR) })}
      </div>
    </div>,
    size,
  );
}
