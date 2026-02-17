import { test, expect } from "@playwright/test";
import { getEnvCredentials, signIn } from "./helpers";

test.describe("messages", () => {
  const creds = getEnvCredentials("E2E_USER");

  test.skip(!creds, "Missing E2E_USER_EMAIL and E2E_USER_PASSWORD");

  test("inbox renders", async ({ page }) => {
    await signIn(page, creds!);
    await page.goto("/messages/inbox");
    await expect(page.getByText(/inbox/i)).toBeVisible();
    await expect(page.getByText(/no conversations yet/i).or(page.locator("a[href^='/messages?conversation=']"))).toBeVisible();
  });

  test("messages page renders", async ({ page }) => {
    await signIn(page, creds!);
    await page.goto("/messages");
    await expect(page.getByRole("heading", { name: /messages/i })).toBeVisible();
  });
});
