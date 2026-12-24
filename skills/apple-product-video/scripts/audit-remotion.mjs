#!/usr/bin/env node
/**
 * apple-product-video — Automated Remotion / Web-Motion Code Auditor
 * Zero-dependency static analyzer checking codebases against the Apple Product Video Framework.
 *
 * Usage:
 *   node scripts/audit-remotion.mjs <path-to-src-or-file> [--json]
 */

import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const jsonMode = args.includes("--json");
const targetArg = args.find((a) => !a.startsWith("-")) || ".";

function collectFiles(targetPath) {
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) return [targetPath];
  const out = [];
  for (const entry of fs.readdirSync(targetPath, { withFileTypes: true })) {
    if (["node_modules", ".git", "dist", "out", "build"].includes(entry.name)) continue;
    const full = path.join(targetPath, entry.name);
    if (entry.isDirectory()) out.push(...collectFiles(full));
    else if (/\.(tsx?|jsx?|css)$/.test(entry.name)) out.push(full);
  }
  return out;
}

function hexToHueBucket(hex) {
  const clean = hex.replace("#", "").toLowerCase();
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  if (full.length !== 6) return null;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d <= 28 / 255) return null; // Neutral grayscale & cool slate ink
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
  else if (max === g) h = ((b - r) / d + 2) * 60;
  else h = ((r - g) / d + 4) * 60;
  return Math.round(h / 36) % 10; // 10 perceptual hue families (36 deg each)
}

