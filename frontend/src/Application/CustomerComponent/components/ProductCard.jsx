import { Icon, Money, Rating } from "./CustomerUI";


export default function ProductCard({
  product,
  onOpen,
  wishlisted,
  onWishlist,
  onAddToCart,
  onBuyNow,
}) {
  return (
    <article className="group rounded-2xl border border-neutral-200 bg-white p-3 shadow-[0_10px_26px_rgba(0,0,0,.035)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(0,0,0,.08)]">

      <div className="relative">
        <button
          type="button"
          onClick={() => onWishlist(product._id)}
          className={`cursor-pointer absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full border bg-white/90 ${wishlisted
              ? "border-[#f0c2ca] text-[#D32F45]"
              : "border-neutral-200 text-neutral-500"
            }`}
        >
          <Icon name="heart" size={17} />
        </button>

        <button
          type="button"
          onClick={() => onOpen(product)}
          className="cursor-pointer block w-full text-left"
        >
          <div className="overflow-hidden rounded-2xl bg-neutral-100">
            <img
              src={product?.imageUrl}
              alt={product?.name || "Product"}
              className="h-64 w-full object-cover transition duration-300 group-hover:scale-105"
            />
          </div>
        </button>
      </div>

      <div className="p-2 pt-4">

        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-neutral-400">
            {product?.category}
          </p>

          <Rating
            value={product?.rating}
            reviews={product?.reviews}
          />
        </div>

        <h3 className="mt-1.5 line-clamp-1 font-semibold">
          {product?.name}
        </h3>

        <div className="mt-3 flex items-center gap-2">
          <Money value={product?.price} />

          <Money
            value={product?.discountPrice}
            strike
          />
        </div>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => onAddToCart(product)}
            className="cursor-pointer flex-1 rounded-xl bg-neutral-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-[#D32F45]"
          >
            Add to cart
          </button>

          <button
            type="button"
            onClick={() => onBuyNow(product)}
            className="cursor-pointer flex-1 rounded-xl bg-[#D32F45] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#b9273b]"
          >
            Buy Now
          </button>
        </div>

      </div>
    </article>
  );
}