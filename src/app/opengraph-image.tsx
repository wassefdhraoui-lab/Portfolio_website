import { ImageResponse } from "next/og";
import { site, copy } from "@/data/site";
export const alt = `${site.name} — ${copy.social.lines.join(" ")}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "#efefe7",
        color: "#242720",
        padding: "50px 60px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 24,
        }}
      >
        <span>{site.name}</span>
        <span style={{ fontSize: 18 }}>{copy.social.label}</span>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          fontSize: 128,
          letterSpacing: "-9px",
          lineHeight: 1,
        }}
      >
        <span>{copy.social.lines[0]}</span>
        <span style={{ marginLeft: 150 }}>{copy.social.lines[1]}</span>
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          borderTop: "2px solid #242720",
          paddingTop: 24,
          fontSize: 20,
        }}
      >
        <span>{copy.social.disciplines}</span>
        <span style={{ background: "#d9f76a", padding: "8px 16px" }}>
          {copy.social.note}
        </span>
      </div>
    </div>,
    size,
  );
}
