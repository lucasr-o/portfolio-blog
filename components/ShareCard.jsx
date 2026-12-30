import { profile } from "@/data/profile";

// Rendered to PNG by next/og at export time.
export default function ShareCard({ title, portrait }) {
  const letters = Array.from(title);
  const display = letters.length > 115 ? letters.slice(0, 112).join("") + "…" : title;
  return <div style={{
    display: "flex", width: "100%", height: "100%", padding: "68px 80px",
    flexDirection: "column", justifyContent: "space-between", color: "#11110f",
    backgroundImage: "linear-gradient(120deg, #fbfaf7 55%, #dceaf9 100%)",
  }}>
    <div style={{ display: "flex", alignItems: "center", fontSize: 38 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`data:image/jpeg;base64,${portrait.toString("base64")}`} width={88} height={88} alt="" style={{ borderRadius: "50%", marginRight: 24 }} />
      {profile.shortName}
    </div>
    <div style={{
      display: "flex", fontSize: display.length > 68 ? 51 : display.length > 38 ? 68 : 88,
      lineHeight: 1.08, letterSpacing: "-0.045em", fontWeight: 700, wordBreak: "break-word",
    }}>{display}</div>
    <div style={{ display: "flex", color: "#0759b7", fontSize: 32 }}>lucas-reis.com</div>
  </div>;
}
