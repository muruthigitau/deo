import { API_ORIGIN } from "./Api";

/**
 * Builds an absolute URL for a Frappe file path.
 * @param {string} imagePath - Absolute URL or Frappe file path.
 * @returns {string} Complete image URL.
 */
export const constructImagePath = (imagePath) => {
  if (!imagePath) return "";
  if (/^https?:\/\//i.test(imagePath)) return imagePath;

  const cleanedPath = imagePath.replace(/^\/+/, "");
  return `${API_ORIGIN}${cleanedPath}`;
};
