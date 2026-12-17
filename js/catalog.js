(function () {
  const CATEGORIES = ["laundry", "dishwashers", "cooling", "cooking", "small"];

  function params() {
    return new URLSearchParams(location.search);
  }

  function currentCategory() {
    const c = params().get("cat");
    return CATEGORIES.includes(c) ? c : "";
  }

  function attrOptions(category, products) {
    const set = new Set();
    products
      .filter((p) => !category || p.category === category)
      .forEach((p) => {
        const f = p.filter || {};
        if (category === "laundry" && f.capacityKg != null) set.add(String(f.capacityKg));
        if (category === "dishwashers" && f.widthCm != null) set.add(String(f.widthCm));
        if (category === "cooling" && f.type) set.add(f.type);
        if (category === "cooking" && f.type) set.add(f.type);
        if (category === "small" && f.type) set.add(f.type);
      });
    return Array.from(set).sort();
  }

  function attrValue(p) {
    const f = p.filter || {};
    if (p.category === "laundry") return f.capacityKg != null ? String(f.capacityKg) : "";
    if (p.category === "dishwashers") return f.widthCm != null ? String(f.widthCm) : "";
    return f.type || "";
  }

  function attrLabel(category, value) {
    if (category === "cooling") return SDApp.nested("coolingTypes." + value) || value;
    if (category === "cooking") return SDApp.nested("cookingTypes." + value) || value;
    if (category === "small") return SDApp.nested("smallTypes." + value) || value;
    return value;
  }

  function readFilters() {
    return {
      q: (document.querySelector("[name=q]") || {}).value || "",
      brand: (document.querySelector("[name=brand]") || {}).value || "",
      min: (document.querySelector("[name=min]") || {}).value || "",
      max: (document.querySelector("[name=max]") || {}).value || "",
      attr: (document.querySelector("[name=attr]") || {}).value || ""
    };
  }

  function filterProducts() {
    const cat = currentCategory();
    const f = readFilters();
    const q = f.q.trim().toLowerCase();
    const min = f.min !== "" ? Number(f.min) : null;
    const max = f.max !== "" ? Number(f.max) : null;

    return (window.SD_PRODUCTS || []).filter((p) => {
      if (cat && p.category !== cat) return false;
      if (f.brand && p.brand !== f.brand) return false;
      if (min != null && !Number.isNaN(min) && p.priceChf < min) return false;
      if (max != null && !Number.isNaN(max) && p.priceChf > max) return false;
      if (f.attr && attrValue(p) !== f.attr) return false;
      if (q) {
        const lang = SDStorage.getLang();
        const hay = [p.brand, p.model, p.name.it, p.name.de, p.short.it, p.short.de]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderChips() {
    const wrap = document.querySelector("[data-category-chips]");
    if (!wrap) return;
    const cat = currentCategory();
    const items = [
      ["", SDApp.t("categoryAll")],
      ...CATEGORIES.map((c) => [c, SDApp.nested("categories." + c)])
    ];
    wrap.innerHTML = items
      .map(
        ([id, label]) =>
          `<button type="button" class="chip" data-cat="${id}" aria-pressed="${cat === id ? "true" : "false"}">${SDIllustrations.escapeHtml(label)}</button>`
      )
      .join("");
    wrap.querySelectorAll("[data-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.getAttribute("data-cat");
        const url = new URL(location.href);
        if (next) url.searchParams.set("cat", next);
        else url.searchParams.delete("cat");
        history.replaceState({}, "", url);
        const attr = document.querySelector("[name=attr]");
        if (attr) attr.value = "";
        renderAttrFilter();
        renderResults();
        wrap.querySelectorAll("[data-cat]").forEach((b) => {
          b.setAttribute(
            "aria-pressed",
            b.getAttribute("data-cat") === next ? "true" : "false"
          );
        });
      });
    });
  }

  function renderBrandFilter() {
    const select = document.querySelector("[name=brand]");
    if (!select) return;
    const brands = Array.from(new Set((window.SD_PRODUCTS || []).map((p) => p.brand))).sort();
    const current = select.value;
    select.innerHTML =
      `<option value="">—</option>` +
      brands
        .map(
          (b) =>
            `<option value="${SDIllustrations.escapeHtml(b)}">${SDIllustrations.escapeHtml(b)}</option>`
        )
        .join("");
    if (brands.includes(current)) select.value = current;
  }

  function renderAttrFilter() {
    const wrap = document.querySelector("[data-attr-wrap]");
    const select = document.querySelector("[name=attr]");
    const label = document.querySelector("[data-attr-label]");
    if (!wrap || !select || !label) return;
    const cat = currentCategory();
    if (!cat) {
      wrap.hidden = true;
      select.value = "";
      return;
    }
    wrap.hidden = false;
    label.textContent = SDApp.nested("filterAttr." + cat) || "";
    const opts = attrOptions(cat, window.SD_PRODUCTS || []);
    const current = select.value;
    select.innerHTML =
      `<option value="">—</option>` +
      opts
        .map((v) => {
          const text =
            cat === "laundry" || cat === "dishwashers" ? v : attrLabel(cat, v);
          return `<option value="${SDIllustrations.escapeHtml(v)}">${SDIllustrations.escapeHtml(text)}</option>`;
        })
        .join("");
    if (opts.includes(current)) select.value = current;
  }

  function renderResults() {
    const list = document.querySelector("[data-results]");
    const meta = document.querySelector("[data-results-meta]");
    if (!list) return;
    const items = filterProducts();
    if (meta) {
      meta.textContent =
        items.length === 1
          ? SDApp.t("resultsOne")
          : SDApp.t("resultsCount", { n: items.length });
    }
    if (!items.length) {
      list.innerHTML = `<div class="empty-state">${SDIllustrations.escapeHtml(SDApp.t("emptyState"))}</div>`;
      return;
    }
    list.innerHTML = `<div class="product-grid">${items.map((p) => SDApp.productCardHtml(p)).join("")}</div>`;
  }

  function bind() {
    renderBrandFilter();
    renderChips();
    renderAttrFilter();
    renderResults();

    const form = document.querySelector("[data-filters]");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        renderResults();
      });
      form.addEventListener("change", renderResults);
      form.addEventListener("input", (e) => {
        if (e.target && e.target.name === "q") renderResults();
      });
    }

    const reset = document.querySelector("[data-filter-reset]");
    if (reset) {
      reset.addEventListener("click", () => {
        form.reset();
        renderAttrFilter();
        renderResults();
      });
    }

    const toggle = document.querySelector("[data-filters-toggle]");
    const panel = document.querySelector("[data-filters]");
    if (toggle && panel) {
      panel.classList.add("is-collapsed");
      toggle.addEventListener("click", () => {
        panel.classList.toggle("is-collapsed");
      });
    }

    // Deep-link search from header on other pages uses ?q=
    const qParam = params().get("q");
    const qInput = document.querySelector("[name=q]");
    if (qParam && qInput) {
      qInput.value = qParam;
      renderResults();
    }
  }

  document.addEventListener("DOMContentLoaded", bind);
  document.addEventListener("sd:langchange", () => {
    renderChips();
    renderAttrFilter();
    renderResults();
    SDApp.applyI18n();
  });
})();
