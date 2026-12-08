import { existsSync, lstatSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

export type ExpandError = "missing" | "directory" | "empty-glob";

export interface ExpandResult {
  files: string[];
  error?: ExpandError;
}

export function expandPathPattern(pattern: string): ExpandResult {
  if (/[*?]/.test(pattern)) {
    const files = expandGlob(pattern);
    if (files.length === 0) return { files: [], error: "empty-glob" };
    return { files };
  }
  if (!existsSync(pattern)) return { files: [pattern], error: "missing" };
  if (lstatSync(pattern).isDirectory()) return { files: [], error: "directory" };
  return { files: [pattern] };
}

function globToRegExp(glob: string): RegExp {
  const escaped = glob
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*/g, "[^/]*")
    .replace(/\?/g, "[^/]");
  return new RegExp(`^${escaped}$`);
}

function expandGlob(pattern: string): string[] {
  const slash = pattern.replace(/\\/g, "/");
  const last = slash.lastIndexOf("/");
  const dir = last === -1 ? "." : pattern.slice(0, last);
  const fileGlob = slash.slice(last + 1);
  if (fileGlob.includes("**") || dir.includes("**") || dir.includes("*")) {
    return [];
  }
  if (!existsSync(dir) || !lstatSync(dir).isDirectory()) return [];
  const re = globToRegExp(fileGlob);
  return readdirSync(dir)
    .filter((name) => re.test(name) && lstatSync(join(dir, name)).isFile())
    .map((name) => join(dir, name))
    .sort();
}

export interface KotoneConfig {
  disable: string[];
}

export function loadConfig(cwd: string): KotoneConfig {
  let dir = cwd;
  while (true) {
    const path = join(dir, ".kotonerc.json");
    if (existsSync(path) && lstatSync(path).isFile()) {
      try {
        const raw = JSON.parse(readFileSync(path, "utf8")) as { disable?: unknown };
        const disable = Array.isArray(raw.disable)
          ? raw.disable.filter((item): item is string => typeof item === "string")
          : [];
        return { disable };
      } catch {
        return { disable: [] };
      }
    }
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return { disable: [] };
}
