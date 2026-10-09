import { Money } from "./CustomerUI";

export default function OrderSummary({
  cart,
  subtotal,
  shipping,
  total,
}) {
  return (
    <div className="h-fit rounded-2xl border border-neutral-200 bg-white p-5">

      <h2 className="font-semibold">
        Order summary
      </h2>

      <div className="mt-5 space-y-4">

        {cart.map((item) => (
          <div
            key={item._id}
            className="flex items-center gap-3"
          >
            <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
              <img
                src={item.imageUrl}
                alt={item.name}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {item.name}
              </p>

              <p className="text-xs text-neutral-500">
                Qty: {item.qty}
              </p>
            </div>

            <Money
              value={
                Number(item.price || 0) *
                item.qty
              }
            />
          </div>
        ))}

        <div className="border-t border-neutral-100" />

        <div className="flex justify-between text-sm">
          <span className="text-neutral-500">
            Subtotal
          </span>

          <span>
            Rs.{subtotal.toLocaleString()}
          </span>
        </div>

        <div className="flex justify-between text-sm">
          <span className="text-neutral-500">
            Delivery
          </span>

          <span>
            {shipping
              ? `Rs.${shipping}`
              : "Free"}
          </span>
        </div>

        <div className="border-t border-neutral-100 pt-4">
          <div className="flex justify-between text-base font-semibold">
            <span>Total</span>

            <span>
              Rs.{total.toLocaleString()}
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}