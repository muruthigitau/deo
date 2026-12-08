import { fetchData } from "../utils/Api";
import { requireApiSuccess } from "./helpers";

/**
 * Returns a paginated list of published products.
 * @param {object} params - category, brand, search, featured, page, page_size.
 */
export const getProducts = async (params = {}) => {
  const response = await fetchData("bazaar.api.catalog.get_products", params);
  return requireApiSuccess(response, "Unable to load products.");
};

/**
 * Returns one published product by name, SKU or slug.
 * @param {string} identifier - Product identifier.
 */
export const getProduct = async (identifier) => {
  const response = await fetchData("bazaar.api.catalog.get_product", {
    identifier,
  });
  return requireApiSuccess(response, "Unable to load the product.");
};

export const getCategories = async () => {
  const response = await fetchData("bazaar.api.catalog.get_categories");
  return requireApiSuccess(response, "Unable to load categories.");
};

export const getBrands = async () => {
  const response = await fetchData("bazaar.api.catalog.get_brands");
  return requireApiSuccess(response, "Unable to load brands.");
};
