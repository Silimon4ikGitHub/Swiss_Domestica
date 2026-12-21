/**
 * Shared media helpers — validation + public URL resolution.
 * Buckets: product-images, home-images (public read; auth write).
 */
(function (global) {
  const MAX_BYTES = 5 * 1024 * 1024;
  const MAX_PRODUCT_IMAGES = 10;
  const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);
  const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

  const BUCKET_PRODUCT = "product-images";
  const BUCKET_HOME = "home-images";

  function validateImageFile(file) {
    if (!file) return { ok: false, error: "Nessun file selezionato." };
    if (!ALLOWED.has(file.type)) {
      return {
        ok: false,
        error: "Formato non supportato. Usa JPG, PNG o WebP."
      };
    }
    if (file.size > MAX_BYTES) {
      return {
        ok: false,
        error: "File troppo grande (max ~5 MB)."
      };
    }
    return { ok: true, ext: EXT[file.type] || "jpg" };
  }

  function publicUrl(supabaseClient, bucket, path) {
    if (!path) return null;
    // Legacy local asset paths used before Storage
    if (/^(assets\/|https?:\/\/)/i.test(path)) return path;
    const { data } = supabaseClient.storage.from(bucket).getPublicUrl(path);
    return data?.publicUrl || null;
  }

  function productPublicUrl(supabaseClient, storagePath) {
    return publicUrl(supabaseClient, BUCKET_PRODUCT, storagePath);
  }

  function homePublicUrl(supabaseClient, storagePath) {
    return publicUrl(supabaseClient, BUCKET_HOME, storagePath);
  }

  function randomName(ext) {
    const id =
      (global.crypto && crypto.randomUUID && crypto.randomUUID()) ||
      String(Date.now()) + "-" + Math.random().toString(36).slice(2, 10);
    return id + "." + ext;
  }

  global.SDMedia = {
    MAX_BYTES,
    MAX_PRODUCT_IMAGES,
    BUCKET_PRODUCT,
    BUCKET_HOME,
    validateImageFile,
    publicUrl,
    productPublicUrl,
    homePublicUrl,
    randomName
  };
})(window);
