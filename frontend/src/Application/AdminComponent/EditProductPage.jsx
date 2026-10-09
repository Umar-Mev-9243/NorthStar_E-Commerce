import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import MediaDropzone from "./AddProductPage/components/MediaDropzone.jsx";
import TagInput from "./AddProductPage/components/TagInput.jsx";
import {
  NumberInput,
  SelectInput,
  TextArea,
  TextInput,
} from "./AddProductPage/components/FormField.jsx";
import { SidebarCard, Toggle } from "./AddProductPage/components/SidebarCard.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";

const CATEGORY_OPTIONS = [
  { value: "electronics", label: "Electronics" },
  { value: "fashion", label: "Fashion" },
  { value: "home", label: "Home & Living" },
  { value: "beauty", label: "Beauty" },
  { value: "sports", label: "Sports & Fitness" },
  { value: "books", label: "Books" },
];

const BRAND_OPTIONS = [
  { value: "northstar", label: "Northstar" },
  { value: "acme", label: "Acme" },
  { value: "nova", label: "Nova" },
  { value: "orbit", label: "Orbit" },
];

function ChevronDownIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        d="m6 9 6 6 6-6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SaveIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M5 4h11l3 3v13H5z" strokeLinejoin="round" />
      <path d="M8 4v6h7V4M8 20v-6h8v6" strokeLinejoin="round" />
    </svg>
  );
}

function SectionCard({ title, description, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-900/[0.02]">
      <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
        <h2 className="text-sm font-bold text-slate-900">{title}</h2>

        {description && (
          <p className="mt-1 text-xs leading-5 text-slate-500">
            {description}
          </p>
        )}
      </div>

      <div className="space-y-5 p-5 sm:p-6">{children}</div>
    </section>
  );
}

