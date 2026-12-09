import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const workflow = readFileSync(join(root, ".github/workflows/pages.yml"), "utf8");
const vite = readFileSync(join(root, "apps/web/vite.config.ts"), "utf8");

describe("GitHub Pages workflow", () => {
  it("is enabled with /kotone/ base, master path filters, and workflow_dispatch", () => {
    expect(workflow).toMatch(/^name: GitHub Pages$/m);
    expect(workflow).not.toMatch(/disabled/i);
    expect(workflow).not.toMatch(/if:\s*false/);
    expect(workflow).toMatch(/workflow_dispatch:/);
    expect(workflow).toMatch(/branches:\s*\[master\]/);
    expect(workflow).toMatch(/apps\/web\/\*\*/);
    expect(workflow).toMatch(/packages\/core\/\*\*/);
    expect(workflow).toMatch(/KOTONE_BASE:\s*\/kotone\//);
    expect(vite).toMatch(/KOTONE_BASE \?\? "\/"/);
  });
});
