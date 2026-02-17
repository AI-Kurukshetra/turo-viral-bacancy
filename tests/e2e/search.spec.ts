import { test, expect } from "@playwright/test";

test("search page loads with filters and results", async ({ page }) => {
  await page.goto("/search?location=New%20York");
  await expect(page.getByRole("heading", { name: /find the right car/i })).toBeVisible();
  await expect(page.getByText(/ridegrid search/i)).toBeVisible();

  const resultCards = page.locator("a[href^='/vehicles/']");
  const emptyState = page.getByText(/no vehicles match your filters/i);
  await expect(resultCards.first().or(emptyState)).toBeVisible();
});
