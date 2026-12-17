(function () {
  function startPages() {
    document.dispatchEvent(new CustomEvent("sd:dataready"));
  }

  document.addEventListener("DOMContentLoaded", async () => {
    if (!window.SDApi || !SDApi.hasConfig()) {
      SDApi &&
        SDApi.showConfigBanner(
          "Configura Supabase: copia js/config.example.js → js/config.js (URL + anon key). Seed: node scripts/seed.mjs"
        );
      // Fall back to embedded data/*.js if present (design-only local viewing)
      if (window.SD_PRODUCTS && window.SD_HOME) {
        startPages();
        return;
      }
      return;
    }
    try {
      await SDApi.ensureReady();
      startPages();
    } catch (err) {
      console.error(err);
      SDApi.showConfigBanner(
        "Errore Supabase: " + (err.message || String(err)) + " — verifica migration + seed + RLS."
      );
      if (window.SD_PRODUCTS && window.SD_HOME) startPages();
    }
  });
})();
