/**
 * Storefront checkout validation shared by billing fields and payment forms.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const KENYAN_MOBILE_PATTERN = /^(?:\+?254|0)?([17]\d{8})$/;

export const isValidEmail = (value) => EMAIL_PATTERN.test(String(value || "").trim());

export const isValidKenyanPhone = (value) =>
  KENYAN_MOBILE_PATTERN.test(String(value || "").replace(/\s+/g, ""));

export const validateCheckoutField = (name, value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "This field is required.";

  if (name === "email" && !isValidEmail(trimmed)) {
    return "Enter a valid email address.";
  }
  if (name === "phone" && !isValidKenyanPhone(trimmed)) {
    return "Enter a valid Kenyan phone number, e.g. 0712345678.";
  }
  return "";
};
