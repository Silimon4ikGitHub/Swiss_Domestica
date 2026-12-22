/**
 * Admin hash routes. Product create uses #/products/create so a real
 * product id "new" can still open the edit form at #/products/new.
 */
(function (global) {
  const RESERVED_PRODUCT_IDS = ["create"];

  function parse(hash) {
    const raw = String(hash || "").replace(/^#\/?/, "");
    const parts = raw.split("/").filter(Boolean);
    const name = parts[0] || "dashboard";
    let id = parts[1] || null;
    if (id) {
      try {
        id = decodeURIComponent(id);
      } catch {
        /* keep raw segment */
      }
    }

    let mode = "view";
    if (name === "products") {
      if (!id) mode = "list";
      else if (id === "create") mode = "create";
      else mode = "edit";
    } else if (name === "quotes") {
      mode = id ? "detail" : "list";
    }

    return { name, id, mode };
  }

  function isReservedProductId(id) {
    return RESERVED_PRODUCT_IDS.includes(String(id || "").trim());
  }

  global.SDAdminRoute = { parse, isReservedProductId, RESERVED_PRODUCT_IDS };
})(window);
