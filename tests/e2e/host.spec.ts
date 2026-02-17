import { test, expect } from "@playwright/test";
import { getEnvCredentials, signIn } from "./helpers";

test.describe("host views", () => {
  const creds = getEnvCredentials("E2E_HOST");

  test.skip(!creds, "Missing E2E_HOST_EMAIL and E2E_HOST_PASSWORD");

  test("host dashboard loads", async ({ page }) => {
    await signIn(page, creds!);
    await page.goto("/host/dashboard");
    await expect(page.getByRole("heading", { name: /your performance/i })).toBeVisible();
  });

  test("host vehicles list loads", async ({ page }) => {
    await signIn(page, creds!);
    await page.goto("/host/vehicles");
    await expect(page.getByRole("heading", { name: /your fleet/i })).toBeVisible();
  });
});
