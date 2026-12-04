import { fetchData, postData } from "../utils/Api";
import { getBrowserId } from "../utils/getBrowserId";
import { notifyCartUpdated, requireApiSuccess } from "./helpers";

const withBrowserId = async (params = {}) => ({
  ...params,
  browser_id: await getBrowserId(),
});

export const getCart = async () => {
  const response = await fetchData(
    "bazaar.api.cart.get_cart",
    await withBrowserId(),
  );
  return requireApiSuccess(response, "Unable to load the cart.");
};

export const addToCart = async (product, qty = 1) => {
  const response = await postData(
    "bazaar.api.cart.add_to_cart",
    await withBrowserId({ product, qty }),
  );
  const cart = requireApiSuccess(response, "Unable to add the product to cart.");
  notifyCartUpdated();
  return cart;
};

export const updateCartItem = async (product, qty) => {
  const response = await postData(
    "bazaar.api.cart.update_cart_item",
    await withBrowserId({ product, qty }),
  );
  const cart = requireApiSuccess(response, "Unable to update the cart.");
  notifyCartUpdated();
  return cart;
};

export const removeFromCart = async (product) => {
  const response = await postData(
    "bazaar.api.cart.remove_from_cart",
    await withBrowserId({ product }),
  );
  const cart = requireApiSuccess(response, "Unable to update the cart.");
  notifyCartUpdated();
  return cart;
};

export const clearCart = async () => {
  const response = await postData(
    "bazaar.api.cart.clear_cart",
    await withBrowserId(),
  );
  const cart = requireApiSuccess(response, "Unable to clear the cart.");
  notifyCartUpdated();
  return cart;
};

export const applyCoupon = async (code) => {
  const response = await postData(
    "bazaar.api.cart.apply_coupon",
    await withBrowserId({ code }),
  );
  const cart = requireApiSuccess(response, "Unable to apply the coupon.");
  notifyCartUpdated();
  return cart;
};

export const removeCoupon = async () => {
  const response = await postData(
    "bazaar.api.cart.remove_coupon",
    await withBrowserId(),
  );
  const cart = requireApiSuccess(response, "Unable to remove the coupon.");
  notifyCartUpdated();
  return cart;
};
