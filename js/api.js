(function (global) {
  let client = null;
  let productsCache = null;
  let categoriesCache = null;
  let homeCache = null;
  let readyPromise = null;

  function config() {
    return global.SD_CONFIG || {};
  }

  function hasConfig() {
    const c = config();
    return !!(c.supabaseUrl && c.supabaseAnonKey && !String(c.supabaseUrl).includes("YOUR_PROJECT"));
  }

  function getClient() {
    if (!hasConfig()) throw new Error("SD_CONFIG missing");
    if (!client) {
      if (global.SDSupabase && SDSupabase.createBrowserClient) {
        client = SDSupabase.createBrowserClient();
      } else if (global.supabase && global.supabase.createClient) {
        const c = config();
        client = global.supabase.createClient(
          c.supabaseUrl,
          c.supabaseAnonKey || c.supabasePublishableKey,
          { auth: { persistSession: false, autoRefreshToken: false } }
        );
      } else {
        throw new Error("supabase-js not loaded");
      }
    }
    return client;
  }

  function mapProduct(row, imageRows) {
    const images = (imageRows || [])
      .slice()
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((img) => ({
        id: img.id,
        storagePath: img.storage_path,
        sortOrder: img.sort_order,
        url: global.SDMedia
          ? global.SDMedia.productPublicUrl(getClient(), img.storage_path)
          : null
      }))
      .filter((img) => img.url);
    return {
      id: row.id,
      category: row.category_id,
      brand: row.brand,
      model: row.model,
      priceChf: Number(row.price_chf),
      featured: !!row.featured,
      offer: !!row.offer,
      available: row.available !== false,
      filter: row.filter || {},
      specs: row.specs || { it: [], de: [] },
      name: { it: row.name_it, de: row.name_de },
      short: { it: row.short_it, de: row.short_de },
      illustration: row.illustration_key || "washer",
      imagePath: row.image_path || null,
      images,
      mainImageUrl: images[0]?.url || null,
      sourceUrl: row.source_url || "#"
    };
  }

  async function loadAll() {
    const sb = getClient();
    const [cats, prods, hero, featured, offers, news, images] = await Promise.all([
      sb.from("categories").select("*").order("sort_order"),
      sb.from("products").select("*").order("sort_order"),
      sb.from("home_hero").select("*").eq("id", 1).maybeSingle(),
      sb.from("home_featured").select("product_id,sort_order").order("sort_order"),
      sb.from("home_offers").select("product_id,sort_order").order("sort_order"),
      sb.from("home_news").select("*").order("sort_order"),
      sb.from("product_images").select("*").order("sort_order")
    ]);

    if (cats.error) throw cats.error;
    if (prods.error) throw prods.error;
    if (hero.error) throw hero.error;
    if (featured.error) throw featured.error;
    if (offers.error) throw offers.error;
    if (news.error) throw news.error;
    // product_images may be missing before migration 003 — degrade gracefully
    const imageRows = images.error ? [] : images.data || [];
    const byProduct = {};
    imageRows.forEach((img) => {
      (byProduct[img.product_id] || (byProduct[img.product_id] = [])).push(img);
    });

    categoriesCache = cats.data || [];
    productsCache = (prods.data || []).map((row) => mapProduct(row, byProduct[row.id]));
    global.SD_PRODUCTS = productsCache;

    const h = hero.data;
    const heroUrl =
      h && h.image_path && global.SDMedia
        ? global.SDMedia.homePublicUrl(sb, h.image_path)
        : h?.image_path || null;
    homeCache = {
      featuredProductIds: (featured.data || []).map((r) => r.product_id),
      offerProductIds: (offers.data || []).map((r) => r.product_id),
      hero: h
        ? {
            it: { title: h.title_it, lead: h.lead_it, cta: h.cta_it },
            de: { title: h.title_de, lead: h.lead_de, cta: h.cta_de },
            imagePath: h.image_path,
            imageUrl: heroUrl
          }
        : null,
      news: (news.data || []).map((n) => ({
        id: n.id,
        imagePath: n.image_path,
        imageUrl:
          n.image_path && global.SDMedia
            ? global.SDMedia.homePublicUrl(sb, n.image_path)
            : n.image_path || null,
        it: { title: n.title_it, summary: n.summary_it, body: n.body_it },
        de: { title: n.title_de, summary: n.summary_de, body: n.body_de }
      }))
    };
    global.SD_HOME = homeCache;
    return { products: productsCache, categories: categoriesCache, home: homeCache };
  }

  function ensureReady() {
    if (!readyPromise) {
      readyPromise = loadAll().catch((err) => {
        readyPromise = null;
        throw err;
      });
    }
    return readyPromise;
  }

  function getProducts() {
    return productsCache || [];
  }

  function getProduct(id) {
    return getProducts().find((p) => p.id === id) || null;
  }

  function getCategories() {
    return categoriesCache || [];
  }

  function getHome() {
    return homeCache;
  }

  async function submitQuote(payload) {
    const sb = getClient();
    // Client-generated id: INSERT without RETURNING (anon has no SELECT on quotes).
    const requestId =
      (global.crypto && crypto.randomUUID && crypto.randomUUID()) ||
      "00000000-0000-4000-8000-" + String(Date.now()).padStart(12, "0").slice(-12);

    const { error } = await sb.from("quote_requests").insert({
      id: requestId,
      lang: payload.lang,
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      locality: payload.locality,
      preferred_contact: payload.preferred || null,
      message: payload.message || null,
      consent: true,
      demo_ref: payload.ref,
      total_chf_snapshot: payload.totalChf
    });
    if (error) throw error;

    const items = payload.items.map((i) => ({
      request_id: requestId,
      product_id: i.productId,
      qty: i.qty,
      unit_price_chf_snapshot: i.unitPrice,
      name_snapshot: i.nameSnapshot
    }));
    const { error: itemsErr } = await sb.from("quote_request_items").insert(items);
    if (itemsErr) throw itemsErr;
    return { id: requestId, demo_ref: payload.ref };
  }

  function showConfigBanner(msg) {
    if (document.querySelector("[data-sd-config-banner]")) return;
    const el = document.createElement("div");
    el.setAttribute("data-sd-config-banner", "");
    el.style.cssText =
      "background:#FAFF00;color:#000;padding:.75rem 1rem;text-align:center;font:600 0.9rem Outfit,sans-serif;position:sticky;top:0;z-index:100";
    el.textContent = msg;
    document.body.prepend(el);
  }

  global.SDApi = {
    hasConfig,
    ensureReady,
    getProducts,
    getProduct,
    getCategories,
    getHome,
    submitQuote,
    showConfigBanner,
    mapProduct
  };
})(window);
