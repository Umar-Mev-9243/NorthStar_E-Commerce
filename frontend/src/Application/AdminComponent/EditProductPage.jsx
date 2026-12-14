import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { motion } from "motion/react";
import {
  ArrowLeft,
  CheckCircle2,
  CircleDollarSign,
  ClipboardList,
  ImagePlus,
  LoaderCircle,
  PackageCheck,
  Save,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";

import AdminLayout from "./layout/AdminLayout.jsx";
import MediaDropzone from "./AddProductPage/add-product-components/ProductMediaDropzone.jsx";
import TagInput from "./AddProductPage/add-product-components/ProductTagInput.jsx";
import {
  NumberInput,
  SelectInput,
  TextArea,
  TextInput,
} from "./AddProductPage/add-product-components/ProductFormField.jsx";
import {
  SidebarCard,
  Toggle,
} from "./AddProductPage/add-product-components/ProductSidebarCard.jsx";
import { useAuth } from "../../context/AuthContextValue.js";
import { useToast } from "../../context/ToastContextValue.js";
import "../styles/admin-product-form.css";
import "../styles/admin-edit-product.css";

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

const EDIT_PRODUCT_CACHE_PREFIX = "northstar:edit-product:";

const EMPTY_FORM = {
  name: "",
  sku: "",
  barcode: "",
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
};

function toInputValue(value) {
  return value === null || value === undefined ? "" : String(value);
}

function getProductForm(product) {
  if (!product) return EMPTY_FORM;

  return {
    name: product.name || "",
    sku: product.sku || "",
    barcode: product.barcode || "",
    description: product.description || "",
    price: toInputValue(product.price),
    compareAtPrice: toInputValue(product.discountPrice ?? product.compareAtPrice),
    cost: toInputValue(product.cost),
    stockQuantity: toInputValue(product.stock ?? product.stockQuantity),
    lowStockThreshold: toInputValue(product.lowStockThreshold ?? 5),
    status: product.status === "draft" ? "draft" : "active",
    category: product.category || "",
    brand: product.brand || "",
    featured: product.featured === true || product.featured === "true" || product.featured === 1,
  };
}

function getProductTags(value) {
  if (Array.isArray(value)) return value.filter((tag) => typeof tag === "string");
  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed.filter((tag) => typeof tag === "string") : [];
    } catch {
      return [];
    }
  }
  return [];
}

function readCachedProduct(productId) {
  try {
    const raw = sessionStorage.getItem(`${EDIT_PRODUCT_CACHE_PREFIX}${productId}`);
    if (!raw) return null;
    const cached = JSON.parse(raw);
    return cached && String(cached._id) === String(productId) ? cached : null;
  } catch {
    return null;
  }
}

function cacheProduct(productId, product) {
  try {
    sessionStorage.setItem(`${EDIT_PRODUCT_CACHE_PREFIX}${productId}`, JSON.stringify(product));
  } catch {
    // Editing remains available when session storage is disabled or full.
  }
}

function clearCachedProduct(productId) {
  try {
    sessionStorage.removeItem(`${EDIT_PRODUCT_CACHE_PREFIX}${productId}`);
  } catch {
    // Navigation and saving should not fail because cache cleanup failed.
  }
}

function SectionHeading({ icon: Icon, title, description, step }) {
  return (
    <div className="ns-product-section-heading">
      <span className="ns-product-section-icon" aria-hidden="true">
        <Icon size={17} strokeWidth={1.8} />
      </span>
      <div className="ns-product-section-copy">
        <div className="ns-product-section-title-row">
          <h3>{title}</h3>
          {step && <span className="ns-product-section-step">{step}</span>}
        </div>
        {description && <p>{description}</p>}
      </div>
    </div>
  );
}

function ProductSection({ icon, title, description, step, children }) {
  return (
    <motion.section
      className="ns-product-panel"
      initial={{ opacity: 0, y: 9 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.2, 0.7, 0.2, 1] }}
    >
      <div className="ns-product-panel-heading">
        <SectionHeading icon={icon} title={title} description={description} step={step} />
      </div>
      <div className="ns-product-panel-body">{children}</div>
    </motion.section>
  );
}

