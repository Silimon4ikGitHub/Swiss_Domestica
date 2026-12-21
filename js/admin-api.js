/**
 * Admin data API — authenticated CRUD + quote inbox.
 */
(function (global) {
  function sb() {
    return global.SDAdminAuth.getClient();
  }

  async function listProducts() {
    const { data, error } = await sb().from("products").select("*").order("sort_order");
    if (error) throw error;
    return data || [];
  }

  async function getProduct(id) {
    const { data, error } = await sb().from("products").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    return data;
  }

  async function upsertProduct(row) {
    const payload = { ...row, updated_at: new Date().toISOString() };
    const { data, error } = await sb().from("products").upsert(payload).select("*").single();
    if (error) throw error;
    return data;
  }

  async function deleteProduct(id) {
    const { error } = await sb().from("products").delete().eq("id", id);
    if (error) throw error;
  }

  async function listCategories() {
    const { data, error } = await sb().from("categories").select("*").order("sort_order");
    if (error) throw error;
    return data || [];
  }

  async function upsertCategory(row) {
    const { data, error } = await sb().from("categories").upsert(row).select("*").single();
    if (error) throw error;
    return data;
  }

  async function deleteCategory(id) {
    const { error } = await sb().from("categories").delete().eq("id", id);
    if (error) throw error;
  }

  async function getHomeHero() {
    const { data, error } = await sb().from("home_hero").select("*").eq("id", 1).maybeSingle();
    if (error) throw error;
    return data;
  }

  async function saveHomeHero(row) {
    const payload = { id: 1, ...row, updated_at: new Date().toISOString() };
    const { data, error } = await sb().from("home_hero").upsert(payload).select("*").single();
    if (error) throw error;
    return data;
  }

  async function listHomeFeatured() {
    const { data, error } = await sb()
      .from("home_featured")
      .select("product_id,sort_order")
      .order("sort_order");
    if (error) throw error;
    return data || [];
  }

  async function listHomeOffers() {
    const { data, error } = await sb()
      .from("home_offers")
      .select("product_id,sort_order")
      .order("sort_order");
    if (error) throw error;
    return data || [];
  }

  async function replaceHomeList(table, productIds) {
    // PostgREST requires a filter for DELETE; sort_order is always >= 0.
    const { error: delErr } = await sb().from(table).delete().gte("sort_order", 0);
    if (delErr) throw delErr;
    if (!productIds.length) return;
    const rows = productIds.map((product_id, i) => ({ product_id, sort_order: i }));
    const { error } = await sb().from(table).insert(rows);
    if (error) throw error;
  }

  async function listNews() {
    const { data, error } = await sb().from("home_news").select("*").order("sort_order");
    if (error) throw error;
    return data || [];
  }

  async function upsertNews(row) {
    const payload = { ...row, updated_at: new Date().toISOString() };
    const { data, error } = await sb().from("home_news").upsert(payload).select("*").single();
    if (error) throw error;
    return data;
  }

  async function deleteNews(id) {
    const { error } = await sb().from("home_news").delete().eq("id", id);
    if (error) throw error;
  }

  async function listQuotes() {
    const { data, error } = await sb()
      .from("quote_requests")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data || [];
  }

  async function getQuote(id) {
    const { data, error } = await sb().from("quote_requests").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    const items = await sb()
      .from("quote_request_items")
      .select("*")
      .eq("request_id", id)
      .order("id");
    if (items.error) throw items.error;
    return { ...data, items: items.data || [] };
  }

  global.SDAdminApi = {
    listProducts,
    getProduct,
    upsertProduct,
    deleteProduct,
    listCategories,
    upsertCategory,
    deleteCategory,
    getHomeHero,
    saveHomeHero,
    listHomeFeatured,
    listHomeOffers,
    replaceHomeList,
    listNews,
    upsertNews,
    deleteNews,
    listQuotes,
    getQuote
  };
})(window);
