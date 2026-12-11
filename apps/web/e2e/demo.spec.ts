import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { mkdirSync, copyFileSync } from "node:fs";
import { dirname } from "node:path";
import { samples } from "../src/samples.js";

const SHOTS = {
  mobile: "artifacts/web-mobile-360.png",
  desktop: "artifacts/web-desktop-1280.png",
  dark: "artifacts/web-dark-1280.png",
};

function saveShot(from: string, dest: string) {
  try {
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(from, dest);
  } catch {
    // GitHub Actions has no Cursor artifacts mount
  }
}

async function waitForFindings(page: Page) {
  await expect(page.locator("#counts")).not.toHaveText("");
}

test.describe("kotone web demo", () => {
  test("desktop: lint, formal toggle, apply, copy, screenshot", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await waitForFindings(page);
    await expect(page.getByText("입력은 서버로 보내지 않습니다")).toBeVisible();
    await expect(page.locator(".finding-card").first()).toBeVisible();

    await page.locator("#editor").fill("위원회에 의하여 결정되었다.");
    await expect(page.getByRole("button", { name: /KT014/ })).toContainText("경고", { timeout: 5_000 });
    await page.getByRole("switch", { name: /격식체/ }).check();
    await expect(page.getByRole("button", { name: /KT014/ })).toContainText("정보");

    await page.getByRole("button", { name: "생성문 예시" }).click();
    await page.getByRole("button", { name: "고침 적용" }).click();
    await expect(page.locator("#editor")).not.toHaveValue(/되어지/);
    await page.getByRole("button", { name: "복사", exact: true }).click();
    await expect(page.locator("#live")).toContainText("복사");

    mkdirSync("artifacts", { recursive: true });
    await page.screenshot({ path: SHOTS.desktop, fullPage: true });
    saveShot(SHOTS.desktop, "/opt/cursor/artifacts/web-desktop-1280.png");
  });

  test("mobile 360px screenshot and touch-sized controls", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto("/");
    await waitForFindings(page);
    const apply = page.getByRole("button", { name: "고침 적용" });
    const box = await apply.boundingBox();
    expect(box).toBeTruthy();
    expect(box!.height).toBeGreaterThanOrEqual(40);
    await page.locator(".finding-card").first().click();
    await expect(page.locator("#marks")).toBeVisible();
    mkdirSync("artifacts", { recursive: true });
    await page.screenshot({ path: SHOTS.mobile, fullPage: true });
    saveShot(SHOTS.mobile, "/opt/cursor/artifacts/web-mobile-360.png");
  });

  test("keyboard can reach the editor and findings", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await waitForFindings(page);
    await page.keyboard.press("Tab");
    await expect(page.locator(".skip")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#editor")).toBeFocused();
    await page.locator(".finding-card").first().focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#marks mark").first()).toBeVisible();
  });

  test("axe has no serious or critical violations", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await waitForFindings(page);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    const serious = results.violations.filter((item) => item.impact === "serious" || item.impact === "critical");
    expect(serious, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });

  test("dark mode screenshot", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await waitForFindings(page);
    mkdirSync("artifacts", { recursive: true });
    await page.screenshot({ path: SHOTS.dark, fullPage: true });
    saveShot(SHOTS.dark, "/opt/cursor/artifacts/web-dark-1280.png");
  });

  test("theme toggle persists after reload", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await waitForFindings(page);
    await page.getByRole("button", { name: "어두운 화면" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    expect(await page.evaluate(() => localStorage.getItem("kotone-theme"))).toBe("dark");
    await page.reload();
    await waitForFindings(page);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    const paper = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--paper").trim(),
    );
    expect(paper).toBe("#161310");
  });

  test("theme follows system when nothing is saved", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.removeItem("kotone-theme");
    });
    await page.emulateMedia({ colorScheme: "dark" });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await waitForFindings(page);
    expect(await page.locator("html").getAttribute("data-theme")).toBeNull();
    let paper = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--paper").trim(),
    );
    expect(paper).toBe("#161310");

    await page.emulateMedia({ colorScheme: "light" });
    await page.reload();
    await waitForFindings(page);
    expect(await page.locator("html").getAttribute("data-theme")).toBeNull();
    paper = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--paper").trim(),
    );
    expect(paper).toBe("#f3ecdf");
  });

  test("copies a prompt pack from the keyboard", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await waitForFindings(page);
    await page.getByLabel("프롬프트 종류").selectOption("table");
    const copyPrompt = page.getByRole("button", { name: "프롬프트 복사" });
    await copyPrompt.focus();
    await expect(copyPrompt).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#live")).toContainText("프롬프트를 클립보드");
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip).toMatch(/자연스러운 한국어 글쓰기/);
    expect(clip).toMatch(/KT001:/);
    expect(clip).toMatch(/표/);
    expect(clip).toMatch(/이유 없이 고친 글만/);
  });

  test("100KB draft stays interactive after lint", async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await waitForFindings(page);
    const bulky = `${"신청하는 것이 가능하다. 교육에 있어서 신뢰가 중요하다. ".repeat(1_800)}오늘은 맑다.`;
    expect(Buffer.byteLength(bulky, "utf8")).toBeGreaterThan(80_000);
    await page.locator("#editor").evaluate((el, text) => {
      (el as HTMLTextAreaElement).value = text;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }, bulky);
    await expect(page.locator("#counts")).not.toHaveText("", { timeout: 15_000 });
    await expect(page.locator("#counts")).not.toHaveText("0건", { timeout: 15_000 });
    const started = Date.now();
    await page.getByRole("button", { name: "복사", exact: true }).click();
    await page.getByRole("button", { name: /화면/ }).click();
    expect(Date.now() - started).toBeLessThan(3_000);
    await expect(page.locator("#live")).toContainText(/복사|화면|테마|어두운|밝은/);
  });

  test.describe("cover highlight at 435px dpr 3", () => {
    test.use({
      viewport: { width: 435, height: 900 },
      deviceScaleFactor: 3,
    });

    test("자소서 하이라이트 textContent matches the source once", async ({ page }) => {
      const cover = samples.cover?.text ?? "";
      expect(cover).toContain("되어졌고");
      await page.goto("/");
      await waitForFindings(page);
      await page.locator("[data-sample=cover]").click();
      await page.getByRole("tab", { name: "하이라이트" }).click();
      await expect(page.locator("#marks")).toBeVisible();
      await expect(page.locator("#marks mark").first()).toBeVisible();
      const plain = await page.locator("#marks").evaluate((el) => el.textContent ?? "");
      expect(plain).toBe(cover);
      expect(plain.split("\n")[2]).toBe(cover.split("\n")[2]);
      expect(plain).not.toMatch(/되어되어졌/);
      expect(plain).not.toMatch(/되어 되어졌/);
      mkdirSync("artifacts", { recursive: true });
      const dest = "artifacts/web-cover-435-dpr3.png";
      await page.locator(".write").screenshot({ path: dest });
      saveShot(dest, "/opt/cursor/artifacts/web-cover-435-dpr3.png");
    });
  });

  for (const width of [320, 375, 435] as const) {
    test(`auto-fix copy and layout hold at ${width}px`, async ({ page, context }) => {
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
      await page.setViewportSize({ width, height: 740 });
      await page.goto("/");
      await waitForFindings(page);
      await page.getByRole("tab", { name: "교정 전후" }).click();
      await expect(page.locator("#auto-fix-result")).toBeVisible();
      await expect(page.getByRole("button", { name: "자동 교정 결과 복사" })).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      );
      expect(overflow, `horizontal overflow at ${width}px`).toBe(false);
      await page.getByRole("button", { name: "자동 교정 결과 복사" }).click();
      await expect(page.locator("#live")).toContainText("자동 교정");
      const clip = await page.evaluate(() => navigator.clipboard.readText());
      expect(clip.length).toBeGreaterThan(10);
      expect(clip).not.toMatch(/되어지/);
      mkdirSync("artifacts", { recursive: true });
      const dest = `artifacts/web-autofix-${width}.png`;
      await page.screenshot({ path: dest, fullPage: true });
      saveShot(dest, `/opt/cursor/artifacts/web-autofix-${width}.png`);
    });
  }

  test("bare prompt switch copies revised-text-only hint", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await waitForFindings(page);
    await page.getByRole("switch", { name: /이유 없이 고친 글만/ }).check();
    await page.getByRole("button", { name: "프롬프트 복사" }).click();
    await expect(page.locator("#live")).toContainText("이유 없이 고친 글만");
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip).toMatch(/지금은 ‘이유 없이 고친 글만’ 모드입니다/);
  });
});
