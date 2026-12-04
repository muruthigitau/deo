import { constructImagePath } from "./imagePath";

export const productImages = (product) => {
  const gallery = (product?.images || []).map((image) => image.image);
  return [product?.image, ...gallery]
    .filter(Boolean)
    .map(constructImagePath)
    .filter((image, index, images) => images.indexOf(image) === index);
};

export const formatDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-KE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};
