import { ImageResponse } from "next/og";

export const alt = "Nirachain: the general-purpose blockchain for the modern era";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: 80, background: "#070c09", color: "#f4faf6" }}>
      <div style={{ display: "flex", flexDirection: "column", fontSize: 60, lineHeight: 1.1, letterSpacing: -2.5 }}>
        <span>The general-purpose</span><span>blockchain for</span><span>the modern era.</span>
        <span style={{ marginTop: 44, fontSize: 34, letterSpacing: -0.5, color: "#36e4a0" }}>nirachain.com</span>
      </div>
      <svg width="270" height="270" viewBox="80 80 352 352"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#1359a8" /><stop offset=".5" stopColor="#15a8a0" /><stop offset="1" stopColor="#1bec8a" /></linearGradient></defs><rect x="80" y="80" width="352" height="352" rx="64" fill="url(#g)" /><path d="M125 178l54-34h15l192 124v50l-25 15-177-116v148h-59zM207 254h4l128 87v5l-41 22h-13l-78-50zM324 145h63v100l-63-39z" fill="#fff" /></svg>
    </div>,
    size,
  );
}
