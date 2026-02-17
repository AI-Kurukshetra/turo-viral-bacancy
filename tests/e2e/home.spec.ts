import { test, expect } from "@playwright/test";

test("home page loads and search form works", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /book standout cars/i })).toBeVisible();
  await expect(page.getByText(/ridegrid is the marketplace/i)).toBeVisible();

  const locationInput = page.getByTestId("home-location");
  await locationInput.fill("New York");

  const startInput = page.getByTestId("home-start");
  const endInput = page.getByTestId("home-end");
  await startInput.fill("2026-02-20T09:00");
  await endInput.fill("2026-02-20T11:00");

  await page.getByRole("button", { name: /search availability/i }).click();
  await page.waitForURL("**/search?**");
});
