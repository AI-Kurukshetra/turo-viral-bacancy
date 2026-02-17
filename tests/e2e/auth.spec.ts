import { test, expect } from "@playwright/test";
import { getEnvCredentials, signIn } from "./helpers";

test.describe("authentication", () => {
  const creds = getEnvCredentials("E2E_USER");

  test.skip(!creds, "Missing E2E_USER_EMAIL and E2E_USER_PASSWORD");

  test("sign in and sign out", async ({ page }) => {
    await signIn(page, creds!);
    await expect(page.getByText(/ridegrid is the marketplace/i)).toBeVisible();

    await page.getByTestId("user-menu-toggle").click();
    await page.getByRole("button", { name: /sign out/i }).click();
    await page.waitForURL("**/");
  });
});
