import { Icon, Money } from "../components/CustomerUI";

export default function Cart({
  cart,
  subtotal,
  shipping,
  total,
  updateQty,
  onNavigate,
}) {
  if (cart.length === 0) {
    return (
      <section className="rounded-3xl border border-dashed border-neutral-300 bg-white p-14 text-center">
        <h2 className="text-xl font-semibold">
          Your cart is empty.
        </h2>

        <p className="mt-2 text-sm text-neutral-500">
          Add something you love and it will appear here.
        </p>

        <button
          onClick={() => onNavigate("shop")}
          className="cursor-pointer mt-5 rounded-xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white"
        >
          Start shopping
        </button>
      </section>
    );
  }

  return (
    <section>
      <div className="mb-7">
        <p className="text-xs uppercase tracking-[.18em] text-neutral-400">
          Cart
        </p>

        <h1 className="mt-2 text-3xl font-semibold">
          Your bag
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_.6fr]">

        <div className="space-y-3">
          {cart.map((item) => (
            <div
              key={item._id}
              className="flex gap-4 rounded-2xl border border-neutral-200 bg-white p-4"
            >
              <div className="size-28 shrink-0 overflow-hidden rounded-xl bg-neutral-100">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex-1">

                <div className="flex justify-between">
                  <div>
                    <p className="text-xs text-neutral-400">
                      {item.category}
                    </p>

                    <h3 className="font-semibold">
                      {item.name}
                    </h3>
                  </div>

                  <button
                    onClick={() =>
                      updateQty(item._id, 0)
                    }
                    className="cursor-pointer text-neutral-400 hover:text-red-600"
                  >
                    <Icon name="trash" size={17} />
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between">

                  <div className="flex items-center rounded-xl border border-neutral-200">

                    <button
                      onClick={() =>
                        updateQty(
                          item._id,
                          item.qty - 1
                        )
                      }
                      className="cursor-pointer px-3 py-2"
                    >
                      <Icon name="minus" size={15} />
                    </button>

                    <span className="min-w-8 text-center">
                      {item.qty}
                    </span>

                    <button
                      onClick={() =>
                        updateQty(
                          item._id,
                          item.qty + 1
                        )
                      }
                      className="cursor-pointer px-3 py-2"
                    >
                      <Icon name="plus" size={15} />
                    </button>

                  </div>

                  <Money
                    value={
                      Number(item.price) *
                      item.qty
                    }
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="h-fit rounded-2xl border border-neutral-200 bg-white p-5">
          <h2 className="font-semibold">
            Order summary
          </h2>

          <div className="mt-5 space-y-3">

            <div className="flex justify-between">
              <span className="text-neutral-500">
                Subtotal
              </span>

              <span>
                Rs.{subtotal.toLocaleString()}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-neutral-500">
                Delivery
              </span>

              <span>
                {shipping
                  ? `Rs.${shipping}`
                  : "Free"}
              </span>
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between font-semibold">
                <span>Total</span>

                <span>
                  Rs.{total.toLocaleString()}
                </span>
              </div>
            </div>

          </div>

          <button
            onClick={() => onNavigate("checkout")}
            className="cursor-pointer mt-5 w-full rounded-xl bg-[#D32F45] px-4 py-3 text-sm font-semibold text-white"
          >
            Proceed to checkout
          </button>
        </div>

      </div>
    </section>
  );
}