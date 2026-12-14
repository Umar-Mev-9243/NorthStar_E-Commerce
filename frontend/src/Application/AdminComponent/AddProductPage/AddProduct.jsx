import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Box,
  CircleDollarSign,
  ClipboardList,
  ImagePlus,
  PackageCheck,
  Plus,
  Save,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";

import MediaDropzone from "./add-product-components/ProductMediaDropzone.jsx";
import TagInput from "./add-product-components/ProductTagInput.jsx";
import {
  NumberInput,
  SelectInput,
  TextArea,
  TextInput,
} from "./add-product-components/ProductFormField.jsx";
import { SidebarCard, Toggle } from "./add-product-components/ProductSidebarCard.jsx";
import AdminLayout from "../layout/AdminLayout.jsx";
import { useAuth } from "../../../context/AuthContextValue.js";
import { useToast } from "../../../context/ToastContextValue.js";
import "../../styles/admin-product-form.css";

const DRAFT_STORAGE_KEY = "northstar-product-draft";

const INITIAL_FORM = {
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

function readStoredDraft() {
  try {
    const rawDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!rawDraft) return null;

    const parsed = JSON.parse(rawDraft);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }

    // Support the earlier draft format, which stored only the form object.
    const storedForm = parsed.form && typeof parsed.form === "object"
      ? parsed.form
      : parsed;

    return {
      form: { ...INITIAL_FORM, ...storedForm },
      tags: Array.isArray(parsed.tags) ? parsed.tags.filter((tag) => typeof tag === "string") : [],
    };
  } catch {
    // A malformed or unavailable local draft should never block product creation.
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore storage cleanup failures (for example, private browsing restrictions).
    }
    return null;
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

function ProductSection({ icon, title, description, step, children, className = "" }) {
  return (
    <motion.section
      className={`ns-product-panel ${className}`.trim()}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.2, 0.7, 0.2, 1] }}
    >
      <div className="ns-product-panel-heading">
        <SectionHeading icon={icon} title={title} description={description} step={step} />
      </div>
      <div className="ns-product-panel-body">{children}</div>
    </motion.section>
  );
}

