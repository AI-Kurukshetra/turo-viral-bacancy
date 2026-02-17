import { expect, Page } from "@playwright/test";

type Credentials = {
  email: string;
  password: string;
};

export const getEnvCredentials = (prefix: string): Credentials | null => {
  const email = process.env[`${prefix}_EMAIL`];
  const password = process.env[`${prefix}_PASSWORD`];
  if (!email || !password) return null;
  return { email, password };
};

export const signIn = async (page: Page, { email, password }: Credentials) => {
  await page.goto("/sign-in");
  await expect(page.getByRole("heading", { name: /welcome back/i })).toBeVisible();
  await page.getByTestId("sign-in-email").fill(email);
  await page.getByTestId("sign-in-password").fill(password);
  await page.getByRole("button", { name: /sign in with password/i }).click();
  await page.waitForURL("**");
};
