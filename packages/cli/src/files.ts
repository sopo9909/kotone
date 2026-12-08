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

const SKIP_DIR_NAMES = new Set([".git", "node_modules", "dist"]);

function globToRegExp(glob: string): RegExp {
  let i = 0;
  let out = "";
  const slash = glob.replace(/\\/g, "/");
  while (i < slash.length) {
    if (slash.startsWith("**/", i)) {
      out += "(?:.*/)?";
      i += 3;
      continue;
    }
    if (slash.startsWith("**", i) && (i + 2 === slash.length || slash[i + 2] === "/")) {
      out += ".*";
      i += 2;
      continue;
    }
    const ch = slash[i] ?? "";
    if (ch === "*") out += "[^/]*";
    else if (ch === "?") out += "[^/]";
    else if ("+.^${}()|[]\\".includes(ch)) out += `\\${ch}`;
    else out += ch;
    i += 1;
  }
  return new RegExp(`^${out}$`);
}

function splitGlobBase(pattern: string): { baseDir: string; relGlob: string } {
  const slash = pattern.replace(/\\/g, "/");
  const firstMeta = slash.search(/[*?]/);
  if (firstMeta === -1) {
    return { baseDir: dirname(pattern) || ".", relGlob: slash.slice(slash.lastIndexOf("/") + 1) };
  }
  const prefix = slash.slice(0, firstMeta);
  const cut = prefix.lastIndexOf("/");
  if (cut === -1) return { baseDir: ".", relGlob: slash };
  return { baseDir: pattern.slice(0, cut) || ".", relGlob: slash.slice(cut + 1) };
}

function walkFiles(dir: string, acc: string[] = []): string[] {
  if (!existsSync(dir) || !lstatSync(dir).isDirectory()) return acc;
  for (const name of readdirSync(dir)) {
    if (SKIP_DIR_NAMES.has(name)) continue;
    const full = join(dir, name);
    let st;
    try {
      st = lstatSync(full);
    } catch {
      continue;
    }
    if (st.isDirectory()) walkFiles(full, acc);
    else if (st.isFile()) acc.push(full);
  }
  return acc;
}

function expandGlob(pattern: string): string[] {
  const { baseDir, relGlob } = splitGlobBase(pattern);
  if (!existsSync(baseDir) || !lstatSync(baseDir).isDirectory()) return [];
  const re = globToRegExp(relGlob);
  const prefix = baseDir === "." ? "" : `${baseDir.replace(/\\/g, "/").replace(/\/$/, "")}/`;
  return walkFiles(baseDir)
    .filter((file) => {
      const posix = file.replace(/\\/g, "/");
      const rel = prefix && posix.startsWith(prefix) ? posix.slice(prefix.length) : posix;
      return re.test(rel);
    })
    .sort();
}

export type ConfigResult =
  | { ok: true; disable: string[]; warnings: string[]; path?: string }
  | { ok: false; path: string; message: string };

const KNOWN_RC_KEYS = new Set(["disable"]);

export function jsonErrorLocation(raw: string, error: SyntaxError): { line: number; column: number } {
  const lineCol = error.message.match(/line (\d+) column (\d+)/i);
  if (lineCol) return { line: Number(lineCol[1]), column: Number(lineCol[2]) };
  const posMatch = error.message.match(/position (\d+)/i);
  const pos = posMatch ? Number(posMatch[1]) : 0;
  let line = 1;
  let column = 1;
  for (let i = 0; i < Math.min(pos, raw.length); i += 1) {
    if (raw[i] === "\n") {
      line += 1;
      column = 1;
    } else {
      column += 1;
    }
  }
  return { line, column };
}

export function loadConfig(cwd: string): ConfigResult {
  let dir = cwd;
  while (true) {
    const path = join(dir, ".kotonerc.json");
    if (existsSync(path) && lstatSync(path).isFile()) {
      const raw = readFileSync(path, "utf8");
      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch (error) {
        const loc = jsonErrorLocation(raw, error instanceof SyntaxError ? error : new SyntaxError(String(error)));
        return {
          ok: false,
          path,
          message: `${path} 을 읽을 수 없습니다 (${loc.line}줄 ${loc.column}열). JSON이 깨졌습니다.`,
        };
      }
      if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
        return { ok: false, path, message: `${path} 은 객체여야 합니다.` };
      }
      const record = parsed as Record<string, unknown>;
      const warnings: string[] = [];
      for (const key of Object.keys(record)) {
        if (!KNOWN_RC_KEYS.has(key)) warnings.push(`알 수 없는 설정 키입니다: ${key} (${path})`);
      }
      const disable = Array.isArray(record.disable)
        ? record.disable.filter((item): item is string => typeof item === "string")
        : [];
      return { ok: true, disable, warnings, path };
    }
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return { ok: true, disable: [], warnings: [] };
}
