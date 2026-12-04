import Loader from "@/components/Loader";
import { addToCart } from "@/api/cart";
import { getProduct, getProducts } from "@/api/catalog";
import { getApiError } from "@/api/helpers";
import { productImages } from "@/utils/product";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

const FALLBACK_IMAGE = "/product.jpeg";

const Slide = () => {
  const [productData, setProductData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cartLoading, setCartLoading] = useState(false);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [discountRibbon, setDiscountRibbon] = useState(null);

  useEffect(() => {
    let active = true;

    const fetchProduct = async () => {
      try {
        const result = await getProducts({ page_size: 1 });
        const summary = result?.items?.[0];
        if (!summary?.name) {
          throw new Error("The product is not available yet.");
        }

        const product = await getProduct(summary.name);
        if (!active) return;

        setProductData(product);
        const { compare_at_price: oldPrice = 0, price } = product || {};
        if (oldPrice > price) {
          const discount = Math.round(((oldPrice - price) / oldPrice) * 100);
          setDiscountRibbon(`${discount}% OFF`);
        }
      } catch (err) {
        if (active) setError(getApiError(err, "Failed to fetch product data."));
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProduct();
    return () => {
      active = false;
    };
  }, []);

  const handleQuantityChange = (type) => {
    setQuantity((prev) => (type === "plus" ? prev + 1 : Math.max(prev - 1, 1)));
  };

  const handleQuantityInput = (e) => {
    setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1));
  };

  const handleAddToCart = async () => {
    if (!productData?.name) return;

    setCartLoading(true);
    try {
      await addToCart(productData.name, quantity);
      toast.success(
        `${quantity} × ${productData.product_name} added to your cart.`,
      );
    } catch (err) {
      toast.error(getApiError(err, "Unable to add the product to cart."));
    } finally {
      setCartLoading(false);
    }
  };

  if (loading) return <Loader fullScreen message="Loading product..." />;

  if (error || !productData)
    return (
      <div className="text-center py-20 text-red-600 font-medium">
        {error || "No product found"}
      </div>
    );

  const images = productImages(productData);
  const gallery = images.length ? images : [FALLBACK_IMAGE];

  return (
    <section className="py-16">
      <AnimatePresence>
        {cartLoading && <Loader fullScreen message="Adding to cart..." />}
      </AnimatePresence>
      <div className="max-w-6xl mx-auto px-4">
        <motion.div
          whileHover={{ scale: 1.02 }}
          transition={{ duration: 0.4 }}
          className="bg-white border border-gray-100 rounded-2xl shadow-lg overflow-hidden"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 p-2 md:p-6">
            {/* Product Image Slider */}
            <div className="relative">
              {discountRibbon && (
                <div className="absolute top-4 left-4 bg-red-500 text-white text-xs font-semibold px-3 py-1 rounded shadow-lg z-10">
                  {discountRibbon}
                </div>
              )}
              <Swiper
                modules={[Navigation, Pagination, Autoplay]}
                navigation
                pagination={{ clickable: true }}
                autoplay={{ delay: 3000 }}
                loop
                className="w-full h-[400px] rounded-lg overflow-hidden"
              >
                {gallery.map((image, i) => (
                  <SwiperSlide key={image}>
                    <div className="relative w-full h-full">
                      <Image
                        src={image}
                        alt={`${productData.product_name} - Image ${i + 1}`}
                        fill
                        className="object-cover"
                        priority
                      />
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>

            {/* Product Details */}
            <div className="flex flex-col justify-center space-y-6">
              <div className="space-y-4">
                <Link href="/product">
                  <h1 className="text-3xl font-bold text-gray-800">
                    {productData.product_name || "Alum Deodorant"}
                  </h1>
                </Link>
                <p className="text-sm text-gray-600">
                  {productData.short_description || "Natural Odor Protection"}
                </p>
                {/* Rating */}
                <div className="flex items-center gap-2 text-yellow-500 text-lg">
                  {[...Array(5)].map((_, idx) => (
                    <i key={idx} className="ri-star-fill" />
                  ))}
                  <Link
                    href="/testimonials"
                    className="text-sm text-gray-500 ml-2"
                  >
                    (653 reviews)
                  </Link>
                </div>

                {/* Price & Discount */}
                <div className="flex items-center gap-4 text-2xl font-semibold">
                  {productData.compare_at_price > productData.price && (
                    <span className="text-red-500 line-through">
                      Kshs {productData.compare_at_price}
                    </span>
                  )}
                  <span className="text-green-700">
                    Kshs {productData.price || 1500}
                  </span>
                </div>

                {/* Quantity Selector */}
                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-green-300 rounded-lg overflow-hidden shadow-sm">
                    <button
                      className="px-4 py-2 text-green-700 hover:bg-green-100 transition disabled:opacity-50"
                      onClick={() => handleQuantityChange("minus")}
                      disabled={quantity <= 1}
                    >
                      <i className="ri-subtract-line" />
                    </button>
                    <input
                      type="number"
                      className="w-16 text-center border-x border-green-200 focus:outline-none"
                      value={quantity}
                      onChange={handleQuantityInput}
                      min={1}
                    />
                    <button
                      className="px-4 py-2 text-green-700 hover:bg-green-100 transition disabled:opacity-50"
                      onClick={() => handleQuantityChange("plus")}
                    >
                      <i className="ri-add-line" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  className="flex-1 px-6 py-3 bg-green-600 text-white font-medium rounded-lg shadow-md hover:bg-green-700 transition disabled:opacity-50"
                  onClick={handleAddToCart}
                  disabled={cartLoading}
                >
                  Add to Cart
                </button>
                <Link
                  href="/cart"
                  className="flex-1 px-6 py-3 bg-orange-500 text-white font-medium rounded-lg shadow-md hover:bg-orange-600 transition text-center"
                >
                  Buy Now
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Slide;
