import { test, expect } from "@playwright/test";
import { getEnvCredentials, signIn } from "./helpers";

test.describe("admin dashboard", () => {
  const creds = getEnvCredentials("E2E_ADMIN");

  test.skip(!creds, "Missing E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD");

  test("admin analytics renders", async ({ page }) => {
    await signIn(page, creds!);
    await page.goto("/admin");
    await expect(page.getByText(/revenue \(30d\)/i)).toBeVisible();
    await expect(page.getByRole("heading", { name: "Daily revenue" })).toBeVisible();
  });
});
