import { test, expect } from "@playwright/test";

test("vehicle detail page loads from search", async ({ page }) => {
  await page.goto("/search?location=New%20York");
  const resultCards = page.locator("a[href^='/vehicles/']");
  const count = await resultCards.count();

  if (count === 0) {
    await expect(page.getByText(/no vehicles match your filters/i)).toBeVisible();
    return;
  }

  await resultCards.first().click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText(/book now|reserve|start date/i)).toBeVisible();
});
