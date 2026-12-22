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
    const images = await listProductImages(id).catch(() => []);
    if (images.length) {
      const paths = images.map((i) => i.storage_path).filter(Boolean);
      if (paths.length) {
        await sb().storage.from(global.SDMedia.BUCKET_PRODUCT).remove(paths);
      }
    }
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
    const notes = await sb()
      .from("quote_request_notes")
      .select("*")
      .eq("request_id", id)
      .order("created_at", { ascending: true });
    if (notes.error) throw notes.error;
    return { ...data, items: items.data || [], notes: notes.data || [] };
  }

  const QUOTE_STATUSES = ["active", "done_paid", "done_unpaid", "cancelled"];

  async function updateQuoteStatus(id, status) {
    if (!QUOTE_STATUSES.includes(status)) {
      throw new Error("Stato non valido");
    }
    const { data, error } = await sb()
      .from("quote_requests")
      .update({ status })
      .eq("id", id)
      .select("id,status")
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("Aggiornamento stato non riuscito");
    return data;
  }

  async function addQuoteNote(requestId, body) {
    const text = String(body || "").trim();
    if (!text) throw new Error("La nota è vuota");
    const { data, error } = await sb()
      .from("quote_request_notes")
      .insert({ request_id: requestId, body: text })
      .select("*")
      .single();
    if (error) throw error;
    return data;
  }

  async function listProductImages(productId) {
    const { data, error } = await sb()
      .from("product_images")
      .select("*")
      .eq("product_id", productId)
      .order("sort_order");
    if (error) throw error;
    return (data || []).map((row) => ({
      ...row,
      url: global.SDMedia.productPublicUrl(sb(), row.storage_path)
    }));
  }

  async function uploadProductImage(productId, file) {
    const check = global.SDMedia.validateImageFile(file);
    if (!check.ok) throw new Error(check.error);

    const existing = await listProductImages(productId);
    if (existing.length >= global.SDMedia.MAX_PRODUCT_IMAGES) {
      throw new Error("Massimo " + global.SDMedia.MAX_PRODUCT_IMAGES + " foto per prodotto.");
    }

    const path = productId + "/" + global.SDMedia.randomName(check.ext);
    const { error: upErr } = await sb()
      .storage.from(global.SDMedia.BUCKET_PRODUCT)
      .upload(path, file, { contentType: file.type, upsert: false });
    if (upErr) throw upErr;

    const sort_order = existing.length ? Math.max(...existing.map((i) => i.sort_order)) + 1 : 0;
    const { data, error } = await sb()
      .from("product_images")
      .insert({ product_id: productId, storage_path: path, sort_order })
      .select("*")
      .single();
    if (error) {
      await sb().storage.from(global.SDMedia.BUCKET_PRODUCT).remove([path]);
      throw error;
    }
    return { ...data, url: global.SDMedia.productPublicUrl(sb(), data.storage_path) };
  }

  async function deleteProductImage(imageRow) {
    if (!imageRow?.id) throw new Error("Immagine mancante");
    const { error } = await sb().from("product_images").delete().eq("id", imageRow.id);
    if (error) throw error;
    if (imageRow.storage_path) {
      const { error: rmErr } = await sb()
        .storage.from(global.SDMedia.BUCKET_PRODUCT)
        .remove([imageRow.storage_path]);
      if (rmErr) throw rmErr;
    }
  }

  async function reorderProductImages(productId, orderedIds) {
    const updates = orderedIds.map((id, sort_order) =>
      sb().from("product_images").update({ sort_order }).eq("id", id).eq("product_id", productId)
    );
    const results = await Promise.all(updates);
    const failed = results.find((r) => r.error);
    if (failed) throw failed.error;
  }

  async function uploadHomeImage(kind, file, previousPath) {
    const check = global.SDMedia.validateImageFile(file);
    if (!check.ok) throw new Error(check.error);
    const path = kind + "/" + global.SDMedia.randomName(check.ext);
    const { error: upErr } = await sb()
      .storage.from(global.SDMedia.BUCKET_HOME)
      .upload(path, file, { contentType: file.type, upsert: false });
    if (upErr) throw upErr;

    if (previousPath && !/^(assets\/|https?:\/\/)/i.test(previousPath)) {
      await sb().storage.from(global.SDMedia.BUCKET_HOME).remove([previousPath]);
    }
    return {
      storage_path: path,
      url: global.SDMedia.homePublicUrl(sb(), path)
    };
  }

  async function clearHomeImage(previousPath) {
    if (!previousPath || /^(assets\/|https?:\/\/)/i.test(previousPath)) return;
    const { error } = await sb().storage.from(global.SDMedia.BUCKET_HOME).remove([previousPath]);
    if (error) throw error;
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
    getQuote,
    updateQuoteStatus,
    addQuoteNote,
    QUOTE_STATUSES,
    listProductImages,
    uploadProductImage,
    deleteProductImage,
    reorderProductImages,
    uploadHomeImage,
    clearHomeImage
  };
})(window);
