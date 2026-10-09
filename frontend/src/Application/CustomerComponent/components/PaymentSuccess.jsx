export default function PaymentSuccess({
  onViewOrders,
}) {
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-black/50 p-4">

      <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-2xl">

        <div className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-2xl text-emerald-600">
          ✓
        </div>

        <h2 className="mt-5 text-2xl font-semibold">
          Payment successful
        </h2>

        <p className="mt-2 text-sm text-neutral-500">
          Your payment was successful and your order has been placed.
        </p>

        <button
          type="button"
          onClick={onViewOrders}
          className="cursor-pointer mt-6 w-full rounded-xl bg-neutral-950 px-4 py-3 text-sm font-semibold text-white"
        >
          View my orders
        </button>

      </div>
    </div>
  );
}