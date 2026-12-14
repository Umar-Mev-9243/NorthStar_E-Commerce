import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  ArrowDownWideNarrow,
  Boxes,
  CheckCircle2,
  ChevronDown,
  CircleDollarSign,
  FilterX,
  Package,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { useNavigate } from "react-router";
import { useToast } from "../../context/ToastContextValue.js";
import { useAuth } from "../../context/AuthContextValue.js";

const EMPTY_PRODUCTS = [];

const currency = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const getStockState = (product) => {
  const stock = Number(product?.stock || 0);
  const threshold = Number(product?.lowStockThreshold ?? 5);

  if (stock <= 0) return { label: "Out of stock", tone: "danger" };
  if (stock <= threshold) return { label: "Low stock", tone: "warning" };
  return { label: "In stock", tone: "success" };
};

function MetricCard({ icon: Icon, label, value, detail, accent = false }) {
  return (
    <motion.article
      className={`ns-management-metric${accent ? " is-accent" : ""}`}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.18 }}
    >
      <div className="ns-management-metric-top">
        <span className="ns-management-metric-label">{label}</span>
        <span className="ns-management-metric-icon"><Icon size={18} /></span>
      </div>
      <strong className="ns-management-metric-value">{value}</strong>
      <span className="ns-management-metric-detail">{detail}</span>
    </motion.article>
  );
}

function ProductStatus({ status }) {
  const isDraft = status === "draft";
  return (
    <span className={`ns-management-chip ${isDraft ? "is-neutral" : "is-success"}`}>
      <span className="ns-management-chip-dot" />
      {isDraft ? "Draft" : "Active"}
    </span>
  );
}

function StockStatus({ product }) {
  const stockState = getStockState(product);
  return (
    <span className={`ns-management-chip is-${stockState.tone}`}>
      <span className="ns-management-chip-dot" />
      {stockState.label}
    </span>
  );
}

