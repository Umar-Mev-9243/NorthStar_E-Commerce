import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContextValue.js";

import Checkout from "../CustomerComponent/components/Checkout.jsx";
import ProductModal from "./components/ProductModal";

import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Cart from "./pages/Cart";
import Account from "./pages/Account";
import Orders from "./pages/Orders";
import Wishlist from "./pages/Wishlist";

import { Icon } from "./components/CustomerUI";

const categories = [
  {
    name: "electronics",
    image: "/categories/electronics.png",
  },
  {
    name: "fashion",
    image: "/categories/fashion.png",
  },
  {
    name: "home",
    image: "/categories/home.png",
  },
  {
    name: "beauty",
    image: "/categories/beauty.png",
  },
  {
    name: "sports",
    image: "/categories/sports.png",
  },
  {
    name: "books",
    image: "/categories/books.png",
  },
];

export default function CustomerDashboard() {
  const {
    user,
    getAllProducts,
  } = useAuth();

  const FREE_SHIPPING_THRESHOLD = 150;
  const SHIPPING_FEE = 12;

  // --------------------------------------------------
  // PRODUCT STATE
  // --------------------------------------------------

  const [products, setProducts] = useState([]);

  // --------------------------------------------------
  // CART STATE
  // --------------------------------------------------

  const [cart, setCart] = useState([]);
  const [buyNowItem, setBuyNowItem] = useState(null);

  // --------------------------------------------------
  // WISHLIST STATE
  // --------------------------------------------------

  const [wishlist, setWishlist] = useState([]);

  // --------------------------------------------------
  // NAVIGATION STATE
  // page     = actual component/page being rendered
  // activeNav = navbar item that should be highlighted
  // --------------------------------------------------

  const [page, setPage] = useState("home");
  const [activeNav, setActiveNav] = useState("home");

  const [menuOpen, setMenuOpen] = useState(false);

  // --------------------------------------------------
  // SHOP STATE
  // --------------------------------------------------

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState("All");

  const [showDeals, setShowDeals] = useState(false);

  // --------------------------------------------------
  // PRODUCT MODAL
  // --------------------------------------------------

  const [selectedProduct, setSelectedProduct] =
    useState(null);

  // --------------------------------------------------
  // LOAD PRODUCTS
  // --------------------------------------------------

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getAllProducts();

        setProducts(
          Array.isArray(data)
            ? data
            : []
        );
      } catch (error) {
        console.error(
          "Customer products error:",
          error
        );

        setProducts([]);
      }
    };

    fetchProducts();
  }, [getAllProducts]);

  // --------------------------------------------------
  // FILTER PRODUCTS
  // --------------------------------------------------

  const filteredProducts = useMemo(() => {
    const searchText = search
      .trim()
      .toLowerCase();

    return products.filter((product) => {
      // Category
      const categoryMatch =
        selectedCategory === "All" ||
        product.category === selectedCategory;

      // Search
      const searchMatch =
        !searchText ||
        product.name
          ?.toLowerCase()
          .includes(searchText) ||
        product.brand
          ?.toLowerCase()
          .includes(searchText) ||
        product.category
          ?.toLowerCase()
          .includes(searchText);

      // Deals
      const dealMatch =
        !showDeals ||
        (
          Number(product.discountPrice || 0) >
          Number(product.price || 0)
        );

      return (
        categoryMatch &&
        searchMatch &&
        dealMatch
      );
    });
  }, [
    products,
    search,
    selectedCategory,
    showDeals,
  ]);

  // --------------------------------------------------
  // CART CALCULATIONS
  // --------------------------------------------------

  const cartCount = useMemo(() => {
    return cart.reduce(
      (total, item) =>
        total + Number(item.qty || 0),
      0
    );
  }, [cart]);

  const subtotal = useMemo(() => {
    return cart.reduce(
      (total, item) =>
        total +
        Number(item.price || 0) *
        Number(item.qty || 0),
      0
    );
  }, [cart]);

  const shipping =
    subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : SHIPPING_FEE;

  const total =
    subtotal + shipping;
  // --------------------------------------------------
  // GENERAL NAVIGATION
  // --------------------------------------------------

  const navigateTo = (nextPage) => {
    setPage(nextPage);
    setActiveNav(nextPage);
    setMenuOpen(false);

    if (nextPage !== "shop") {
      setSelectedCategory("All");
      setShowDeals(false);
    }

    if (nextPage === "home") {
      setSearch("");
    }

    if (nextPage === "checkout") {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  // --------------------------------------------------
  // CATEGORY NAVIGATION
  // Clicking Sports / Home / Fashion etc.
  // opens SHOP with that category already selected.
  // --------------------------------------------------

  const navigateToCategory = (category) => {
    setSelectedCategory(category);
    setShowDeals(false);
    setSearch("");

    setPage("shop");

    // Category remains highlighted,
    // even though Shop component is rendered.
    setActiveNav("categories");

    setMenuOpen(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // --------------------------------------------------
  // DEALS NAVIGATION
  // --------------------------------------------------

  const navigateToDeals = () => {
    setSelectedCategory("All");
    setShowDeals(true);
    setSearch("");

    setPage("shop");
    setActiveNav("deals");

    setMenuOpen(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // --------------------------------------------------
  // SHOP NAVIGATION
  // --------------------------------------------------

  const navigateToShop = () => {
    setSelectedCategory("All");
    setShowDeals(false);

    setPage("shop");
    setActiveNav("shop");

    setMenuOpen(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // --------------------------------------------------
  // CATEGORY NAVBAR
  // --------------------------------------------------

  const navigateToCategories = () => {
    setSelectedCategory("All");
    setShowDeals(false);
    setSearch("");

    setPage("shop");

    // Categories navbar item stays highlighted.
    setActiveNav("categories");

    setMenuOpen(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // --------------------------------------------------
  // SEARCH
  // --------------------------------------------------

  const handleSearch = (value) => {
    setSearch(value);

    // Searching always means we're in the Shop section.
    setPage("shop");
    setActiveNav("shop");

    // A search should not remain restricted to
    // a previous category/deals filter.
    setSelectedCategory("All");
    setShowDeals(false);

    setMenuOpen(false);
  };

  // --------------------------------------------------
  // WISHLIST
  // --------------------------------------------------

  const toggleWishlist = (productId) => {
    setWishlist((currentWishlist) =>
      currentWishlist.includes(productId)
        ? currentWishlist.filter(
          (id) => id !== productId
        )
        : [
          ...currentWishlist,
          productId,
        ]
    );
  };

  // --------------------------------------------------
  // ADD TO CART
  // --------------------------------------------------

  const addToCart = (product) => {
    if (!product?._id) return;

    setCart((currentCart) => {
      const existingItem =
        currentCart.find(
          (item) =>
            item._id === product._id
        );

      // Product already exists in cart.
      if (existingItem) {
        return currentCart.map((item) => {
          if (
            item._id !== product._id
          ) {
            return item;
          }

          // Do not exceed available stock.
          const stock = Number(
            product.stock ?? 0
          );

          if (
            stock > 0 &&
            item.qty >= stock
          ) {
            return item;
          }

          return {
            ...item,
            qty: item.qty + 1,
          };
        });
      }

      // Do not add an out-of-stock product.
      if (
        Number(product.stock || 0) <= 0
      ) {
        return currentCart;
      }

      return [
        ...currentCart,
        {
          ...product,
          qty: 1,
        },
      ];
    });
  };

  // --------------------------------------------------
  // BUY NOW
  // --------------------------------------------------

  const buyNow = (product) => {
    if (!product?._id) return;

    if (
      Number(product.stock || 0) <= 0
    ) {
      return;
    }

    setBuyNowItem({
      ...product,
      qty: 1,
    });

    setPage("checkout");

    setMenuOpen(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // --------------------------------------------------
  // UPDATE CART QUANTITY
  // --------------------------------------------------

  const updateQty = (
    productId,
    nextQty
  ) => {
    setCart((currentCart) => {
      if (nextQty < 1) {
        return currentCart.filter(
          (item) =>
            item._id !== productId
        );
      }

      return currentCart.map((item) => {
        if (
          item._id !== productId
        ) {
          return item;
        }

        const stock = Number(
          item.stock ?? 0
        );

        // Don't allow quantity above available stock.
        if (
          stock > 0 &&
          nextQty > stock
        ) {
          return {
            ...item,
            qty: stock,
          };
        }

        return {
          ...item,
          qty: nextQty,
        };
      });
    });
  };

  // --------------------------------------------------
  // CHECKOUT CART
  // --------------------------------------------------

  const checkoutCart = buyNowItem
    ? [buyNowItem]
    : cart;

  const checkoutSubtotal =
    checkoutCart.reduce(
      (totalAmount, item) =>
        totalAmount +
        Number(item.price || 0) *
        Number(item.qty || 0),
      0
    );

  const checkoutShipping =
    checkoutSubtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : SHIPPING_FEE;

  const checkoutTotal =
    checkoutSubtotal + checkoutShipping;
  // --------------------------------------------------
  // RENDER CURRENT PAGE
  // --------------------------------------------------

  const renderPage = () => {
    switch (page) {
      // ----------------------------------------------
      // HOME
      // ----------------------------------------------

      case "home":
        return (
          <Home
            products={products}
            categories={categories}
            onNavigate={navigateTo}
            onCategorySelect={navigateToCategory}
            onOpenProduct={setSelectedProduct}
            wishlist={wishlist}
            onWishlist={toggleWishlist}
            onAddToCart={addToCart}
            onBuyNow={buyNow}
          />
        );

      // ----------------------------------------------
      // SHOP
      // ----------------------------------------------

      case "shop":
        return (
          <Shop
            products={filteredProducts}
            categories={categories}
            selectedCategory={selectedCategory}
            setSelectedCategory={(category) => {
              setSelectedCategory(category);
              setShowDeals(false);
              setSearch("");

              setActiveNav(
                category === "All"
                  ? "shop"
                  : "categories"
              );
            }}
            onOpenProduct={setSelectedProduct}
            wishlist={wishlist}
            onWishlist={toggleWishlist}
            onAddToCart={addToCart}
            onBuyNow={buyNow}
          />
        );

      // ----------------------------------------------
      // CART
      // ----------------------------------------------

      case "cart":
        return (
          <Cart
            cart={cart}
            subtotal={subtotal}
            shipping={shipping}
            total={total}
            updateQty={updateQty}
            onNavigate={navigateTo}
          />
        );

      // ----------------------------------------------
      // ACCOUNT
      // ----------------------------------------------

      case "account":
        return (
          <Account
            user={user}
            wishlistCount={wishlist.length}
            onNavigate={navigateTo}
          />
        );

      // ----------------------------------------------
      // ORDERS
      // ----------------------------------------------

      case "orders":
        return (
          <Orders
            onNavigate={navigateTo}
          />
        );

      // ----------------------------------------------
      // WISHLIST
      // ----------------------------------------------

      case "wishlist":
        return (
          <Wishlist
            products={products}
            wishlist={wishlist}
            onWishlist={toggleWishlist}
            onOpenProduct={setSelectedProduct}
            onAddToCart={addToCart}
            onNavigate={navigateTo}
          />
        );

      // ----------------------------------------------
      // CHECKOUT
      // ----------------------------------------------

      case "checkout":
        return (
          <Checkout
            user={user}
            cart={checkoutCart}
            subtotal={checkoutSubtotal}
            shipping={checkoutShipping}
            total={checkoutTotal}
            onOrderComplete={() => {
              setCart([]);
              setBuyNowItem(null);

              navigateTo("orders");
            }}
          />
        );

      // ----------------------------------------------
      // FALLBACK
      // ----------------------------------------------

      default:
        return (
          <Home
            products={products}
            categories={categories}
            onNavigate={navigateTo}
            onCategorySelect={navigateToCategory}
            onOpenProduct={setSelectedProduct}
            wishlist={wishlist}
            onWishlist={toggleWishlist}
            onAddToCart={addToCart}
            onBuyNow={buyNow}
          />
        );
    }
  };

  // --------------------------------------------------
  // NAVBAR CLASS
  // --------------------------------------------------

  const getNavClass = (navName) => {
    return `
      cursor-pointer
      text-sm
      transition
      ${activeNav === navName
        ? "font-semibold text-[#D32F45]"
        : "text-neutral-500 hover:text-neutral-900"
      }
    `;
  };

  // --------------------------------------------------
  // MOBILE NAV CLASS
  // --------------------------------------------------

  const getMobileNavClass = (
    navName
  ) => {
    return `
      cursor-pointer
      block
      w-full
      rounded-xl
      px-3
      py-3
      text-left
      text-sm
      font-medium
      capitalize
      transition
      ${activeNav === navName
        ? "bg-[#fbecef] text-[#D32F45]"
        : "text-neutral-700 hover:bg-neutral-50"
      }
    `;
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="min-h-screen bg-[#fafafa] text-neutral-900">

      {/* ==================================================
          HEADER
      ================================================== */}

      <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-20 max-w-[1440px] items-center gap-4 px-4 md:px-6">

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() =>
              setMenuOpen(true)
            }
            aria-label="Open menu"
            className="cursor-pointer rounded-xl border border-neutral-200 p-2 md:hidden"
          >
            <Icon name="menu" />
          </button>

          {/* Logo */}
          <button
            type="button"
            onClick={() =>
              navigateTo("home")
            }
            className="cursor-pointer mr-2 flex items-center gap-2"
          >
            <div className="grid size-9 place-items-center rounded-xl bg-neutral-950 text-sm font-bold text-white">
              N
            </div>

            <span className="hidden text-sm font-semibold tracking-[.12em] sm:block">
              North Star
            </span>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-6 md:flex">

            {/* Home */}
            <button
              type="button"
              onClick={() =>
                navigateTo("home")
              }
              className={getNavClass(
                "home"
              )}
            >
              Home
            </button>

            {/* Shop */}
            <button
              type="button"
              onClick={navigateToShop}
              className={getNavClass(
                "shop"
              )}
            >
              Shop
            </button>

            {/* Categories */}
            <button
              type="button"
              onClick={
                navigateToCategories
              }
              className={getNavClass(
                "categories"
              )}
            >
              Categories
            </button>

            {/* Deals */}
            <button
              type="button"
              onClick={
                navigateToDeals
              }
              className={getNavClass(
                "deals"
              )}
            >
              Deals
            </button>
          </nav>

          {/* Search */}
          <div className="ml-auto hidden w-full max-w-md flex-1 lg:block">
            <input
              type="search"
              value={search}
              onChange={(event) =>
                handleSearch(
                  event.target.value
                )
              }
              placeholder="Search products..."
              aria-label="Search products"
              className="h-11 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm outline-none transition focus:border-neutral-400 focus:ring-4 focus:ring-neutral-100"
            />
          </div>

          {/* Actions */}
          <div className="ml-auto flex items-center gap-1 md:ml-0">

            {/* Wishlist */}
            <button
              type="button"
              onClick={() =>
                navigateTo("wishlist")
              }
              aria-label="Wishlist"
              className={`relative cursor-pointer rounded-xl p-2.5 transition ${activeNav === "wishlist"
                ? "bg-[#fbecef] text-[#D32F45]"
                : "text-neutral-600 hover:bg-neutral-100"
                }`}
            >
              <Icon name="heart" />

              {wishlist.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid min-w-4 place-items-center rounded-full bg-[#D32F45] px-1 text-[9px] font-bold text-white">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Cart */}
            <button
              type="button"
              onClick={() =>
                navigateTo("cart")
              }
              aria-label="Cart"
              className={`relative cursor-pointer rounded-xl p-2.5 transition ${activeNav === "cart"
                ? "bg-[#fbecef] text-[#D32F45]"
                : "text-neutral-600 hover:bg-neutral-100"
                }`}
            >
              <Icon name="cart" />

              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid min-w-4 place-items-center rounded-full bg-[#D32F45] px-1 text-[9px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Account */}
            <button
              type="button"
              onClick={() =>
                navigateTo("account")
              }
              aria-label="Account"
              className={`hidden cursor-pointer rounded-xl p-2.5 transition sm:block ${activeNav === "account"
                ? "bg-[#fbecef] text-[#D32F45]"
                : "text-neutral-600 hover:bg-neutral-100"
                }`}
            >
              <Icon name="user" />
            </button>

          </div>
        </div>
      </header>

      {/* ==================================================
          MOBILE MENU BACKDROP
      ================================================== */}

      {menuOpen && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() =>
            setMenuOpen(false)
          }
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
        />
      )}

      {/* ==================================================
          MOBILE MENU
      ================================================== */}

      {menuOpen && (
        <aside className="fixed inset-y-0 left-0 z-50 w-80 border-r border-neutral-200 bg-white p-5 shadow-2xl md:hidden">

          <div className="flex items-center justify-between">

            <div className="flex items-center gap-2">
              <div className="grid size-9 place-items-center rounded-xl bg-neutral-950 text-sm font-bold text-white">
                N
              </div>

              <div>
                <p className="font-semibold tracking-tight">
                  North Star
                </p>

                <p className="text-[10px] uppercase tracking-[.18em] text-neutral-400">
                  Store
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                setMenuOpen(false)
              }
              aria-label="Close menu"
              className="cursor-pointer rounded-xl border border-neutral-200 px-3 py-2 text-lg text-neutral-600 transition hover:bg-neutral-50"
            >
              ×
            </button>

          </div>

          <nav className="mt-8 space-y-1">

            <button
              type="button"
              onClick={() =>
                navigateTo("home")
              }
              className={getMobileNavClass(
                "home"
              )}
            >
              Home
            </button>

            <button
              type="button"
              onClick={navigateToShop}
              className={getMobileNavClass(
                "shop"
              )}
            >
              Shop
            </button>

            <button
              type="button"
              onClick={
                navigateToCategories
              }
              className={getMobileNavClass(
                "categories"
              )}
            >
              Categories
            </button>

            <button
              type="button"
              onClick={
                navigateToDeals
              }
              className={getMobileNavClass(
                "deals"
              )}
            >
              Deals
            </button>

            <div className="my-3 border-t border-neutral-100" />

            <button
              type="button"
              onClick={() =>
                navigateTo("orders")
              }
              className={getMobileNavClass(
                "orders"
              )}
            >
              Orders
            </button>

            <button
              type="button"
              onClick={() =>
                navigateTo("wishlist")
              }
              className={getMobileNavClass(
                "wishlist"
              )}
            >
              Wishlist
            </button>

            <button
              type="button"
              onClick={() =>
                navigateTo("cart")
              }
              className={getMobileNavClass(
                "cart"
              )}
            >
              Cart
            </button>

            <button
              type="button"
              onClick={() =>
                navigateTo("account")
              }
              className={getMobileNavClass(
                "account"
              )}
            >
              Account
            </button>

          </nav>
        </aside>
      )}

      {/* ==================================================
          PAGE CONTENT
      ================================================== */}

      <main className="mx-auto max-w-[1440px] px-4 py-6 md:px-6 md:py-10">
        {renderPage()}
      </main>

      {/* ==================================================
          PRODUCT MODAL
      ================================================== */}

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          wishlisted={wishlist.includes(
            selectedProduct._id
          )}
          onClose={() =>
            setSelectedProduct(null)
          }
          onWishlist={toggleWishlist}
          onAddToCart={addToCart}
          onBuyNow={buyNow}
        />
      )}

    </div>
  );
}