import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { SectionHeader, Icon, Badge } from "./AdminDashboard";
import { useToast } from "../../context/ToastContext.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

const Products = ({ products = [] }) => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { DeleteProduct } = useAuth();
  const [deletingId, setDeletingId] = useState(null);
  const [deleteProduct, setDeleteProduct] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [stockStatus, setStockStatus] = useState("");
  const [sortBy, setSortBy] = useState("");


  const categories = useMemo(() => {
    return [...new Set(
      products?.map((product) => product.category)
        .filter(Boolean))];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const result = products.filter((product) => {
      const categoryMatch =
        !selectedCategory ||
        product.category === selectedCategory;

      const stockMatch =
        !stockStatus ||
        (stockStatus === "in-stock"
          ? Number(product.stock) > 0
          : Number(product.stock) === 0);

      return categoryMatch && stockMatch;
    });

    // Sorting
    switch (sortBy) {
      case "price-low-high":
        result.sort((a, b) => Number(a.price) - Number(b.price));
        break;

      case "price-high-low":
        result.sort((a, b) => Number(b.price) - Number(a.price));
        break;

      case "name-a-z":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;

      case "name-z-a":
        result.sort((a, b) => b.name.localeCompare(a.name));
        break;

      case "stock-low-high":
        result.sort((a, b) => Number(a.stock) - Number(b.stock));
        break;

      case "stock-high-low":
        result.sort((a, b) => Number(b.stock) - Number(a.stock));
        break;
    }

    return result;
  }, [products, selectedCategory, stockStatus, sortBy]);

  const HandleDelete = async (productId) => {
    try {
      setDeletingId(productId);
      const response = await DeleteProduct(productId);
      showToast(response?.message || "Product deleted successfully", "success");
      setDeleteProduct(null);
    } catch (error) {
      showToast(error?.message || "Failed to delete product", "error");
    }
  };

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,.035)] md:p-6">
      <SectionHeader
        title="Products"
        description="Manage inventory, pricing and catalog visibility"
        action={
          <button
            onClick={() => navigate("/addproduct")}
            className="cursor-pointer inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800"
          >
            <Icon name="plus" size={16} />
            Add product
          </button>
        }
      />

      <div className="mt-5 flex flex-wrap gap-3">

        <div className="relative">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="appearance-none cursor-pointer rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 outline-none transition hover:bg-neutral-50"
          >
            <option value="">Category</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
            ▾
          </span>
        </div>

        {/* Stock Status */}
        <div className="relative">
          <select
            value={stockStatus}
            onChange={(e) => setStockStatus(e.target.value)}
            className="appearance-none cursor-pointer rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 outline-none transition hover:bg-neutral-50"
          >
            <option value="">Stock Status</option>
            <option value="in-stock">In Stock</option>
            <option value="out-of-stock">Out of Stock</option>
          </select>
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
            ▾
          </span>
        </div>

        {/* Sort */}
        <div className="relative">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="appearance-none cursor-pointer rounded-xl border border-neutral-200 bg-white px-4 py-2.5 pr-10 text-sm font-medium text-neutral-700 outline-none transition hover:bg-neutral-50"
          >
            <option value="">Sort By</option>

            <option value="price-low-high">
              Price: Low to High
            </option>

            <option value="price-high-low">
              Price: High to Low
            </option>

            <option value="name-a-z">
              Name: A to Z
            </option>

            <option value="name-z-a">
              Name: Z to A
            </option>

            <option value="stock-low-high">
              Stock: Low to High
            </option>

            <option value="stock-high-low">
              Stock: High to Low
            </option>
          </select>

          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
            ▾
          </span>
        </div>

      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-neutral-200">
        <div className="max-h-[65vh] overflow-auto scrollbar-thin">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="sticky top-0 z-10 border-b border-neutral-200 bg-neutral-50">
              <tr>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Product
                </th>

                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  SKU
                </th>

                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Category
                </th>

                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Price
                </th>

                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Stock
                </th>

                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Status
                </th>

                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-neutral-100">
              {filteredProducts.length > 0 ? (
                filteredProducts?.map((product) => (
                  <tr
                    key={product._id}
                    className="transition hover:bg-neutral-50"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex min-w-0 items-center gap-3">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="size-11 shrink-0 rounded-xl border border-neutral-200 object-cover"
                          />
                        ) : (
                          <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-neutral-100 text-xs font-semibold text-neutral-400">
                            N/A
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="truncate font-medium text-neutral-900">
                            {product.name}
                          </p>

                          <p className="truncate text-xs text-neutral-400">
                            {product.brand || "No brand"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-neutral-500">
                      {product.sku}
                    </td>

                    <td className="px-4 py-3.5 text-neutral-600">
                      {product.category}
                    </td>

                    <td className="px-4 py-3.5 font-medium text-neutral-900">
                      Rs.{Number(product.price || 0).toLocaleString("en-IN")}
                    </td>

                    <td
                      className={`px-4 py-3.5 font-medium ${product.stock <= product.lowStockThreshold
                        ? "text-red-600"
                        : "text-neutral-800"
                        }`}
                    >
                      {product.stock}
                    </td>

                    <td className="px-4 py-3.5">
                      {product.status === "draft" ? (
                        <Badge tone="warning">Draft</Badge>
                      ) : (
                        <Badge tone="success">Active</Badge>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/edit-product/${product._id}`, {
                              state: { product },
                            })
                          }
                          className="cursor-pointer rounded-lg border border-neutral-200 px-3 py-2 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteProduct(product)}
                          disabled={deletingId === product._id}
                          className="cursor-pointer rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingId === product._id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="7"
                    className="px-4 py-12 text-center text-sm text-neutral-400"
                  >
                    No products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {deleteProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-2xl">

            {/* Icon */}
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  d="M12 9v4"
                  strokeLinecap="round"
                />
                <path
                  d="M12 17h.01"
                  strokeLinecap="round"
                />
                <path
                  d="M10.3 3.9 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Heading */}
            <h2 className="text-lg font-semibold text-neutral-900">
              Delete product?
            </h2>

            {/* Description */}
            <p className="mt-2 text-sm leading-6 text-neutral-500">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-neutral-800">
                "{deleteProduct.name}"
              </span>
              ? This action cannot be undone.
            </p>

            {/* Buttons */}
            <div className="mt-6 flex justify-end gap-3">

              <button
                type="button"
                onClick={() => setDeleteProduct(null)}
                disabled={deletingId === deleteProduct._id}
                className="cursor-pointer rounded-xl border border-neutral-200 px-4 py-2.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => HandleDelete(deleteProduct._id)}
                disabled={deletingId === deleteProduct._id}
                className="cursor-pointer rounded-xl bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deletingId === deleteProduct._id
                  ? "Deleting..."
                  : "Delete product"}
              </button>

            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Products;