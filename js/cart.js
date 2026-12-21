(function () {
  let lastRequest = null;

  function lines() {
    return SDStorage.getCart()
      .map((item) => {
        const p = SDApp.productById(item.id);
        return p ? { product: p, qty: item.qty } : null;
      })
      .filter(Boolean);
  }

  function total(items) {
    return items.reduce((n, i) => n + i.product.priceChf * i.qty, 0);
  }

  function renderCart() {
    const wrap = document.querySelector("[data-cart-lines]");
    const empty = document.querySelector("[data-cart-empty]");
    const summary = document.querySelector("[data-cart-summary]");
    const formPanel = document.querySelector("[data-form-panel]");
    const confirm = document.querySelector("[data-confirm-panel]");
    if (!wrap) return;

    if (confirm && !confirm.hidden && lastRequest) {
      renderConfirm(lastRequest);
      return;
    }

    const items = lines();
    if (!items.length) {
      wrap.innerHTML = "";
      if (empty) empty.hidden = false;
      if (summary) summary.hidden = true;
      if (formPanel) formPanel.hidden = true;
      return;
    }

    if (empty) empty.hidden = true;
    if (summary) summary.hidden = false;
    if (formPanel) formPanel.hidden = false;

    const lang = SDStorage.getLang();
    wrap.innerHTML = items
      .map(({ product: p, qty }) => {
        const name = p.name[lang] || p.name.it;
        const thumb = p.mainImageUrl
          ? `<img src="${SDIllustrations.escapeHtml(p.mainImageUrl)}" alt="" />`
          : SDIllustrations.photoFor(p.illustration)
            ? `<img src="${SDIllustrations.photoFor(p.illustration)}" alt="" />`
            : SDIllustrations.svgFor(p.illustration);
        return `<div class="cart-line" data-id="${SDIllustrations.escapeHtml(p.id)}">
          <div class="cart-line__thumb">${thumb}</div>
          <div>
            <strong>${SDIllustrations.escapeHtml(name)}</strong>
            <div class="note-quiet">${SDIllustrations.escapeHtml(p.model)}</div>
            <div class="qty-control">
              <button type="button" data-dec aria-label="-">−</button>
              <input type="number" min="1" value="${qty}" data-qty />
              <button type="button" data-inc aria-label="+">+</button>
            </div>
            <button type="button" class="btn btn--ghost" data-remove style="margin-top:.45rem;padding:.2rem .45rem;font-size:.8rem;text-decoration:underline;border:0">${SDIllustrations.escapeHtml(SDApp.t("remove"))}</button>
          </div>
          <div class="cart-line__price price">${SDIllustrations.formatChf(p.priceChf * qty)}</div>
        </div>`;
      })
      .join("");

    const totalEl = document.querySelector("[data-cart-total]");
    if (totalEl) totalEl.textContent = SDIllustrations.formatChf(total(items));

    wrap.querySelectorAll(".cart-line").forEach((row) => {
      const id = row.getAttribute("data-id");
      row.querySelector("[data-inc]").addEventListener("click", () => {
        const item = SDStorage.getCart().find((i) => i.id === id);
        SDStorage.updateQty(id, (item ? item.qty : 0) + 1);
      });
      row.querySelector("[data-dec]").addEventListener("click", () => {
        const item = SDStorage.getCart().find((i) => i.id === id);
        SDStorage.updateQty(id, (item ? item.qty : 0) - 1);
      });
      row.querySelector("[data-qty]").addEventListener("change", (e) => {
        SDStorage.updateQty(id, e.target.value);
      });
      row.querySelector("[data-remove]").addEventListener("click", () => {
        SDStorage.removeFromCart(id);
      });
    });
  }

  function renderConfirm(payload) {
    const panel = document.querySelector("[data-confirm-panel]");
    const cartView = document.querySelector("[data-cart-view]");
    if (!panel) return;
    if (cartView) cartView.hidden = true;
    panel.hidden = false;

    const lang = SDStorage.getLang();
    const list = payload.items
      .map((i) => {
        const name = i.product.name[lang] || i.product.name.it;
        return `<li>${SDIllustrations.escapeHtml(name)} × ${i.qty} — ${SDIllustrations.formatChf(i.product.priceChf * i.qty)}</li>`;
      })
      .join("");

    panel.querySelector("[data-confirm-title]").textContent = SDApp.t("confirmTitle");
    panel.querySelector("[data-confirm-body]").textContent = SDApp.t("confirmBody");
    panel.querySelector("[data-confirm-ref-label]").textContent = SDApp.t("confirmRef");
    panel.querySelector("[data-confirm-ref]").textContent = payload.ref;
    panel.querySelector("[data-confirm-items]").innerHTML = list;
    panel.querySelector("[data-confirm-back]").textContent = SDApp.t("confirmBack");
  }

  function validate(form) {
    let ok = true;
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const phone = form.phone.value.trim();
    const locality = form.locality.value.trim();
    const consent = form.consent.checked;

    form.querySelectorAll(".error").forEach((n) => n.classList.remove("error"));
    form.querySelectorAll("[data-field-error]").forEach((n) => (n.textContent = ""));

    function fail(field, msg) {
      ok = false;
      const input = form[field];
      if (input) input.classList.add("error");
      const err = form.querySelector(`[data-field-error="${field}"]`);
      if (err) err.textContent = msg;
    }

    if (!name) fail("name", SDApp.t("formErrorRequired"));
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      fail("email", SDApp.t("formErrorEmail"));
    if (!phone) fail("phone", SDApp.t("formErrorRequired"));
    if (!locality) fail("locality", SDApp.t("formErrorRequired"));
    if (!consent) fail("consent", SDApp.t("formErrorConsent"));
    return ok;
  }

  function bindForm() {
    const form = document.querySelector("[data-quote-form]");
    if (!form) return;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!validate(form)) return;
      const items = lines();
      if (!items.length) return;
      const ref =
        "SD-" +
        new Date().getFullYear() +
        "-" +
        String(Math.floor(1000 + Math.random() * 9000));
      const lang = SDStorage.getLang();
      const totalChf = total(items);
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      try {
        if (window.SDApi && SDApi.hasConfig()) {
          await SDApi.submitQuote({
            lang,
            name: form.name.value.trim(),
            email: form.email.value.trim(),
            phone: form.phone.value.trim(),
            locality: form.locality.value.trim(),
            preferred: form.preferred ? form.preferred.value : null,
            message: form.message ? form.message.value.trim() : null,
            ref,
            totalChf,
            items: items.map(({ product: p, qty }) => ({
              productId: p.id,
              qty,
              unitPrice: p.priceChf,
              nameSnapshot: p.name[lang] || p.name.it
            }))
          });
        }
        lastRequest = {
          ref,
          items,
          contact: {
            name: form.name.value.trim(),
            email: form.email.value.trim(),
            phone: form.phone.value.trim(),
            locality: form.locality.value.trim()
          }
        };
        SDStorage.clearCart();
        renderConfirm(lastRequest);
      } catch (err) {
        console.error(err);
        alert(
          (lang === "de"
            ? "Anfrage fehlgeschlagen: "
            : "Invio richiesta non riuscito: ") + (err.message || String(err))
        );
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  document.addEventListener("sd:dataready", () => {
    renderCart();
    bindForm();
  });
  document.addEventListener("sd:cartchange", renderCart);
  document.addEventListener("sd:langchange", () => {
    SDApp.applyI18n();
    if (lastRequest) renderConfirm(lastRequest);
    else renderCart();
  });
})();
