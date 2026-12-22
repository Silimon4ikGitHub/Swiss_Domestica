const { test, expect } = require("@playwright/test");

const BASE = "http://127.0.0.1:8765";

test("create route is reserved and id new maps to an edit route", async ({ page }) => {
  await page.goto(BASE + "/admin/");
  await page.addScriptTag({ path: require("path").join(__dirname, "..", "js/admin-route.js") });
  const result = await page.evaluate(() => ({
    create: SDAdminRoute.parse("#/products/create"),
    editNew: SDAdminRoute.parse("#/products/new"),
    editEncoded: SDAdminRoute.parse("#/products/" + encodeURIComponent("new")),
    list: SDAdminRoute.parse("#/products")
  }));
  expect(result.create).toEqual({ name: "products", id: "create", mode: "create" });
  expect(result.editNew).toEqual({ name: "products", id: "new", mode: "edit" });
  expect(result.editEncoded.mode).toBe("edit");
  expect(result.editEncoded.id).toBe("new");
  expect(result.list).toEqual({ name: "products", id: null, mode: "list" });
});

const adminEmail = process.env.SD_ADMIN_EMAIL;
const adminPassword = process.env.SD_ADMIN_PASSWORD;

const STUB_SUPABASE = `
window.__sdProducts = window.__sdProducts || {};
window.supabase = {
  createClient() {
    const products = window.__sdProducts;
    const categories = [{ id: "laundry", slug: "laundry", sort_order: 0, name_it: "Lavaggio", name_de: "Wäsche" }];
    function chain(table) {
      const state = { table, filters: {}, op: "select" };
      const api = {
        select() { return api; },
        order() { return api; },
        eq(key, value) { state.filters[key] = value; return api; },
        maybeSingle() {
          if (state.table === "products") {
            return Promise.resolve({ data: products[state.filters.id] || null, error: null });
          }
          return Promise.resolve({ data: null, error: null });
        },
        single() { return api.maybeSingle(); },
        upsert(payload) {
          if (state.table === "products") products[payload.id] = Object.assign({}, payload);
          return {
            select() {
              return {
                single: async () => ({ data: products[payload.id] || payload, error: null })
              };
            }
          };
        },
        delete() { state.op = "delete"; return api; },
        then(resolve, reject) {
          if (state.op === "delete" && state.table === "products" && state.filters.id) {
            delete products[state.filters.id];
            return Promise.resolve({ data: null, error: null }).then(resolve, reject);
          }
          let data = [];
          if (state.table === "products") data = Object.values(products);
          if (state.table === "categories") data = categories;
          return Promise.resolve({ data, error: null }).then(resolve, reject);
        }
      };
      return api;
    }
    return {
      auth: {
        getSession: async () => ({ data: { session: { user: { email: "demo@swiss.local" } } }, error: null }),
        signInWithPassword: async () => ({ data: { session: { user: { email: "demo@swiss.local" } } }, error: null }),
        signOut: async () => ({ error: null })
      },
      from(table) { return chain(table); },
      storage: {
        from() {
          return {
            getPublicUrl: () => ({ data: { publicUrl: "" } }),
            remove: async () => ({ error: null }),
            upload: async () => ({ error: null })
          };
        }
      }
    };
  }
};
`;

