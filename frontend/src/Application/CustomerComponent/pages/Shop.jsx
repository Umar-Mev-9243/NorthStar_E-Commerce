import ProductCard from "../components/ProductCard";

export default function Shop({
  products,
  categories,
  selectedCategory,
  setSelectedCategory,
  onOpenProduct,
  wishlist,
  onWishlist,
  onAddToCart,
  onBuyNow,
}) {
  return (
    <section>

      <div className="mb-7">
        <p className="text-xs uppercase tracking-[.18em] text-neutral-400">
          Shop
        </p>

        <h1 className="mt-2 text-3xl font-semibold">
          Everything worth keeping.
        </h1>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {[{ name: "All" }, ...categories].map((category) => (
          <button
            key={category.name}
            onClick={() => setSelectedCategory(category.name)}
            className={`cursor-pointer rounded-full px-4 py-2 text-sm ${selectedCategory === category.name
                ? "bg-neutral-950 text-white"
                : "border border-neutral-200 bg-white"
              }`}
          >
            {category.name}
          </button>
        ))}
      </div>

      <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard
            key={product._id}
            product={product}
            onOpen={onOpenProduct}
            wishlisted={wishlist.includes(
              product._id
            )}
            onWishlist={onWishlist}
            onAddToCart={onAddToCart}
            onBuyNow={onBuyNow}
          />
        ))}
      </div>

    </section>
  );
}