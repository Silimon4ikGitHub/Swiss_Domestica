(function (global) {
  const PHOTOS = {
    washer: "assets/photo-washer.jpg",
    dryer: "assets/photo-washer.jpg",
    dishwasher: "assets/photo-dishwasher.jpg",
    fridge: "assets/photo-fridge.jpg",
    oven: "assets/photo-oven.jpg",
    hob: "assets/photo-oven.jpg",
    coffee: "assets/photo-coffee.jpg",
    mixer: "assets/photo-coffee.jpg"
  };

  const SVGS = {
    washer: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="22" y="14" width="76" height="92" rx="6" stroke="#A0A0A0" stroke-width="2"/><circle cx="60" cy="62" r="28" stroke="#FAFF00" stroke-width="2"/><circle cx="60" cy="62" r="16" stroke="#A0A0A0" stroke-width="1.5"/></svg>`,
    dryer: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="22" y="14" width="76" height="92" rx="6" stroke="#A0A0A0" stroke-width="2"/><circle cx="60" cy="62" r="28" stroke="#FAFF00" stroke-width="2"/></svg>`,
    dishwasher: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="28" y="12" width="64" height="96" rx="4" stroke="#A0A0A0" stroke-width="2"/><rect x="36" y="28" width="48" height="68" stroke="#FAFF00" stroke-width="1.5"/></svg>`,
    fridge: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="32" y="10" width="56" height="100" rx="4" stroke="#A0A0A0" stroke-width="2"/><line x1="32" y1="48" x2="88" y2="48" stroke="#FAFF00" stroke-width="1.5"/></svg>`,
    oven: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="24" y="18" width="72" height="84" rx="4" stroke="#A0A0A0" stroke-width="2"/><rect x="34" y="40" width="52" height="48" stroke="#FAFF00" stroke-width="1.5"/></svg>`,
    hob: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="18" y="32" width="84" height="56" rx="4" stroke="#A0A0A0" stroke-width="2"/><circle cx="42" cy="52" r="12" stroke="#FAFF00"/><circle cx="78" cy="52" r="12" stroke="#FAFF00"/></svg>`,
    coffee: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="30" y="20" width="60" height="80" rx="6" stroke="#A0A0A0" stroke-width="2"/><rect x="40" y="32" width="40" height="18" stroke="#FAFF00"/></svg>`,
    mixer: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="54" cy="82" rx="22" ry="16" stroke="#A0A0A0" stroke-width="2"/><circle cx="78" cy="36" r="6" stroke="#FAFF00"/></svg>`
  };

  function photoFor(key) {
    return PHOTOS[key] || null;
  }

  function svgFor(key) {
    return SVGS[key] || SVGS.washer;
  }

  function mediaInner(illustration) {
    const src = photoFor(illustration);
    if (src) {
      return `<img src="${src}" alt="" loading="lazy" />`;
    }
    return svgFor(illustration);
  }

  function mediaHtml(illustration, offer, offerLabel, illustLabel, mainImageUrl) {
    const badge = offer
      ? `<span class="badge-offer">${escapeHtml(offerLabel || "Offerta demo")}</span>`
      : "";
    if (mainImageUrl) {
      return `<div class="product-card__media">${badge}<img src="${escapeHtml(
        mainImageUrl
      )}" alt="" loading="lazy" /></div>`;
    }
    const label = photoFor(illustration)
      ? ""
      : `<span class="illust-label">${escapeHtml(illustLabel || "Illustrazione / Abbildung")}</span>`;
    return `<div class="product-card__media">${badge}${mediaInner(illustration)}${label}</div>`;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatChf(n) {
    return new Intl.NumberFormat("de-CH", {
      style: "currency",
      currency: "CHF",
      maximumFractionDigits: 0
    }).format(n);
  }

  global.SDIllustrations = {
    svgFor,
    photoFor,
    mediaInner,
    mediaHtml,
    escapeHtml,
    formatChf
  };
})(window);