function DeleteProductDialog({ product, busy, onCancel, onConfirm }) {
  return (
    <AnimatePresence>
      {product && (
        <motion.div
          className="ns-management-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !busy) onCancel();
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
        >
          <motion.section
            className="ns-management-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ns-delete-product-title"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            <div className="ns-management-modal-icon is-danger">
              <AlertTriangle size={21} />
            </div>
            <button
              type="button"
              className="ns-management-modal-close"
              onClick={onCancel}
              disabled={busy}
              aria-label="Close confirmation"
            >
              <X size={18} />
            </button>
            <p className="ns-management-eyebrow">PRODUCT ACTION</p>
            <h2 id="ns-delete-product-title">Delete this product?</h2>
            <p className="ns-management-modal-copy">
              You are about to delete <strong>{product.name}</strong>. This action cannot be undone.
            </p>
            <div className="ns-management-modal-actions">
              <button type="button" className="ns-management-button is-secondary" onClick={onCancel} disabled={busy}>
                Keep product
              </button>
              <button type="button" className="ns-management-button is-danger" onClick={onConfirm} disabled={busy}>
                <Trash2 size={16} />
                {busy ? "Deleting…" : "Delete product"}
              </button>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function Products({ products, onProductDeleted }) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { DeleteProduct } = useAuth();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [stockStatus, setStockStatus] = useState("");
  const [sortBy, setSortBy] = useState("name-a-z");
  const [deletingId, setDeletingId] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);

  const safeProducts = Array.isArray(products) ? products : EMPTY_PRODUCTS;

  const categories = useMemo(
    () => [...new Set(safeProducts.map((product) => product?.category).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [safeProducts]
  );

  const metrics = useMemo(() => {
    const lowStock = safeProducts.filter((product) => {
      const stock = Number(product?.stock || 0);
      const threshold = Number(product?.lowStockThreshold ?? 5);
      return stock > 0 && stock <= threshold;
    }).length;
    const outOfStock = safeProducts.filter((product) => Number(product?.stock || 0) <= 0).length;
    const inventoryValue = safeProducts.reduce(
      (sum, product) => sum + Number(product?.price || 0) * Number(product?.stock || 0),
      0
    );

    return {
      total: safeProducts.length,
      lowStock,
      outOfStock,
      inventoryValue,
    };
  }, [safeProducts]);

  const filteredProducts = useMemo(() => {
    const search = searchQuery.trim().toLowerCase();
    const result = safeProducts.filter((product) => {
      const matchesSearch = !search || [
        product?.name,
        product?.brand,
        product?.sku,
        product?.category,
      ].some((value) => String(value || "").toLowerCase().includes(search));

      const stock = Number(product?.stock || 0);
      const threshold = Number(product?.lowStockThreshold ?? 5);
      const matchesCategory = !selectedCategory || product?.category === selectedCategory;
      const matchesStock = !stockStatus || (
        stockStatus === "in-stock" ? stock > 0 && stock > threshold :
        stockStatus === "low-stock" ? stock > 0 && stock <= threshold :
        stockStatus === "out-of-stock" ? stock <= 0 : true
      );

      return matchesSearch && matchesCategory && matchesStock;
    });

    result.sort((a, b) => {
      switch (sortBy) {
        case "price-low-high": return Number(a?.price || 0) - Number(b?.price || 0);
        case "price-high-low": return Number(b?.price || 0) - Number(a?.price || 0);
        case "name-z-a": return String(b?.name || "").localeCompare(String(a?.name || ""));
        case "stock-low-high": return Number(a?.stock || 0) - Number(b?.stock || 0);
        case "stock-high-low": return Number(b?.stock || 0) - Number(a?.stock || 0);
        case "name-a-z":
        default: return String(a?.name || "").localeCompare(String(b?.name || ""));
      }
    });

    return result;
  }, [safeProducts, searchQuery, selectedCategory, stockStatus, sortBy]);

  useEffect(() => {
    if (!productToDelete || deletingId) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setProductToDelete(null);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [productToDelete, deletingId]);

  const hasFilters = Boolean(searchQuery || selectedCategory || stockStatus);

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("");
    setStockStatus("");
    setSortBy("name-a-z");
  };

  const handleDeleteProduct = async () => {
    if (!productToDelete) return;

    const productId = productToDelete._id;
    try {
      setDeletingId(productId);
      const response = await DeleteProduct(productId);
      onProductDeleted?.(productId);
      setProductToDelete(null);
      showToast(response?.message || "Product deleted successfully.", "success");
    } catch (error) {
      showToast(error?.message || "Failed to delete product.", "error");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="ns-management ns-products-page">
      <header className="ns-management-heading">
        <div>
          <p className="ns-management-eyebrow"><Package size={13} /> CATALOG MANAGEMENT</p>
          <h2>Products</h2>
          <p className="ns-management-description">Manage your catalog, pricing and stock health from one place.</p>
        </div>
        <button type="button" className="ns-management-button is-primary" onClick={() => navigate("/addproduct")}>
          <Plus size={17} /> Add product
        </button>
      </header>

      <div className="ns-management-metrics-grid">
        <MetricCard icon={Boxes} label="Total products" value={metrics.total.toLocaleString("en-IN")} detail="Products in your catalog" />
        <MetricCard icon={CheckCircle2} label="Low stock" value={metrics.lowStock.toLocaleString("en-IN")} detail="At or below their stock threshold" accent={metrics.lowStock > 0} />
        <MetricCard icon={AlertTriangle} label="Out of stock" value={metrics.outOfStock.toLocaleString("en-IN")} detail="Products needing replenishment" accent={metrics.outOfStock > 0} />
        <MetricCard icon={CircleDollarSign} label="Inventory value" value={currency(metrics.inventoryValue)} detail="Current stock × listed price" />
      </div>

      <section className="ns-management-panel">
        <div className="ns-management-panel-heading">
          <div>
            <h3>Product catalog</h3>
            <p>Search, filter and update the products available in your store.</p>
          </div>
          <span className="ns-management-count">{filteredProducts.length} of {safeProducts.length} products</span>
        </div>

        <div className="ns-management-toolbar">
          <label className="ns-management-search" htmlFor="ns-product-search">
            <Search size={17} aria-hidden="true" />
            <input
              id="ns-product-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search name, SKU, brand…"
            />
            {searchQuery && (
              <button type="button" className="ns-management-clear-search" onClick={() => setSearchQuery("")} aria-label="Clear product search">
                <X size={15} />
              </button>
            )}
          </label>

          <label className="ns-management-select-wrap">
            <SlidersHorizontal size={15} aria-hidden="true" />
            <select value={selectedCategory} onChange={(event) => setSelectedCategory(event.target.value)} aria-label="Filter by category">
              <option value="">All categories</option>
              {categories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </label>

          <label className="ns-management-select-wrap">
            <FilterX size={15} aria-hidden="true" />
            <select value={stockStatus} onChange={(event) => setStockStatus(event.target.value)} aria-label="Filter by stock status">
              <option value="">All stock</option>
              <option value="in-stock">In stock</option>
              <option value="low-stock">Low stock</option>
              <option value="out-of-stock">Out of stock</option>
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </label>

          <label className="ns-management-select-wrap ns-management-sort">
            <ArrowDownWideNarrow size={15} aria-hidden="true" />
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Sort products">
              <option value="name-a-z">Name: A to Z</option>
              <option value="name-z-a">Name: Z to A</option>
              <option value="price-low-high">Price: Low to high</option>
              <option value="price-high-low">Price: High to low</option>
              <option value="stock-low-high">Stock: Low to high</option>
              <option value="stock-high-low">Stock: High to low</option>
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </label>

          {hasFilters && (
            <button type="button" className="ns-management-text-button" onClick={clearFilters}>Clear filters</button>
          )}
        </div>

        <div className="ns-management-table-wrap ns-scrollbar">
          <table className="ns-management-table ns-products-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Visibility</th>
                <th className="is-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {filteredProducts.map((product) => {
                  const stock = Number(product?.stock || 0);
                  return (
                    <motion.tr key={product._id} layout initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.16 }}>
                      <td>
                        <div className="ns-product-identity">
                          {product?.imageUrl ? (
                            <img className="ns-product-thumb" src={product.imageUrl} alt={product?.name || "Product"} loading="lazy" />
                          ) : (
                            <span className="ns-product-thumb is-placeholder"><Package size={19} /></span>
                          )}
                          <span className="ns-product-copy">
                            <strong title={product?.name}>{product?.name || "Untitled product"}</strong>
                            <small>{product?.brand || "No brand listed"}</small>
                          </span>
                        </div>
                      </td>
                      <td><span className="ns-management-mono">{product?.sku || "—"}</span></td>
                      <td><span className="ns-management-secondary">{product?.category || "Uncategorized"}</span></td>
                      <td><strong className="ns-management-primary-copy">{currency(product?.price)}</strong></td>
                      <td>
                        <div className="ns-product-stock-cell">
                          <strong className={stock <= Number(product?.lowStockThreshold ?? 5) ? "is-stock-low" : ""}>{stock.toLocaleString("en-IN")}</strong>
                          <StockStatus product={product} />
                        </div>
                      </td>
                      <td><ProductStatus status={product?.status} /></td>
                      <td>
                        <div className="ns-management-row-actions">
                          <button
                            type="button"
                            className="ns-management-icon-action"
                            onClick={() => navigate(`/edit-product/${product._id}`, { state: { product } })}
                            aria-label={`Edit ${product?.name || "product"}`}
                            title="Edit product"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            className="ns-management-icon-action is-danger"
                            onClick={() => setProductToDelete(product)}
                            disabled={deletingId === product._id}
                            aria-label={`Delete ${product?.name || "product"}`}
                            title="Delete product"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    <div className="ns-management-empty">
                      <span className="ns-management-empty-icon"><Package size={23} /></span>
                      <strong>{safeProducts.length === 0 ? "Your catalog is empty" : "No products match these filters"}</strong>
                      <p>{safeProducts.length === 0 ? "Add your first product to start building your catalog." : "Try another search term or clear the active filters."}</p>
                      {safeProducts.length === 0 ? (
                        <button type="button" className="ns-management-button is-primary" onClick={() => navigate("/addproduct")}><Plus size={16} /> Add your first product</button>
                      ) : (
                        <button type="button" className="ns-management-button is-secondary" onClick={clearFilters}>Clear filters</button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <DeleteProductDialog
        product={productToDelete}
        busy={Boolean(productToDelete && deletingId === productToDelete._id)}
        onCancel={() => setProductToDelete(null)}
        onConfirm={handleDeleteProduct}
      />
    </section>
  );
}
