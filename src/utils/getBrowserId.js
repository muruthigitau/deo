const STORAGE_KEY = "bazaar_browser_id";

/**
 * Returns a persistent anonymous browser identifier for guest carts.
 * @returns {Promise<string>} Stable browser ID stored in localStorage.
 */
export const getBrowserId = async () => {
  let browserId = localStorage.getItem(STORAGE_KEY);
  if (browserId) return browserId;

  browserId =
    globalThis.crypto?.randomUUID?.() ||
    `bazaar-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  localStorage.setItem(STORAGE_KEY, browserId);
  return browserId;
};
