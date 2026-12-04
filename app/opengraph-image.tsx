import { readFileSync } from "node:fs";
import { ImageResponse } from "next/og";

import { siteConfig } from "@/lib/site-config";

const fullLogo = readFileSync(
  `${process.cwd()}/public${siteConfig.brand.full.src}`,
).toString("base64");
const fullLogoSrc = `data:image/png;base64,${fullLogo}`;

export const alt = `${siteConfig.name} — maquiagem e penteado para eventos em ${siteConfig.location.label}`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          position: "relative",
          overflow: "hidden",
          backgroundColor: "#FAF7F4",
          padding: "72px 88px",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 92,
            right: -64,
            width: 340,
            height: 430,
            display: "flex",
            border: "2px solid rgba(168, 112, 90, 0.28)",
            borderTopLeftRadius: 170,
            borderTopRightRadius: 170,
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 128,
            right: -24,
            width: 260,
            height: 330,
            display: "flex",
            border: "1px solid rgba(201, 162, 39, 0.35)",
            borderTopLeftRadius: 130,
            borderTopRightRadius: 130,
          }}
        />

        <div style={{ display: "flex", alignItems: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse requires a plain img */}
          <img
            src={fullLogoSrc}
            alt=""
            width={210}
            height={150}
            style={{ objectFit: "contain" }}
          />
        </div>

        <div
          style={{
            marginTop: "auto",
            display: "flex",
            flexDirection: "column",
            maxWidth: 860,
          }}
        >
          <div
            style={{
              fontSize: 62,
              lineHeight: 1.12,
              color: "#2B2B2B",
            }}
          >
            {siteConfig.tagline}
          </div>

          <div
            style={{
              marginTop: 34,
              display: "flex",
              alignItems: "center",
              gap: 18,
            }}
          >
            <div
              style={{
                width: 64,
                height: 2,
                display: "flex",
                backgroundColor: "#C9A227",
              }}
            />
            <div style={{ fontSize: 28, color: "#8E5A46" }}>
              {siteConfig.location.region}
            </div>
            <div style={{ fontSize: 28, color: "#A8705A" }}>·</div>
            <div style={{ fontSize: 28, color: "#8E5A46" }}>
              {siteConfig.attendance.home}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