function auditFiles(files) {
  const findings = [];
  const accentHues = new Set();
  const hueFamilies = new Set();
  let audioCount = 0;
  let studioPatterns = {
    whipOrSnapBezier: false,
    depthOfFieldBlur: false,
    clipPathOrMask: false,
    spatialTransform: false,
  };

  const projectLoadsFonts = files.some((f) => /new FontFace\(|@remotion\/fonts|loadFont\(/.test(fs.readFileSync(f, "utf8")));
  for (const file of files) {
    const content = fs.readFileSync(file, "utf8");
    const lines = content.split(/\r?\n/);
    const rel = path.relative(process.cwd(), file) || file;

    lines.forEach((line, i) => {
      const ln = i + 1;
      const trimmed = line.trim();
      if (trimmed.startsWith("//") || trimmed.startsWith("*")) return;

      // 1. Ban Easing.linear / CSS linear timing on motion
      if (/\bEasing\.linear\b/.test(line) || /transition\s*:[^;]*\blinear\b/.test(line)) {
        findings.push({
          severity: "FAIL",
          pillar: "Animation",
          file: rel,
          line: ln,
          rule: "no-linear-motion",
          message: "Linear motion detected. Use a measured curve from launch/motion.ts: settle (arrivals), accelerate (exits), whip (travel), soft (drifts).",
        });
      }

      // 2. Ban toy bouncy springs (damping < 20)
      const dampMatch = line.match(/\bdamping\s*:\s*(\d+(?:\.\d+)?)/);
      if (dampMatch && parseFloat(dampMatch[1]) < 20) {
        findings.push({
          severity: "FAIL",
          pillar: "Animation",
          file: rel,
          line: ln,
          rule: "no-toy-bounce",
          message: `Low spring damping (${dampMatch[1]}). Use critically damped springs (damping >= 24) to avoid cartoonish bounce.`,
        });
      }

      // 3. Detect loud SFX without gain staging (volume >= 0.8 on sfx files)
      if (/sfx/i.test(line) && /volume\s*=\s*\{?\s*(1(\.0+)?|0\.[89]\d*)\s*\}?/.test(line)) {
        findings.push({
          severity: "WARN",
          pillar: "Sound",
          file: rel,
          line: ln,
          rule: "sfx-too-loud",
          message: "SFX volume appears loud (>= 0.8). Keep SFX volume between 0.15 and 0.6, under the music.",
        });
      }

      // 4. Detect rainbow multi-hue text gradients (monochrome metallic gradients allowed)
      if (/WebkitTextFillColor\s*:\s*["']transparent["']/.test(line)) {
        const ctxLines = lines.slice(Math.max(0, i - 3), i + 2).join(" ");
        const gradHexes = ctxLines.match(/#[0-9a-fA-F]{3,6}\b/g) || [];
        const gradFamilies = new Set(gradHexes.map(hexToHueBucket).filter((x) => x !== null));
        if (gradFamilies.size >= 2) {
          findings.push({
            severity: "WARN",
            pillar: "Branding",
            file: rel,
            line: ln,
            rule: "no-rainbow-text",
            message: `Multi-hue rainbow gradient text detected (${gradFamilies.size} hue families). Keep text solid or single-hue metallic.`,
          });
        }
      }

      // 5. System font fallbacks instead of loaded typefaces (SF Pro is never installed on render machines)
      if (/(fontFamily|FONT\w*\s*=|^\s*["'`])/.test(line) && /(-apple-system|BlinkMacSystemFont|system-ui|"SF Pro|'SF Pro)/.test(line) && !projectLoadsFonts) {
        findings.push({ severity: "FAIL", pillar: "Design", file: rel, line: ln, rule: "system-font-fallback",
          message: "fontFamily relies on system/SF Pro fallbacks but the project never loads fonts. Mount <Fonts/> (launch/fonts.tsx) and use displayStyle." });
      }
      // 6. Bezier values that are not one of the measured curves
      const bz = line.match(/Easing\.bezier\(\s*([-0-9.]+)\s*,\s*([-0-9.]+)\s*,\s*([-0-9.]+)\s*,\s*([-0-9.]+)\s*\)/);
      if (bz) {
        const v = bz.slice(1, 5).map(Number);
        const known = [[0.34,0,0.66,1],[1,0,0,1],[0.99,0,0.67,1],[0.04,0,0,1],[0.2,0.8,0.2,1],[0.76,0,0.24,1]];
        if (!known.some((k) => k.every((x, j) => Math.abs(x - v[j]) < 0.02))) {
          findings.push({ severity: "WARN", pillar: "Animation", file: rel, line: ln, rule: "unmeasured-bezier",
            message: `Easing.bezier(${v.join(", ")}) is not a measured curve. Prefer launch/motion.ts (soft/whip/accelerate/settle) or document where you measured it.` });
        }
      }
      // 7. Hardware drawn as a CSS box with a thick border
      if (/(phone|iphone|watch|device|bezel|laptop|ipad)/i.test(line) && /border\s*:\s*["'`]?\s*(\d{1,2})px/.test(line) && parseInt(line.match(/border\s*:\s*["'`]?\s*(\d{1,2})px/)[1], 10) >= 6) {
        findings.push({ severity: "FAIL", pillar: "Design", file: rel, line: ln, rule: "css-hardware",
          message: "Device drawn as a CSS box with a thick border. Render hardware in Blender (scripts/blender) or use a real RGBA device frame." });
      }

      // Track <Audio layers
      const audioMatches = line.match(/<Audio\b/g);
      if (audioMatches) audioCount += audioMatches.length;

      // Track non-neutral accent hex colors & perceptual hue families
      const hexes = line.match(/#[0-9a-fA-F]{3,6}\b/g) || [];
      for (const h of hexes) {
        const fam = hexToHueBucket(h);
        if (fam !== null) {
          accentHues.add(h.toLowerCase());
          hueFamilies.add(fam);
        }
      }
    });

    if (/Easing\.bezier\(\s*0\.(8\d|0\d|7\d|19)|CURVES\.(whipCenter|snapCoast|whipExit|uiPrecision)/.test(content)) {
      studioPatterns.whipOrSnapBezier = true;
    }
    if (/\b(prog|tween)\([^)]*["'](soft|whip|travel|accelerate|settle)["']/.test(content)) studioPatterns.whipOrSnapBezier = true;
    if (/filter:\s*[`"'][^`"']*blur\(/.test(content)) studioPatterns.depthOfFieldBlur = true;
    if (/clipPath\s*:|overflow:\s*["']hidden["']/.test(content)) studioPatterns.clipPathOrMask = true;
    if (/scale\(|rotateY\(|rotateX\(|translateY\(/.test(content)) studioPatterns.spatialTransform = true;
  }

  // Palette discipline check by perceptual hue family (shades of 1 brand color pass cleanly!)
  if (hueFamilies.size > 2) {
    findings.push({
      severity: "WARN",
      pillar: "Branding",
      file: targetArg,
      line: 0,
      rule: "palette-creep",
      message: `Found ${hueFamilies.size} distinct hue families across ${accentHues.size} accent hexes (${[...accentHues].slice(0, 6).join(", ")}). Lock to 1 loud brand hue family.`,
    });
  }

  // Music only is a valid choice; too many layers feels cluttered
  if (audioCount > 24) {
    findings.push({
      severity: "WARN",
      pillar: "Sound",
      file: targetArg,
      line: 0,
      rule: "sfx-spam",
      message: `Found ${audioCount} <Audio> layers. Run the Subtraction Pass—keep only functional micro-SFX.`,
    });
  }

  // Anti-PowerPoint craft check
  if (!studioPatterns.whipOrSnapBezier) {
    findings.push({
      severity: "WARN",
      pillar: "Animation",
      file: targetArg,
      line: 0,
      rule: "missing-studio-curves",
      message: "No measured speed-graph curves found (launch/motion.ts prog/tween with soft|whip|accelerate|settle).",
    });
  }

  const fails = findings.filter((f) => f.severity === "FAIL").length;
  const warns = findings.filter((f) => f.severity === "WARN").length;
  const score = Math.max(0, 18 - fails * 3 - warns * 1);

  return {
    target: targetArg,
    filesScanned: files.length,
    score,
    maxScore: 18,
    verdict:
      score >= 17
        ? "CODE CLEAN (says nothing about how the film looks: run motion-check.py and look at the frames)"
        : score >= 13
          ? "CODE ISSUES (tighten curves, subtract noise)"
          : "FAIL (Redesign static frames & lock brand constraints first)",
    stats: {
      accentColorsFound: [...accentHues],
      audioLayers: audioCount,
      studioPatterns,
    },
    findings,
  };
}

try {
  const files = collectFiles(targetArg);
  if (files.length === 0) {
    console.error(`No .ts/.tsx/.js/.jsx/.css files found under: ${targetArg}`);
    process.exit(1);
  }
  const report = auditFiles(files);
  if (jsonMode) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`\n=== Apple Product Video Code Audit ===`);
    console.log(`Target:   ${report.target} (${report.filesScanned} file${report.filesScanned === 1 ? "" : "s"})`);
    console.log(`Score:    ${report.score} / ${report.maxScore}`);
    console.log(`Verdict:  ${report.verdict}`);
    console.log(`Accents:  ${report.stats.accentColorsFound.length ? report.stats.accentColorsFound.join(", ") : "None (Monochrome)"}`);
    console.log(`Audio:    ${report.stats.audioLayers} <Audio> layer(s)`);
    console.log(
      `Patterns: bezier=${report.stats.studioPatterns.whipOrSnapBezier ? "yes" : "no"} | dof-blur=${report.stats.studioPatterns.depthOfFieldBlur ? "yes" : "no"} | mask/clip=${report.stats.studioPatterns.clipPathOrMask ? "yes" : "no"} | spatial=${report.stats.studioPatterns.spatialTransform ? "yes" : "no"}`
    );
    if (report.findings.length === 0) {
      console.log(`\nPASS: Zero automated violations found. This is not a quality verdict: look at the frames and listen.\n`);
    } else {
      console.log(`\nFindings (${report.findings.length}):`);
      for (const f of report.findings) {
        const loc = f.line ? `${f.file}:${f.line}` : f.file;
        console.log(`  [${f.severity}] (${f.pillar} · ${f.rule}) ${loc}\n         ${f.message}`);
      }
      console.log("");
    }
  }
  process.exit(report.findings.some((f) => f.severity === "FAIL") ? 2 : 0);
} catch (err) {
  console.error(`Audit error: ${err.message}`);
  process.exit(1);
}
