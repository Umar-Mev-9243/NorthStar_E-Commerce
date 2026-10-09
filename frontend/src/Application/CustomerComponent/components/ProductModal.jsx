import { Icon, Money, Rating } from "./CustomerUI";

export default function ProductModal({
  product,
  wishlisted,
  onClose,
  onWishlist,
  onAddToCart,
}) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-4 sm:items-center"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white p-6"
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs uppercase tracking-[.18em] text-neutral-400">
              {product.category}
            </p>

            <h2 className="mt-1 text-2xl font-semibold">
              {product.name}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-neutral-200 px-3 py-2"
          >
            ×
          </button>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">

          <div className="overflow-hidden rounded-2xl bg-neutral-100">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-[420px] w-full object-cover"
            />
          </div>

          <div className="flex flex-col">

            <Rating
              value={product.rating}
              reviews={product.reviews}
            />

            <div className="mt-4 flex gap-3">
              <Money value={product.price} />

              <Money
                value={product.discountPrice}
                strike
              />
            </div>

            <p className="mt-5 text-sm leading-6 text-neutral-500">
              {product.description}
            </p>

            <div className="mt-6 grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-neutral-50 p-3 text-center">
                <p className="text-xs text-neutral-400">
                  Delivery
                </p>

                <p className="mt-1 text-sm font-semibold">
                  2–4 days
                </p>
              </div>

              <div className="rounded-xl bg-neutral-50 p-3 text-center">
                <p className="text-xs text-neutral-400">
                  Returns
                </p>

                <p className="mt-1 text-sm font-semibold">
                  30 days
                </p>
              </div>

              <div className="rounded-xl bg-neutral-50 p-3 text-center">
                <p className="text-xs text-neutral-400">
                  Stock
                </p>

                <p className="mt-1 text-sm font-semibold">
                  {product.stock}
                </p>
              </div>
            </div>

            <div className="mt-auto flex gap-2 pt-7">

              <button
                onClick={() =>
                  onWishlist(product._id)
                }
                className={`cursor-pointer rounded-xl border px-4 py-3 ${
                  wishlisted
                    ? "border-[#f0c2ca] text-[#D32F45]"
                    : "border-neutral-200"
                }`}
              >
                <Icon name="heart" />
              </button>

              <button
                onClick={() => {
                  onAddToCart(product);
                  onClose();
                }}
                className="cursor-pointer flex-1 rounded-xl bg-[#D32F45] px-5 py-3 text-sm font-semibold text-white"
              >
                Add to cart
              </button>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}