#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const assets = join(root, "assets");
mkdirSync(assets, { recursive: true });

function svgToPng(svgPath, pngPath, width) {
  const svg = readFileSync(svgPath);
  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: width },
    font: {
      loadSystemFonts: true,
      fontDirs: ["/usr/share/fonts/truetype/wqy", "/usr/share/fonts"],
    },
    background: "#f3ecdf",
  });
  writeFileSync(pngPath, resvg.render().asPng());
  console.log("wrote", pngPath);
}

svgToPng(join(assets, "og.svg"), join(assets, "og.png"), 1280);
svgToPng(join(assets, "hero.svg"), join(assets, "hero.png"), 1400);
svgToPng(join(assets, "before-after.svg"), join(assets, "before-after.png"), 1400);

mkdirSync(join(root, "apps/web/public"), { recursive: true });
writeFileSync(join(root, "apps/web/public/og.png"), readFileSync(join(assets, "og.png")));

const command = "npm run kotone -- examples/readme.txt";
const demoTxt = readFileSync(join(assets, "cli-demo.txt"), "utf8").replace(/\s+$/, "");

function escapeXml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function wrapLine(line, width = 92) {
  if (line.length <= width) return [line];
  const out = [];
  for (let i = 0; i < line.length; i += width) out.push(line.slice(i, i + width));
  return out;
}

const LINE = 15;

function terminalSvg(bodyLines, cursor, height) {
  const lines = bodyLines.flatMap((line) => wrapLine(line));
  const text = lines
    .map((line, i) => {
      const y = 72 + i * LINE;
      return `<text x="36" y="${y}" xml:space="preserve" font-family="WenQuanYi Micro Hei, monospace" font-size="12" fill="#2b241c">${escapeXml(line)}</text>`;
    })
    .join("\n");
  const last = lines.at(-1) ?? "";
  const caret = cursor
    ? `<rect x="${36 + Math.min(last.length, 70) * 7.2}" y="${58 + (lines.length - 1) * LINE}" width="8" height="14" fill="#b33a2b"/>`
    : "";
  const innerH = height - 32;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="980" height="${height}" viewBox="0 0 980 ${height}">
  <rect width="980" height="${height}" fill="#efe6d6"/>
  <rect x="16" y="16" width="948" height="${innerH}" rx="10" fill="#faf6ee" stroke="#d5cbb8"/>
  <circle cx="44" cy="40" r="7" fill="#b33a2b"/>
  <circle cx="66" cy="40" r="7" fill="#e8d39a"/>
  <circle cx="88" cy="40" r="7" fill="#3f5d4e"/>
  <text x="120" y="44" font-family="WenQuanYi Micro Hei, sans-serif" font-size="13" fill="#6a5f55">kotone — 터미널</text>
  ${text}
  ${caret}
</svg>`;
}

const outputLines = demoTxt.split("\n");
const fullBody = [`$ ${command}`, "", ...outputLines];
const height = Math.max(560, 72 + fullBody.flatMap((line) => wrapLine(line)).length * LINE + 28);

const frames = [
  terminalSvg([`$ ${command}`], true, height),
  terminalSvg(fullBody, false, height),
];

const tmp = join(assets, ".frames");
mkdirSync(tmp, { recursive: true });
const pngs = [];
frames.forEach((svg, i) => {
  const svgPath = join(tmp, `f${i}.svg`);
  const pngPath = join(tmp, `f${i}.png`);
  writeFileSync(svgPath, svg);
  svgToPng(svgPath, pngPath, 980);
  pngs.push(pngPath);
});

const gif = join(assets, "cli-demo.gif");
execFileSync(
  "ffmpeg",
  [
    "-y",
    "-loop",
    "1",
    "-t",
    "1.4",
    "-i",
    pngs[0],
    "-loop",
    "1",
    "-t",
    "4.8",
    "-i",
    pngs[1],
    "-filter_complex",
    "[0][1]concat=n=2:v=1:a=0,fps=8,split[s0][s1];[s0]palettegen=max_colors=64[p];[s1][p]paletteuse",
    gif,
  ],
  { stdio: "inherit" },
);
console.log("wrote", gif);
