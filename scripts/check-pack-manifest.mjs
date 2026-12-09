#!/usr/bin/env node
/**
 * npm pack --dry-run per publishable package: files, size, package.json fields.
 */
import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const PACKAGES = [
  {
    dir: "packages/core",
    name: "kotone-core",
    needsBin: false,
    needsExports: true,
  },
  {
    dir: "packages/mcp",
    name: "kotone-mcp",
    needsBin: true,
    needsExports: true,
  },
  {
    dir: "packages/cli",
    name: "kotone-cli",
    needsBin: true,
    needsExports: false,
  },
];

const REQUIRED_KEYS = ["name", "version", "description", "license", "repository", "engines", "keywords", "files"];
const FORBIDDEN_FILE = /(\.map$|\/test\/|\.test\.|\/src\/|\.env|secret|credentials)/i;

export function inspectPackage(pkg) {
  const problems = [];
  const jsonPath = join(root, pkg.dir, "package.json");
  const json = JSON.parse(readFileSync(jsonPath, "utf8"));
  if (json.name !== pkg.name) problems.push(`${pkg.dir} name ${json.name} != ${pkg.name}`);
  for (const key of REQUIRED_KEYS) {
    if (json[key] == null || (Array.isArray(json[key]) && json[key].length === 0)) {
      problems.push(`${pkg.dir} missing ${key}`);
    }
  }
  if (json.license !== "MIT") problems.push(`${pkg.dir} license ${json.license}`);
  if (json.version !== "0.1.0") problems.push(`${pkg.dir} version ${json.version}`);
  if (json.publishConfig?.access !== "public") problems.push(`${pkg.dir} publishConfig.access not public`);
  if (!json.engines?.node) problems.push(`${pkg.dir} engines.node missing`);
  if (pkg.needsBin && !json.bin) problems.push(`${pkg.dir} bin missing`);
  if (pkg.needsExports && !json.exports) problems.push(`${pkg.dir} exports missing`);
  if (pkg.name === "kotone-cli") {
    if (json.bin?.kotone !== "./dist/bin.js") problems.push(`${pkg.dir} bin.kotone missing`);
    if (json.dependencies?.["kotone-core"] !== "^0.1.0") {
      problems.push(`${pkg.dir} must depend on kotone-core ^0.1.0`);
    }
  }
  if (pkg.name === "kotone-mcp" && json.bin?.["kotone-mcp"] !== "./dist/bin.js") {
    problems.push(`${pkg.dir} bin.kotone-mcp missing`);
  }
  if (pkg.name === "kotone-mcp" && json.dependencies?.["kotone-core"] !== "^0.1.0") {
    problems.push(`${pkg.dir} must depend on kotone-core ^0.1.0`);
  }
  if (!existsSync(join(root, pkg.dir, "LICENSE"))) problems.push(`${pkg.dir} LICENSE missing`);
  const packed = JSON.parse(
    execSync("npm pack --dry-run --json", { cwd: join(root, pkg.dir), encoding: "utf8" }),
  );
  const info = Array.isArray(packed) ? packed[0] : packed;
  const files = info?.files ?? [];
  const names = files.map((file) => file.path ?? file);
  for (const name of names) {
    if (FORBIDDEN_FILE.test(String(name))) problems.push(`${pkg.dir} pack includes ${name}`);
  }
  if (!names.some((name) => String(name).replace(/\\/g, "/").endsWith("LICENSE"))) {
    problems.push(`${pkg.dir} pack missing LICENSE`);
  }
  const size = files.reduce((sum, file) => sum + (file.size ?? 0), 0);
  return { problems, names, size, filename: info?.filename, version: json.version };
}

const runningDirect =
  Boolean(process.argv[1]) && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (runningDirect) {
  let failed = false;
  for (const pkg of PACKAGES) {
    const result = inspectPackage(pkg);
    console.log(
      `${pkg.name} ${result.filename ?? ""} ${result.names.length} files ${(result.size / 1024).toFixed(1)}KB`,
    );
    for (const name of result.names.slice(0, 40)) console.log(`  ${name}`);
    if (result.names.length > 40) console.log(`  … ${result.names.length - 40} more`);
    if (result.problems.length) {
      failed = true;
      console.error(result.problems.join("\n"));
    }
  }
  if (failed) process.exit(1);
  console.log("pack manifest ok");
}
