import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import "dotenv/config";
test("customer registration, address, failure retry, success and invoice", async ({
  page,
  browser,
}) => {
  test.skip(!process.env.DATABASE_URL, "Requires configured local database");
  const email = `shopper-${randomUUID()}@example.test`,
    password = `Test-${randomUUID()}`;
  await page.goto("/register");
  await page.getByLabel("Your name").fill("Fictional Shopper");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page
    .getByRole("button", { name: "Create account", exact: true })
    .click();
  await expect(page).toHaveURL(/\/login/);
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/account/);
  await page.getByLabel("Recipient", { exact: true }).fill("Demo Resident");
  await page.getByLabel("Mobile number").fill("9000000000");
  await page.getByLabel("Street address").fill("123 Fictional College Road");
  await page.getByLabel("City", { exact: true }).fill("Chennai");
  await page.getByLabel("State", { exact: true }).fill("Tamil Nadu");
  await page.getByLabel("PIN code").fill("600001");
  await page.getByRole("button", { name: "Add address", exact: true }).click();
  await expect(page.getByText("Demo Resident", { exact: true })).toBeVisible();
  await page.goto("/recipes/tomato-rice");
  await page.getByLabel("sunflower oil").check();
  await page.getByRole("button", { name: "Add selected ingredients" }).click();
  await page.getByRole("link", { name: "Review your cart" }).click();
  await page.getByRole("link", { name: "Continue to checkout" }).click();
  await page.getByRole("button", { name: "Use address" }).click();
  await page.getByRole("button", { name: "Place simulated order" }).click();
  await expect(page).toHaveURL(/\/checkout\/simulate\//);
  await page.getByRole("button", { name: "Simulate failure" }).click();
  await expect(
    page.getByText("Simulated failure. Your cart is preserved."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Start a new attempt" }).click();
  await page.getByRole("button", { name: "Simulate success" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/orders\//);
  await expect(
    page.getByText("DEMO • NO PAYMENT COLLECTED", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("CONFIRMED", { exact: true }).first(),
  ).toBeVisible();
  const orderUrl = page.url(),
    orderId = orderUrl.split("/").at(-1)!;
  if (process.env.SEED_ADMIN_EMAIL && process.env.SEED_ADMIN_PASSWORD) {
    const context = await browser.newContext();
    const admin = await context.newPage();
    await admin.goto("/login");
    await admin
      .getByLabel("Email", { exact: true })
      .fill(process.env.SEED_ADMIN_EMAIL);
    await admin
      .getByLabel("Password", { exact: true })
      .fill(process.env.SEED_ADMIN_PASSWORD);
    await admin.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(admin).toHaveURL(/\/account/);
    await admin.goto("/admin/orders");
    const row = admin.getByRole("row").filter({ hasText: orderId });
    await row.getByRole("button", { name: "Mark packed" }).click();
    await row.getByRole("button", { name: "Mark shipped" }).click();
    await row.getByRole("button", { name: "Mark delivered" }).click();
    await expect(row).toContainText("DELIVERED");
    await page.reload();
    await expect(
      page.getByText("DELIVERED", { exact: true }).first(),
    ).toBeVisible();
    await admin.goto("/admin");
    await expect(
      admin.getByRole("heading", { name: "Simulated delivered revenue" }),
    ).toBeVisible();
    await context.close();
  }
  await page.goto("/admin");
  await expect(
    page.getByRole("heading", { name: "Access denied" }),
  ).toBeVisible();
});
