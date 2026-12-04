import { getApiError } from "@/api/helpers";
import {
  getMpesaPaymentOptions,
  initiateMpesaPayment,
  listOrderPayments,
} from "@/api/payments";
import { isValidKenyanPhone } from "@/utils/checkoutValidation";
import { AlertCircle, CheckCircle, Loader2, Send } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";

const MpesaPayment = ({
  orderNumber,
  amount,
  email,
  phone,
  onPaymentComplete,
}) => {
  const [phoneNumber, setPhoneNumber] = useState(phone || "");
  const [options, setOptions] = useState(null);
  const [gateway, setGateway] = useState("");
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [optionError, setOptionError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [paymentId, setPaymentId] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [statusError, setStatusError] = useState(null);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [notifiedPayment, setNotifiedPayment] = useState(null);

  const refreshPaymentStatus = useCallback(async () => {
    try {
      const payments = await listOrderPayments(orderNumber, email);
      const payment = paymentId
        ? payments.find((item) => item.name === paymentId)
        : payments[0];

      if (!payment) return;
      setPaymentId(payment.name);
      setPaymentStatus(payment.status);
      if (payment.gateway) setGateway((current) => current || payment.gateway);
      setStatusError(null);
    } catch (error) {
      setStatusError(getApiError(error, "Unable to check the payment status."));
    }
  }, [email, orderNumber, paymentId]);

  useEffect(() => {
    refreshPaymentStatus();
  }, [refreshPaymentStatus]);

  useEffect(() => {
    let active = true;

    const loadOptions = async () => {
      setLoadingOptions(true);
      try {
        const result = await getMpesaPaymentOptions(orderNumber, email);
        if (!active) return;

        setOptions(result);
        setPhoneNumber((current) => current || result?.phone || phone || "");
        setGateway(
          result?.default_gateway ||
            (result?.gateways?.length === 1 ? result.gateways[0].name : ""),
        );
        setOptionError(null);
      } catch (error) {
        if (!active) return;
        setOptionError(
          getApiError(error, "Unable to load M-Pesa payment options."),
        );
      } finally {
        if (active) setLoadingOptions(false);
      }
    };

    loadOptions();
    return () => {
      active = false;
    };
  }, [email, orderNumber, phone]);

  useEffect(() => {
    if (
      !paymentId ||
      ["Completed", "Failed", "Cancelled"].includes(paymentStatus)
    ) {
      return undefined;
    }

    setCheckingStatus(true);
    const interval = setInterval(refreshPaymentStatus, 5000);
    return () => {
      clearInterval(interval);
      setCheckingStatus(false);
    };
  }, [paymentId, paymentStatus, refreshPaymentStatus]);

  const handlePaymentRequest = async () => {
    if (!isValidKenyanPhone(phoneNumber)) {
      toast.error("Enter a valid Kenyan phone number, e.g. 0712345678.");
      return;
    }
    if (!options?.configured) {
      toast.error(
        "M-Pesa is not configured yet. Please contact the store for help.",
      );
      return;
    }
    if (options.gateways.length > 1 && !gateway) {
      toast.error("Select an M-Pesa payment gateway.");
      return;
    }

    setLoading(true);
    try {
      const result = await initiateMpesaPayment({
        order: orderNumber,
        email,
        phone: phoneNumber.trim(),
        paymentGateway: gateway || undefined,
        amount,
        redirectTo: window.location.href,
      });

      if (!result?.payment_url) {
        throw new Error("The server did not return a payment URL.");
      }

      setPaymentId(result.payment_id || null);
      setPaymentStatus("Pending");
      toast.success("Redirecting you to the M-Pesa payment page.");
      window.location.assign(result.payment_url);
    } catch (error) {
      toast.error(getApiError(error, "Unable to initiate the payment."));
    } finally {
      setLoading(false);
    }
  };

  const isComplete = paymentStatus === "Completed";
  const isFailed = ["Failed", "Cancelled"].includes(paymentStatus);
  const isPending = Boolean(paymentId) && !isComplete && !isFailed;
  const selectedGateway = options?.gateways?.find(
    (item) => item.name === gateway,
  );

  useEffect(() => {
    if (isComplete && paymentId && notifiedPayment !== paymentId) {
      setNotifiedPayment(paymentId);
      onPaymentComplete?.();
    }
  }, [isComplete, notifiedPayment, onPaymentComplete, paymentId]);

  const isDisabled =
    loading ||
    loadingOptions ||
    !options?.configured ||
    !phoneNumber.trim() ||
    (options?.gateways?.length > 1 && !gateway);

  return (
    <div className="bg-white p-3 rounded-xl shadow-md border border-gray-200 mt-8 w-full max-w-sm mx-auto">
      <h2 className="text-lg font-semibold text-lime-700 mb-4">
        M-Pesa Payment
      </h2>

      <div className="mb-4">
        <p className="text-sm text-gray-700 mb-2">
          We&apos;ll create an M-Pesa STK Push request for the outstanding
          balance and take you to the secure payment page.
        </p>
        <input
          type="tel"
          value={phoneNumber}
          onChange={(event) => setPhoneNumber(event.target.value)}
          disabled={isComplete}
          className="w-full px-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-lime-600"
          placeholder="0712345678"
        />
        <p className="text-xs text-gray-500 mt-1">
          Prefilled from your order. Change it if the payment should come from
          another number.
        </p>
      </div>

      {loadingOptions && (
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading payment gateways...</span>
        </div>
      )}

      {optionError && (
        <div className="flex items-center gap-2 text-sm text-red-700 bg-red-100 p-3 rounded-md border border-red-300 mb-4">
          <AlertCircle className="w-4 h-4" />
          <span>{optionError}</span>
        </div>
      )}

      {!loadingOptions && !optionError && !options?.configured && (
        <div className="flex items-center gap-2 text-sm text-yellow-700 bg-yellow-100 p-3 rounded-md border border-yellow-300 mb-4">
          <AlertCircle className="w-4 h-4" />
          <span>
            M-Pesa is not configured. Add an M-Pesa payment gateway in Payment
            Gateway and select a default in BAZ Settings.
          </span>
        </div>
      )}

      {options?.gateways?.length > 1 && (
        <div className="mb-4">
          <label
            htmlFor="paymentGateway"
            className="block text-xs font-semibold uppercase text-gray-500 mb-1"
          >
            Payment Gateway
          </label>
          <select
            id="paymentGateway"
            value={gateway}
            onChange={(event) => setGateway(event.target.value)}
            disabled={isComplete || loading}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-lime-600"
          >
            <option value="">Select a gateway</option>
            {options.gateways.map((item) => (
              <option key={item.name} value={item.name}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {options?.gateways?.length === 1 && selectedGateway && (
        <p className="text-xs text-gray-500 mb-4">
          Paying via <strong>{selectedGateway.label}</strong>
        </p>
      )}

      {statusError && (
        <div className="flex items-center gap-2 text-sm text-red-700 bg-red-100 p-3 rounded-md border border-red-300 mb-4">
          <AlertCircle className="w-4 h-4" />
          <span>{statusError}</span>
        </div>
      )}

      {isComplete && (
        <div className="flex items-center justify-center gap-2 text-lime-700 text-sm bg-lime-100 p-3 rounded-md border border-lime-300">
          <CheckCircle className="w-5 h-5" />
          <span>Payment confirmed. Thank you.</span>
        </div>
      )}

      {isPending && (
        <div className="flex items-center justify-center gap-2 text-yellow-700 text-sm bg-yellow-100 p-3 rounded-md border border-yellow-300">
          {checkingStatus ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Send className="w-5 h-5" />
          )}
          <span>
            Payment request created. Complete it on the M-Pesa page or wait for
            confirmation.
          </span>
        </div>
      )}

      {isFailed && (
        <div className="flex items-center justify-center gap-2 text-red-700 text-sm bg-red-100 p-3 rounded-md border border-red-300">
          <AlertCircle className="w-5 h-5" />
          <span>The last payment attempt was not completed. You can retry.</span>
        </div>
      )}


      {!isComplete && (
        <button
          onClick={handlePaymentRequest}
          disabled={isDisabled}
          className={`w-full px-4 py-2 mt-4 rounded-md text-sm font-medium flex items-center justify-center gap-2 transition-all duration-300 ${
            isDisabled
              ? "bg-lime-300 text-lime-800 cursor-not-allowed"
              : "bg-lime-600 text-white hover:bg-lime-700"
          }`}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Processing...
            </>
          ) : isPending ? (
            "Continue M-Pesa Payment"
          ) : (
            "Pay with M-Pesa"
          )}
        </button>
      )}

      {isPending && (
        <button
          onClick={refreshPaymentStatus}
          className="w-full px-4 py-2 mt-3 rounded-md text-sm font-medium border border-gray-300 text-gray-700 hover:bg-gray-50 transition"
        >
          Check payment status
        </button>
      )}
    </div>
  );
};

export default MpesaPayment;

