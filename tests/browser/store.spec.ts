import { test, expect } from "@playwright/test";
test("home, catalogue filters and unavailable stock", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Good food/ })).toBeVisible();
  await page.goto("/shop?q=Muffins");
  await expect(
    page.getByRole("button", { name: "Add Muffins to cart" }),
  ).toBeDisabled();
  await expect(page.locator("body")).toHaveJSProperty(
    "scrollWidth",
    await page.evaluate(() => document.documentElement.clientWidth),
  );
  await page.goto("/shop?category=grains");
  await expect(
    page.getByRole("heading", { name: "Everyday Rice", exact: true }),
  ).toBeVisible();
});
test("recipe to basket, coupon validation and budget warning", async ({
  page,
}) => {
  await page.goto("/recipes/tomato-rice");
  await page.getByLabel("sunflower oil").check();
  await expect(page.getByText("₹102.00", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Add selected ingredients" }).click();
  await page.getByRole("link", { name: "Review your cart" }).click();
  await expect(page.getByText("₹132.00", { exact: true })).toBeVisible();
  await page.getByLabel("Basket budget (₹)").fill("120");
  await page.getByRole("button", { name: "Save budget" }).click();
  await expect(page.getByText(/110% used/)).toBeVisible();
  await page.getByLabel("Coupon code").fill("SAVE10");
  await page.getByRole("button", { name: "Apply", exact: true }).click();
  await expect(
    page.getByRole("status").filter({ hasText: /at least ₹300/ }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByText("₹132.00", { exact: true })).toBeVisible();
});
test("broken product image falls back to local artwork", async ({ page }) => {
  await page.route("**/products/tomato.*", (route) => route.abort());
  await page.goto("/shop?q=Tomato");
  await expect(page.getByAltText("Tomato", { exact: true })).toHaveAttribute(
    "src",
    "/products/fallback.svg",
  );
});
test("registration validates fields and protected API requires authentication", async ({
  page,
  request,
}) => {
  await page.goto("/register");
  await page
    .getByRole("button", { name: "Create account", exact: true })
    .click();
  await expect(page.getByText("Enter a valid email")).toBeVisible();
  const res = await request.get("/api/admin/customers");
  expect([401, 503]).toContain(res.status());
});
