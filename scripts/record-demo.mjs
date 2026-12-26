import "dotenv/config";
import { chromium } from "playwright";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.TEST_BASE_URL ?? "http://localhost:3010";
const VIDEO_DIR = path.resolve("demo-recordings");
const OUT_MP4 = path.resolve("freshcart-demo.mp4");
fs.mkdirSync(VIDEO_DIR, { recursive: true });

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function smoothScroll(page, toY, durationMs = 1800) {
  await page.evaluate(
    async ({ y, dur }) => {
      const start = window.scrollY;
      const diff = y - start;
      const t0 = performance.now();
      await new Promise((resolve) => {
        function step(now) {
          const p = Math.min(1, (now - t0) / dur);
          const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          window.scrollTo(0, start + diff * ease);
          if (p < 1) requestAnimationFrame(step);
          else resolve();
        }
        requestAnimationFrame(step);
      });
    },
    { y: toY, dur: durationMs },
  );
}

async function run() {
  const start = Date.now();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: VIDEO_DIR, size: { width: 1280, height: 720 } },
  });
  const page = await context.newPage();
  const video = page.video();

  try {
    // ── 1. HOME PAGE (~35s) ───────────────────────────────────────────
    console.log("Section 1: Home page...");
    await page.goto(BASE, { waitUntil: "networkidle" });
    await wait(5000);

    // Switch Quick Recipe to Cart tabs in hero
    const recipeTabs = page.locator("section").first().getByRole("button");
    const rCount = await recipeTabs.count();
    for (let i = 1; i < Math.min(rCount, 3); i++) {
      await recipeTabs.nth(i).click();
      await wait(3500);
    }
    await smoothScroll(page, 620, 2200);
    await wait(4500);

    // Switch Everyday favourites tabs
    for (const tab of ["Produce", "Grains", "Snacks", "Essentials"]) {
      const btn = page.getByRole("button", { name: tab, exact: true });
      if (await btn.count()) {
        await btn.click();
        await wait(2800);
      }
    }
    await smoothScroll(page, 1280, 2000);
    await wait(4000);
    await smoothScroll(page, 0, 1200);
    await wait(1500);

    // ── 2. SHOP & PRODUCT DETAIL (~40s) ───────────────────────────────
    console.log("Section 2: Shop & Product Detail...");
    await page.getByRole("link", { name: "Shop groceries" }).first().click();
    await page.waitForURL(/\/shop/);
    await wait(4000);
    await smoothScroll(page, 520, 2200);
    await wait(3500);
    await smoothScroll(page, 0, 1400);
    await wait(1500);

    // Category filter pills
    for (const cat of ["Produce", "Grains", "Dairy and eggs", "All"]) {
      const pill = page.getByRole("button", { name: cat, exact: true });
      if (await pill.count()) {
        await pill.first().click();
        await wait(2800);
      }
    }

    // Open product detail
    await page.goto(`${BASE}/products/everyday-rice`, { waitUntil: "networkidle" });
    await wait(4500);
    const pack1kg = page.getByRole("button", { name: /1000 g/i });
    if (await pack1kg.count()) {
      await pack1kg.click();
      await wait(2800);
    }
    await smoothScroll(page, 520, 2000);
    await wait(3500);

    // ── 3. RECIPES & RECIPE TO CART (~45s) ────────────────────────────
    console.log("Section 3: Recipes & Recipe to Cart...");
    await page.goto(`${BASE}/recipes`, { waitUntil: "networkidle" });
    await wait(4500);
    await smoothScroll(page, 520, 2200);
    await wait(4000);
    await smoothScroll(page, 0, 1200);
    await wait(1500);

    await page.goto(`${BASE}/recipes/tomato-rice`, { waitUntil: "networkidle" });
    await wait(5000);
    await page.getByRole("button", { name: "More servings" }).click();
    await wait(2200);
    await page.getByRole("button", { name: "Fewer servings" }).click();
    await wait(2200);
    // Tick sunflower oil as already in pantry
    await page.getByLabel("sunflower oil").check();
    await wait(4500);
    await smoothScroll(page, 400, 1800);
    await wait(3500);
    await smoothScroll(page, 0, 1200);
    await wait(1500);
    await page.getByRole("button", { name: "Add selected ingredients" }).click();
    await wait(3500);
    await page.getByRole("link", { name: /Review your cart/i }).click();
    await page.waitForURL(/\/cart/);
    await wait(4000);

    // ── 4. CART, SMART BUDGET & SWAPS (~35s) ──────────────────────────
    console.log("Section 4: Cart & Smart Budget...");
    await smoothScroll(page, 450, 2000);
    await wait(3500);
    await page.getByLabel("Basket budget (₹)").fill("120");
    await page.getByRole("button", { name: "Save budget" }).click();
    await wait(5000);

    // Test coupon minimum rule
    await smoothScroll(page, 0, 1200);
    await page.getByLabel("Coupon code").fill("SAVE10");
    await page.getByRole("button", { name: "Apply", exact: true }).click();
    await wait(4000);

    // Raise budget to 150
    await smoothScroll(page, 450, 1600);
    await page.getByLabel("Basket budget (₹)").fill("150");
    await page.getByRole("button", { name: "Save budget" }).click();
    await wait(4000);
    await smoothScroll(page, 0, 1200);
    await wait(2000);

    // ── 5. REGISTER, ADDRESS, CHECKOUT & SIMULATOR (~45s) ─────────────
    console.log("Section 5: Auth, Checkout & Payment Simulation...");
    const email = `demo.video.${Date.now()}@example.com`;
    const password = "DemoPassword123!";
    await page.goto(`${BASE}/register`, { waitUntil: "networkidle" });
    await wait(3000);
    await page.getByLabel("Your name").fill("Aarav Demo");
    await wait(700);
    await page.getByLabel("Email").fill(email);
    await wait(700);
    await page.getByLabel("Password").fill(password);
    await wait(700);
    await page.getByRole("button", { name: "Create account" }).click();
    await page.waitForURL(/\/login/);
    await wait(3000);

    await page.getByLabel("Email").fill(email);
    await wait(600);
    await page.getByLabel("Password").fill(password);
    await wait(600);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await page.waitForURL(/\/account/);
    await wait(3500);

    // Add address
    await page.getByLabel("Recipient", { exact: true }).fill("Aarav Demo");
    await page.getByLabel("Mobile number").fill("9876543210");
    await page.getByLabel("Street address").fill("42 MG Road, Indiranagar");
    await page.getByLabel("City", { exact: true }).fill("Bengaluru");
    await page.getByLabel("State", { exact: true }).fill("Karnataka");
    await page.getByLabel("PIN code").fill("560038");
    await wait(1500);
    await page.getByRole("button", { name: "Add address", exact: true }).click();
    await wait(3500);

    // Proceed to checkout
    await page.goto(`${BASE}/checkout`, { waitUntil: "networkidle" });
    await wait(3500);
    await page.getByRole("button", { name: "Use address" }).click();
    await wait(2500);
    await page.getByRole("button", { name: "Place simulated order" }).click();
    await page.waitForURL(/\/checkout\/simulate\//);
    await wait(4500);

    // Simulate failure then retry then success
    await page.getByRole("button", { name: "Simulate failure" }).click();
    await wait(4000);
    await page.getByRole("button", { name: "Start a new attempt" }).click();
    await wait(3500);
    await page.getByRole("button", { name: "Simulate success" }).click();
    await page.waitForURL(/\/orders\//);
    await wait(5500);
    await smoothScroll(page, 480, 2000);
    await wait(4000);

    // ── 6. ADMIN DASHBOARD (~40s) ─────────────────────────────────────
    console.log("Section 6: Admin Dashboard...");
    await context.clearCookies();
    await page.goto(`${BASE}/login?callbackUrl=/admin`, {
      waitUntil: "networkidle",
    });
    await wait(2500);
    await page.getByLabel("Email").fill(process.env.SEED_ADMIN_EMAIL ?? "admin@gmail.com");
    await wait(600);
    await page.getByLabel("Password").fill(process.env.SEED_ADMIN_PASSWORD ?? "dhanushkumaramk@7080");
    await wait(600);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await page.waitForURL(/\/admin/);
    await wait(5500);
    await smoothScroll(page, 380, 2000);
    await wait(4000);
    await smoothScroll(page, 0, 1200);

    // Orders & View Order Details
    await page.getByRole("link", { name: "Orders", exact: true }).click();
    await page.waitForURL(/\/admin\/orders/);
    await wait(3500);
    const viewBtn = page.getByRole("button", { name: /View/i }).first();
    if (await viewBtn.count()) {
      await viewBtn.click();
      await wait(5500);
      await smoothScroll(page, 380, 1800);
      await wait(3500);
      await smoothScroll(page, 0, 1200);
    }

    // Products & Simplified Edit Form
    await page.getByRole("link", { name: "Products", exact: true }).click();
    await page.waitForURL(/\/admin\/products/);
    await wait(4000);
    const editBtn = page.getByRole("button", { name: /Edit/i }).first();
    if (await editBtn.count()) {
      await editBtn.click();
      await wait(4500);
    }
    await smoothScroll(page, 420, 2000);
    await wait(4000);

    // Ensure video reaches ~4 minutes (240s)
    const elapsed = (Date.now() - start) / 1000;
    console.log(`Elapsed before outro: ${elapsed.toFixed(1)}s`);
    await page.goto(BASE, { waitUntil: "networkidle" });
    await smoothScroll(page, 0, 800);
    if (elapsed < 232) {
      const rem = Math.round((235 - elapsed) * 1000);
      console.log(`Holding outro for ${(rem / 1000).toFixed(1)}s...`);
      await wait(rem);
    } else {
      await wait(5000);
    }
  } finally {
    await context.close();
    await browser.close();
  }

  const webmPath = await video.path();
  console.log("Raw recording saved:", webmPath);
  console.log("Converting to MP4...");
  execSync(
    `ffmpeg -y -i "${webmPath}" -c:v libx264 -preset fast -crf 23 -pix_fmt yuv420p -movflags +faststart "${OUT_MP4}"`,
    { stdio: "inherit" },
  );
  const stat = fs.statSync(OUT_MP4);
  const durOut = execSync(
    `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${OUT_MP4}"`,
  )
    .toString()
    .trim();
  console.log(
    `DONE: ${OUT_MP4} (${(stat.size / 1024 / 1024).toFixed(2)} MB, ${Number(durOut).toFixed(1)}s)`,
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
