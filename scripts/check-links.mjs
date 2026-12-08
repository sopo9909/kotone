#!/usr/bin/env node
/**
 * Offline local-link checker for README / docs / CONTRIBUTING / package READMEs.
 * http(s) URLs are listed but not fetched.
 */
import { existsSync, lstatSync, readdirSync, readFileSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SKIP_DIRS = new Set(["node_modules", "dist", ".git", "artifacts"]);
const LINK_RE = /(?<!!)\[([^\]]*)\]\(([^)]+)\)/g;

function walkMd(dir, acc = []) {
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(name.name)) continue;
    const full = join(dir, name.name);
    if (name.isDirectory()) walkMd(full, acc);
    else if (extname(name.name) === ".md") acc.push(full);
  }
  return acc;
}

function parseHref(raw) {
  const trimmed = raw.trim().replace(/^<|>$/g, "");
  const url = trimmed.split(/\s+/)[0] ?? "";
  return url.replace(/^<|>$/g, "");
}

export function checkMarkdownLinks(base = root) {
  const files = walkMd(base).filter((file) => {
    const rel = file.slice(base.length + 1);
    return (
      rel.startsWith("README") ||
      rel.startsWith("docs/") ||
      rel.startsWith("CONTRIBUTING") ||
      rel.startsWith("CHANGELOG") ||
      rel.startsWith("packages/cli/README") ||
      rel.startsWith("packages/mcp/README")
    );
  });
  const missing = [];
  const remote = [];
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    LINK_RE.lastIndex = 0;
    let match;
    while ((match = LINK_RE.exec(text)) !== null) {
      const href = parseHref(match[2] ?? "");
      if (!href || href.startsWith("#") || href.startsWith("mailto:")) continue;
      if (/^https?:\/\//i.test(href)) {
        remote.push(`${file.slice(base.length + 1)} → ${href}`);
        continue;
      }
      const pathOnly = href.split("#")[0] ?? "";
      if (!pathOnly) continue;
      const target = resolve(dirname(file), pathOnly);
      if (!existsSync(target)) {
        missing.push(`${file.slice(base.length + 1)} → ${href}`);
      }
    }
  }
  return { files: files.length, missing, remote };
}

export function checkLicenseFields(base = root) {
  const problems = [];
  const rootLicense = readFileSync(join(base, "LICENSE"), "utf8");
  if (!rootLicense.includes("MIT License")) problems.push("root LICENSE is not MIT");
  for (const pkg of ["core", "cli", "mcp"]) {
    const json = JSON.parse(readFileSync(join(base, "packages", pkg, "package.json"), "utf8"));
    if (json.license !== "MIT") problems.push(`packages/${pkg}/package.json license is ${json.license}`);
    const licensePath = join(base, "packages", pkg, "LICENSE");
    if (!existsSync(licensePath)) problems.push(`packages/${pkg}/LICENSE missing`);
    else if (readFileSync(licensePath, "utf8") !== rootLicense) {
      problems.push(`packages/${pkg}/LICENSE does not match root LICENSE`);
    }
  }
  return problems;
}

const runningDirect =
  Boolean(process.argv[1]) && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (runningDirect) {
  const { files, missing, remote } = checkMarkdownLinks();
  const license = checkLicenseFields();
  if (missing.length || license.length) {
    console.error([...missing, ...license].join("\n"));
    process.exit(1);
  }
  console.log(`links ok (${files} markdown files, ${remote.length} http(s) skipped offline, licenses MIT)`);
}
