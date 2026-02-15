import { test, expect } from "@playwright/test";

test.describe("AI Landing", () => {
  test("should load the home page", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toContainText("AI Landing");
  });

  test("should navigate to create page", async ({ page }) => {
    await page.goto("/create");
    await expect(page.locator("h1")).toContainText("Create a Landing Page");
  });

  test("should show business idea input", async ({ page }) => {
    await page.goto("/create");
    await expect(page.locator("textarea")).toBeVisible();
  });

  test("should navigate to saved pages", async ({ page }) => {
    await page.goto("/saved");
    await expect(page.locator("h1")).toContainText("Saved Landing Pages");
  });

  test("should navigate to settings", async ({ page }) => {
    await page.goto("/settings");
    await expect(page.locator("h1")).toContainText("Settings");
  });
});
