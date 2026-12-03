import { ImageResponse } from "next/og";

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
        <div
          style={{
            width: 116,
            height: 132,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            paddingTop: 8,
            border: "4px solid #A8705A",
            borderTopLeftRadius: 58,
            borderTopRightRadius: 58,
            color: "#8E5A46",
            fontSize: 46,
            letterSpacing: 4,
          }}
        >
          MB
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
