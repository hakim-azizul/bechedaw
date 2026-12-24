import { ImageResponse } from "next/og";
import { DEFAULT_IMAGE } from "@/lib/seo";

// The default share image of every page without its own photo: the home hero in brand colors,
// forest green with a cream logo tile and the light terracotta highlight. Made once at build time.
export const alt = DEFAULT_IMAGE.alt;
export const size = { width: DEFAULT_IMAGE.width, height: DEFAULT_IMAGE.height };
export const contentType = "image/png";

const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none"><rect width="32" height="32" rx="8" fill="#f6f1e7"/><g transform="translate(16 16) scale(0.84) translate(-17.6 -15.5)" stroke-linecap="round" stroke-linejoin="round"><path d="M9.6 3.6V19.4A8 8 0 1 0 22.74 13.27" stroke="#2f4b3c" stroke-width="4.8"/><path d="M22.74 13.27A8 8 0 0 0 15.13 11.79M18.86 14.12L15.13 11.79L16.78 7.71" stroke="#b84a26" stroke-width="3.8"/></g></svg>`;

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#2f4b3c",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs a plain img */}
          <img src={`data:image/svg+xml,${encodeURIComponent(logo)}`} width={96} height={96} alt="" />
          <span style={{ fontSize: 44, fontWeight: 700 }}>bechedaw</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", flexWrap: "wrap", fontSize: 76, fontWeight: 700, lineHeight: 1.1 }}>
            <span>Give good things a&nbsp;</span>
            <span style={{ color: "#f2a487" }}>second home</span>
          </div>
          <span style={{ fontSize: 34, color: "#f6f1e7" }}>
            Buy and sell pre-owned goods across Bangladesh.
          </span>
        </div>
      </div>
    ),
    size,
  );
}
