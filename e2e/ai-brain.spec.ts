import { test, expect } from "@playwright/test";

test.describe("AI Brain", () => {
  test("should load the home page", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toContainText("AI Brain");
  });

  test("should navigate to notes", async ({ page }) => {
    await page.goto("/notes");
    await expect(page.locator("h1")).toContainText("Notes");
  });

  test("should navigate to search", async ({ page }) => {
    await page.goto("/search");
    await expect(page.locator("h1")).toContainText("Semantic Search");
  });

  test("should navigate to tags", async ({ page }) => {
    await page.goto("/tags");
    await expect(page.locator("h1")).toContainText("Tags");
  });

  test("should navigate to settings", async ({ page }) => {
    await page.goto("/settings");
    await expect(page.locator("h1")).toContainText("Settings");
  });
});
