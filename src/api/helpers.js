/**
 * Shared response helpers for Bazaar API service modules.
 */

export const CART_UPDATED_EVENT = "bazaar:cart-updated";

const readServerMessages = (body) => {
  const messages = body?._server_messages;
  if (!messages) return null;

  try {
    const parsed = JSON.parse(messages);
    const first = parsed?.[0];
    const message = typeof first === "string" ? JSON.parse(first).message : null;
    return message ? String(message).replace(/<[^>]+>/g, "") : null;
  } catch {
    return null;
  }
};

export const getApiError = (response, fallback = "Request failed.") => {
  const body = response?.data || {};
  const errorBody = response?.error?.response?.data || {};
  return (
    readServerMessages(body) ||
    body.message ||
    body.exception ||
    readServerMessages(errorBody) ||
    errorBody.message ||
    errorBody.exception ||
    response?.error?.message ||
    response?.message ||
    fallback
  );
};

export const requireApiSuccess = (response, fallback) => {
  if (!response || response.error || response.status >= 400) {
    throw new Error(getApiError(response, fallback));
  }
  return response.data?.message ?? response.data;
};

export const notifyCartUpdated = () => {
  window.dispatchEvent(new Event(CART_UPDATED_EVENT));
};
