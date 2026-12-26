import { test, expect } from "@playwright/test";
import "dotenv/config";
import { randomUUID } from "node:crypto";
test("admin creates a category and deactivates it in the store", async ({
  page,
}) => {
  test.skip(
    !process.env.SEED_ADMIN_EMAIL || !process.env.SEED_ADMIN_PASSWORD,
    "Requires private bootstrap admin credentials",
  );
  await page.goto("/login");
  await page
    .getByLabel("Email", { exact: true })
    .fill(process.env.SEED_ADMIN_EMAIL!);
  await page
    .getByLabel("Password", { exact: true })
    .fill(process.env.SEED_ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/account/);
  await page.goto("/admin/categories");
  await page.getByRole("button", { name: "Create category" }).click();
  const name = `Test shelf ${randomUUID().slice(0, 8)}`;
  await page.getByLabel("Name", { exact: true }).fill(name);
  await page
    .getByLabel("Slug", { exact: true })
    .fill(name.toLowerCase().replaceAll(" ", "-"));
  await page.getByRole("button", { name: "Save record" }).click();
  const row = page.getByRole("row").filter({ hasText: name });
  await expect(row).toBeVisible();
  await page.goto("/shop");
  await expect(
    page.getByLabel("Category").getByRole("option", { name }),
  ).toHaveCount(1);
  await page.goto("/admin/categories");
  page.once("dialog", (dialog) => dialog.accept());
  await page
    .getByRole("row")
    .filter({ hasText: name })
    .getByRole("button", { name: "Deactivate" })
    .click();
  await expect(page.getByRole("row").filter({ hasText: name })).toContainText(
    "Inactive",
  );
  await page.goto("/shop");
  await expect(
    page.getByLabel("Category").getByRole("option", { name }),
  ).toHaveCount(0);
});
