import { test, expect } from "@playwright/test";
import { getEnvCredentials, signIn } from "./helpers";

test.describe("profile and settings", () => {
  const creds = getEnvCredentials("E2E_USER");

  test.skip(!creds, "Missing E2E_USER_EMAIL and E2E_USER_PASSWORD");

  test("profile page renders cards and form", async ({ page }) => {
    await signIn(page, creds!);
    await page.goto("/profile");
    await expect(page.getByText(/account profile/i)).toBeVisible();
    await expect(page.getByText(/profile details/i)).toBeVisible();
  });

  test("settings page renders sections", async ({ page }) => {
    await signIn(page, creds!);
    await page.goto("/settings");
    await expect(page.getByRole("heading", { name: /account settings/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Verification" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Notifications" })).toBeVisible();
  });
});
