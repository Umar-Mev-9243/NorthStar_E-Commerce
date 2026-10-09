import OrderSummary from "./OrderSummary";

export default function AddressStep({
  address,
  onAddressChange,
  onContinue,
  cart,
  subtotal,
  shipping,
  total,
}) {
  return (
    <form
      onSubmit={onContinue}
      className="grid gap-6 lg:grid-cols-[1.4fr_.6fr]"
    >
      <div className="rounded-2xl border border-neutral-200 bg-white p-5">

        <h2 className="font-semibold">
          Delivery address
        </h2>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">

          <input
            name="fullName"
            value={address.fullName}
            onChange={onAddressChange}
            placeholder="Full name"
            className="rounded-xl border border-neutral-200 px-3 py-3 text-sm outline-none"
            required
          />

          <input
            name="phone"
            value={address.phone}
            onChange={onAddressChange}
            placeholder="Phone number"
            type="number"
            className="rounded-xl border border-neutral-200 px-3 py-3 text-sm outline-none"
            required
          />

          <input
            name="street"
            value={address.street}
            onChange={onAddressChange}
            placeholder="House / street"
            className="sm:col-span-2 rounded-xl border border-neutral-200 px-3 py-3 text-sm outline-none"
            required
          />

          <input
            name="city"
            value={address.city}
            onChange={onAddressChange}
            placeholder="City"
            className="rounded-xl border border-neutral-200 px-3 py-3 text-sm outline-none"
            required
          />

          <input
            name="state"
            value={address.state}
            onChange={onAddressChange}
            placeholder="State"
            className="rounded-xl border border-neutral-200 px-3 py-3 text-sm outline-none"
            required
          />

          <input
            name="postalCode"
            value={address.postalCode}
            onChange={onAddressChange}
            placeholder="Postal code"
            type="number"
            className="rounded-xl border border-neutral-200 px-3 py-3 text-sm outline-none"
            required
          />

        </div>

        <button
          type="submit"
          className="cursor-pointer mt-5 w-full rounded-xl bg-[#D32F45] px-4 py-3 text-sm font-semibold text-white"
        >
          Continue to payment
        </button>
      </div>

      <OrderSummary
        cart={cart}
        subtotal={subtotal}
        shipping={shipping}
        total={total}
      />
    </form>
  );
}