export default function EditProduct() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();

  const { UpdateProduct } = useAuth();
  const { showToast } = useToast();

  // Product sent from Products page
  const product = location.state?.product;

  const [form, setForm] = useState({
    name: "",
    sku: "",
    description: "",
    price: "",
    compareAtPrice: "",
    cost: "",
    stockQuantity: "",
    lowStockThreshold: "5",
    status: "active",
    category: "",
    brand: "",
    featured: false,
  });

  const [tags, setTags] = useState([]);
  const [image, setImage] = useState(null);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load clicked product into form
  useEffect(() => {
    if (!product) return;

    setForm({
      name: product.name || "",
      sku: product.sku || "",
      description: product.description || "",
      price: product.price ?? "",
      compareAtPrice: product.discountPrice ?? "",
      cost: product.cost ?? "",
      stockQuantity: product.stock ?? "",
      lowStockThreshold: product.lowStockThreshold ?? 5,
      status: product.status || "active",
      category: product.category || "",
      brand: product.brand || "",
      featured: Boolean(product.featured),
    });

    setTags(Array.isArray(product.tags) ? product.tags : []);
  }, [product]);

  const isDraft = form.status === "draft";

  const currencyPreview = useMemo(() => {
    if (!form.price) return "₹0.00";

    const amount = Number(form.price);

    return Number.isFinite(amount)
      ? `₹${amount.toFixed(2)}`
      : "₹0.00";
  }, [form.price]);

  const updateField = (key, value) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));

    setErrors((current) => ({
      ...current,
      [key]: "",
    }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.name.trim()) {
      nextErrors.name = "Product name is required.";
    }

    if (!form.sku.trim()) {
      nextErrors.sku = "SKU is required.";
    }

    if (!form.price || Number(form.price) < 0) {
      nextErrors.price = "Enter a valid price.";
    }

    if (!form.category) {
      nextErrors.category = "Select a category.";
    }

    if (!isDraft && form.stockQuantity === "") {
      nextErrors.stockQuantity = "Enter the available stock.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const buildPayload = () => {
    const formData = new FormData();

    Object.entries(form).forEach(([key, value]) => {
      formData.append(key, value);
    });

    formData.append("tags", JSON.stringify(tags));

    // Only send a new image when user selected one
    if (image) {
      formData.append("image", image);
    }

    return formData;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validate()) return;

    try {
      setIsSubmitting(true);

      const payload = buildPayload();

      await UpdateProduct(id, payload);

      showToast(
        "Product updated successfully.",
        "success"
      );

      navigate("/dashboard", {
        state: {
          activeSection: "products",
        },
      });
    } catch (error) {
      console.error("Update product error:", error);

      showToast(
        error?.message || "Failed to update product.",
        "error"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const onCancel = () => {
    navigate("/dashboard", {
      state: {
        activeSection: "products",
      },
    });
  };

  // User reached page directly without clicking Edit
  if (!product) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f7f7f8]">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Product not found
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Open the product from the Products section to edit it.
          </p>

          <button
            onClick={onCancel}
            className="mt-5 rounded-xl bg-neutral-950 px-4 py-2.5 text-sm font-semibold text-white"
          >
            Back to products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f7f8] text-slate-900">
      <form onSubmit={handleSubmit}>
        {/* HEADER */}
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-[1480px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-950 sm:text-xl">
                Edit product
              </h1>

              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                Update product information, inventory and visibility.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onCancel}
                className="cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="cursor-pointer inline-flex items-center gap-2 rounded-xl bg-[#D32F45] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#D32F45]/20 transition hover:bg-[#bd283d] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <SaveIcon />
                {isSubmitting ? "Saving..." : "Save changes"}
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1480px] px-4 py-6 pb-28 sm:px-6 lg:px-8 lg:py-8">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px]">

            {/* LEFT */}
            <div className="space-y-6">

              <SectionCard
                title="Product information"
                description="Update the core details of this product."
              >
                <TextInput
                  id="product-name"
                  label="Product name"
                  required
                  value={form.name}
                  onChange={(event) =>
                    updateField("name", event.target.value)
                  }
                  error={errors.name}
                />

                <TextInput
                  id="sku"
                  label="SKU"
                  required
                  value={form.sku}
                  onChange={(event) =>
                    updateField(
                      "sku",
                      event.target.value.toUpperCase()
                    )
                  }
                  error={errors.sku}
                />

                <TextArea
                  id="description"
                  label="Description"
                  value={form.description}
                  onChange={(event) =>
                    updateField(
                      "description",
                      event.target.value
                    )
                  }
                />
              </SectionCard>

              {/* CURRENT IMAGE */}
              <SectionCard
                title="Product media"
                description="Keep the current image or upload a new one."
              >
                {product.imageUrl && (
                  <div>
                    <p className="mb-2 text-sm font-semibold text-slate-800">
                      Current image
                    </p>

                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="h-48 w-48 rounded-2xl border border-slate-200 object-cover"
                    />
                  </div>
                )}

                <MediaDropzone
                  className="cursor-pointer"
                  value={image}
                  onChange={setImage}
                />
              </SectionCard>

              {/* PRICING */}
              <SectionCard
                title="Pricing"
                description="Update selling price and costs."
              >
                <div className="grid gap-5 md:grid-cols-3">
                  <NumberInput
                    id="price"
                    label="Price"
                    required
                    prefix="₹"
                    value={form.price}
                    onChange={(event) =>
                      updateField("price", event.target.value)
                    }
                    error={errors.price}
                  />

                  <NumberInput
                    id="compare-price"
                    label="Compare-at price"
                    prefix="₹"
                    value={form.compareAtPrice}
                    onChange={(event) =>
                      updateField(
                        "compareAtPrice",
                        event.target.value
                      )
                    }
                  />

                  <NumberInput
                    id="cost"
                    label="Cost per item"
                    prefix="₹"
                    value={form.cost}
                    onChange={(event) =>
                      updateField("cost", event.target.value)
                    }
                  />
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3">
                  <p className="text-xs font-semibold text-slate-500">
                    Customer-facing price
                  </p>

                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {currencyPreview}
                  </p>
                </div>
              </SectionCard>

              {/* INVENTORY */}
              <SectionCard
                title="Inventory"
                description="Update available quantity and low-stock threshold."
              >
                <div className="grid gap-5 md:grid-cols-2">
                  <NumberInput
                    id="stock-quantity"
                    label="Stock quantity"
                    required={!isDraft}
                    value={form.stockQuantity}
                    onChange={(event) =>
                      updateField(
                        "stockQuantity",
                        event.target.value
                      )
                    }
                    error={errors.stockQuantity}
                  />

                  <NumberInput
                    id="low-stock-threshold"
                    label="Low-stock threshold"
                    value={form.lowStockThreshold}
                    onChange={(event) =>
                      updateField(
                        "lowStockThreshold",
                        event.target.value
                      )
                    }
                  />
                </div>
              </SectionCard>
            </div>

            {/* RIGHT */}
            <aside className="space-y-6">

              {/* STATUS */}
              <SidebarCard
                title="Status"
                description="Control whether customers can see this product."
              >
                <div className="relative">
                  <select
                    value={form.status}
                    onChange={(event) =>
                      updateField(
                        "status",
                        event.target.value
                      )
                    }
                    className="w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white px-3.5 py-3 pr-10 text-sm font-semibold text-slate-800 outline-none transition focus:border-[#D32F45] focus:ring-4 focus:ring-[#D32F45]/10"
                  >
                    <option value="active">
                      Active
                    </option>

                    <option value="draft">
                      Draft
                    </option>
                  </select>

                  <ChevronDownIcon />
                </div>

                <div className="mt-3 flex items-start gap-3 rounded-xl bg-slate-50 px-3.5 py-3">
                  <span
                    className={`mt-1 h-2 w-2 rounded-full ${
                      form.status === "active"
                        ? "bg-emerald-500"
                        : "bg-slate-400"
                    }`}
                  />

                  <p className="text-xs leading-5 text-slate-500">
                    {form.status === "active"
                      ? "This product is visible to customers."
                      : "This product stays hidden until activated."}
                  </p>
                </div>
              </SidebarCard>

              {/* ORGANIZATION */}
              <SidebarCard
                title="Organization"
                description="Update category, brand and tags."
              >
                <div className="space-y-5">

                  <div className="relative">
                    <SelectInput
                      id="category"
                      label="Category"
                      required
                      value={form.category}
                      onChange={(event) =>
                        updateField(
                          "category",
                          event.target.value
                        )
                      }
                      error={errors.category}
                    >
                      <option value="">
                        Select a category
                      </option>

                      {CATEGORY_OPTIONS.map((category) => (
                        <option
                          key={category.value}
                          value={category.value}
                        >
                          {category.label}
                        </option>
                      ))}
                    </SelectInput>

                    <ChevronDownIcon />
                  </div>

                  <div className="relative">
                    <SelectInput
                      id="brand"
                      label="Brand"
                      value={form.brand}
                      onChange={(event) =>
                        updateField(
                          "brand",
                          event.target.value
                        )
                      }
                    >
                      <option value="">
                        Select a brand
                      </option>

                      {BRAND_OPTIONS.map((brand) => (
                        <option
                          key={brand.value}
                          value={brand.value}
                        >
                          {brand.label}
                        </option>
                      ))}
                    </SelectInput>

                    <ChevronDownIcon />
                  </div>

                  <div>
                    <label
                      htmlFor="tags"
                      className="mb-2 block text-sm font-semibold text-slate-800"
                    >
                      Tags
                    </label>

                    <TagInput
                      tags={tags}
                      onChange={setTags}
                      id="tags"
                    />
                  </div>
                </div>
              </SidebarCard>

              {/* FEATURED */}
              <SidebarCard
                title="Featured product"
                description="Feature this item in curated sections."
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Show as featured
                    </p>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Highlight this product in curated sections.
                    </p>
                  </div>

                  <Toggle
                    className="cursor-pointer"
                    checked={form.featured}
                    onChange={(value) =>
                      updateField("featured", value)
                    }
                  />
                </div>
              </SidebarCard>
            </aside>
          </div>
        </main>
      </form>
    </div>
  );
}