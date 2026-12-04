import { readFileSync } from "node:fs";
import { ImageResponse } from "next/og";

import { siteConfig } from "@/lib/site-config";

const mark = readFileSync(
  `${process.cwd()}/public${siteConfig.brand.mark.src}`,
).toString("base64");
const markSrc = `data:image/png;base64,${mark}`;

export const size = {
  width: 64,
  height: 64,
};
export const contentType = "image/png";

export default function Icon() {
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
          width={52}
          height={50}
          style={{ objectFit: "contain" }}
        />
      </div>
    ),
    {
      ...size,
    },
  );
}