test("stubbed admin: product id new reopens with saved fields", async ({ page }) => {
  await page.route("**/@supabase/supabase-js@2*", async (route) => {
    await route.fulfill({ contentType: "application/javascript", body: STUB_SUPABASE });
  });

  await page.goto(BASE + "/admin/#/products");
  await expect(page.getByRole("heading", { name: "Prodotti" })).toBeVisible({ timeout: 10000 });
  await page.getByRole("link", { name: "Nuovo prodotto" }).click();
  await expect(page).toHaveURL(/#\/products\/create$/);

  await page.fill("#p-id", "new");
  await page.selectOption("#p-cat", "laundry");
  await page.fill("#p-brand", "new");
  await page.fill("#p-model", "new");
  await page.fill("#p-name-it", "new");
  await page.fill("#p-name-de", "new");
  await page.fill("#p-price", "12");
  await page.locator("#product-form button[type='submit']").click();

  await expect(page.locator("#flash")).toContainText("Prodotto salvato");
  await expect(page.getByRole("heading", { name: "Modifica prodotto" })).toBeVisible();
  await expect(page.locator("#p-id")).toHaveValue("new");
  await expect(page.locator("#p-brand")).toHaveValue("new");
  await expect(page.locator("#p-model")).toHaveValue("new");
  await expect(page.locator("#p-name-it")).toHaveValue("new");

  await page.goto(BASE + "/admin/#/products");
  await page.getByRole("link", { name: "Modifica" }).click();
  await expect(page.locator("#p-short-it")).toHaveValue("");
  await page.fill("#p-short-it", "changed-new");
  await page.locator("#product-form button[type='submit']").click();
  await expect(page.locator("#flash")).toContainText("Prodotto salvato");

  await page.goto(BASE + "/admin/#/products/new");
  await expect(page.getByRole("heading", { name: "Modifica prodotto" })).toBeVisible();
  await expect(page.locator("#p-id")).toHaveValue("new");
  await expect(page.locator("#p-short-it")).toHaveValue("changed-new");

  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Elimina" }).click();
  await expect(page.getByRole("heading", { name: "Prodotti" })).toBeVisible();
  await expect(page.locator("#flash")).toContainText("Prodotto eliminato");
});

test.describe("product id new", () => {
  test.skip(!adminEmail || !adminPassword, "Set SD_ADMIN_EMAIL / SD_ADMIN_PASSWORD");

  test("create id new, reopen filled form, edit persists, cleanup", async ({ page }) => {
    await page.goto(BASE + "/admin/");
    await page.fill("#login-email", adminEmail);
    await page.fill("#login-password", adminPassword);
    await page.getByRole("button", { name: "Accedi" }).click();
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible({ timeout: 15000 });

    await page.goto(BASE + "/admin/#/products");
    await page.getByRole("link", { name: "Nuovo prodotto" }).click();
    await expect(page).toHaveURL(/#\/products\/create$/);
    await expect(page.getByRole("heading", { name: "Nuovo prodotto" })).toBeVisible();

    await page.fill("#p-id", "new");
    await page.fill("#p-brand", "new");
    await page.fill("#p-model", "new");
    await page.fill("#p-name-it", "new");
    await page.fill("#p-name-de", "new");
    await page.fill("#p-short-it", "new");
    await page.fill("#p-short-de", "new");
    await page.fill("#p-price", "10");
    await page.fill("#p-ill", "washer");
    await page.fill("#p-src", "https://example.com");
    await page.fill("#p-filter", "{}");
    await page.fill("#p-specs", '{"it":[],"de":[]}');
    await page.locator("#product-form button[type='submit']").click();

    await expect(page.locator("#flash")).toContainText("Prodotto salvato", { timeout: 15000 });
    await expect(page.getByRole("heading", { name: "Modifica prodotto" })).toBeVisible();
    await expect(page.locator("#p-id")).toHaveValue("new");
    await expect(page.locator("#p-brand")).toHaveValue("new");
    await expect(page.locator("#p-model")).toHaveValue("new");
    await expect(page.locator("#p-name-it")).toHaveValue("new");

    await page.goto(BASE + "/admin/#/products");
    await expect(page.locator("code", { hasText: /^new$/ })).toBeVisible();
    await page.locator("tr", { has: page.locator("code", { hasText: /^new$/ }) }).getByRole("link", { name: "Modifica" }).click();
    await expect(page.getByRole("heading", { name: "Modifica prodotto" })).toBeVisible();
    await expect(page.locator("#p-id")).toHaveValue("new");
    await expect(page.locator("#p-brand")).toHaveValue("new");

    await page.fill("#p-short-it", "changed-new");
    await page.locator("#product-form button[type='submit']").click();
    await expect(page.locator("#flash")).toContainText("Prodotto salvato", { timeout: 15000 });

    await page.goto(BASE + "/admin/#/products/new");
    await expect(page.locator("#p-short-it")).toHaveValue("changed-new");

    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Elimina" }).click();
    await expect(page.getByRole("heading", { name: "Prodotti" })).toBeVisible({ timeout: 15000 });
    await expect(page.locator("#flash")).toContainText("Prodotto eliminato");
    await expect(page.locator("code", { hasText: /^new$/ })).toHaveCount(0);
  });
});
