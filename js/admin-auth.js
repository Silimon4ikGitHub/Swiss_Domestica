/**
 * Admin auth client — persists session (unlike storefront).
 */
(function (global) {
  let client = null;

  function getClient() {
    if (client) return client;
    const cfg = global.SD_CONFIG || {};
    const url = cfg.supabaseUrl;
    const key = cfg.supabaseAnonKey || cfg.supabasePublishableKey;
    if (!url || !key || String(url).includes("YOUR_PROJECT")) {
      throw new Error("Missing js/config.js Supabase credentials");
    }
    if (!global.supabase || !global.supabase.createClient) {
      throw new Error("supabase-js not loaded");
    }
    client = global.supabase.createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: "sd-admin-auth"
      }
    });
    return client;
  }

  async function getSession() {
    const { data, error } = await getClient().auth.getSession();
    if (error) throw error;
    return data.session;
  }

  async function requireSession() {
    const session = await getSession();
    if (!session) throw new Error("UNAUTHENTICATED");
    return session;
  }

  async function signIn(email, password) {
    const { data, error } = await getClient().auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data.session;
  }

  async function signOut() {
    const { error } = await getClient().auth.signOut();
    if (error) throw error;
  }

  global.SDAdminAuth = { getClient, getSession, requireSession, signIn, signOut };
})(window);
