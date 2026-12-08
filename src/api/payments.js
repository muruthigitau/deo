import { fetchData, postData } from "../utils/Api";
import { getRememberedOrderEmail } from "./checkout";
import { requireApiSuccess } from "./helpers";

export const listOrderPayments = async (order, email) => {
  const response = await fetchData("bazaar.api.payments.list_order_payments", {
    order,
    email: email || getRememberedOrderEmail(order),
  });
  return requireApiSuccess(response, "Unable to load order payments.");
};

export const getMpesaPaymentOptions = async (order, email) => {
  const response = await fetchData("bazaar.api.mpesa.get_mpesa_payment_options", {
    order,
    email: email || getRememberedOrderEmail(order),
  });
  return requireApiSuccess(response, "Unable to load M-Pesa payment options.");
};

export const initiateMpesaPayment = async ({
  order,
  email,
  phone,
  paymentGateway,
  amount,
  redirectTo,
}) => {
  const response = await postData("bazaar.api.mpesa.initiate_mpesa_payment", {
    order,
    email: email || getRememberedOrderEmail(order),
    phone,
    payment_gateway: paymentGateway,
    amount,
    redirect_to: redirectTo,
  });
  return requireApiSuccess(response, "Unable to start the M-Pesa payment.");
};
