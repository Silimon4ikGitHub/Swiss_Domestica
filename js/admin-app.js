(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const page = () => $("#page");
  const api = () => window.SDAdminApi;
  const auth = () => window.SDAdminAuth;

  function escapeHtml(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  let stickyFlash = null;

  function flash(msg, ok) {
    const el = $("#flash");
    if (!msg) {
      stickyFlash = null;
      el.classList.add("admin-hidden");
      el.textContent = "";
      el.classList.remove("admin-msg--ok", "admin-msg--err");
      return;
    }
    stickyFlash = { msg: String(msg), ok: !!ok };
    el.textContent = stickyFlash.msg;
    el.classList.remove("admin-hidden", "admin-msg--ok", "admin-msg--err");
    el.classList.add(stickyFlash.ok ? "admin-msg--ok" : "admin-msg--err");
  }

  function showFlash(msg, ok) {
    const el = $("#flash");
    el.textContent = msg;
    el.classList.remove("admin-hidden", "admin-msg--ok", "admin-msg--err");
    el.classList.add(ok ? "admin-msg--ok" : "admin-msg--err");
  }

  function parseRoute() {
    return window.SDAdminRoute.parse(location.hash);
  }

  function setNav(active) {
    document.querySelectorAll("[data-nav]").forEach((a) => {
      if (a.getAttribute("data-nav") === active) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function money(n) {
    return "CHF " + Number(n || 0).toLocaleString("de-CH", { minimumFractionDigits: 0 });
  }

  function slugifyId(brand, model) {
    return [brand, model]
      .join("-")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 64);
  }

  async function showLogin(errMsg) {
    $("#view-app").classList.add("admin-hidden");
    $("#view-login").classList.remove("admin-hidden");
    const msg = $("#login-msg");
    if (errMsg) {
      msg.textContent = errMsg;
      msg.classList.remove("admin-hidden");
      msg.classList.add("admin-msg--err");
    } else {
      msg.classList.add("admin-hidden");
    }
  }

  async function showApp(session) {
    $("#view-login").classList.add("admin-hidden");
    $("#view-app").classList.remove("admin-hidden");
    $("#admin-user-email").textContent = session.user?.email || "";
    await render();
  }

  async function boot() {
    try {
      if (!window.SD_CONFIG?.supabaseUrl) {
        await showLogin("Manca js/config.js (SUPABASE_URL / ANON_KEY).");
        return;
      }
      const session = await auth().getSession();
      if (!session) {
        await showLogin();
        return;
      }
      await showApp(session);
    } catch (e) {
      await showLogin(e.message || String(e));
    }
  }

  $("#login-form").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    flash("");
    const fd = new FormData(ev.target);
    try {
      const session = await auth().signIn(String(fd.get("email")), String(fd.get("password")));
      await showApp(session);
    } catch (e) {
      await showLogin(e.message || "Accesso non riuscito");
    }
  });

  $("#btn-signout").addEventListener("click", async () => {
    await auth().signOut();
    location.hash = "#/";
    await showLogin();
  });

  window.addEventListener("hashchange", () => {
    if (!$("#view-app").classList.contains("admin-hidden")) render();
  });

  async function render() {
    const keepFlash = stickyFlash;
    stickyFlash = null;
    const flashEl = $("#flash");
    flashEl.classList.add("admin-hidden");
    flashEl.textContent = "";
    const route = parseRoute();
    const root = page();
    root.innerHTML = "<p class='admin-muted'>Caricamento…</p>";
    try {
      await auth().requireSession();
      if (route.name === "products" && route.mode === "create") {
        setNav("products");
        await renderProductForm(root, null);
      } else if (route.name === "products" && route.mode === "edit") {
        setNav("products");
        await renderProductForm(root, route.id);
      } else if (route.name === "products") {
        setNav("products");
        await renderProducts(root);
      } else if (route.name === "categories") {
        setNav("categories");
        await renderCategories(root);
      } else if (route.name === "home") {
        setNav("home");
        await renderHome(root);
      } else if (route.name === "quotes" && route.id) {
        setNav("quotes");
        await renderQuoteDetail(root, route.id);
      } else if (route.name === "quotes") {
        setNav("quotes");
        await renderQuotes(root);
      } else {
        setNav("dashboard");
        await renderDashboard(root);
      }
    } catch (e) {
      if (e.message === "UNAUTHENTICATED") {
        await showLogin();
        return;
      }
      root.innerHTML = `<div class="admin-msg admin-msg--err">${escapeHtml(e.message || e)}</div>`;
    }
    if (keepFlash) showFlash(keepFlash.msg, keepFlash.ok);
  }

  async function renderDashboard(root) {
    const [products, quotes, cats] = await Promise.all([
      api().listProducts(),
      api().listQuotes(),
      api().listCategories()
    ]);
    root.innerHTML = `
      <div class="admin-top">
        <div>
          <h1>Dashboard</h1>
          <p>Gestisci catalogo, moduli home e richieste di preventivo (demo, nessuna email inviata).</p>
        </div>
      </div>
      <div class="admin-table-wrap">
        <table class="admin-table">
          <tbody>
            <tr><th>Prodotti</th><td>${products.length}</td><td><a href="#/products">Apri</a></td></tr>
            <tr><th>Categorie</th><td>${cats.length}</td><td><a href="#/categories">Apri</a></td></tr>
            <tr><th>Preventivi</th><td>${quotes.length}</td><td><a href="#/quotes">Apri</a></td></tr>
          </tbody>
        </table>
      </div>`;
  }

  async function renderProducts(root) {
    const rows = await api().listProducts();
    root.innerHTML = `
      <div class="admin-top">
        <div>
          <h1>Prodotti</h1>
          <p>Prezzi CHF demo. Modifiche visibili subito sulla vetrina.</p>
        </div>
        <div class="admin-actions">
          <a class="btn btn--primary" href="#/products/create">Nuovo prodotto</a>
        </div>
      </div>
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>ID</th><th>Nome IT</th><th>Categoria</th><th>Prezzo</th><th>Flag</th><th></th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (p) => `<tr>
              <td><code>${escapeHtml(p.id)}</code></td>
              <td>${escapeHtml(p.name_it)}</td>
              <td>${escapeHtml(p.category_id)}</td>
              <td>${money(p.price_chf)}</td>
              <td>
                ${p.featured ? '<span class="admin-pill admin-pill--on">featured</span> ' : ""}
                ${p.offer ? '<span class="admin-pill admin-pill--on">offer</span> ' : ""}
                ${p.available === false ? '<span class="admin-pill">off</span>' : ""}
              </td>
              <td><a href="#/products/${encodeURIComponent(p.id)}">Modifica</a></td>
            </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>`;
  }

  async function renderProductForm(root, id) {
    const cats = await api().listCategories();
    const existing = id ? await api().getProduct(id) : null;
    if (id && !existing) {
      root.innerHTML = `<div class="admin-msg admin-msg--err">Prodotto non trovato.</div>`;
      return;
    }
    const p = existing || {
      id: "",
      category_id: cats[0]?.id || "",
      brand: "",
      model: "",
      name_it: "",
      name_de: "",
      short_it: "",
      short_de: "",
      price_chf: 0,
      featured: false,
      offer: false,
      available: true,
      illustration_key: "washer",
      source_url: "",
      filter: {},
      specs: { it: [], de: [] },
      sort_order: 0
    };

    const galleryImages = existing ? await api().listProductImages(existing.id) : [];

    root.innerHTML = `
      <div class="admin-top">
        <div>
          <h1>${existing ? "Modifica prodotto" : "Nuovo prodotto"}</h1>
          <p><a href="#/products">← Elenco</a></p>
        </div>
      </div>
      <form id="product-form" class="admin-form admin-form--2">
        <div class="admin-field">
          <label for="p-id">ID (slug)</label>
          <input id="p-id" name="id" required value="${escapeHtml(p.id)}" ${existing ? "readonly" : ""} />
        </div>
        <div class="admin-field">
          <label for="p-cat">Categoria</label>
          <select id="p-cat" name="category_id" required>
            ${cats
              .map(
                (c) =>
                  `<option value="${escapeHtml(c.id)}" ${c.id === p.category_id ? "selected" : ""}>${escapeHtml(
                    c.name_it
                  )}</option>`
              )
              .join("")}
          </select>
        </div>
        <div class="admin-field">
          <label for="p-brand">Brand</label>
          <input id="p-brand" name="brand" required value="${escapeHtml(p.brand)}" />
        </div>
        <div class="admin-field">
          <label for="p-model">Modello</label>
          <input id="p-model" name="model" required value="${escapeHtml(p.model)}" />
        </div>
        <div class="admin-field">
          <label for="p-name-it">Nome IT</label>
          <input id="p-name-it" name="name_it" required value="${escapeHtml(p.name_it)}" />
        </div>
        <div class="admin-field">
          <label for="p-name-de">Nome DE</label>
          <input id="p-name-de" name="name_de" required value="${escapeHtml(p.name_de)}" />
        </div>
        <div class="admin-field admin-field--full">
          <label for="p-short-it">Short IT</label>
          <input id="p-short-it" name="short_it" value="${escapeHtml(p.short_it || "")}" />
        </div>
        <div class="admin-field admin-field--full">
          <label for="p-short-de">Short DE</label>
          <input id="p-short-de" name="short_de" value="${escapeHtml(p.short_de || "")}" />
        </div>
        <div class="admin-field">
          <label for="p-price">Prezzo CHF</label>
          <input id="p-price" name="price_chf" type="number" step="0.01" min="0" required value="${escapeHtml(
            p.price_chf
          )}" />
        </div>
        <div class="admin-field">
          <label for="p-sort">Sort</label>
          <input id="p-sort" name="sort_order" type="number" value="${escapeHtml(p.sort_order || 0)}" />
        </div>
        <div class="admin-field">
          <label for="p-ill">Illustration key (fallback)</label>
          <input id="p-ill" name="illustration_key" value="${escapeHtml(p.illustration_key || "")}" />
        </div>
        <div class="admin-field admin-field--full">
          <label for="p-src">Source URL</label>
          <input id="p-src" name="source_url" value="${escapeHtml(p.source_url || "")}" />
        </div>
        <div class="admin-field admin-field--full">
          <label for="p-filter">Filter JSON</label>
          <textarea id="p-filter" name="filter">${escapeHtml(JSON.stringify(p.filter || {}, null, 2))}</textarea>
        </div>
        <div class="admin-field admin-field--full">
          <label for="p-specs">Specs JSON { it: [], de: [] }</label>
          <textarea id="p-specs" name="specs">${escapeHtml(
            JSON.stringify(p.specs || { it: [], de: [] }, null, 2)
          )}</textarea>
        </div>
        <div class="admin-field admin-field--full" style="display:flex;gap:1.25rem;flex-wrap:wrap">
          <label class="admin-check"><input type="checkbox" name="featured" ${p.featured ? "checked" : ""} /> Featured</label>
          <label class="admin-check"><input type="checkbox" name="offer" ${p.offer ? "checked" : ""} /> Offer</label>
          <label class="admin-check"><input type="checkbox" name="available" ${
            p.available !== false ? "checked" : ""
          } /> Available</label>
        </div>
        <div class="admin-field admin-field--full admin-actions">
          <button class="btn btn--primary" type="submit">Salva</button>
          ${
            existing
              ? `<button class="btn btn--ghost" type="button" id="btn-del-product">Elimina</button>`
              : ""
          }
        </div>
      </form>
      <section class="admin-gallery" id="product-gallery">
        <h2>Galleria foto</h2>
        <p class="admin-muted">Max ${window.SDMedia.MAX_PRODUCT_IMAGES} · JPG/PNG/WebP · ~5 MB · la prima = principale</p>
        ${
          existing
            ? `<div class="admin-gallery__list" id="gallery-list"></div>
               <label class="btn btn--secondary admin-upload-btn">
                 Carica foto
                 <input type="file" id="gallery-file" accept="image/jpeg,image/png,image/webp" hidden />
               </label>`
            : `<p class="admin-msg">Salva il prodotto prima di caricare le foto.</p>`
        }
      </section>`;

    if (!existing) {
      const idInput = $("#p-id");
      const syncId = () => {
        if (idInput.dataset.touched) return;
        idInput.value = slugifyId($("#p-brand").value, $("#p-model").value);
      };
      $("#p-brand").addEventListener("input", syncId);
      $("#p-model").addEventListener("input", syncId);
      idInput.addEventListener("input", () => {
        idInput.dataset.touched = "1";
      });
    }

    async function paintGallery(images) {
      const list = $("#gallery-list");
      if (!list) return;
      if (!images.length) {
        list.innerHTML = `<p class="admin-muted">Nessuna foto — si usa illustration_key.</p>`;
        return;
      }
      list.innerHTML = images
        .map(
          (img, idx) => `<div class="admin-gallery__item" data-img-id="${escapeHtml(img.id)}">
            <img src="${escapeHtml(img.url)}" alt="" />
            <div class="admin-gallery__meta">
              ${idx === 0 ? '<span class="admin-pill admin-pill--on">Principale</span>' : `<span class="admin-pill">#${idx + 1}</span>`}
              <div class="admin-gallery__controls">
                <button type="button" class="btn btn--ghost" data-up ${idx === 0 ? "disabled" : ""} title="Su">↑</button>
                <button type="button" class="btn btn--ghost" data-down ${
                  idx === images.length - 1 ? "disabled" : ""
                } title="Giù">↓</button>
                <button type="button" class="btn btn--ghost" data-del>Elimina</button>
              </div>
            </div>
          </div>`
        )
        .join("");

      list.querySelectorAll(".admin-gallery__item").forEach((el, idx) => {
        el.querySelector("[data-up]")?.addEventListener("click", async () => {
          if (idx === 0) return;
          const next = images.slice();
          [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
          try {
            await api().reorderProductImages(
              existing.id,
              next.map((i) => i.id)
            );
            await paintGallery(await api().listProductImages(existing.id));
            flash("Ordine aggiornato", true);
          } catch (e) {
            flash(e.message || String(e), false);
          }
        });
        el.querySelector("[data-down]")?.addEventListener("click", async () => {
          if (idx >= images.length - 1) return;
          const next = images.slice();
          [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
          try {
            await api().reorderProductImages(
              existing.id,
              next.map((i) => i.id)
            );
            await paintGallery(await api().listProductImages(existing.id));
            flash("Ordine aggiornato", true);
          } catch (e) {
            flash(e.message || String(e), false);
          }
        });
        el.querySelector("[data-del]")?.addEventListener("click", async () => {
          if (!confirm("Eliminare questa foto dallo Storage?")) return;
          try {
            await api().deleteProductImage(images[idx]);
            await paintGallery(await api().listProductImages(existing.id));
            flash("Foto eliminata", true);
          } catch (e) {
            flash(e.message || String(e), false);
          }
        });
      });
    }

    if (existing) {
      await paintGallery(galleryImages);
      $("#gallery-file")?.addEventListener("change", async (ev) => {
        const file = ev.target.files && ev.target.files[0];
        ev.target.value = "";
        if (!file) return;
        try {
          await api().uploadProductImage(existing.id, file);
          await paintGallery(await api().listProductImages(existing.id));
          flash("Foto caricata", true);
        } catch (e) {
          flash(e.message || String(e), false);
        }
      });
    }

    $("#product-form").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      let filter;
      let specs;
      try {
        filter = JSON.parse(String(fd.get("filter") || "{}"));
        specs = JSON.parse(String(fd.get("specs") || '{"it":[],"de":[]}'));
      } catch {
        flash("JSON filter/specs non valido", false);
        return;
      }
      const row = {
        id: String(fd.get("id")).trim(),
        category_id: String(fd.get("category_id")),
        brand: String(fd.get("brand")).trim(),
        model: String(fd.get("model")).trim(),
        name_it: String(fd.get("name_it")).trim(),
        name_de: String(fd.get("name_de")).trim(),
        short_it: String(fd.get("short_it") || ""),
        short_de: String(fd.get("short_de") || ""),
        price_chf: Number(fd.get("price_chf")),
        sort_order: Number(fd.get("sort_order") || 0),
        illustration_key: String(fd.get("illustration_key") || "") || null,
        source_url: String(fd.get("source_url") || "") || null,
        filter,
        specs,
        featured: fd.get("featured") === "on",
        offer: fd.get("offer") === "on",
        available: fd.get("available") === "on"
      };
      if (window.SDAdminRoute.isReservedProductId(row.id)) {
        flash("Salvataggio non riuscito: l’ID create è riservato.", false);
        return;
      }
      const saveBtn = ev.target.querySelector('button[type="submit"]');
      const saveLabel = saveBtn ? saveBtn.textContent : "";
      if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.textContent = "Salvataggio…";
      }
      try {
        await api().upsertProduct(row);
        flash("Prodotto salvato", true);
        const nextHash = "#/products/" + encodeURIComponent(row.id);
        if (location.hash === nextHash) await render();
        else location.hash = nextHash;
      } catch (e) {
        flash("Salvataggio non riuscito: " + (e.message || String(e)), false);
        if (saveBtn) {
          saveBtn.disabled = false;
          saveBtn.textContent = saveLabel || "Salva";
        }
      }
    });

    const del = $("#btn-del-product");
    if (del) {
      del.addEventListener("click", async () => {
        if (!confirm("Eliminare questo prodotto?")) return;
        del.disabled = true;
        del.textContent = "Eliminazione…";
        try {
          await api().deleteProduct(existing.id);
          flash("Prodotto eliminato", true);
          location.hash = "#/products";
        } catch (e) {
          flash("Eliminazione non riuscita: " + (e.message || String(e)), false);
          del.disabled = false;
          del.textContent = "Elimina";
        }
      });
    }
  }

  async function renderCategories(root) {
    const rows = await api().listCategories();
    root.innerHTML = `
      <div class="admin-top">
        <div>
          <h1>Categorie</h1>
          <p>Nomi IT/DE e attributo filtro catalogo.</p>
        </div>
        <div class="admin-actions">
          <button class="btn btn--primary" type="button" id="btn-new-cat">Nuova</button>
        </div>
      </div>
      <div id="cat-editor"></div>
      <div class="admin-table-wrap" style="margin-top:1rem">
        <table class="admin-table">
          <thead><tr><th>ID</th><th>IT</th><th>DE</th><th>Sort</th><th>Filter key</th><th></th></tr></thead>
          <tbody>
            ${rows
              .map(
                (c) => `<tr>
              <td><code>${escapeHtml(c.id)}</code></td>
              <td>${escapeHtml(c.name_it)}</td>
              <td>${escapeHtml(c.name_de)}</td>
              <td>${escapeHtml(c.sort_order)}</td>
              <td>${escapeHtml(c.filter_attr_key || "—")}</td>
              <td><button type="button" class="btn btn--ghost" data-edit-cat="${escapeHtml(
                c.id
              )}" style="padding:.35rem .6rem">Modifica</button></td>
            </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>`;

    const editor = $("#cat-editor");
    function openEditor(c) {
      const row = c || {
        id: "",
        slug: "",
        sort_order: rows.length,
        name_it: "",
        name_de: "",
        filter_attr_key: "",
        filter_attr_label_it: "",
        filter_attr_label_de: ""
      };
      editor.innerHTML = `
        <form id="cat-form" class="admin-form admin-form--2" style="margin-bottom:1rem;border:1px solid var(--border);padding:1rem;background:var(--surface)">
          <div class="admin-field">
            <label>ID</label>
            <input name="id" required value="${escapeHtml(row.id)}" ${c ? "readonly" : ""} />
          </div>
          <div class="admin-field">
            <label>Slug</label>
            <input name="slug" required value="${escapeHtml(row.slug || row.id)}" />
          </div>
          <div class="admin-field"><label>Nome IT</label><input name="name_it" required value="${escapeHtml(
            row.name_it
          )}" /></div>
          <div class="admin-field"><label>Nome DE</label><input name="name_de" required value="${escapeHtml(
            row.name_de
          )}" /></div>
          <div class="admin-field"><label>Sort</label><input name="sort_order" type="number" value="${escapeHtml(
            row.sort_order || 0
          )}" /></div>
          <div class="admin-field"><label>Filter attr key</label><input name="filter_attr_key" value="${escapeHtml(
            row.filter_attr_key || ""
          )}" /></div>
          <div class="admin-field"><label>Filter label IT</label><input name="filter_attr_label_it" value="${escapeHtml(
            row.filter_attr_label_it || ""
          )}" /></div>
          <div class="admin-field"><label>Filter label DE</label><input name="filter_attr_label_de" value="${escapeHtml(
            row.filter_attr_label_de || ""
          )}" /></div>
          <div class="admin-field admin-field--full admin-actions">
            <button class="btn btn--primary" type="submit">Salva categoria</button>
            ${
              c
                ? `<button class="btn btn--ghost" type="button" id="btn-del-cat">Elimina</button>`
                : ""
            }
            <button class="btn btn--ghost" type="button" id="btn-cancel-cat">Annulla</button>
          </div>
        </form>`;
      $("#cat-form").addEventListener("submit", async (ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.target);
        const payload = {
          id: String(fd.get("id")).trim(),
          slug: String(fd.get("slug")).trim(),
          name_it: String(fd.get("name_it")).trim(),
          name_de: String(fd.get("name_de")).trim(),
          sort_order: Number(fd.get("sort_order") || 0),
          filter_attr_key: String(fd.get("filter_attr_key") || "") || null,
          filter_attr_label_it: String(fd.get("filter_attr_label_it") || "") || null,
          filter_attr_label_de: String(fd.get("filter_attr_label_de") || "") || null
        };
        try {
          await api().upsertCategory(payload);
          flash("Categoria salvata", true);
          await renderCategories(root);
        } catch (e) {
          flash(e.message || String(e), false);
        }
      });
      $("#btn-cancel-cat").addEventListener("click", () => {
        editor.innerHTML = "";
      });
      const del = $("#btn-del-cat");
      if (del) {
        del.addEventListener("click", async () => {
          if (!confirm("Eliminare la categoria? (fallisce se ha prodotti)")) return;
          try {
            await api().deleteCategory(row.id);
            flash("Categoria eliminata", true);
            await renderCategories(root);
          } catch (e) {
            flash(e.message || String(e), false);
          }
        });
      }
    }

    $("#btn-new-cat").addEventListener("click", () => openEditor(null));
    root.querySelectorAll("[data-edit-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = rows.find((x) => x.id === btn.getAttribute("data-edit-cat"));
        openEditor(c);
      });
    });
  }

  async function renderHome(root) {
    const [hero, featured, offers, news, products] = await Promise.all([
      api().getHomeHero(),
      api().listHomeFeatured(),
      api().listHomeOffers(),
      api().listNews(),
      api().listProducts()
    ]);
    const h = hero || {
      title_it: "",
      title_de: "",
      lead_it: "",
      lead_de: "",
      cta_it: "",
      cta_de: "",
      image_path: ""
    };
    const featIds = new Set(featured.map((r) => r.product_id));
    const offerIds = new Set(offers.map((r) => r.product_id));
    let heroImagePath = h.image_path || null;
    const heroPreviewUrl = heroImagePath
      ? window.SDMedia.homePublicUrl(auth().getClient(), heroImagePath)
      : null;

    root.innerHTML = `
      <div class="admin-top">
        <div>
          <h1>Home</h1>
          <p>Hero, prodotti in evidenza / offerte, news. Featured/offers usano la foto principale del prodotto.</p>
        </div>
      </div>

      <form id="hero-form" class="admin-form admin-form--2" style="margin-bottom:2rem">
        <h2 class="admin-field--full" style="margin:0;font-size:1.1rem">Hero</h2>
        <div class="admin-field"><label>Title IT</label><textarea name="title_it" style="min-height:4rem">${escapeHtml(
          h.title_it
        )}</textarea></div>
        <div class="admin-field"><label>Title DE</label><textarea name="title_de" style="min-height:4rem">${escapeHtml(
          h.title_de
        )}</textarea></div>
        <div class="admin-field"><label>Lead IT</label><textarea name="lead_it" style="min-height:4rem">${escapeHtml(
          h.lead_it
        )}</textarea></div>
        <div class="admin-field"><label>Lead DE</label><textarea name="lead_de" style="min-height:4rem">${escapeHtml(
          h.lead_de
        )}</textarea></div>
        <div class="admin-field"><label>CTA IT</label><input name="cta_it" value="${escapeHtml(h.cta_it)}" /></div>
        <div class="admin-field"><label>CTA DE</label><input name="cta_de" value="${escapeHtml(h.cta_de)}" /></div>
        <div class="admin-field admin-field--full">
          <label>Immagine hero (Storage)</label>
          <div class="admin-media-preview" id="hero-preview">
            ${
              heroPreviewUrl
                ? `<img src="${escapeHtml(heroPreviewUrl)}" alt="" />`
                : `<span class="admin-muted">Nessuna foto — resta l’asset di default sulla vetrina.</span>`
            }
          </div>
          <div class="admin-actions" style="margin-top:.5rem">
            <label class="btn btn--secondary admin-upload-btn">
              Carica / sostituisci
              <input type="file" id="hero-file" accept="image/jpeg,image/png,image/webp" hidden />
            </label>
            <button type="button" class="btn btn--ghost" id="hero-clear">Rimuovi</button>
          </div>
        </div>
        <div class="admin-field admin-field--full"><button class="btn btn--primary" type="submit">Salva hero</button></div>
      </form>

      <form id="lists-form" class="admin-form" style="margin-bottom:2rem">
        <h2 style="margin:0;font-size:1.1rem">Featured & Offers</h2>
        <p class="admin-muted">Seleziona i prodotti (foto = galleria prodotto, principale). Ordine = checklist.</p>
        <div class="admin-field">
          <label>Featured</label>
          <div style="display:grid;gap:.35rem;max-height:220px;overflow:auto;border:1px solid var(--border);padding:.75rem;background:var(--elevated)">
            ${products
              .map(
                (p) =>
                  `<label class="admin-check"><input type="checkbox" name="featured" value="${escapeHtml(
                    p.id
                  )}" ${featIds.has(p.id) ? "checked" : ""} /> ${escapeHtml(p.name_it)}</label>`
              )
              .join("")}
          </div>
        </div>
        <div class="admin-field">
          <label>Offers</label>
          <div style="display:grid;gap:.35rem;max-height:220px;overflow:auto;border:1px solid var(--border);padding:.75rem;background:var(--elevated)">
            ${products
              .map(
                (p) =>
                  `<label class="admin-check"><input type="checkbox" name="offers" value="${escapeHtml(
                    p.id
                  )}" ${offerIds.has(p.id) ? "checked" : ""} /> ${escapeHtml(p.name_it)}</label>`
              )
              .join("")}
          </div>
        </div>
        <button class="btn btn--primary" type="submit">Salva liste</button>
      </form>

      <div class="admin-top" style="margin-top:1rem">
        <h2 style="margin:0;font-size:1.1rem">News</h2>
        <button class="btn btn--secondary" type="button" id="btn-new-news">Nuova news</button>
      </div>
      <div id="news-editor"></div>
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead><tr><th>ID</th><th>IT</th><th>Sort</th><th></th></tr></thead>
          <tbody>
            ${news
              .map(
                (n) => `<tr>
              <td><code>${escapeHtml(n.id)}</code></td>
              <td>${escapeHtml(n.title_it)}</td>
              <td>${escapeHtml(n.sort_order)}</td>
              <td><button type="button" class="btn btn--ghost" data-edit-news="${escapeHtml(
                n.id
              )}" style="padding:.35rem .6rem">Modifica</button></td>
            </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>`;

    $("#hero-file")?.addEventListener("change", async (ev) => {
      const file = ev.target.files && ev.target.files[0];
      ev.target.value = "";
      if (!file) return;
      try {
        const uploaded = await api().uploadHomeImage("hero", file, heroImagePath);
        heroImagePath = uploaded.storage_path;
        const preview = $("#hero-preview");
        if (preview) preview.innerHTML = `<img src="${escapeHtml(uploaded.url)}" alt="" />`;
        flash("Immagine hero caricata — premi Salva hero", true);
      } catch (e) {
        flash(e.message || String(e), false);
      }
    });

    $("#hero-clear")?.addEventListener("click", async () => {
      try {
        await api().clearHomeImage(heroImagePath);
        heroImagePath = null;
        const preview = $("#hero-preview");
        if (preview) {
          preview.innerHTML =
            `<span class="admin-muted">Nessuna foto — resta l’asset di default sulla vetrina.</span>`;
        }
        flash("Immagine hero rimossa dallo Storage — premi Salva hero", true);
      } catch (e) {
        flash(e.message || String(e), false);
      }
    });

    $("#hero-form").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      try {
        await api().saveHomeHero({
          title_it: String(fd.get("title_it")),
          title_de: String(fd.get("title_de")),
          lead_it: String(fd.get("lead_it")),
          lead_de: String(fd.get("lead_de")),
          cta_it: String(fd.get("cta_it")),
          cta_de: String(fd.get("cta_de")),
          image_path: heroImagePath
        });
        flash("Hero salvato", true);
      } catch (e) {
        flash(e.message || String(e), false);
      }
    });

    $("#lists-form").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      const featuredIds = fd.getAll("featured").map(String);
      const offerList = fd.getAll("offers").map(String);
      try {
        await api().replaceHomeList("home_featured", featuredIds);
        await api().replaceHomeList("home_offers", offerList);
        flash("Liste home salvate", true);
      } catch (e) {
        flash(e.message || String(e), false);
      }
    });

    const newsEditor = $("#news-editor");
    function openNews(n) {
      const row = n || {
        id: "news-" + Date.now(),
        sort_order: news.length,
        title_it: "",
        title_de: "",
        summary_it: "",
        summary_de: "",
        body_it: "",
        body_de: "",
        image_path: ""
      };
      let newsImagePath = row.image_path || null;
      const newsPreviewUrl = newsImagePath
        ? window.SDMedia.homePublicUrl(auth().getClient(), newsImagePath)
        : null;
      newsEditor.innerHTML = `
        <form id="news-form" class="admin-form admin-form--2" style="margin:1rem 0;border:1px solid var(--border);padding:1rem;background:var(--surface)">
          <div class="admin-field"><label>ID</label><input name="id" required value="${escapeHtml(row.id)}" ${
        n ? "readonly" : ""
      } /></div>
          <div class="admin-field"><label>Sort</label><input name="sort_order" type="number" value="${escapeHtml(
            row.sort_order || 0
          )}" /></div>
          <div class="admin-field"><label>Title IT</label><input name="title_it" required value="${escapeHtml(
            row.title_it
          )}" /></div>
          <div class="admin-field"><label>Title DE</label><input name="title_de" required value="${escapeHtml(
            row.title_de
          )}" /></div>
          <div class="admin-field"><label>Summary IT</label><textarea name="summary_it">${escapeHtml(
            row.summary_it
          )}</textarea></div>
          <div class="admin-field"><label>Summary DE</label><textarea name="summary_de">${escapeHtml(
            row.summary_de
          )}</textarea></div>
          <div class="admin-field"><label>Body IT</label><textarea name="body_it">${escapeHtml(
            row.body_it
          )}</textarea></div>
          <div class="admin-field"><label>Body DE</label><textarea name="body_de">${escapeHtml(
            row.body_de
          )}</textarea></div>
          <div class="admin-field admin-field--full">
            <label>Immagine news (Storage)</label>
            <div class="admin-media-preview" id="news-preview">
              ${
                newsPreviewUrl
                  ? `<img src="${escapeHtml(newsPreviewUrl)}" alt="" />`
                  : `<span class="admin-muted">Nessuna foto</span>`
              }
            </div>
            <div class="admin-actions" style="margin-top:.5rem">
              <label class="btn btn--secondary admin-upload-btn">
                Carica / sostituisci
                <input type="file" id="news-file" accept="image/jpeg,image/png,image/webp" hidden />
              </label>
              <button type="button" class="btn btn--ghost" id="news-clear-img">Rimuovi</button>
            </div>
          </div>
          <div class="admin-field admin-field--full admin-actions">
            <button class="btn btn--primary" type="submit">Salva news</button>
            ${n ? `<button class="btn btn--ghost" type="button" id="btn-del-news">Elimina</button>` : ""}
            <button class="btn btn--ghost" type="button" id="btn-cancel-news">Annulla</button>
          </div>
        </form>`;

      $("#news-file")?.addEventListener("change", async (ev) => {
        const file = ev.target.files && ev.target.files[0];
        ev.target.value = "";
        if (!file) return;
        try {
          const uploaded = await api().uploadHomeImage("news/" + row.id, file, newsImagePath);
          newsImagePath = uploaded.storage_path;
          const preview = $("#news-preview");
          if (preview) preview.innerHTML = `<img src="${escapeHtml(uploaded.url)}" alt="" />`;
          flash("Immagine news caricata", true);
        } catch (e) {
          flash(e.message || String(e), false);
        }
      });

      $("#news-clear-img")?.addEventListener("click", async () => {
        try {
          await api().clearHomeImage(newsImagePath);
          newsImagePath = null;
          const preview = $("#news-preview");
          if (preview) preview.innerHTML = `<span class="admin-muted">Nessuna foto</span>`;
          flash("Immagine news rimossa", true);
        } catch (e) {
          flash(e.message || String(e), false);
        }
      });

      $("#news-form").addEventListener("submit", async (ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.target);
        try {
          await api().upsertNews({
            id: String(fd.get("id")).trim(),
            sort_order: Number(fd.get("sort_order") || 0),
            title_it: String(fd.get("title_it")),
            title_de: String(fd.get("title_de")),
            summary_it: String(fd.get("summary_it") || ""),
            summary_de: String(fd.get("summary_de") || ""),
            body_it: String(fd.get("body_it") || ""),
            body_de: String(fd.get("body_de") || ""),
            image_path: newsImagePath
          });
          flash("News salvata", true);
          await renderHome(root);
        } catch (e) {
          flash(e.message || String(e), false);
        }
      });
      $("#btn-cancel-news").addEventListener("click", () => {
        newsEditor.innerHTML = "";
      });
      const del = $("#btn-del-news");
      if (del) {
        del.addEventListener("click", async () => {
          if (!confirm("Eliminare la news?")) return;
          try {
            if (newsImagePath) await api().clearHomeImage(newsImagePath);
            await api().deleteNews(row.id);
            flash("News eliminata", true);
            await renderHome(root);
          } catch (e) {
            flash(e.message || String(e), false);
          }
        });
      }
    }

    $("#btn-new-news").addEventListener("click", () => openNews(null));
    root.querySelectorAll("[data-edit-news]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const n = news.find((x) => x.id === btn.getAttribute("data-edit-news"));
        openNews(n);
      });
    });
  }

  const QUOTE_STATUS_LABELS = {
    active: "Attivo",
    done_paid: "Eseguito e pagato",
    done_unpaid: "Eseguito, non pagato",
    cancelled: "Annullato"
  };

  let quotesTab = "active";

  function quoteStatusKey(status) {
    return status && QUOTE_STATUS_LABELS[status] ? status : "none";
  }

  function quoteStatusLabel(status) {
    const key = quoteStatusKey(status);
    return key === "none" ? "Senza stato" : QUOTE_STATUS_LABELS[key];
  }

  function quoteStatusBadge(status) {
    const key = quoteStatusKey(status);
    const extra = key === "none" ? ' title="Ohne Status"' : "";
    return `<span class="quote-status quote-status--${key}" data-quote-status="${escapeHtml(
      key
    )}"${extra}>${escapeHtml(quoteStatusLabel(status))}</span>`;
  }

  function isActiveInboxQuote(q) {
    return q.status === "active" || q.status === "done_unpaid";
  }

  async function renderQuotes(root) {
    const rows = await api().listQuotes();
    const visible = quotesTab === "all" ? rows : rows.filter(isActiveInboxQuote);
    root.innerHTML = `
      <div class="admin-top">
        <div>
          <h1>Preventivi</h1>
          <p>Richieste demo salvate in Supabase — nessuna email inviata.</p>
        </div>
      </div>
      <div class="admin-tabs" role="tablist" aria-label="Preventivi">
        <button type="button" role="tab" data-quotes-tab="active" aria-selected="${
          quotesTab === "active" ? "true" : "false"
        }">Active</button>
        <button type="button" role="tab" data-quotes-tab="all" aria-selected="${
          quotesTab === "all" ? "true" : "false"
        }">Tutti</button>
      </div>
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr><th>Data</th><th>Ref</th><th>Nome</th><th>Località</th><th>Totale</th><th>Stato</th><th>Lang</th><th></th></tr>
          </thead>
          <tbody>
            ${
              visible.length
                ? visible
                    .map(
                      (q) => `<tr data-quote-row="${escapeHtml(q.id)}">
              <td>${escapeHtml(new Date(q.created_at).toLocaleString("it-CH"))}</td>
              <td><code>${escapeHtml(q.demo_ref)}</code></td>
              <td>${escapeHtml(q.name)}</td>
              <td>${escapeHtml(q.locality)}</td>
              <td>${money(q.total_chf_snapshot)}</td>
              <td>${quoteStatusBadge(q.status)}</td>
              <td>${escapeHtml(q.lang)}</td>
              <td><a href="#/quotes/${encodeURIComponent(q.id)}">Dettaglio</a></td>
            </tr>`
                    )
                    .join("")
                : `<tr><td colspan="8" class="admin-muted">${
                    quotesTab === "all" ? "Nessuna richiesta ancora." : "Nessuna richiesta attiva."
                  }</td></tr>`
            }
          </tbody>
        </table>
      </div>`;

    root.querySelectorAll("[data-quotes-tab]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        quotesTab = btn.getAttribute("data-quotes-tab") === "all" ? "all" : "active";
        await renderQuotes(root);
      });
    });
  }

  async function renderQuoteDetail(root, id) {
    const q = await api().getQuote(id);
    if (!q) {
      root.innerHTML = `<div class="admin-msg admin-msg--err">Richiesta non trovata.</div>`;
      return;
    }
    const currentStatus = quoteStatusKey(q.status) === "none" ? "" : q.status;
    root.innerHTML = `
      <div class="admin-top">
        <div>
          <h1>${escapeHtml(q.demo_ref)}</h1>
          <p><a href="#/quotes">← Elenco</a> · ${escapeHtml(
            new Date(q.created_at).toLocaleString("it-CH")
          )} · ${quoteStatusBadge(q.status)}</p>
        </div>
      </div>
      <div class="admin-quote-box">
        <h3>Cliente</h3>
        <p><strong>${escapeHtml(q.name)}</strong> · ${escapeHtml(q.email)} · ${escapeHtml(q.phone)}</p>
        <p>${escapeHtml(q.locality)} · contatto: ${escapeHtml(q.preferred_contact || "—")} · lang ${escapeHtml(
      q.lang
    )}</p>
        ${q.message ? `<p class="admin-muted">${escapeHtml(q.message)}</p>` : ""}
      </div>
      <div class="admin-quote-box">
        <h3>Stato</h3>
        <form id="quote-status-form" class="admin-form">
          <div class="admin-field">
            <label for="quote-status">Stato richiesta</label>
            <select id="quote-status" name="status">
              <option value="active"${currentStatus === "active" ? " selected" : ""}>Attivo</option>
              <option value="done_paid"${currentStatus === "done_paid" ? " selected" : ""}>Eseguito e pagato</option>
              <option value="done_unpaid"${
                currentStatus === "done_unpaid" ? " selected" : ""
              }>Eseguito, non pagato</option>
              <option value="cancelled"${currentStatus === "cancelled" ? " selected" : ""}>Annullato</option>
            </select>
          </div>
          <div class="admin-actions">
            <button class="btn btn--primary" type="submit">Salva stato</button>
            <button class="btn btn--ghost" type="button" id="btn-cancel-quote">Annulla richiesta</button>
          </div>
        </form>
      </div>
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead><tr><th>Prodotto</th><th>Qty</th><th>Prezzo</th><th>Product ID</th></tr></thead>
          <tbody>
            ${(q.items || [])
              .map(
                (i) => `<tr>
              <td>${escapeHtml(i.name_snapshot)}</td>
              <td>${escapeHtml(i.qty)}</td>
              <td>${money(i.unit_price_chf_snapshot)}</td>
              <td><code>${escapeHtml(i.product_id || "—")}</code></td>
            </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>
      <p style="margin-top:1rem"><strong>Totale snapshot:</strong> ${money(q.total_chf_snapshot)}</p>
      <div class="admin-quote-box" style="margin-top:1.25rem">
        <h3>Note interne</h3>
        <ul class="admin-notes" data-quote-notes>
          ${
            (q.notes || []).length
              ? q.notes
                  .map(
                    (n) => `<li>
                <time datetime="${escapeHtml(n.created_at)}">${escapeHtml(
                      new Date(n.created_at).toLocaleString("it-CH")
                    )}</time>
                <p>${escapeHtml(n.body)}</p>
              </li>`
                  )
                  .join("")
              : `<li class="admin-muted">Nessuna nota.</li>`
          }
        </ul>
        <form id="quote-note-form" class="admin-form">
          <div class="admin-field">
            <label for="quote-note">Nuova nota</label>
            <textarea id="quote-note" name="body" rows="3"></textarea>
          </div>
          <button class="btn btn--primary" type="submit">Aggiungi nota</button>
        </form>
      </div>`;

    $("#quote-status-form").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const btn = ev.target.querySelector('button[type="submit"]');
      const label = btn ? btn.textContent : "";
      if (btn) {
        btn.disabled = true;
        btn.textContent = "Salvataggio…";
      }
      try {
        const status = String(new FormData(ev.target).get("status") || "");
        await api().updateQuoteStatus(id, status);
        flash("Stato aggiornato", true);
        await render();
      } catch (e) {
        flash("Aggiornamento stato non riuscito: " + (e.message || String(e)), false);
        if (btn) {
          btn.disabled = false;
          btn.textContent = label || "Salva stato";
        }
      }
    });

    $("#btn-cancel-quote").addEventListener("click", async () => {
      const btn = $("#btn-cancel-quote");
      btn.disabled = true;
      btn.textContent = "Annullamento…";
      try {
        await api().updateQuoteStatus(id, "cancelled");
        flash("Richiesta annullata", true);
        await render();
      } catch (e) {
        flash("Annullamento non riuscito: " + (e.message || String(e)), false);
        btn.disabled = false;
        btn.textContent = "Annulla richiesta";
      }
    });

    $("#quote-note-form").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const btn = ev.target.querySelector('button[type="submit"]');
      const label = btn ? btn.textContent : "";
      if (btn) {
        btn.disabled = true;
        btn.textContent = "Salvataggio…";
      }
      try {
        const body = String(new FormData(ev.target).get("body") || "");
        await api().addQuoteNote(id, body);
        flash("Nota salvata", true);
        await render();
      } catch (e) {
        flash("Salvataggio nota non riuscito: " + (e.message || String(e)), false);
        if (btn) {
          btn.disabled = false;
          btn.textContent = label || "Aggiungi nota";
        }
      }
    });
  }

  boot();
})();
