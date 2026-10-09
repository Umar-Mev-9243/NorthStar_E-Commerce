import ProductCard from "../components/ProductCard";

export default function Home({
  products,
  categories,
  onNavigate,
  onCategorySelect,
  onOpenProduct,
  wishlist,
  onWishlist,
  onAddToCart,
  onBuyNow,
}) {
  return (
    <>
      <section className="rounded-[28px] bg-neutral-950 px-6 py-12 text-white md:px-12">

        <span className="text-xs uppercase tracking-[.18em] text-white/50">
          North Star / AUTUMN 2026
        </span>

        <h1 className="mt-5 max-w-xl text-5xl font-semibold">
          Better products. Better everyday.
        </h1>

        <p className="mt-5 max-w-lg text-sm text-white/60">
          Curated essentials across tech, fashion and home.
        </p>

        <button
          onClick={() => onNavigate("shop")}
          className="cursor-pointer mt-7 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-neutral-950"
        >
          Shop now →
        </button>
      </section>

      <section className="mt-12">

        <h2 className="text-2xl font-semibold">
          Shop by category
        </h2>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => (
            <button
              key={category.name}
              type="button"
              onClick={() => onCategorySelect(category.name)}
              className="cursor-pointer"
            >
              <img
                src={category.image}
                alt={category.name}
              />

              <span>{category.name}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="mt-12">

        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">
            Featured products
          </h2>

          <button
            onClick={() => onNavigate("shop")}
            className="cursor-pointer text-sm font-semibold text-[#b5273c]"
          >
            View all →
          </button>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.slice(0, 4).map((product) => (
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
    </>
  );
}