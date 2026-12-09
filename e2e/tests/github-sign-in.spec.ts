import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";

test("GitHub sign-in reaches the mock login page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("auth-unauthenticated")).toBeVisible({
    timeout: 30_000,
  });

  await page.getByRole("button", { name: "Sign in with Github" }).click();
  // The example's own sign-in form also has #email, so wait for the redirect before filling.
  await page.waitForURL(/^https:\/\/app\.mockatoo\.globalunderdog\.com\//);
  await expect(page.locator("#email")).toBeVisible();
});

test("sign in with GitHub through Mockatoo", async ({ page }) => {
  const email = process.env.MOCKATOO_TEST_EMAIL;
  const password = process.env.MOCKATOO_TEST_PASSWORD;
  test.skip(
    !email || !password,
    "Set MOCKATOO_TEST_EMAIL and MOCKATOO_TEST_PASSWORD to run the full sign-in"
  );

  // Use a fresh address per run so account creation succeeds every time.
  const freshEmail = email!.replace("@", `+e2e-${randomUUID()}@`);

  await page.goto("/");
  await expect(page.getByTestId("auth-unauthenticated")).toBeVisible({
    timeout: 30_000,
  });

  await page.getByRole("button", { name: "Sign in with Github" }).click();
  // The example's own sign-in form also has #email, so wait for the redirect before filling.
  await page.waitForURL(/^https:\/\/app\.mockatoo\.globalunderdog\.com\//);

  await page.locator("#email").fill(freshEmail);
  await page.locator("#password").fill(password!);
  await page.getByRole("button", { name: "Log in with password" }).click();
  await page.getByRole("button", { name: "Authorize" }).click();

  await expect(page.getByTestId("auth-authenticated")).toBeVisible({
    timeout: 30_000,
  });
});
