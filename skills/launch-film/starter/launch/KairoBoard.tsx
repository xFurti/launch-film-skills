/**
 * Storyboard stills for the Kairo launch film (tappa 2). One finished frame per scene, rendered with the
 * same modules the film will animate. Render: npx remotion still src/index.ts KairoBoard out.png --props='{"scene":1}'
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Fonts, displayStyle } from "./fonts";
import { KAIRO as B } from "./brand";
import { Stage } from "./Stage";
import { Phone } from "./Phone";
import { KairoFaceId, KairoHome, KairoInsights, KairoSend } from "./screens/KairoScreens";
import { AppIcon, Lockup } from "./Logo";

const Title: React.FC<{ children: React.ReactNode; size: number; style?: React.CSSProperties }> = ({ children, size, style }) => (
  <div style={{ ...displayStyle(size, 650), color: B.ink, lineHeight: 1.02, ...style }}>{children}</div>
);

const S1 = () => (
  <Stage>
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 6 }}>
      <Title size={150}>Your money.</Title>
      <Title size={150} style={{ background: `linear-gradient(90deg, ${B.accentHi}, ${B.accent} 60%, ${B.accentLo})`, WebkitBackgroundClip: "text", color: "transparent", paddingBottom: 24, marginBottom: -24 }}>Moving.</Title>
    </AbsoluteFill>
  </Stage>
);

const S2 = () => (
  <Stage glow={B.accent} glowAt={[50, 62]} glowSize={1100} glowStrength={0.18}>
    <Phone x={960} y={600} width={430} rotateX={14} rotateY={-16} rotateZ={2} glare={0.35}>
      <KairoHome balance={12480.36} />
    </Phone>
  </Stage>
);

const S3 = () => (
  <Stage glow={B.accent} glowAt={[52, 80]} glowSize={1300} glowStrength={0.16}>
    <Phone x={1000} y={330} width={900} rotateX={24} rotateY={-12} rotateZ={-4} glare={0.6} shadow={0}>
      <KairoSend amount="42,500" hotKey="0" />
    </Phone>
  </Stage>
);

const S4 = () => (
  <Stage glow={B.accent} glowAt={[34, 60]} glowSize={900} glowStrength={0.14}>
    <Phone x={640} y={560} width={400} rotateX={8} rotateY={22} rotateZ={-2} glare={0.2}>
      <KairoInsights draw={1} />
    </Phone>
    <div style={{ position: "absolute", left: 1060, top: 400 }}>
      <Title size={96}>Every euro,</Title>
      <Title size={96} style={{ color: B.dim }}>explained.</Title>
    </div>
  </Stage>
);

const S5 = () => (
  <Stage glow={B.accent} glowAt={[66, 55]} glowSize={800} glowStrength={0.12}>
    <div style={{ position: "absolute", left: 230, top: 440 }}>
      <Title size={150}>Only you.</Title>
    </div>
    <Phone x={1340} y={560} width={380} rotateX={4} rotateY={-14} glare={0.45}>
      <KairoFaceId done={1} />
    </Phone>
  </Stage>
);

const S6 = () => (
  <AbsoluteFill style={{ background: B.accent, overflow: "hidden" }}>
    <AbsoluteFill style={{ background: `radial-gradient(900px 700px at 30% 25%, ${B.accentHi}, transparent 70%), radial-gradient(1000px 800px at 80% 90%, ${B.accentLo}, transparent 70%)` }} />
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: "scale(1)", filter: "drop-shadow(0 30px 60px rgba(120,20,0,0.45))" }}>
        <AppIcon brand={{ ...B, accent: "#fff", accentHi: "#fff", accentLo: "#FFE2D6" }} size={300} markColor={B.accent} />
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);

const S7 = () => (
  <Stage>
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 44 }}>
      <Lockup brand={B} size={120} />
      <div style={{ ...displayStyle(44, 500), color: B.dim }}>{B.tagline}</div>
    </AbsoluteFill>
  </Stage>
);

const SCENES = [S1, S2, S3, S4, S5, S6, S7];

export const KairoBoard: React.FC<{ scene: number }> = ({ scene }) => {
  const S = SCENES[Math.max(0, Math.min(SCENES.length - 1, scene - 1))];
  return (
    <AbsoluteFill>
      <Fonts />
      <S />
    </AbsoluteFill>
  );
};
