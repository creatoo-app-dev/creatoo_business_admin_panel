import axios from "axios";
import { API_BASE_URL } from "../config/appConfig";

const API_BASE = `${API_BASE_URL}/api`;

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

const handleApiError = (error, context) => {
  console.error(`Error ${context}:`, error);
  const errorMessage =
    error.response?.data?.message || error.message || "Something went wrong";
  return Promise.reject(new Error(errorMessage));
};

const getSubscriptionPlans = async () => {
  try {
    const response = await api.get("/plan");
    return response.data;
  } catch (error) {
    return handleApiError(error, "fetching subscription plans");
  }
};

const getCurrentSubscription = async () => {
  try {
    const response = await api.get("/subscription/business/current");
    return response.data;
  } catch (error) {
    if (error.response?.status === 404) return null;
    return handleApiError(error, "fetching current subscription");
  }
};

const getRemainingDays = async () => {
  try {
    const response = await api.get("/subscription/business/remaining-days");
    return {
      remainingDays: response.data.remaining_days,
      endDate: response.data.end_date,
    };
  } catch (error) {
    if (error.response?.status === 404) {
      return { remainingDays: 0, endDate: null };
    }
    return handleApiError(error, "fetching remaining days");
  }
};

// Helper to open Razorpay
const openRazorpayCheckout = (orderData, onSuccess, onFailure) => {
  if (!window.Razorpay) {
    onFailure(new Error("Razorpay SDK not loaded"));
    return;
  }

  // Key must come from backend only
  const key = orderData.key_id;
  if (!key || !key.startsWith("rzp_")) {
    onFailure(
      new Error(
        "Invalid or missing Razorpay key from backend. Please contact support.",
      ),
    );
    return;
  }

  console.log(
    "🔑 Using Razorpay key from backend:",
    key.substring(0, 12) + "...",
  );

  const options = {
    key,
    amount: orderData.amount,
    currency: orderData.currency || "INR",
    name: orderData.name || "Business Subscription",
    description: orderData.description || "Subscription Payment",
    order_id: orderData.order_id,
    notes: {
      plan_id: orderData.planId,
      subscription_id: orderData.subscriptionId,
      source: "web",
    },
    handler: function (response) {
      onSuccess({
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_order_id: response.razorpay_order_id,
        razorpay_signature: response.razorpay_signature,
      });
    },
    prefill: {
      name: orderData.customer_name || "",
      email: orderData.customer_email || "",
      contact: orderData.customer_phone || "",
    },
    theme: {
      color: "#4f46e5",
    },
    modal: {
      ondismiss: function () {
        onFailure(new Error("Payment window closed"));
      },
      escape: true,
      handleback: true,
      confirm: true,
      outside: false,
    },
  };

  try {
    const rzp = new window.Razorpay(options);
    rzp.on("payment.failed", (response) => {
      onFailure(
        new Error(
          response.error?.description || "Payment failed. Please try again.",
        ),
      );
    });
    rzp.open();
  } catch (err) {
    console.error("Error initializing Razorpay:", err);
    onFailure(new Error("Failed to initialize payment. Please try again."));
  }
};

// Main purchase function used by UI
const purchaseSubscription = async (plan) => {
  try {
    if (!plan || !plan.id) {
      throw new Error("Invalid plan data");
    }

    // Step 1: Init purchase on backend
    console.log("🔄 Initiating purchase for plan:", plan.id);
    const requestData = {
      plan_id: plan.id,
      payment_method: "upi",
      // price: plan.price
    };
    console.log("📤 API Request:", requestData);

    const initRes = await api.post("/subscription/purchase", requestData);
    console.log("📥 API Response:", initRes.data);

    const { subscription, invoice, razorpay } = initRes.data || {};
    console.log("🔍 Checking razorpay object:", razorpay);
    console.log("🔍 Subscription object:", subscription);

    // Razorpay details must come from the /subscription/purchase response
    if (!razorpay || !razorpay.order_id || !razorpay.key_id) {
      throw new Error(
        "Payment gateway not available. Backend did not return Razorpay details. Please contact support.",
      );
    }

    const orderData = razorpay;
    console.log("✅ Opening Razorpay payment gateway...", orderData);

    // Step 2: open Razorpay - key_id comes from backend orderData
    return new Promise((resolve, reject) => {
      openRazorpayCheckout(
        {
          key_id: orderData.key_id, // From backend only
          order_id: orderData.order_id,
          amount: orderData.amount || plan.price * 100,
          currency: orderData.currency || "INR",
          name: plan.name || "Premium Plan",
          description: plan.description || "Subscription Plan",
          planId: plan.id,
          subscriptionId: subscription?.id,
        },
        // onSuccess
        async (payment) => {
          try {
            console.log("✅ Payment successful:", payment);
            // Step 3: notify backend of success
            const successRes = await api.post("/subscription/payment-success", {
              subscription_id: subscription?.id,
              razorpay_order_id: payment.razorpay_order_id,
              razorpay_payment_id: payment.razorpay_payment_id,
              razorpay_signature: payment.razorpay_signature,
              payment_status: "SUCCESS",
            });

            resolve(successRes.data);
          } catch (error) {
            console.error("Payment processing failed:", error);
            // Even if backend update fails, payment was successful
            resolve({
              success: true,
              message:
                "Payment successful! Subscription will be activated shortly.",
              payment,
            });
          }
        },
        // onFailure
        (err) => {
          console.error("Payment failed/cancelled:", err);
          reject(err);
        },
      );
    });
  } catch (error) {
    console.error("Purchase subscription error:", error);
    return handleApiError(error, "processing subscription payment");
  }
};

// Get invoices for the current business
const getBusinessInvoices = async () => {
  try {
    const response = await api.get("/subscription/business/invoices");
    return response.data.invoices || [];
  } catch (error) {
    // If no invoices found, return empty array
    if (error.response?.status === 404) {
      return [];
    }
    return handleApiError(error, "fetching business invoices");
  }
};

export default {
  getSubscriptionPlans,
  getCurrentSubscription,
  getRemainingDays,
  getBusinessInvoices,
  purchaseSubscription,
};