export default function AddProduct({ categories = CATEGORY_OPTIONS, brands = BRAND_OPTIONS }) {
  const [initialDraft] = useState(() => readStoredDraft());
  const [form, setForm] = useState(() => ({ ...INITIAL_FORM, ...(initialDraft?.form || {}) }));
  const [tags, setTags] = useState(() => initialDraft?.tags || []);
  const [image, setImage] = useState(null);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMode, setSubmitMode] = useState(null);
  const [globalQuery, setGlobalQuery] = useState("");

  const { user, CreateProduct } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const currencyPreview = useMemo(() => {
    if (form.price === "" || form.price === null || form.price === undefined) return "₹0.00";
    const amount = Number(form.price);
    return Number.isFinite(amount)
      ? amount.toLocaleString("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2 })
      : "₹0.00";
  }, [form.price]);

  const estimatedMargin = useMemo(() => {
    const price = Number(form.price);
    const cost = Number(form.cost);
    if (form.price === "" || form.cost === "" || !Number.isFinite(price) || !Number.isFinite(cost) || price <= 0) {
      return null;
    }
    return ((price - cost) / price) * 100;
  }, [form.price, form.cost]);

  useEffect(() => {
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({ version: 2, form, tags, savedAt: new Date().toISOString() })
      );
    } catch {
      // The form remains usable if browser storage is full or disabled.
    }
  }, [form, tags]);

  const updateField = useCallback((key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  }, []);

  const navigateToAdminSection = useCallback((section) => {
    navigate("/admin", { state: { activeSection: section } });
  }, [navigate]);

  const validate = (statusToSave) => {
    const nextErrors = {};
    const price = Number(form.price);
    const compareAtPrice = form.compareAtPrice === "" ? null : Number(form.compareAtPrice);
    const cost = form.cost === "" ? null : Number(form.cost);
    const stock = form.stockQuantity === "" ? null : Number(form.stockQuantity);
    const lowStockThreshold = form.lowStockThreshold === "" ? null : Number(form.lowStockThreshold);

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

    if (statusToSave !== "draft" && stock === null) {
      nextErrors.stockQuantity = "Enter the available stock.";
    } else if (stock !== null && (!Number.isInteger(stock) || stock < 0)) {
      nextErrors.stockQuantity = "Stock must be a whole number of zero or more.";
    }

    if (lowStockThreshold !== null && (!Number.isInteger(lowStockThreshold) || lowStockThreshold < 0)) {
      nextErrors.lowStockThreshold = "Use a whole number of zero or more.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const buildPayload = (statusToSave) => {
    const formData = new FormData();
    const payloadFields = {
      ...form,
      status: statusToSave,
      featured: String(Boolean(form.featured)),
    };

    Object.entries(payloadFields).forEach(([key, value]) => {
      formData.append(key, value ?? "");
    });

    formData.append("tags", JSON.stringify(tags));
    if (image) formData.append("image", image);

    return formData;
  };

  const submitProduct = async (statusToSave) => {
    if (isSubmitting) return;
    if (!validate(statusToSave)) {
      showToast("Please review the highlighted product fields.", "error");
      return;
    }

    setIsSubmitting(true);
    setSubmitMode(statusToSave);

    try {
      const response = await CreateProduct(buildPayload(statusToSave));
      const fallbackMessage = statusToSave === "draft" ? "Product draft saved." : "Product created successfully.";
      showToast(response || fallbackMessage, "success");

      try {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // Successful product creation should not be treated as a failure if draft cleanup fails.
      }

      navigateToAdminSection("products");
    } catch (error) {
      showToast(error?.message || "Unable to save this product. Please try again.", "error");
    } finally {
      setIsSubmitting(false);
      setSubmitMode(null);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    submitProduct(form.status === "draft" ? "draft" : "active");
  };

  const handleSaveDraft = () => {
    updateField("status", "draft");
    submitProduct("draft");
  };

  const handleCancel = () => {
    const shouldLeave = window.confirm("Leave this page and discard the locally saved product draft?");
    if (!shouldLeave) return;

    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Continue navigation even if local storage is unavailable.
    }
    navigateToAdminSection("products");
  };

  const stockAmount = Number(form.stockQuantity);
  const statusLabel = form.status === "draft" ? "Draft" : "Active";

  return (
    <AdminLayout
      user={user}
      activeKey="products"
      pageTitle="Add product"
      query={globalQuery}
      onQueryChange={setGlobalQuery}
      onNavigate={navigateToAdminSection}
    >
      <div className="ns-add-product">
        <div className="ns-product-page-heading">
          <div className="ns-product-page-heading-copy">
            <button className="ns-product-back-link" type="button" onClick={() => navigateToAdminSection("products")}>
              <ArrowLeft size={14} />
              Back to products
            </button>
            <span className="ns-product-eyebrow"><PackageCheck size={13} /> PRODUCT CATALOG / NEW ITEM</span>
            <h2>Create product</h2>
            <p>Add product details, media, pricing and inventory for your North Star store.</p>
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
                description="Start with the details customers will use to identify this item."
                step="01"
              >
                <div className="ns-product-field-grid">
                  <div className="ns-product-field-span-2">
                    <TextInput
                      id="product-name"
                      label="Product name"
                      required
                      placeholder="e.g. Wireless noise-cancelling headphones"
                      value={form.name}
                      maxLength={120}
                      autoComplete="off"
                      onChange={(event) => updateField("name", event.target.value)}
                      error={errors.name}
                    />
                  </div>
                  <TextInput
                    id="product-sku"
                    label="SKU"
                    required
                    hint="Unique identifier"
                    placeholder="NST-HEAD-001"
                    value={form.sku}
                    maxLength={48}
                    autoComplete="off"
                    onChange={(event) => updateField("sku", event.target.value.toUpperCase())}
                    error={errors.sku}
                  />
                  <TextInput
                    id="product-barcode"
                    label="Barcode"
                    hint="Optional"
                    placeholder="8901234567890"
                    value={form.barcode}
                    maxLength={64}
                    inputMode="numeric"
                    onChange={(event) => updateField("barcode", event.target.value)}
                  />
                  <div className="ns-product-field-span-2">
                    <TextArea
                      id="product-description"
                      label="Description"
                      hint="Customer-friendly copy"
                      placeholder="Describe the product, its key features, materials, dimensions or anything customers should know."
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
                description="Upload a clear product image. PNG, JPG and WEBP files up to 5 MB are supported."
                step="02"
              >
                <MediaDropzone
                  value={image}
                  onChange={setImage}
                  onError={(message) => showToast(message, "error")}
                />
              </ProductSection>

              <ProductSection
                icon={CircleDollarSign}
                title="Pricing"
                description="Set the selling price and optional reference costs."
                step="03"
              >
                <div className="ns-product-field-grid ns-product-field-grid--three">
                  <NumberInput
                    id="product-price"
                    label="Selling price"
                    required
                    prefix="₹"
                    step="0.01"
                    placeholder="0.00"
                    value={form.price}
                    onChange={(event) => updateField("price", event.target.value)}
                    error={errors.price}
                  />
                  <NumberInput
                    id="product-compare-price"
                    label="Compare-at price"
                    hint="Optional"
                    prefix="₹"
                    step="0.01"
                    placeholder="0.00"
                    value={form.compareAtPrice}
                    onChange={(event) => updateField("compareAtPrice", event.target.value)}
                    error={errors.compareAtPrice}
                  />
                  <NumberInput
                    id="product-cost"
                    label="Cost per item"
                    hint="Optional"
                    prefix="₹"
                    step="0.01"
                    placeholder="0.00"
                    value={form.cost}
                    onChange={(event) => updateField("cost", event.target.value)}
                    error={errors.cost}
                  />
                </div>

                <div className="ns-product-price-preview">
                  <div className="ns-product-price-preview-main">
                    <span>Customer-facing price</span>
                    <strong>{currencyPreview}</strong>
                    {estimatedMargin !== null && (
                      <small className={estimatedMargin >= 0 ? "is-positive" : "is-negative"}>
                        {estimatedMargin.toFixed(1)}% gross margin estimate
                      </small>
                    )}
                  </div>
                  <span className="ns-product-currency-pill">INR · ₹</span>
                </div>
              </ProductSection>

              <ProductSection
                icon={Box}
                title="Inventory"
                description="Keep stock levels accurate and set a threshold for low-stock monitoring."
                step="04"
              >
                <div className="ns-product-field-grid ns-product-field-grid--two">
                  <NumberInput
                    id="product-stock"
                    label="Stock quantity"
                    required={form.status !== "draft"}
                    hint={form.status === "draft" ? "Optional for drafts" : "Whole number"}
                    step="1"
                    placeholder="0"
                    value={form.stockQuantity}
                    onChange={(event) => updateField("stockQuantity", event.target.value)}
                    error={errors.stockQuantity}
                  />
                  <NumberInput
                    id="product-low-stock"
                    label="Low-stock threshold"
                    hint="Whole number"
                    step="1"
                    placeholder="5"
                    value={form.lowStockThreshold}
                    onChange={(event) => updateField("lowStockThreshold", event.target.value)}
                    error={errors.lowStockThreshold}
                  />
                </div>
                <div className="ns-product-inline-note">
                  <Truck size={15} />
                  Low-stock threshold helps identify products that may need replenishment.
                </div>
              </ProductSection>
            </div>

            <aside className="ns-product-side-column">
              <SidebarCard title="Publishing status" description="Choose how this product should appear in your store.">
                <SelectInput
                  id="product-status"
                  label="Listing status"
                  value={form.status}
                  onChange={(event) => updateField("status", event.target.value)}
                >
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                </SelectInput>
                <div className={`ns-product-status-message ${form.status === "active" ? "is-active" : "is-draft"}`}>
                  <span className="ns-product-status-dot" />
                  <p>
                    {form.status === "active"
                      ? "This item will be available to customers after it is created."
                      : "This item will be saved with draft status and remain unpublished, subject to your store's backend rules."}
                  </p>
                </div>
              </SidebarCard>

              <SidebarCard title="Organization" description="Help customers and your team find this product.">
                <div className="ns-product-side-fields">
                  <SelectInput
                    id="product-category"
                    label="Category"
                    required
                    value={form.category}
                    onChange={(event) => updateField("category", event.target.value)}
                    error={errors.category}
                  >
                    <option value="">Select a category</option>
                    {categories.map((category) => (
                      <option key={category.value} value={category.value}>{category.label}</option>
                    ))}
                  </SelectInput>
                  <SelectInput
                    id="product-brand"
                    label="Brand"
                    value={form.brand}
                    onChange={(event) => updateField("brand", event.target.value)}
                  >
                    <option value="">Select a brand</option>
                    {brands.map((brand) => (
                      <option key={brand.value} value={brand.value}>{brand.label}</option>
                    ))}
                  </SelectInput>
                  <div>
                    <label className="ns-product-field-label" htmlFor="product-tags-input">Tags</label>
                    <TagInput id="product-tags-input" tags={tags} onChange={setTags} />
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
                  <Toggle checked={Boolean(form.featured)} onChange={(value) => updateField("featured", value)} />
                </div>
              </SidebarCard>

              <SidebarCard title="Live product summary" description="A quick check of the details you've entered.">
                <div className="ns-product-summary">
                  <div className="ns-product-summary-icon"><PackageCheck size={20} /></div>
                  <div className="ns-product-summary-name">{form.name.trim() || "Your product name"}</div>
                  <div className="ns-product-summary-meta">
                    {form.brand ? brands.find((brand) => brand.value === form.brand)?.label || form.brand : "Brand not selected"}
                    <span />
                    {form.category ? categories.find((category) => category.value === form.category)?.label || form.category : "Category not selected"}
                  </div>
                  <div className="ns-product-summary-bottom">
                    <strong>{currencyPreview}</strong>
                    <span>{form.stockQuantity === "" ? "Stock not set" : `${Number.isFinite(stockAmount) ? stockAmount : 0} in stock`}</span>
                  </div>
                </div>
                <div className="ns-product-completion-hint">
                  <Sparkles size={14} />
                  {form.name.trim() && form.sku.trim() && form.category && form.price !== ""
                    ? "Core product details are filled in. Review everything before saving."
                    : "Complete the required fields to prepare this product for saving."}
                </div>
              </SidebarCard>
            </aside>
          </div>

          <div className="ns-product-form-footer">
            <div className="ns-product-autosave-note">
              <ShieldCheck size={15} />
              <span>Form details are autosaved in this browser. The selected image must be reselected after a page refresh.</span>
            </div>
            <div className="ns-product-footer-actions">
              <button type="button" className="ns-product-button ns-product-button--ghost" onClick={handleCancel} disabled={isSubmitting}>
                Cancel
              </button>
              <button type="button" className="ns-product-button ns-product-button--secondary" onClick={handleSaveDraft} disabled={isSubmitting}>
                <Save size={15} />
                {isSubmitting && submitMode === "draft" ? "Saving draft…" : "Save draft"}
              </button>
              <button type="submit" className="ns-product-button ns-product-button--primary" disabled={isSubmitting}>
                {isSubmitting && submitMode === "active" ? <span className="ns-product-spinner" aria-hidden="true" /> : <Plus size={16} />}
                {isSubmitting
                  ? (submitMode === "draft" ? "Saving draft…" : "Creating…")
                  : (form.status === "draft" ? "Create draft" : "Publish product")}
              </button>
            </div>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
