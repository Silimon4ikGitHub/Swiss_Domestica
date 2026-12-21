/**
 * Browser Supabase client for the static storefront.
 * Uses publishable/anon key from js/config.js only — never service_role.
 */
(function (global) {
  function createBrowserClient() {
    const cfg = global.SD_CONFIG || {};
    const url = cfg.supabaseUrl;
    const key = cfg.supabaseAnonKey || cfg.supabasePublishableKey;
    if (!url || !key) {
      throw new Error("SD_CONFIG.supabaseUrl / supabaseAnonKey missing");
    }
    if (!global.supabase || !global.supabase.createClient) {
      throw new Error("@supabase/supabase-js CDN not loaded");
    }
    return global.supabase.createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
    });
  }

  global.SDSupabase = { createBrowserClient };
})(window);
