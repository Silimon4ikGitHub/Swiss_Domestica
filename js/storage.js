(function (global) {
  const LANG_KEY = "sd_lang";
  const CART_KEY = "sd_cart";

  function getLang() {
    const v = localStorage.getItem(LANG_KEY);
    return v === "de" ? "de" : "it";
  }

  function setLang(lang) {
    localStorage.setItem(LANG_KEY, lang === "de" ? "de" : "it");
  }

  function getCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function setCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    document.dispatchEvent(new CustomEvent("sd:cartchange"));
  }

  function cartCount() {
    return getCart().reduce((n, i) => n + (i.qty || 0), 0);
  }

  function addToCart(productId, qty) {
    const cart = getCart();
    const existing = cart.find((i) => i.id === productId);
    const q = Math.max(1, qty || 1);
    if (existing) existing.qty += q;
    else cart.push({ id: productId, qty: q });
    setCart(cart);
  }

  function updateQty(productId, qty) {
    let cart = getCart();
    const n = Math.max(0, parseInt(qty, 10) || 0);
    if (n <= 0) cart = cart.filter((i) => i.id !== productId);
    else {
      const item = cart.find((i) => i.id === productId);
      if (item) item.qty = n;
    }
    setCart(cart);
  }

  function removeFromCart(productId) {
    setCart(getCart().filter((i) => i.id !== productId));
  }

  function clearCart() {
    setCart([]);
  }

  global.SDStorage = {
    getLang,
    setLang,
    getCart,
    setCart,
    cartCount,
    addToCart,
    updateQty,
    removeFromCart,
    clearCart
  };
})(window);
