import { test, expect } from "@playwright/test";

test.describe("AI Docs", () => {
  test("should load the home page", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toContainText("AI Docs");
  });

  test("should navigate to dashboard", async ({ page }) => {
    await page.goto("/");
    await page.click('text="Go to Dashboard"');
    await expect(page).toHaveURL(/.*dashboard/);
    await expect(page.locator("h1")).toContainText("Document Dashboard");
  });

  test("should show upload zone on dashboard", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.locator("text=Drag & drop files here")).toBeVisible();
  });

  test("should navigate to chat", async ({ page }) => {
    await page.goto("/chat");
    await expect(page.locator("h1")).toContainText("Chat with Documents");
  });

  test("should navigate to settings", async ({ page }) => {
    await page.goto("/settings");
    await expect(page.locator("h1")).toContainText("Settings");
  });
});
