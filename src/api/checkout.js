import { fetchData, postData } from "../utils/Api";
import { getBrowserId } from "../utils/getBrowserId";
import { notifyCartUpdated, requireApiSuccess } from "./helpers";

const orderEmailKey = (orderId) => `bazaar:order-email:${orderId}`;

export const rememberOrderEmail = (orderId, email) => {
  if (orderId && email) {
    sessionStorage.setItem(orderEmailKey(orderId), email);
  }
};

export const getRememberedOrderEmail = (orderId) =>
  sessionStorage.getItem(orderEmailKey(orderId)) || undefined;

export const getLocations = async () => {
  const response = await fetchData("bazaar.api.checkout.get_locations");
  return requireApiSuccess(response, "Unable to load pickup locations.");
};

export const lookupCustomer = async ({ email, phone }) => {
  const response = await postData("bazaar.api.customers.lookup_customer", {
    email: email || undefined,
    phone: phone || undefined,
  });
  return requireApiSuccess(response, "Unable to look up your details.");
};

export const placeOrder = async (payload) => {
  const response = await postData("bazaar.api.checkout.place_order", {
    ...payload,
    browser_id: await getBrowserId(),
  });
  const result = requireApiSuccess(response, "Unable to place the order.");
  notifyCartUpdated();
  return result;
};

export const getOrder = async (name, email) => {
  const response = await fetchData("bazaar.api.checkout.get_order", {
    name,
    email: email || getRememberedOrderEmail(name),
  });
  return requireApiSuccess(response, "Unable to load the order.");
};
