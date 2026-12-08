import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { findBanned } from "../../../scripts/banned-phrases.mjs";
import { scanRepo } from "../../../scripts/check-repo.mjs";

describe("banned detector-evasion wording", () => {
  it("fails when product names or evasion phrasing are present", () => {
    expect(findBanned("see " + "GPT" + "Zero" + " scores")).toContain("gptzero");
    expect(findBanned("try " + "undetectable" + ".ai")).toContain("undetectable-product");
    expect(findBanned("please " + "humanize" + " to " + "pass")).toContain("humanize-to-pass");
    expect(findBanned("how to " + "bypass" + " a " + "detector")).toContain("bypass-detect-context");
  });

  it("allows legitimate bypass identifiers", () => {
    expect(findBanned("const bypassCache = true;")).toEqual([]);
    expect(findBanned("function bypass() { return next(); }")).toEqual([]);
    expect(findBanned("network bypass for the CDN")).toEqual([]);
  });

  it("scanRepo fails when a scanned file contains a banned needle", () => {
    const dir = mkdtempSync(join(tmpdir(), "kotone-banned-"));
    writeFileSync(join(dir, "note.md"), "Use " + "GPT" + "Zero" + " here.\n");
    const failures = scanRepo(dir);
    expect(failures.some((line) => line.includes("gptzero"))).toBe(true);
  });
});
