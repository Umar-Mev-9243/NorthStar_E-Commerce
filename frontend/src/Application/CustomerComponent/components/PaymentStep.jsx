import React from "react";
import OrderSummary from "./OrderSummary";
import { useToast } from "../../../context/ToastContextValue.js";
import { useAuth } from "../../../context/AuthContextValue.js";

export default function PaymentStep({
  user,
  address,
  cart,
  subtotal,
  shipping,
  total,
  onBack,
  onSuccess,
}) {
  const [loading, setLoading] = React.useState(false);
  const { createPaymentOrder, verifyPayment } = useAuth()
  const { showToast } = useToast()

  const handlePayment = async () => {
    try {
      setLoading(true);

      const paymentOrder =
        await createPaymentOrder({
          items: cart.map((item) => ({
            productId: item._id,
            quantity: item.qty,
          })),

          address,
        });

      const options = {
        key: paymentOrder.keyId,

        amount: paymentOrder.amount,

        currency: paymentOrder.currency,

        name: "NorthStar Commerce",

        description: "Northstar Order",

        order_id:
          paymentOrder.razorpayOrderId,

        prefill: {
          name: address.fullName,
          email: user?.email,
          contact: address.phone,
        },

        handler: async (response) => {
          try {
            const PaymentSuccessMessage = await verifyPayment(response);

            showToast(
              PaymentSuccessMessage.message || "Your payment was completed successfully.",
              "success"
            );

            onSuccess();
          } catch (error) {
            console.error(
              "Payment verification error:",
              error
            );

            showToast(
              error.response?.data?.message ||
              "Payment verification failed.",
              "error"
            );
          }
        },

        theme: {
          color: "#D32F45",
        },
      };

      const razorpay =
        new window.Razorpay(options);

      razorpay.open();

    } catch (error) {
      console.error(
        "Payment error:",
        error
      );
      showToast(
        error?.response?.data?.message || 'Something went wrong while processing your payment.',
        "error"
      )

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_.6fr]">

      <div className="rounded-2xl border border-neutral-200 bg-white p-5">

        <h2 className="font-semibold">
          Payment
        </h2>

        <p className="mt-1 text-sm text-neutral-500">
          Pay securely with Razorpay.
        </p>

        <div className="mt-5 rounded-xl bg-neutral-50 p-4">
          <p className="text-sm font-medium">
            Delivery address
          </p>

          <p className="mt-2 text-sm text-neutral-500">
            {address.fullName}
            <br />
            {address.street}
            <br />
            {address.city}, {address.state}
            <br />
            {address.postalCode}
            <br />
            {address.phone}
          </p>
        </div>

        <button
          type="button"
          onClick={handlePayment}
          disabled={loading}
          className="cursor-pointer mt-5 w-full rounded-xl bg-[#D32F45] px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          {loading
            ? "Opening Razorpay..."
            : `Pay Rs.${total.toLocaleString()}`}
        </button>

        <button
          type="button"
          onClick={onBack}
          className="cursor-pointer mt-3 w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm font-medium"
        >
          Back to address
        </button>

      </div>

      <OrderSummary
        cart={cart}
        subtotal={subtotal}
        shipping={shipping}
        total={total}
      />
    </div>
  );
}