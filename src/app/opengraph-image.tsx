import { ImageResponse } from "next/og";
export const alt = "Builder Story: You built a lot. Make it a story.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: "#0c100a",
        color: "#f5f6ee",
        padding: "62px 70px",
        flexDirection: "column",
        fontFamily: "sans-serif",
        position: "relative",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 28 }}>
        <svg width="42" height="42" viewBox="0 0 48 48">
          <path
            d="M11 18 9 6l12 6h6l12-6-2 12c3 3 4 6 4 10 0 8-6 13-17 13S7 36 7 28c0-4 1-7 4-10Z"
            fill="#c5f277"
          />
          <path d="m16 26 3 3-3 3m8 0h8" stroke="#0c100a" strokeWidth="2.5" fill="none" />
        </svg>
        <span>builderstory.</span>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          marginTop: 48,
          fontSize: 86,
          fontWeight: 700,
          letterSpacing: "-5px",
          lineHeight: 1.03,
        }}
      >
        <span>You built a lot.</span>
        <span style={{ color: "#c5f277" }}>Make it a story.</span>
      </div>
      <div style={{ display: "flex", marginTop: 36, fontSize: 24, color: "#aab59d" }}>
        Your GitHub year. Your obsessions. Your builder twin.
      </div>
      <div
        style={{
          display: "flex",
          position: "absolute",
          right: 70,
          top: 160,
          width: 260,
          height: 330,
          borderRadius: "130px 130px 24px 24px",
          background: "#c5f277",
          color: "#19240c",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 170,
        }}
      >
        ✳
      </div>
      <div
        style={{
          display: "flex",
          marginTop: "auto",
          fontSize: 17,
          color: "#b7c7a5",
          letterSpacing: "2px",
        }}
      >
        FOR THE BEAUTIFULLY CURIOUS
      </div>
    </div>,
    { ...size },
  );
}
