import { useState } from "react";

import AddressStep from "./AddressStep";
import PaymentStep from "./PaymentStep";
import PaymentSuccess from "./PaymentSuccess";

export default function Checkout({
  user,
  cart,
  subtotal,
  shipping,
  total,
  onOrderComplete,
}) {
  const [step, setStep] = useState(1);

  const [address, setAddress] = useState({
    fullName: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
  });

  const [paymentSuccess, setPaymentSuccess] =
    useState(false);

  const handleAddressChange = (e) => {
    const { name, value } = e.target;

    setAddress((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleContinue = (e) => {
    e.preventDefault();

    const {
      fullName,
      phone,
      street,
      city,
      state,
      postalCode,
    } = address;

    if (
      !fullName ||
      !phone ||
      !street ||
      !city ||
      !state ||
      !postalCode
    ) {
      alert("Please fill all address fields.");
      return;
    }

    setStep(2);
  };

  const handlePaymentSuccess = () => {
    setPaymentSuccess(true);
  };

  return (
    <section>

      <div className="mb-7">
        <p className="text-xs uppercase tracking-[.18em] text-neutral-400">
          Checkout
        </p>

        <h1 className="mt-2 text-3xl font-semibold">
          Secure checkout
        </h1>
      </div>

      {/* Steps */}
      <div className="mb-6 grid grid-cols-2 gap-2">

        <div
          className={`rounded-xl px-3 py-2 text-center text-xs font-medium ${step === 1
              ? "bg-neutral-950 text-white"
              : "border border-neutral-200 bg-white text-neutral-500"
            }`}
        >
          1 · Address
        </div>

        <div
          className={`rounded-xl px-3 py-2 text-center text-xs font-medium ${step === 2
              ? "bg-neutral-950 text-white"
              : "border border-neutral-200 bg-white text-neutral-500"
            }`}
        >
          2 · Payment
        </div>

      </div>

      {/* STEP 1 */}
      {step === 1 && (
        <AddressStep
          address={address}
          onAddressChange={handleAddressChange}
          onContinue={handleContinue}
          cart={cart}
          subtotal={subtotal}
          shipping={shipping}
          total={total}
        />
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <PaymentStep
          user={user}
          address={address}
          cart={cart}
          subtotal={subtotal}
          shipping={shipping}
          total={total}
          onBack={() => setStep(1)}
          onSuccess={handlePaymentSuccess}
        />
      )}

      {/* SUCCESS */}
      {paymentSuccess && (
        <PaymentSuccess
          onViewOrders={onOrderComplete}
        />
      )}

    </section>
  );
}