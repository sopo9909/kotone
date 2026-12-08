/**
 * JSON under packages/core/rules is the rule source of truth.
 */
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const RULE_JSON = /^KT\d{3}-.+\.json$/;

export function defaultRulesDir(root = join(dirname(fileURLToPath(import.meta.url)), "..")) {
  return join(root, "packages/core/rules");
}

export function listRuleFilenames(dir = defaultRulesDir()) {
  return readdirSync(dir)
    .filter((name) => RULE_JSON.test(name))
    .sort();
}

export function ruleCount(dir = defaultRulesDir()) {
  return listRuleFilenames(dir).length;
}

export function readRules(dir = defaultRulesDir()) {
  return listRuleFilenames(dir)
    .map((name) => {
      const raw = JSON.parse(readFileSync(join(dir, name), "utf8"));
      return { file: name, ...raw };
    })
    .sort((a, b) => String(a.id).localeCompare(String(b.id)));
}

export function catalogRules(dir = defaultRulesDir()) {
  return readRules(dir).map(({ file: _file, $schema: _schema, ...rule }) => rule);
}
