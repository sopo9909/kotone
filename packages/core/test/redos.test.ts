import { describe, expect, it } from "vitest";
import { listRules } from "../src/index.js";
import { assertMatchersAreSafe, staticRedosRisk } from "../../../scripts/redos.mjs";
import { fillTemplate } from "../../../scripts/new-rule.mjs";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const template = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../rules/_template.json"), "utf8");

describe("ReDoS guards", () => {
  it("every catalog matcher finishes on pathological input under the time cap", () => {
    expect(() => assertMatchersAreSafe(listRules(), { timeoutMs: 400, size: 100_000 })).not.toThrow();
  });

  it("flags nested quantifiers statically", () => {
    expect(staticRedosRisk("(a+)+")).toBe(true);
    expect(staticRedosRisk("에 대해(?:서)?")).toBe(false);
  });

  it("scaffold template matcher is safe", () => {
    const json = JSON.parse(fillTemplate(template, "KT039", "colophon-widget"));
    expect(() => assertMatchersAreSafe([json], { timeoutMs: 250, size: 20_000 })).not.toThrow();
  });
});
