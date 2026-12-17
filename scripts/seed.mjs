/**
 * One-shot / idempotent seed from data/*.js into Supabase.
 * Upserts by stable ids — does NOT delete admin-created rows with other ids.
 *
 * Usage:
 *   cp .env.example .env.local   # fill SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY
 *   node scripts/seed.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

function loadEnvLocal() {
  const p = path.join(root, ".env.local");
  if (!fs.existsSync(p)) return;
  for (const line of fs.readFileSync(p, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (!m) continue;
    const key = m[1];
    let val = m[2].trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

function evalDataFile(rel, globalName) {
  const src = fs.readFileSync(path.join(root, rel), "utf8");
  const sandbox = { window: {} };
  // eslint-disable-next-line no-new-func
  const fn = new Function("window", src + `\n;return window.${globalName};`);
  return fn(sandbox.window);
}

loadEnvLocal();

const url = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in env / .env.local");
  process.exit(1);
}

const sb = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false }
});

const CATEGORIES = [
  {
    id: "laundry",
    slug: "laundry",
    sort_order: 1,
    name_it: "Lavanderia",
    name_de: "Waschen & Trocknen",
    filter_attr_key: "capacityKg",
    filter_attr_label_it: "Capacità (kg)",
    filter_attr_label_de: "Fassungsvermögen (kg)"
  },
  {
    id: "dishwashers",
    slug: "dishwashers",
    sort_order: 2,
    name_it: "Lavastoviglie",
    name_de: "Geschirrspüler",
    filter_attr_key: "widthCm",
    filter_attr_label_it: "Larghezza (cm)",
    filter_attr_label_de: "Breite (cm)"
  },
  {
    id: "cooling",
    slug: "cooling",
    sort_order: 3,
    name_it: "Freddo",
    name_de: "Kühlen",
    filter_attr_key: "type",
    filter_attr_label_it: "Tipo / altezza",
    filter_attr_label_de: "Typ / Höhe"
  },
  {
    id: "cooking",
    slug: "cooking",
    sort_order: 4,
    name_it: "Cottura",
    name_de: "Kochen",
    filter_attr_key: "type",
    filter_attr_label_it: "Tipo",
    filter_attr_label_de: "Typ"
  },
  {
    id: "small",
    slug: "small",
    sort_order: 5,
    name_it: "Piccoli elettrodomestici",
    name_de: "Kleingeräte",
    filter_attr_key: "type",
    filter_attr_label_it: "Tipo",
    filter_attr_label_de: "Typ"
  }
];

async function must(label, result) {
  if (result.error) {
    console.error(label, result.error);
    process.exit(1);
  }
  return result.data;
}

async function main() {
  const products = evalDataFile("data/products.js", "SD_PRODUCTS");
  const home = evalDataFile("data/home-content.js", "SD_HOME");

  await must(
    "categories",
    await sb.from("categories").upsert(CATEGORIES, { onConflict: "id" })
  );

  const productRows = products.map((p, i) => ({
    id: p.id,
    category_id: p.category,
    brand: p.brand,
    model: p.model,
    name_it: p.name.it,
    name_de: p.name.de,
    short_it: p.short.it,
    short_de: p.short.de,
    price_chf: p.priceChf,
    featured: !!p.featured,
    offer: !!p.offer,
    available: true,
    illustration_key: p.illustration || null,
    image_path: null,
    source_url: p.sourceUrl || null,
    filter: p.filter || {},
    specs: p.specs || { it: [], de: [] },
    sort_order: i,
    updated_at: new Date().toISOString()
  }));

  await must(
    "products",
    await sb.from("products").upsert(productRows, { onConflict: "id" })
  );

  await must(
    "home_hero",
    await sb.from("home_hero").upsert(
      {
        id: 1,
        title_it: home.hero.it.title,
        title_de: home.hero.de.title,
        lead_it: home.hero.it.lead,
        lead_de: home.hero.de.lead,
        cta_it: home.hero.it.cta,
        cta_de: home.hero.de.cta,
        image_path: "assets/hero-kitchen-dark.jpg",
        updated_at: new Date().toISOString()
      },
      { onConflict: "id" }
    )
  );

  const featured = home.featuredProductIds.map((id, i) => ({
    product_id: id,
    sort_order: i
  }));
  await must(
    "home_featured",
    await sb.from("home_featured").upsert(featured, { onConflict: "product_id" })
  );

  const offers = home.offerProductIds.map((id, i) => ({
    product_id: id,
    sort_order: i
  }));
  await must(
    "home_offers",
    await sb.from("home_offers").upsert(offers, { onConflict: "product_id" })
  );

  const news = home.news.map((n, i) => ({
    id: n.id,
    sort_order: i,
    title_it: n.it.title,
    title_de: n.de.title,
    summary_it: n.it.summary,
    summary_de: n.de.summary,
    body_it: n.it.body,
    body_de: n.de.body
  }));
  await must(
    "home_news",
    await sb.from("home_news").upsert(news, { onConflict: "id" })
  );

  console.log(
    `Seed OK: ${CATEGORIES.length} categories, ${productRows.length} products, home modules upserted.`
  );
  console.log(
    "Note: seed upserts known seed ids only; it does not delete other rows."
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
