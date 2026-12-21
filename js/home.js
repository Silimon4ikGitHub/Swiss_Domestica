(function () {
  function render() {
    const home = window.SD_HOME;
    const lang = SDStorage.getLang();
    const hero = home.hero[lang] || home.hero.it;

    const title = document.querySelector("[data-hero-title]");
    const lead = document.querySelector("[data-hero-lead]");
    const cta = document.querySelector("[data-hero-cta]");
    if (title) title.textContent = hero.title;
    if (lead) lead.textContent = hero.lead;
    if (cta) cta.textContent = hero.cta;

    const heroImg = document.querySelector(".hero-bleed__visual img");
    if (heroImg && home.hero?.imageUrl) {
      heroImg.src = home.hero.imageUrl;
    }

    const featured = document.querySelector("[data-featured]");
    if (featured) {
      featured.innerHTML = home.featuredProductIds
        .map((id) => SDApp.productById(id))
        .filter(Boolean)
        .map((p) => SDApp.productCardHtml(p))
        .join("");
    }

    const offers = document.querySelector("[data-offers]");
    if (offers) {
      offers.innerHTML = home.offerProductIds
        .map((id) => SDApp.productById(id))
        .filter(Boolean)
        .map((p) => {
          const name = p.name[lang] || p.name.it;
          const media = p.mainImageUrl
            ? `<img class="offer-tile__img" src="${SDIllustrations.escapeHtml(p.mainImageUrl)}" alt="" loading="lazy" />`
            : "";
          return `<a class="offer-tile" href="prodotto.html?id=${encodeURIComponent(p.id)}">
            ${media}
            <span class="badge-offer">${SDIllustrations.escapeHtml(SDApp.t("offerBadge"))}</span>
            <strong>${SDIllustrations.escapeHtml(name)}</strong>
            <div class="price-row">
              <span class="price">${SDIllustrations.formatChf(p.priceChf)}</span>
              <span class="tag-demo">${SDIllustrations.escapeHtml(SDApp.t("demoPrice"))}</span>
            </div>
          </a>`;
        })
        .join("");
    }

    const news = document.querySelector("[data-news]");
    if (news) {
      news.innerHTML = home.news
        .map((item) => {
          const n = item[lang] || item.it;
          const img = item.imageUrl
            ? `<img class="news-item__img" src="${SDIllustrations.escapeHtml(item.imageUrl)}" alt="" loading="lazy" />`
            : "";
          return `<article class="news-item" id="news-${SDIllustrations.escapeHtml(item.id)}">
            ${img}
            <h3>${SDIllustrations.escapeHtml(n.title)}</h3>
            <p data-news-summary="${item.id}">${SDIllustrations.escapeHtml(n.summary)}</p>
            <button type="button" class="btn btn--ghost" data-news-open="${item.id}" style="border:0;text-decoration:underline;padding:.2rem 0">${SDIllustrations.escapeHtml(SDApp.t("newsRead"))}</button>
            <div hidden data-news-body="${item.id}"><p>${SDIllustrations.escapeHtml(n.body)}</p></div>
          </article>`;
        })
        .join("");

      news.querySelectorAll("[data-news-open]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-news-open");
          const body = news.querySelector(`[data-news-body="${id}"]`);
          const summary = news.querySelector(`[data-news-summary="${id}"]`);
          if (!body) return;
          const open = body.hasAttribute("hidden");
          if (open) {
            body.removeAttribute("hidden");
            if (summary) summary.hidden = true;
            btn.textContent = SDApp.t("close");
          } else {
            body.setAttribute("hidden", "");
            if (summary) summary.hidden = false;
            btn.textContent = SDApp.t("newsRead");
          }
        });
      });
    }
  }

  document.addEventListener("sd:dataready", render);
  document.addEventListener("sd:langchange", render);
})();
