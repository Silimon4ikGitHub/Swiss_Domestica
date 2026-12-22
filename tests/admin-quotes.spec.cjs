const { test, expect } = require("@playwright/test");

const BASE = "http://127.0.0.1:8765";

const STUB_SUPABASE = `
function loadStore(key, fallback) {
  try {
    const raw = sessionStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  sessionStorage.setItem(key, JSON.stringify(fallback));
  return fallback;
}
function saveStore(key, value) {
  sessionStorage.setItem(key, JSON.stringify(value));
}
window.__sdQuotes = loadStore("sdQuotes", {
  "11111111-1111-4111-8111-111111111111": {
    id: "11111111-1111-4111-8111-111111111111",
    created_at: "2026-12-20T10:00:00.000Z",
    lang: "it",
    name: "Legacy Demo",
    email: "legacy@example.com",
    phone: "081 000 00 00",
    locality: "Poschiavo",
    preferred_contact: "telefono",
    message: "",
    demo_ref: "SD-LEGACY-1",
    total_chf_snapshot: 980,
    status: null
  },
  "22222222-2222-4222-8222-222222222222": {
    id: "22222222-2222-4222-8222-222222222222",
    created_at: "2026-12-22T09:00:00.000Z",
    lang: "it",
    name: "Nuova Richiesta",
    email: "new@example.com",
    phone: "081 000 00 01",
    locality: "St. Moritz",
    preferred_contact: "email",
    message: "",
    demo_ref: "SD-NEW-1",
    total_chf_snapshot: 1960,
    status: "active"
  }
});
window.__sdQuoteItems = loadStore("sdQuoteItems", {
  "22222222-2222-4222-8222-222222222222": [
    { id: 1, request_id: "22222222-2222-4222-8222-222222222222", product_id: "dw-bosch-spv6emx09e", qty: 2, unit_price_chf_snapshot: 980, name_snapshot: "Bosch SPV6EMX09E" }
  ]
});
window.__sdQuoteNotes = loadStore("sdQuoteNotes", {});
window.supabase = {
  createClient() {
    const quotes = window.__sdQuotes;
    const items = window.__sdQuoteItems;
    const notes = window.__sdQuoteNotes;
    function chain(table) {
      const state = { table, filters: {}, op: "select", payload: null, orderKey: null, ascending: true };
      const api = {
        select() { return api; },
        order(key, opts) { state.orderKey = key; state.ascending = !opts || opts.ascending !== false; return api; },
        eq(key, value) { state.filters[key] = value; return api; },
        insert(payload) {
          state.op = "insert";
          state.payload = payload;
          return api;
        },
        update(payload) {
          state.op = "update";
          state.payload = payload;
          return api;
        },
        maybeSingle() {
          if (state.table === "quote_requests") {
            if (state.op === "update") {
              const row = quotes[state.filters.id];
              if (!row) return Promise.resolve({ data: null, error: null });
              Object.assign(row, state.payload);
              saveStore("sdQuotes", quotes);
              return Promise.resolve({ data: { id: row.id, status: row.status }, error: null });
            }
            return Promise.resolve({ data: quotes[state.filters.id] || null, error: null });
          }
          return Promise.resolve({ data: null, error: null });
        },
        single() {
          if (state.table === "quote_request_notes" && state.op === "insert") {
            const row = {
              id: "note-" + Date.now(),
              request_id: state.payload.request_id,
              body: state.payload.body,
              created_at: new Date().toISOString()
            };
            notes[row.request_id] = notes[row.request_id] || [];
            notes[row.request_id].push(row);
            saveStore("sdQuoteNotes", notes);
            return Promise.resolve({ data: row, error: null });
          }
          return api.maybeSingle();
        },
        then(resolve, reject) {
          let data = [];
          if (state.table === "quote_requests") data = Object.values(quotes);
          if (state.table === "quote_request_items") {
            data = items[state.filters.request_id] || [];
          }
          if (state.table === "quote_request_notes") {
            data = (notes[state.filters.request_id] || []).slice();
          }
          if (state.table === "products" || state.table === "categories") data = [];
          if (state.orderKey) {
            data = data.slice().sort((a, b) => {
              const av = a[state.orderKey];
              const bv = b[state.orderKey];
              if (av === bv) return 0;
              return (av > bv ? 1 : -1) * (state.ascending ? 1 : -1);
            });
          }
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

async function openStubbedAdmin(page) {
  await page.route("**/@supabase/supabase-js@2*", async (route) => {
    await route.fulfill({ contentType: "application/javascript", body: STUB_SUPABASE });
  });
  await page.goto(BASE + "/admin/");
  await page.evaluate(() => {
    sessionStorage.removeItem("sdQuotes");
    sessionStorage.removeItem("sdQuoteItems");
    sessionStorage.removeItem("sdQuoteNotes");
  });
  await page.goto(BASE + "/admin/#/quotes");
  await expect(page.getByRole("heading", { name: "Preventivi" })).toBeVisible({ timeout: 10000 });
}

test("quotes Active and Tutti tabs, badges, status workflow, notes persist", async ({ page }) => {
  await openStubbedAdmin(page);

  await expect(page.getByRole("tab", { name: "Active" })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("[data-quote-row='22222222-2222-4222-8222-222222222222']")).toBeVisible();
  await expect(page.locator("[data-quote-row='11111111-1111-4111-8111-111111111111']")).toHaveCount(0);
  const activeBadge = page.locator("[data-quote-row='22222222-2222-4222-8222-222222222222'] .quote-status");
  await expect(activeBadge).toHaveText("Attivo");
  await expect(activeBadge).toHaveClass(/quote-status--active/);
  await expect(page.locator("[data-quote-row='22222222-2222-4222-8222-222222222222']")).not.toHaveClass(/quote-status--/);

  await page.getByRole("tab", { name: "Tutti" }).click();
  await expect(page.locator("[data-quote-row='11111111-1111-4111-8111-111111111111']")).toBeVisible();
  const legacyBadge = page.locator("[data-quote-row='11111111-1111-4111-8111-111111111111'] .quote-status");
  await expect(legacyBadge).toHaveText("Senza stato");
  await expect(legacyBadge).toHaveClass(/quote-status--none/);

  await page.goto(BASE + "/admin/#/quotes/22222222-2222-4222-8222-222222222222");
  await expect(page.getByRole("heading", { name: "SD-NEW-1" })).toBeVisible();
  await page.selectOption("#quote-status", "done_unpaid");
  await page.getByRole("button", { name: "Salva stato" }).click();
  await expect(page.locator("#flash")).toContainText("Stato aggiornato");
  await expect(page.locator(".admin-top .quote-status")).toHaveClass(/quote-status--done_unpaid/);

  await page.goto(BASE + "/admin/#/quotes");
  await page.getByRole("tab", { name: "Active" }).click();
  await expect(page.locator("[data-quote-row='22222222-2222-4222-8222-222222222222'] .quote-status")).toHaveClass(
    /quote-status--done_unpaid/
  );

  await page.goto(BASE + "/admin/#/quotes/22222222-2222-4222-8222-222222222222");
  await page.selectOption("#quote-status", "done_paid");
  await page.getByRole("button", { name: "Salva stato" }).click();
  await expect(page.locator("#flash")).toContainText("Stato aggiornato");
  await page.goto(BASE + "/admin/#/quotes");
  await page.getByRole("tab", { name: "Active" }).click();
  await expect(page.locator("[data-quote-row='22222222-2222-4222-8222-222222222222']")).toHaveCount(0);
  await page.getByRole("tab", { name: "Tutti" }).click();
  await expect(page.locator("[data-quote-row='22222222-2222-4222-8222-222222222222'] .quote-status")).toHaveClass(
    /quote-status--done_paid/
  );

  await page.goto(BASE + "/admin/#/quotes/22222222-2222-4222-8222-222222222222");
  await page.getByRole("button", { name: "Annulla richiesta" }).click();
  await expect(page.locator("#flash")).toContainText("Richiesta annullata");
  await expect(page.locator(".admin-top .quote-status")).toHaveClass(/quote-status--cancelled/);
  await page.goto(BASE + "/admin/#/quotes");
  await page.getByRole("tab", { name: "Active" }).click();
  await expect(page.locator("[data-quote-row='22222222-2222-4222-8222-222222222222']")).toHaveCount(0);
  await page.getByRole("tab", { name: "Tutti" }).click();
  await expect(page.locator("[data-quote-row='22222222-2222-4222-8222-222222222222'] .quote-status")).toHaveText(
    "Annullato"
  );

  await page.goto(BASE + "/admin/#/quotes/22222222-2222-4222-8222-222222222222");
  await page.fill("#quote-note", "Richiamare il cliente");
  await page.getByRole("button", { name: "Aggiungi nota" }).click();
  await expect(page.locator("#flash")).toContainText("Nota salvata");
  await expect(page.locator("[data-quote-notes]")).toContainText("Richiamare il cliente");
  await page.reload();
  await expect(page.locator("[data-quote-notes]")).toContainText("Richiamare il cliente");
  await expect(page.locator("[data-quote-notes] time")).toHaveCount(1);
});