function formatCurrency(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "₹0.00";
  return amount.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function EditProduct() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const { user, getAllProducts, UpdateProduct } = useAuth();
  const { showToast } = useToast();

  const [seedProduct] = useState(() => {
    const routeProduct = location.state?.product;
    if (routeProduct && String(routeProduct._id) === String(id)) return routeProduct;
    return readCachedProduct(id);
  });
  const getAllProductsRef = useRef(getAllProducts);

  const [product, setProduct] = useState(seedProduct);
  const [form, setForm] = useState(() => getProductForm(seedProduct));
  const [tags, setTags] = useState(() => getProductTags(seedProduct?.tags));
  const [image, setImage] = useState(null);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(!seedProduct);
  const [loadError, setLoadError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [query, setQuery] = useState("");
  const [hasChanges, setHasChanges] = useState(false);
  const hasChangesRef = useRef(false);

  const navigateToAdminSection = useCallback((section) => {
    if (hasChangesRef.current) {
      const shouldLeave = window.confirm("You have unsaved product changes. Leave this page and discard them?");
      if (!shouldLeave) return;
    }
    navigate("/admin", { state: { activeSection: section } });
  }, [navigate]);

  const applyProduct = useCallback((nextProduct) => {
    setProduct(nextProduct);
    setForm(getProductForm(nextProduct));
    setTags(getProductTags(nextProduct?.tags));
    setImage(null);
    setErrors({});
    hasChangesRef.current = false;
    setHasChanges(false);
  }, []);

  useEffect(() => {
    getAllProductsRef.current = getAllProducts;
  }, [getAllProducts]);

  useEffect(() => {
    let isCurrent = true;
    if (seedProduct && String(seedProduct._id) === String(id)) {
      cacheProduct(id, seedProduct);
    }

    const loadProduct = async () => {
      try {
        const products = await getAllProductsRef.current();
        if (!isCurrent) return;

        const found = Array.isArray(products)
          ? products.find((item) => String(item?._id) === String(id))
          : null;

        if (!found) {
          if (!seedProduct || String(seedProduct._id) !== String(id)) {
            setProduct(null);
            setLoadError("We couldn't find this product in the products returned by your store.");
          }
          return;
        }

        cacheProduct(id, found);
        if (!hasChangesRef.current) applyProduct(found);
      } catch (error) {
        if (!isCurrent) return;
        if (!seedProduct || String(seedProduct._id) !== String(id)) {
          setProduct(null);
          setLoadError(error?.message || "Unable to load this product. Please try again.");
        }
      } finally {
        if (isCurrent && (!seedProduct || String(seedProduct._id) !== String(id))) {
          setIsLoading(false);
        }
      }
    };

    loadProduct();

    return () => {
      isCurrent = false;
    };
  }, [id, applyProduct, seedProduct]);

  useEffect(() => {
    const handleBeforeUnload = (event) => {
      if (!hasChangesRef.current) return;
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

  const updateField = useCallback((key, value) => {
    hasChangesRef.current = true;
    setHasChanges(true);
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  }, []);

  const handleTagsChange = useCallback((nextTags) => {
    hasChangesRef.current = true;
    setHasChanges(true);
    setTags(nextTags);
  }, []);

  const handleImageChange = useCallback((nextImage) => {
    hasChangesRef.current = true;
    setHasChanges(true);
    setImage(nextImage);
  }, []);

  const validate = () => {
    const nextErrors = {};
    const price = Number(form.price);
    const compareAtPrice = form.compareAtPrice === "" ? null : Number(form.compareAtPrice);
    const cost = form.cost === "" ? null : Number(form.cost);
    const stock = form.stockQuantity === "" ? null : Number(form.stockQuantity);
    const threshold = form.lowStockThreshold === "" ? null : Number(form.lowStockThreshold);

    if (!form.name.trim()) nextErrors.name = "Product name is required.";
    if (!form.sku.trim()) nextErrors.sku = "SKU is required.";
    if (form.price === "" || !Number.isFinite(price) || price < 0) {
      nextErrors.price = "Enter a valid price greater than or equal to zero.";
    }
    if (compareAtPrice !== null && (!Number.isFinite(compareAtPrice) || compareAtPrice < 0)) {
      nextErrors.compareAtPrice = "Enter a valid compare-at price.";
    }
    if (cost !== null && (!Number.isFinite(cost) || cost < 0)) {
      nextErrors.cost = "Enter a valid item cost.";
    }
    if (!form.category) nextErrors.category = "Select a category.";

    if (form.status !== "draft" && stock === null) {
      nextErrors.stockQuantity = "Enter the available stock.";
    } else if (stock !== null && (!Number.isInteger(stock) || stock < 0)) {
      nextErrors.stockQuantity = "Stock must be a whole number of zero or more.";
    }

    if (threshold !== null && (!Number.isInteger(threshold) || threshold < 0)) {
      nextErrors.lowStockThreshold = "Use a whole number of zero or more.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const buildPayload = () => {
    const payload = new FormData();
    const fields = {
      ...form,
      featured: String(Boolean(form.featured)),
    };

    Object.entries(fields).forEach(([key, value]) => {
      payload.append(key, value ?? "");
    });
    payload.append("tags", JSON.stringify(tags));

    // Omitting image keeps the current remote image; only a newly selected file is uploaded.
    if (image) payload.append("image", image);

    return payload;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting || !product) return;

    if (!validate()) {
      showToast("Please review the highlighted product fields.", "error");
      return;
    }

    if (!hasChanges && !image) {
      showToast("There are no changes to save.", "info");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await UpdateProduct(id, buildPayload());
      showToast(response?.message || "Product updated successfully.", "success");
      clearCachedProduct(id);
      hasChangesRef.current = false;
      setHasChanges(false);
      navigateToAdminSection("products");
    } catch (error) {
      showToast(error?.message || "Failed to update product. Please try again.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigateToAdminSection("products");
  };

  const currencyPreview = useMemo(() => formatCurrency(form.price), [form.price]);
  const stockPreview = form.stockQuantity === ""
    ? "Stock not set"
    : `${Number(form.stockQuantity).toLocaleString("en-IN")} in stock`;
  const imageUrl = product?.imageUrl || "";
  const shouldShowLoading = isLoading || (product && String(product._id) !== String(id) && !loadError);
  const statusLabel = form.status === "draft" ? "Draft" : "Active";
  const categoryLabel = CATEGORY_OPTIONS.find((item) => item.value === form.category)?.label || form.category || "Category not selected";
  const brandLabel = BRAND_OPTIONS.find((item) => item.value === form.brand)?.label || form.brand || "Brand not selected";

  return (
    <AdminLayout
      user={user}
      activeKey="products"
      pageTitle="Edit product"
      query={query}
      onQueryChange={setQuery}
      onNavigate={navigateToAdminSection}
    >
      <div className="ns-add-product ns-edit-product">
        {shouldShowLoading ? (
          <div className="ns-edit-state-card" role="status" aria-live="polite">
            <LoaderCircle className="ns-edit-state-spinner" size={25} />
            <strong>Loading product details</strong>
            <p>Retrieving the latest product information from your store.</p>
          </div>
        ) : loadError || !product ? (
          <div className="ns-edit-state-card" role="alert">
            <PackageCheck size={28} />
            <strong>Product unavailable</strong>
            <p>{loadError || "This product could not be found."}</p>
            <button
              type="button"
              className="ns-product-button ns-product-button--primary"
              onClick={() => navigateToAdminSection("products")}
            >
              <ArrowLeft size={15} /> Back to products
            </button>
          </div>
        ) : (
          <>
            <div className="ns-product-page-heading">
              <div className="ns-product-page-heading-copy">
                <button className="ns-product-back-link" type="button" onClick={handleCancel}>
                  <ArrowLeft size={14} />
                  Back to products
                </button>
                <span className="ns-product-eyebrow"><PackageCheck size={13} /> PRODUCT CATALOG / EDIT ITEM</span>
                <h2>Edit product</h2>
                <p>Update product details, media, pricing and inventory for your North Star store.</p>
              </div>
              <div className="ns-product-heading-status">
                <span className={`ns-product-status-dot ${form.status === "active" ? "is-active" : "is-draft"}`} />
                {statusLabel} listing
              </div>
            </div>

            <form className="ns-product-form" onSubmit={handleSubmit} noValidate>
              <div className="ns-product-form-grid">
                <div className="ns-product-main-column">
                  <ProductSection
                    icon={ClipboardList}
                    title="Product information"
                    description="Review and update the details customers use to identify this item."
                    step="01"
                  >
                    <div className="ns-product-field-grid">
                      <div className="ns-product-field-span-2">
                        <TextInput
                          id="edit-product-name"
                          label="Product name"
                          required
                          value={form.name}
                          maxLength={120}
                          autoComplete="off"
                          onChange={(event) => updateField("name", event.target.value)}
                          error={errors.name}
                        />
                      </div>
                      <TextInput
                        id="edit-product-sku"
                        label="SKU"
                        required
                        hint="Unique identifier"
                        value={form.sku}
                        maxLength={48}
                        autoComplete="off"
                        onChange={(event) => updateField("sku", event.target.value.toUpperCase())}
                        error={errors.sku}
                      />
                      <TextInput
                        id="edit-product-barcode"
                        label="Barcode"
                        hint="Optional"
                        value={form.barcode}
                        maxLength={64}
                        inputMode="numeric"
                        onChange={(event) => updateField("barcode", event.target.value)}
                      />
                      <div className="ns-product-field-span-2">
                        <TextArea
                          id="edit-product-description"
                          label="Description"
                          hint="Customer-friendly copy"
                          value={form.description}
                          maxLength={3000}
                          onChange={(event) => updateField("description", event.target.value)}
                        />
                        <div className="ns-product-character-count">{form.description.length}/3000 characters</div>
                      </div>
                    </div>
                  </ProductSection>

                  <ProductSection
                    icon={ImagePlus}
                    title="Product media"
                    description="Keep the current image or upload a replacement. PNG, JPG and WEBP files up to 5 MB are supported."
                    step="02"
                  >
                    {imageUrl && (
                      <div className="ns-edit-current-image">
                        <div className="ns-edit-current-image-preview">
                          <img src={imageUrl} alt={`Current image of ${product.name || "product"}`} />
                        </div>
                        <div className="ns-edit-current-image-copy">
                          <strong>Current product image</strong>
                          <span>This image stays in place unless you upload a replacement.</span>
                        </div>
                        <span className="ns-edit-current-image-status"><CheckCircle2 size={13} /> Saved</span>
                      </div>
                    )}
                    <MediaDropzone
                      value={image}
                      onChange={handleImageChange}
                      onError={(message) => showToast(message, "error")}
                    />
                    <p className="ns-product-inline-note">
                      <ShieldCheck size={14} />
                      {image ? "A new image will be sent with this update." : "No new image selected. Your current product image will be preserved."}
                    </p>
                  </ProductSection>

                  <ProductSection
                    icon={CircleDollarSign}
                    title="Pricing"
                    description="Review the selling price and optional reference costs."
                    step="03"
                  >
                    <div className="ns-product-field-grid ns-product-field-grid--three">
                      <NumberInput
                        id="edit-product-price"
                        label="Selling price"
                        required
                        prefix="₹"
                        step="0.01"
                        value={form.price}
                        onChange={(event) => updateField("price", event.target.value)}
                        error={errors.price}
                      />
                      <NumberInput
                        id="edit-product-compare-price"
                        label="Compare-at price"
                        hint="Optional"
                        prefix="₹"
                        step="0.01"
                        value={form.compareAtPrice}
                        onChange={(event) => updateField("compareAtPrice", event.target.value)}
                        error={errors.compareAtPrice}
                      />
                      <NumberInput
                        id="edit-product-cost"
                        label="Cost per item"
                        hint="Optional"
                        prefix="₹"
                        step="0.01"
                        value={form.cost}
                        onChange={(event) => updateField("cost", event.target.value)}
                        error={errors.cost}
                      />
                    </div>
                    <div className="ns-product-price-preview">
                      <div className="ns-product-price-preview-main">
                        <span>Customer-facing price</span>
                        <strong>{currencyPreview}</strong>
                        <small>Preview based on the current selling price.</small>
                      </div>
                      <span className="ns-product-currency-pill">INR · ₹</span>
                    </div>
                  </ProductSection>

                  <ProductSection
                    icon={Truck}
                    title="Inventory"
                    description="Update available quantity and the low-stock threshold."
                    step="04"
                  >
                    <div className="ns-product-field-grid ns-product-field-grid--two">
                      <NumberInput
                        id="edit-product-stock"
                        label="Stock quantity"
                        required={form.status !== "draft"}
                        hint={form.status === "draft" ? "Optional for drafts" : "Whole number"}
                        step="1"
                        value={form.stockQuantity}
                        onChange={(event) => updateField("stockQuantity", event.target.value)}
                        error={errors.stockQuantity}
                      />
                      <NumberInput
                        id="edit-product-low-stock"
                        label="Low-stock threshold"
                        hint="Whole number"
                        step="1"
                        value={form.lowStockThreshold}
                        onChange={(event) => updateField("lowStockThreshold", event.target.value)}
                        error={errors.lowStockThreshold}
                      />
                    </div>
                    <div className="ns-product-inline-note">
                      <Truck size={15} />
                      The threshold helps identify products that may need replenishment.
                    </div>
                  </ProductSection>
                </div>

                <aside className="ns-product-side-column">
                  <SidebarCard title="Publishing status" description="Control whether customers can see this product.">
                    <SelectInput
                      id="edit-product-status"
                      label="Listing status"
                      value={form.status}
                      onChange={(event) => updateField("status", event.target.value)}
                    >
                      <option value="active">Active</option>
                      <option value="draft">Draft</option>
                    </SelectInput>
                    <div className={`ns-product-status-message ${form.status === "active" ? "is-active" : "is-draft"}`}>
                      <span className="ns-product-status-dot" />
                      <p>{form.status === "active"
                        ? "This product is currently set to be visible to customers."
                        : "This product is marked as a draft and should remain unpublished, subject to your store's backend rules."}</p>
                    </div>
                  </SidebarCard>

                  <SidebarCard title="Organization" description="Keep category, brand and tags organized.">
                    <div className="ns-product-side-fields">
                      <SelectInput
                        id="edit-product-category"
                        label="Category"
                        required
                        value={form.category}
                        onChange={(event) => updateField("category", event.target.value)}
                        error={errors.category}
                      >
                        <option value="">Select a category</option>
                        {CATEGORY_OPTIONS.map((category) => (
                          <option key={category.value} value={category.value}>{category.label}</option>
                        ))}
                      </SelectInput>
                      <SelectInput
                        id="edit-product-brand"
                        label="Brand"
                        value={form.brand}
                        onChange={(event) => updateField("brand", event.target.value)}
                      >
                        <option value="">Select a brand</option>
                        {BRAND_OPTIONS.map((brand) => (
                          <option key={brand.value} value={brand.value}>{brand.label}</option>
                        ))}
                      </SelectInput>
                      <div>
                        <label className="ns-product-field-label" htmlFor="edit-product-tags">Tags</label>
                        <TagInput id="edit-product-tags" tags={tags} onChange={handleTagsChange} />
                        <p className="ns-product-field-hint">Press Enter or comma to add a tag.</p>
                      </div>
                    </div>
                  </SidebarCard>

                  <SidebarCard title="Featured product" description="Highlight this item in curated sections of your store.">
                    <div className="ns-product-featured-row">
                      <div>
                        <strong>Show as featured</strong>
                        <p>Use this for products you want to highlight.</p>
                      </div>
                      <Toggle
                        checked={Boolean(form.featured)}
                        onChange={(value) => updateField("featured", value)}
                        label="Toggle featured product"
                      />
                    </div>
                  </SidebarCard>

                  <SidebarCard title="Product summary" description="Review the details before saving your changes.">
                    <div className="ns-product-summary">
                      <div className="ns-product-summary-icon"><PackageCheck size={20} /></div>
                      <div className="ns-product-summary-name">{form.name.trim() || "Product name"}</div>
                      <div className="ns-product-summary-meta">
                        {brandLabel}<span />{categoryLabel}
                      </div>
                      <div className="ns-product-summary-bottom">
                        <strong>{currencyPreview}</strong>
                        <span>{stockPreview}</span>
                      </div>
                    </div>
                    <div className="ns-product-completion-hint">
                      <Sparkles size={14} />
                      {hasChanges
                        ? "You have unsaved changes. Review the form and save when ready."
                        : "You're viewing the latest details currently loaded for this product."}
                    </div>
                  </SidebarCard>
                </aside>
              </div>

              <div className="ns-product-form-footer">
                <div className="ns-product-autosave-note">
                  <ShieldCheck size={15} />
                  <span>The existing product image is preserved unless you select a replacement. Your changes are sent only when you save.</span>
                </div>
                <div className="ns-product-footer-actions">
                  <button type="button" className="ns-product-button ns-product-button--ghost" onClick={handleCancel} disabled={isSubmitting}>
                    Cancel
                  </button>
                  <button type="submit" className="ns-product-button ns-product-button--primary" disabled={isSubmitting}>
                    {isSubmitting ? <span className="ns-product-spinner" aria-hidden="true" /> : <Save size={15} />}
                    {isSubmitting ? "Saving changes…" : "Save changes"}
                  </button>
                </div>
              </div>
            </form>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
