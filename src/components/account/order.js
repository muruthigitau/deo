import { getOrder } from "@/api/checkout";
import { getApiError } from "@/api/helpers";
import { motion } from "framer-motion";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import Loader from "../Loader";
import ErrorNotification from "./errornotification";
import MpesaPayment from "./MpesaPayment";

const OrderSummary = ({ order }) => {
  const isPaid =
    order.payment_status === "Paid" || Number(order.balance) <= 0;

  return (
    <motion.div
      className="space-y-6 p-6 bg-white shadow-lg rounded-2xl border border-gray-200"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h3 className="text-2xl font-semibold text-gray-900 border-b pb-4">
        Order Details
      </h3>
      <div className="mt-4 space-y-3">
        {[
          ["Order ID:", order.name],
          ["Date:", new Date(order.date).toLocaleDateString()],
          ["Order Status:", order.status],
          [
            "Payment Status:",
            isPaid ? (
              <span className="text-green-600 font-semibold">Paid</span>
            ) : (
              <span className="text-yellow-600 font-semibold">
                {order.payment_status || "Unpaid"}
              </span>
            ),
          ],
        ].map(([label, value], index) => (
          <div key={index} className="flex justify-between">
            <span className="text-gray-600">{label}</span>
            <span className="font-medium">{value}</span>
          </div>
        ))}
      </div>
      <h3 className="text-2xl font-semibold text-gray-900 border-b pb-4">
        Items
      </h3>
      <div className="mt-4 space-y-3">
        {(order.items || []).map((item) => (
          <div
            key={item.name || `${item.product}-${item.qty}`}
            className="flex justify-between gap-4"
          >
            <div>
              <span className="text-gray-800">
                {item.product_name || item.product}
              </span>
              <span className="ml-2 text-sm text-gray-500">
                (Qty: {item.qty})
              </span>
            </div>
            <span className="font-semibold">
              KES{" "}
              {Number(
                item.total_amount || item.amount || item.rate * item.qty || 0,
              ).toFixed(2)}
            </span>
          </div>
        ))}
      </div>
      <div className="pt-4 space-y-3 border-t">
        {[
          ["Subtotal:", order.subtotal],
          ...(Number(order.discount_amount) > 0
            ? [["Discount:", -Number(order.discount_amount)]]
            : []),
          ...(Number(order.tax_amount) > 0
            ? [["Tax:", order.tax_amount]]
            : []),
          ["Shipping:", order.shipping],
          ["Total:", order.total],
        ].map(([label, value], index) => (
          <div
            key={index}
            className="flex justify-between text-lg font-semibold"
          >
            <span>{label}</span>
            <span>KES {Number(value || 0).toFixed(2)}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

const OrderPage = () => {
  const router = useRouter();
  const { id } = router.query;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [orderData, setOrderData] = useState(null);
  const [refreshToken, setRefreshToken] = useState(0);
  const handlePaymentComplete = useCallback(() => {
    setRefreshToken((token) => token + 1);
  }, []);

  useEffect(() => {
    if (!id) return undefined;
    let active = true;

    const fetchOrderData = async () => {
      try {
        setLoading(true);
        const order = await getOrder(id);
        if (active) setOrderData(order);
      } catch (err) {
        if (active) setError(getApiError(err, "Failed to load order data."));
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchOrderData();
    return () => {
      active = false;
    };
  }, [id, refreshToken]);

  if (loading) return <Loader fullScreen message="Loading order..." />;
  if (error)
    return (
      <ErrorNotification message={error} onClose={() => router.push("/")} />
    );
  if (!orderData) return null;

  const isPaid =
    orderData.payment_status === "Paid" || Number(orderData.balance) <= 0;

  return (
    <div className="container mx-auto px-6 py-10">
      <div className="max-w-7xl mx-auto">
        <div className="text-center text-3xl font-bold text-gray-800 mb-8">
          {orderData.name}
        </div>
        <div
          className={`grid gap-8 ${
            isPaid ? "grid-cols-1" : "grid-cols-1 md:grid-cols-3"
          }`}
        >
          <div className="md:col-span-2">
            <OrderSummary order={orderData} />
          </div>
          {!isPaid && (
            <motion.div
              className="p-6 bg-white shadow-lg rounded-2xl border border-gray-200"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
            >
              <h2 className="text-2xl font-semibold mb-4">Payment</h2>
              <div className="space-y-4">
                <div className="flex justify-between text-lg">
                  <span className="font-medium">Status:</span>
                  <span className="font-semibold text-yellow-600">
                    {orderData.payment_status || "Unpaid"}
                  </span>
                </div>
                <MpesaPayment
                  orderNumber={orderData.name}
                  amount={orderData.balance}
                  email={orderData.customer_email}
                  phone={orderData.customer_phone}
                  onPaymentComplete={handlePaymentComplete}
                />
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderPage;
