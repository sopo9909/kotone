#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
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

const demoTxt = join(assets, "cli-demo.txt");
const output = existsSync(demoTxt)
  ? readFileSync(demoTxt, "utf8")
  : "npx kotone examples/readme.txt";

function escapeXml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function wrapLine(line, width = 86) {
  if (line.length <= width) return [line];
  const out = [];
  for (let i = 0; i < line.length; i += width) out.push(line.slice(i, i + width));
  return out;
}

function terminalSvg(bodyLines, cursor = false) {
  const lines = bodyLines.flatMap((line) => wrapLine(line)).slice(0, 20);
  const text = lines
    .map((line, i) => {
      const y = 86 + i * 21;
      return `<text x="36" y="${y}" font-family="WenQuanYi Micro Hei, monospace" font-size="14" fill="#2b241c">${escapeXml(line)}</text>`;
    })
    .join("\n");
  const last = lines.at(-1) ?? "";
  const caret = cursor
    ? `<rect x="${36 + last.length * 8}" y="${70 + (lines.length - 1) * 21}" width="8" height="16" fill="#b33a2b"/>`
    : "";
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="980" height="560" viewBox="0 0 980 560">
  <rect width="980" height="560" fill="#efe6d6"/>
  <rect x="16" y="16" width="948" height="528" rx="10" fill="#faf6ee" stroke="#d5cbb8"/>
  <circle cx="44" cy="44" r="7" fill="#b33a2b"/>
  <circle cx="66" cy="44" r="7" fill="#e8d39a"/>
  <circle cx="88" cy="44" r="7" fill="#3f5d4e"/>
  <text x="120" y="48" font-family="WenQuanYi Micro Hei, sans-serif" font-size="14" fill="#6a5f55">kotone — 터미널</text>
  ${text}
  ${caret}
</svg>`;
}

const compact = [
  "examples/readme.txt  9 findings",
  "",
  "  1:1   warning  KT009  결론적으로",
  "  1:11  warning  KT008  다양한 측면",
  "  1:20  warning  KT008  핵심적인",
  "  1:30  warning  KT021  다고 할 수 있",
  "  2:1   warning  KT028  이 글에서는",
  "  2:11  info     KT017  를 기반으로",
  "  2:18  warning  KT019  분석을 수행",
  "  3:5   error    KT005  되어지",
  "",
  "  1 error   6 warning   2 info",
];
const frames = [
  terminalSvg(["$ "], true),
  terminalSvg(["$ npx kotone examples/readme.txt"], true),
  terminalSvg(["$ npx kotone examples/readme.txt", "", ...compact]),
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
    "0.7",
    "-i",
    pngs[0],
    "-loop",
    "1",
    "-t",
    "1.1",
    "-i",
    pngs[1],
    "-loop",
    "1",
    "-t",
    "4.5",
    "-i",
    pngs[2],
    "-filter_complex",
    "[0][1][2]concat=n=3:v=1:a=0,fps=8,split[s0][s1];[s0]palettegen=max_colors=64[p];[s1][p]paletteuse",
    gif,
  ],
  { stdio: "inherit" },
);
console.log("wrote", gif);
