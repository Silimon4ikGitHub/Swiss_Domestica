(function (global) {
  function t(key, vars) {
    const lang = SDStorage.getLang();
    const dict = (global.SD_I18N && global.SD_I18N[lang]) || {};
    let s = dict[key];
    if (s == null) s = (global.SD_I18N.it || {})[key] || key;
    if (typeof s === "object") return s;
    if (vars) {
      Object.keys(vars).forEach((k) => {
        s = String(s).replace("{" + k + "}", vars[k]);
      });
    }
    return s;
  }

  function nested(keyPath) {
    const lang = SDStorage.getLang();
    const parts = keyPath.split(".");
    let node = global.SD_I18N[lang];
    for (const p of parts) {
      if (!node) break;
      node = node[p];
    }
    if (node == null) {
      node = global.SD_I18N.it;
      for (const p of parts) node = node && node[p];
    }
    return node;
  }

  function productById(id) {
    if (global.SDApi && SDApi.getProduct) {
      const fromApi = SDApi.getProduct(id);
      if (fromApi) return fromApi;
    }
    return (global.SD_PRODUCTS || []).find((p) => p.id === id);
  }

  function applyI18n(root) {
    const el = root || document;
    el.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      const val = t(key);
      if (typeof val === "string") node.textContent = val;
    });
    el.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
      node.setAttribute("placeholder", t(node.getAttribute("data-i18n-placeholder")));
    });
    document.documentElement.lang = SDStorage.getLang() === "de" ? "de" : "it";
  }

  function updateCartBadge() {
    document.querySelectorAll("[data-cart-count]").forEach((n) => {
      n.textContent = String(SDStorage.cartCount());
    });
  }

  function bindChrome() {
    applyI18n();
    updateCartBadge();

    document.querySelectorAll("[data-lang]").forEach((btn) => {
      const lang = btn.getAttribute("data-lang");
      btn.setAttribute("aria-pressed", SDStorage.getLang() === lang ? "true" : "false");
      btn.addEventListener("click", () => {
        SDStorage.setLang(lang);
        document.querySelectorAll("[data-lang]").forEach((b) => {
          b.setAttribute(
            "aria-pressed",
            b.getAttribute("data-lang") === lang ? "true" : "false"
          );
        });
        applyI18n();
        document.dispatchEvent(new CustomEvent("sd:langchange"));
      });
    });

    const toggle = document.querySelector("[data-menu-toggle]");
    const drawer = document.querySelector("[data-nav-drawer]");
    if (toggle && drawer) {
      toggle.addEventListener("click", () => {
        drawer.classList.toggle("is-open");
      });
    }

    document.addEventListener("sd:cartchange", updateCartBadge);
  }

  function productCardHtml(p) {
    const lang = SDStorage.getLang();
    const name = p.name[lang] || p.name.it;
    const short = p.short[lang] || p.short.it;
    const media = SDIllustrations.mediaHtml(
      p.illustration,
      p.offer,
      t("offerBadge"),
      t("illustrationLabel"),
      p.mainImageUrl || null
    );
    return `<a class="product-card" href="prodotto.html?id=${encodeURIComponent(p.id)}">
      ${media}
      <div class="product-card__body">
        <div class="product-card__brand">${SDIllustrations.escapeHtml(p.brand)}</div>
        <h3 class="product-card__title">${SDIllustrations.escapeHtml(name)}</h3>
        <p class="product-card__short">${SDIllustrations.escapeHtml(short)}</p>
        <div class="price-row">
          <p class="price">${SDIllustrations.formatChf(p.priceChf)}</p>
          <span class="tag-demo">${SDIllustrations.escapeHtml(t("demoPrice"))}</span>
        </div>
      </div>
    </a>`;
  }

  global.SDApp = {
    t,
    nested,
    productById,
    applyI18n,
    updateCartBadge,
    bindChrome,
    productCardHtml
  };

  document.addEventListener("DOMContentLoaded", bindChrome);
  document.addEventListener("sd:dataready", () => {
    applyI18n();
    updateCartBadge();
  });
})(window);
