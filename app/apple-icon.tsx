import { readFileSync } from "node:fs";
import { ImageResponse } from "next/og";

import { siteConfig } from "@/lib/site-config";

const mark = readFileSync(
  `${process.cwd()}/public${siteConfig.brand.mark.src}`,
).toString("base64");
const markSrc = `data:image/png;base64,${mark}`;

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FAF7F4",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse requires a plain img */}
        <img
          src={markSrc}
          alt=""
          width={136}
          height={132}
          style={{ objectFit: "contain" }}
        />
      </div>
    ),
    {
      ...size,
    },
  );
}
