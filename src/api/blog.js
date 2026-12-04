import { fetchData } from "../utils/Api";
import { requireApiSuccess } from "./helpers";

export const getPosts = async (params = {}) => {
  const response = await fetchData("bazaar.api.blog.get_posts", params);
  return requireApiSuccess(response, "Unable to load posts.");
};

export const getPost = async (identifier, postType) => {
  const response = await fetchData("bazaar.api.blog.get_post", {
    identifier,
    post_type: postType,
  });
  return requireApiSuccess(response, "Unable to load the post.");
};

export const getPostCategories = async (postType = "Blog") => {
  const response = await fetchData("bazaar.api.blog.get_categories", {
    post_type: postType,
  });
  return requireApiSuccess(response, "Unable to load categories.");
};
