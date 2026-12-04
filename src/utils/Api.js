import axios from "axios";

const DEFAULT_API_URL = "https://adm.mwendathuranira.co.ke/api/method/";
const DEFAULT_API_ORIGIN = "https://adm.mwendathuranira.co.ke/";

const ensureTrailingSlash = (value) => `${value.replace(/\/+$/, "")}/`;

const originFromApiUrl = (url) => {
  try {
    return `${new URL(url).origin}/`;
  } catch {
    return DEFAULT_API_ORIGIN;
  }
};

export const API_URL = ensureTrailingSlash(
  process.env.NEXT_PUBLIC_BAZAAR_API_URL || DEFAULT_API_URL,
);
export const API_ORIGIN = ensureTrailingSlash(
  process.env.NEXT_PUBLIC_BAZAAR_ORIGIN || originFromApiUrl(API_URL),
);

const client = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 30000,
  headers: { "Content-Type": "application/json" },
});

const RETRYABLE_STATUS = new Set([408, 429, 500, 502, 503, 504]);

const wait = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

const request = async (config, retries = 2) => {
  const method = (config.method || "get").toLowerCase();
  const isIdempotent = ["get", "head", "options"].includes(method);

  try {
    return await client.request(config);
  } catch (error) {
    const status = error.response?.status;
    if (
      isIdempotent &&
      retries > 0 &&
      (!status || RETRYABLE_STATUS.has(status))
    ) {
      await wait(750);
      return request(config, retries - 1);
    }
    throw error;
  }
};

const toResult = (response) => ({
  data: response.data,
  status: response.status,
});

const toError = (error) => ({
  error,
  status: error.response?.status || 500,
});

export const fetchData = async (endpoint, params = {}, options = {}) => {
  try {
    const response = await request({
      url: endpoint,
      method: "get",
      params,
      ...options,
    });
    return toResult(response);
  } catch (error) {
    return toError(error);
  }
};

export const postFormData = async (endpoint, formData, headers = {}) => {
  try {
    const response = await request({
      url: endpoint,
      method: "post",
      data: formData,
      headers: { ...headers, "Content-Type": "multipart/form-data" },
    });
    return toResult(response);
  } catch (error) {
    return toError(error);
  }
};

export const postData = async (endpoint, body = {}, headers = {}) => {
  try {
    const response = await request({
      url: endpoint,
      method: "post",
      data: body,
      headers,
    });
    return toResult(response);
  } catch (error) {
    return toError(error);
  }
};

export const updateData = async (endpoint, body = {}, headers = {}) => {
  try {
    const response = await request({
      url: endpoint,
      method: "patch",
      data: body,
      headers,
    });
    return toResult(response);
  } catch (error) {
    return toError(error);
  }
};
