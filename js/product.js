(function () {
  function galleryHtml(p, offerBadge) {
    const images = p.images && p.images.length ? p.images : null;
    if (images) {
      const main = images[0];
      const thumbs =
        images.length > 1
          ? `<div class="pdp-thumbs" role="list">
              ${images
                .map(
                  (img, i) => `<button type="button" class="pdp-thumb${
                    i === 0 ? " is-active" : ""
                  }" data-pdp-thumb="${i}" role="listitem" aria-label="Foto ${i + 1}">
                    <img src="${SDIllustrations.escapeHtml(img.url)}" alt="" />
                  </button>`
                )
                .join("")}
            </div>`
          : "";
      return `
        <div class="product-detail__media" data-pdp-gallery>
          ${p.offer ? `<span class="badge-offer">${SDIllustrations.escapeHtml(offerBadge)}</span>` : ""}
          <img class="pdp-main" data-pdp-main src="${SDIllustrations.escapeHtml(main.url)}" alt="" />
          ${thumbs}
        </div>`;
    }

    const media = SDIllustrations.photoFor(p.illustration)
      ? `<img src="${SDIllustrations.photoFor(p.illustration)}" alt="" />`
      : `${SDIllustrations.svgFor(p.illustration)}<span class="illust-label">${SDIllustrations.escapeHtml(
          SDApp.t("illustrationLabel")
        )}</span>`;
    return `
      <div class="product-detail__media">
        ${p.offer ? `<span class="badge-offer">${SDIllustrations.escapeHtml(offerBadge)}</span>` : ""}
        ${media}
      </div>`;
  }

  function render() {
    const id = new URLSearchParams(location.search).get("id");
    const p = SDApp.productById(id);
    const root = document.querySelector("[data-product]");
    if (!root) return;

    if (!p) {
      root.innerHTML = `<p class="empty-state">${SDIllustrations.escapeHtml(SDApp.t("productNotFound"))}</p>
        <p><a class="btn btn--ghost" href="catalogo.html">${SDIllustrations.escapeHtml(SDApp.t("backToResults"))}</a></p>`;
      return;
    }

    const lang = SDStorage.getLang();
    const name = p.name[lang] || p.name.it;
    const short = p.short[lang] || p.short.it;
    const specs = (p.specs && (p.specs[lang] || p.specs.it)) || [];
    const catLabel = SDApp.nested("categories." + p.category) || p.category;

    root.innerHTML = `
      <p class="breadcrumb">
        <a href="catalogo.html">${SDIllustrations.escapeHtml(SDApp.t("navCatalog"))}</a>
        / <a href="catalogo.html?cat=${encodeURIComponent(p.category)}">${SDIllustrations.escapeHtml(catLabel)}</a>
        / ${SDIllustrations.escapeHtml(p.brand + " " + p.model)}
      </p>
      <div class="product-detail">
        ${galleryHtml(p, SDApp.t("offerBadge"))}
        <div>
          <div class="product-card__brand">${SDIllustrations.escapeHtml(p.brand)}</div>
          <h1 style="margin:.35rem 0 .5rem;font-size:clamp(1.5rem,3vw,2.1rem)">${SDIllustrations.escapeHtml(p.model)}</h1>
          <p class="note-quiet">${SDIllustrations.escapeHtml(short)}</p>
          <div class="price-row" style="margin:1.25rem 0">
            <p class="price price--accent">${SDIllustrations.formatChf(p.priceChf)}</p>
            <span class="tag-demo tag-demo--ghost">${SDIllustrations.escapeHtml(SDApp.t("demoPrice"))}</span>
          </div>
          <h2 class="sr-only">${SDIllustrations.escapeHtml(SDApp.t("keySpecs"))}</h2>
          <ul class="specs">
            ${specs
              .map((s) => `<li>${SDIllustrations.escapeHtml(s.label)}: ${SDIllustrations.escapeHtml(s.value)}</li>`)
              .join("")}
          </ul>
          <button type="button" class="btn btn--secondary" data-add>${SDIllustrations.escapeHtml(SDApp.t("addToCart"))}</button>
          <p class="note-quiet" data-add-msg hidden></p>
          <p class="note-quiet">${lang === "de" ? "Kein Online-Zahlung — Sie fordern eine Offerte an." : "Nessun pagamento online — richiederai un preventivo."}</p>
          <p style="margin-top:1rem"><a class="link-accent" href="${SDIllustrations.escapeHtml(p.sourceUrl)}" target="_blank" rel="noopener noreferrer">${SDIllustrations.escapeHtml(SDApp.t("manufacturerSource"))}</a></p>
        </div>
      </div>`;

    const mainImg = root.querySelector("[data-pdp-main]");
    root.querySelectorAll("[data-pdp-thumb]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.getAttribute("data-pdp-thumb"));
        const img = p.images[i];
        if (!img || !mainImg) return;
        mainImg.src = img.url;
        root.querySelectorAll("[data-pdp-thumb]").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
      });
    });

    const addBtn = root.querySelector("[data-add]");
    const msg = root.querySelector("[data-add-msg]");
    addBtn.addEventListener("click", () => {
      SDStorage.addToCart(p.id, 1);
      msg.hidden = false;
      msg.textContent = SDApp.t("addedToCart");
    });
  }

  document.addEventListener("sd:dataready", render);
  document.addEventListener("sd:langchange", render);
})();
