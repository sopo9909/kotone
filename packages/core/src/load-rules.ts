import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ruleSources as bundledRules } from "./catalog.js";
import type { RuleSource } from "./types.js";

const RULE_JSON = /^KT\d{3}-.+\.json$/;

function packageRoot(): string | null {
  try {
    return join(dirname(fileURLToPath(import.meta.url)), "..");
  } catch {
    return null;
  }
}

export function defaultRulesDir(): string | null {
  if (typeof process !== "undefined" && process.env.KOTONE_RULES_DIR) {
    return process.env.KOTONE_RULES_DIR;
  }
  const root = packageRoot();
  return root ? join(root, "rules") : null;
}

function asRule(raw: unknown): RuleSource {
  if (!raw || typeof raw !== "object") throw new Error("invalid rule json");
  const copy = { ...(raw as Record<string, unknown>) };
  delete copy.$schema;
  return copy as unknown as RuleSource;
}

let jsonCache: { key: string; rules: RuleSource[] } | null = null;

function dirFingerprint(dir: string, files: string[]): string {
  return `${dir}|${files.map((name) => {
    const st = statSync(join(dir, name));
    return `${name}:${st.size}:${Math.round(st.mtimeMs)}`;
  }).join(",")}`;
}

function tryLoadJsonRules(): RuleSource[] | null {
  try {
    if (typeof process === "undefined" || !process.versions?.node) return null;
    const dir = defaultRulesDir();
    if (!dir || !existsSync(dir)) return null;
    const files = readdirSync(dir)
      .filter((name) => RULE_JSON.test(name))
      .sort();
    if (files.length === 0) return null;
    const key = dirFingerprint(dir, files);
    if (jsonCache?.key === key) return jsonCache.rules;
    const rules = files.map((name) => asRule(JSON.parse(readFileSync(join(dir, name), "utf8"))));
    jsonCache = { key, rules };
    return rules;
  } catch {
    return null;
  }
}

export function clearRuleSourceCache(): void {
  jsonCache = null;
}

/** Node loads packages/core/rules/*.json. The browser demo falls back to generated catalog.ts. */
export function loadRuleSources(): RuleSource[] {
  return tryLoadJsonRules() ?? bundledRules;
}
