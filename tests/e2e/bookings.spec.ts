import { test, expect } from "@playwright/test";
import { getEnvCredentials, signIn } from "./helpers";

test.describe("bookings", () => {
  const creds = getEnvCredentials("E2E_USER");

  test.skip(!creds, "Missing E2E_USER_EMAIL and E2E_USER_PASSWORD");

  test("booking history loads", async ({ page }) => {
    await signIn(page, creds!);
    await page.goto("/bookings");
    await expect(page.getByText(/booking history/i)).toBeVisible();
    await expect(page.getByText(/no bookings yet/i).or(page.locator("a[href^='/bookings/']"))).toBeVisible();
  });
});
