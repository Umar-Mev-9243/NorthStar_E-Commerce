import ProductCard from "../components/ProductCard";

export default function Wishlist({
  products,
  wishlist,
  onWishlist,
  onOpenProduct,
  onAddToCart,
  onNavigate,
}) {
  const savedProducts = products.filter(
    (product) =>
      wishlist.includes(product._id)
  );

  if (savedProducts.length === 0) {
    return (
      <section className="rounded-3xl border border-dashed border-neutral-300 bg-white p-14 text-center">

        <h2 className="text-xl font-semibold">
          Your wishlist is empty.
        </h2>

        <p className="mt-2 text-sm text-neutral-500">
          Save products you want to revisit.
        </p>

        <button
          onClick={() => onNavigate("shop")}
          className="cursor-pointer mt-5 rounded-xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white"
        >
          Browse products
        </button>

      </section>
    );
  }

  return (
    <section>

      <h1 className="text-3xl font-semibold">
        Saved for later
      </h1>

      <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {savedProducts.map((product) => (
          <ProductCard
            key={product._id}
            product={product}
            onOpen={onOpenProduct}
            wishlisted
            onWishlist={onWishlist}
            onAddToCart={onAddToCart}
          />
        ))}
      </div>

    </section>
  );
}