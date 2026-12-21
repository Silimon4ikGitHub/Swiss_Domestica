const { test, expect } = require("@playwright/test");

const BASE = "http://127.0.0.1:8765";

test("admin login shell renders", async ({ page }) => {
  await page.goto(BASE + "/admin/");
  await expect(page.getByRole("heading", { name: "Admin" })).toBeVisible();
  await expect(page.locator("#login-email")).toBeVisible();
  await expect(page.locator("#login-password")).toBeVisible();
  await expect(page.getByRole("button", { name: "Accedi" })).toBeVisible();
});
