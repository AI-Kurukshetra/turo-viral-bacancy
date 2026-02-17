import { test, expect } from "@playwright/test";

test("checkout page renders summary", async ({ page }) => {
  await page.goto(
    "/bookings/checkout?vehicleId=demo&startAt=2026-02-20T09:00&endAt=2026-02-20T11:00&policyId=silver"
  );
  await expect(page.getByRole("heading", { name: /confirm your trip/i })).toBeVisible();
  await expect(page.getByText(/payment summary/i)).toBeVisible();
  await expect(page.getByRole("button", { name: /pay with stripe/i })).toBeVisible();
});
