const { test, expect } = require("@playwright/test");
const path = require("path");
const fs = require("fs");

const BASE = "http://127.0.0.1:8765";

test("SDMedia validates image types and size", async ({ page }) => {
  await page.goto(BASE + "/admin/");
  await page.addScriptTag({ path: path.join(__dirname, "..", "js/media.js") });
  const result = await page.evaluate(() => {
    const okJpeg = SDMedia.validateImageFile(
      new File([new Uint8Array(12)], "a.jpg", { type: "image/jpeg" })
    );
    const badType = SDMedia.validateImageFile(
      new File([new Uint8Array(12)], "a.gif", { type: "image/gif" })
    );
    const big = SDMedia.validateImageFile(
      new File([new Uint8Array(SDMedia.MAX_BYTES + 1)], "big.jpg", { type: "image/jpeg" })
    );
    return {
      ok: okJpeg.ok,
      badType: badType.ok,
      badTypeMsg: badType.error,
      big: big.ok,
      bigMsg: big.error,
      buckets: [SDMedia.BUCKET_PRODUCT, SDMedia.BUCKET_HOME],
      max: SDMedia.MAX_PRODUCT_IMAGES
    };
  });
  expect(result.ok).toBe(true);
  expect(result.badType).toBe(false);
  expect(result.badTypeMsg).toMatch(/JPG|PNG|WebP/i);
  expect(result.big).toBe(false);
  expect(result.bigMsg).toMatch(/5 MB/i);
  expect(result.buckets).toEqual(["product-images", "home-images"]);
  expect(result.max).toBe(10);
});

test("admin login shell still renders", async ({ page }) => {
  await page.goto(BASE + "/admin/");
  await expect(page.getByRole("heading", { name: "Admin" })).toBeVisible();
  await expect(page.locator("#login-email")).toBeVisible();
});

const adminEmail = process.env.SD_ADMIN_EMAIL;
const adminPassword = process.env.SD_ADMIN_PASSWORD;

test.describe("authenticated media upload", () => {
  test.skip(!adminEmail || !adminPassword, "Set SD_ADMIN_EMAIL / SD_ADMIN_PASSWORD for e2e upload");

  test("upload reorder delete on product + PDP", async ({ page }) => {
    await page.goto(BASE + "/admin/");
    await page.fill("#login-email", adminEmail);
    await page.fill("#login-password", adminPassword);
    await page.getByRole("button", { name: "Accedi" }).click();
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible({
      timeout: 15000
    });

    await page.goto(BASE + "/admin/#/products");
    await expect(page.getByRole("heading", { name: "Prodotti" })).toBeVisible();
    const firstEdit = page.locator("table.admin-table a").first();
    await firstEdit.click();
    await expect(page.getByRole("heading", { name: "Galleria foto" })).toBeVisible();

    const fixture = path.join(__dirname, "fixtures");
    fs.mkdirSync(fixture, { recursive: true });
    const png = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
      "base64"
    );
    const f1 = path.join(fixture, "t1.png");
    const f2 = path.join(fixture, "t2.png");
    fs.writeFileSync(f1, png);
    fs.writeFileSync(f2, png);

    const before = await page.locator(".admin-gallery__item").count();
    await page.locator("#gallery-file").setInputFiles(f1);
    await expect(page.locator(".admin-gallery__item")).toHaveCount(before + 1, { timeout: 25000 });
    await page.locator("#gallery-file").setInputFiles(f2);
    await expect(page.locator(".admin-gallery__item")).toHaveCount(before + 2, { timeout: 25000 });

    if (before + 2 >= 2) {
      await page.locator(".admin-gallery__item").nth(1).locator("[data-up]").click();
      await expect(page.locator(".admin-gallery__item").first().locator(".admin-pill--on")).toBeVisible();
    }

    const productId = decodeURIComponent(page.url().split("/products/")[1] || "");
    expect(productId).toBeTruthy();

    await page.goto(BASE + "/prodotto.html?id=" + encodeURIComponent(productId));
    await expect(page.locator(".product-detail__media img").first()).toBeVisible({ timeout: 15000 });

    await page.goto(BASE + "/admin/#/products/" + encodeURIComponent(productId));
    await expect(page.locator(".admin-gallery__item").first()).toBeVisible({ timeout: 15000 });
    page.once("dialog", (d) => d.accept());
    await page.locator(".admin-gallery__item").first().locator("[data-del]").click();
    await expect(page.locator(".admin-gallery__item")).toHaveCount(before + 1, { timeout: 25000 });
  });
});
