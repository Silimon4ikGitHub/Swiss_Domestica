/**
 * Copy to js/config.js (gitignored) for local use, OR let GitHub Actions
 * generate js/config.js from repository Secrets on Pages deploy.
 *
 * Only URL + anon key — never put service_role here.
 */
window.SD_CONFIG = {
  supabaseUrl: "https://YOUR_PROJECT.supabase.co",
  // Prefer publishable key (Dashboard → Settings → API Keys). Legacy anon JWT also works.
  supabaseAnonKey: "sb_publishable_..._or_legacy_anon_jwt"
};
