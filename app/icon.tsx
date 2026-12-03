import { ImageResponse } from "next/og";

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
        <div
          style={{
            width: 42,
            height: 48,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            paddingTop: 3,
            border: "2px solid #A8705A",
            borderTopLeftRadius: 21,
            borderTopRightRadius: 21,
            color: "#8E5A46",
            fontSize: 16,
            letterSpacing: 1.5,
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
