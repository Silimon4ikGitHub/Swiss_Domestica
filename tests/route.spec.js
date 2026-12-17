const { test, expect } = require("@playwright/test");
const path = require("path");
const fs = require("fs");

const BASE = "http://127.0.0.1:8765";
const ART = "/opt/cursor/artifacts";

async function runRoute(page, name) {
  await page.goto(BASE + "/index.html");
  await expect(page.locator("[data-hero-title]")).not.toBeEmpty();
  await page.screenshot({ path: path.join(ART, `phase3-D-home-${name}.png`), fullPage: true });

  await page.goto(BASE + "/catalogo.html?cat=dishwashers");
  await page.waitForSelector("[data-results] .product-card, [data-results] .empty-state");
  const filtersToggle = page.locator("[data-filters-toggle]");
  if (await filtersToggle.isVisible()) {
    await filtersToggle.click();
  }
  await page.locator("[name=attr]").selectOption("45");
  await page.waitForTimeout(200);
  await expect(page.locator("[data-results] .product-card")).toHaveCount(1);
  await page.screenshot({
    path: path.join(ART, `phase3-D-catalogo-${name}.png`),
    fullPage: true
  });

  await page.locator("[data-results] .product-card").first().click();
  await page.waitForSelector("[data-add]");
  await page.locator("[data-add]").click();
  await expect(page.locator("[data-cart-count]").first()).toHaveText("1");

  await page.locator('[data-lang="de"]').first().click();
  await expect(page.locator("[data-cart-count]").first()).toHaveText("1");
  await expect(page.locator("[data-add]")).toContainText("Warenkorb");

  await page.goto(BASE + "/carrello.html");
  await expect(page.locator(".cart-line")).toHaveCount(1);
  await page.locator("[data-inc]").click();
  await page.waitForTimeout(150);
  await expect(page.locator("[data-cart-count]").first()).toHaveText("2");
  await page.screenshot({ path: path.join(ART, `phase3-D-carrello-${name}.png`), fullPage: true });

  await page.fill("[name=name]", "Demo User");
  await page.fill("[name=email]", "demo@example.com");
  await page.fill("[name=phone]", "081 000 00 00");
  await page.fill("[name=locality]", "Poschiavo");
  await page.check("[name=consent]");
  await page.locator("[data-quote-form] button[type=submit]").click();
  await expect(page.locator("[data-confirm-panel]")).toBeVisible();
  await expect(page.locator("[data-confirm-title]")).toContainText(/Demo|demo/);
  await page.locator('[data-lang="it"]').first().click();
  await expect(page.locator("[data-confirm-title]")).toContainText(/demo/i);
}

test.describe("Swiss Domestica Phase 3 route", () => {
  test("desktop", async ({ page }) => {
    fs.mkdirSync(ART, { recursive: true });
    await page.setViewportSize({ width: 1280, height: 720 });
    await runRoute(page, "desktop");
  });

  test("mobile", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await runRoute(page, "mobile");
  });
});
