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

  function mapProduct(row) {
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
      sourceUrl: row.source_url || "#"
    };
  }

  async function loadAll() {
    const sb = getClient();
    const [cats, prods, hero, featured, offers, news] = await Promise.all([
      sb.from("categories").select("*").order("sort_order"),
      sb.from("products").select("*").order("sort_order"),
      sb.from("home_hero").select("*").eq("id", 1).maybeSingle(),
      sb.from("home_featured").select("product_id,sort_order").order("sort_order"),
      sb.from("home_offers").select("product_id,sort_order").order("sort_order"),
      sb.from("home_news").select("*").order("sort_order")
    ]);

    if (cats.error) throw cats.error;
    if (prods.error) throw prods.error;
    if (hero.error) throw hero.error;
    if (featured.error) throw featured.error;
    if (offers.error) throw offers.error;
    if (news.error) throw news.error;

    categoriesCache = cats.data || [];
    productsCache = (prods.data || []).map(mapProduct);
    global.SD_PRODUCTS = productsCache;

    const h = hero.data;
    homeCache = {
      featuredProductIds: (featured.data || []).map((r) => r.product_id),
      offerProductIds: (offers.data || []).map((r) => r.product_id),
      hero: h
        ? {
            it: { title: h.title_it, lead: h.lead_it, cta: h.cta_it },
            de: { title: h.title_de, lead: h.lead_de, cta: h.cta_de },
            imagePath: h.image_path
          }
        : null,
      news: (news.data || []).map((n) => ({
        id: n.id,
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
    const { data: req, error } = await sb
      .from("quote_requests")
      .insert({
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
      })
      .select("id")
      .single();
    if (error) throw error;

    const items = payload.items.map((i) => ({
      request_id: req.id,
      product_id: i.productId,
      qty: i.qty,
      unit_price_chf_snapshot: i.unitPrice,
      name_snapshot: i.nameSnapshot
    }));
    const { error: itemsErr } = await sb.from("quote_request_items").insert(items);
    if (itemsErr) throw itemsErr;
    return req;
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
