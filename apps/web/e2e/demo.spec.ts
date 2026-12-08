import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { mkdirSync, copyFileSync } from "node:fs";
import { dirname } from "node:path";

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
    await page.getByRole("button", { name: "복사" }).click();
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
});
