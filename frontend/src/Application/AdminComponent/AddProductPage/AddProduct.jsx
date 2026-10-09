import React, { useEffect, useMemo, useState } from "react";
import MediaDropzone from "./components/MediaDropzone";
import TagInput from "./components/TagInput";
import { NumberInput, SelectInput, TextArea, TextInput } from "./components/FormField";
import { SidebarCard, Toggle } from "./components/SidebarCard";
import { useAuth } from "../../../context/AuthContext";
import { useNavigate } from 'react-router'
import { useToast } from "../../../context/ToastContext";

const INITIAL_FORM = {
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

function ArrowLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg viewBox="0 0 24 24" className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
    </svg>
  );
}

function SaveIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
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
        {description && <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>}
      </div>
      <div className="space-y-5 p-5 sm:p-6">{children}</div>
    </section>
  );
}

export default function AddProduct({ categories = CATEGORY_OPTIONS, brands = BRAND_OPTIONS }) {
  const [form, setForm] = useState(() => {
    const saveData = localStorage.getItem('northstar-product-draft');

    return saveData 
    ? JSON.parse(saveData)
    : INITIAL_FORM;

  });
  useEffect(() => {
    localStorage.setItem('northstar-product-draft', JSON.stringify(form));

  }, [form])
  
  const [tags, setTags] = useState([]);
  const [image, setImage] = useState(null);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { CreateProduct } = useAuth();
  const {showToast} = useToast();
  const navigate = useNavigate();

  const isDraft = form.status === "draft";

  const currencyPreview = useMemo(() => {
    if (!form.price) return "₹0.00";
    const amount = Number(form.price);
    return Number.isFinite(amount) ? `₹${amount.toFixed(2)}` : "₹0.00";
  }, [form.price]);

  const updateField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = "Product name is required.";
    if (!form.sku.trim()) nextErrors.sku = "SKU is required.";
    if (!form.price || Number(form.price) < 0) nextErrors.price = "Enter a valid price.";
    if (!form.category) nextErrors.category = "Select a category.";
    if (!isDraft && !form.stockQuantity) nextErrors.stockQuantity = "Enter the available stock.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const buildPayload = () => {
    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      formData.append(key, value);
    })
    formData.append("tags", JSON.stringify(tags));
    if(image){
      formData.append("image", image);
    }

    return formData;
  };

  

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = buildPayload();
    setIsSubmitting(true);

    try {
      const response = await CreateProduct(payload);
      showToast(response || 'product created', 'success');
      localStorage.removeItem('northstar-product-draft');
      navigate('/dashboard', {
        state: {
          activeSection: 'products'
        }
      })

    }catch(error){
      console.log("Create product error: ", error)
      showToast(error?.message || "Create Product Error.", "error");

    }finally {
      setIsSubmitting(false);
    }
  };

  const onCancel = () => {
    const confirmCancel = window.confirm("Are you sure you want to cancel? All unsaved changes will be lost.");
    if (confirmCancel) {
      navigate('/dashboard');
      localStorage.removeItem('northstar-product-draft');
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f7f8] text-slate-900">
      <form onSubmit={handleSubmit}>
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-[1480px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => (navigate('/dashboard'), localStorage.removeItem('northstar-product-draft'))}
                className="cursor-pointer grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
                aria-label="Go back"
              >
                <ArrowLeftIcon />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="truncate text-lg font-bold tracking-tight text-slate-950 sm:text-xl">Add product</h1>
                  <span className="hidden rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500 sm:inline-flex">
                    Catalog
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-500 sm:text-sm">Create a new product for your store.</p>
              </div>
            </div>

            <div className="hidden items-center gap-2 sm:flex">
              <button
                type="button"
                onClick={onCancel}
                className="cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => updateField("status", "draft")}
                className="cursor-pointer inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
              >
                <SaveIcon />
                Save draft
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="cursor-pointer inline-flex items-center gap-2 rounded-xl bg-[#D32F45] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#D32F45]/20 transition hover:bg-[#bd283d] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <PlusIcon />
                {isSubmitting ? "Saving..." : "Add product"}
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1480px] px-4 py-6 pb-28 sm:px-6 lg:px-8 lg:py-8">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="space-y-6">
              <SectionCard title="Product information" description="Add the core details customers will see on the product page.">
                <TextInput
                  id="product-name"
                  label="Product name"
                  required
                  placeholder="e.g. Wireless Noise Cancelling Headphones"
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  error={errors.name}
                />

                <div className="grid gap-5 md:grid-cols-2">
                  <TextInput
                    id="sku"
                    label="SKU"
                    required
                    hint="Unique identifier"
                    placeholder="NST-HEAD-001"
                    value={form.sku}
                    onChange={(event) => updateField("sku", event.target.value.toUpperCase())}
                    error={errors.sku}
                  />
                  <TextInput
                    id="barcode"
                    label="Barcode"
                    hint="Optional"
                    placeholder="8901234567890"
                  />
                </div>

                <TextArea
                  id="description"
                  label="Description"
                  hint="Keep it clear and customer-friendly"
                  placeholder="Describe the product, key features, materials, dimensions, or anything customers should know."
                  value={form.description}
                  onChange={(event) => updateField("description", event.target.value)}
                />
              </SectionCard>

              <SectionCard title="Product media" description="Use a clear product image with a clean background for the best result.">
                <MediaDropzone className='cursor-pointer' value={image} onChange={setImage} />
              </SectionCard>

              <SectionCard title="Pricing" description="Set your selling price and optional reference costs.">
                <div className="grid gap-5 md:grid-cols-3">
                  <NumberInput
                    id="price"
                    label="Price"
                    required
                    prefix="₹"
                    placeholder="0.00"
                    className='pl-2'
                    value={form.price}
                    onChange={(event) => updateField("price", event.target.value)}
                    error={errors.price}
                  />
                  <NumberInput
                    id="compare-price"
                    label="Compare-at price"
                    hint="Optional"
                    prefix="₹"
                    placeholder="0.00"
                    value={form.compareAtPrice}
                    className='pl-2'
                    onChange={(event) => updateField("compareAtPrice", event.target.value)}
                  />
                  <NumberInput
                    id="cost"
                    label="Cost per item"
                    hint="Optional"
                    prefix="₹"
                    placeholder="0.00"
                    className='pl-2'
                    value={form.cost}
                    onChange={(event) => updateField("cost", event.target.value)}
                  />
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold text-slate-500">Customer-facing price</p>
                      <p className="mt-1 text-lg font-bold text-slate-900">{currencyPreview}</p>
                    </div>
                    <span className="rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-500 ring-1 ring-slate-200">INR</span>
                  </div>
                </div>
              </SectionCard>

              <SectionCard title="Inventory" description="Control stock availability and low-stock notifications.">
                <div className="grid gap-5 md:grid-cols-2">
                  <NumberInput
                    id="stock-quantity"
                    label="Stock quantity"
                    required={!isDraft}
                    placeholder="0"
                    value={form.stockQuantity}
                    onChange={(event) => updateField("stockQuantity", event.target.value)}
                    error={errors.stockQuantity}
                  />
                  <NumberInput
                    id="low-stock-threshold"
                    label="Low-stock threshold"
                    hint="Optional"
                    placeholder="5"
                    value={form.lowStockThreshold}
                    onChange={(event) => updateField("lowStockThreshold", event.target.value)}
                  />
                </div>
              </SectionCard>
            </div>

            <aside className="space-y-6">
              <SidebarCard title="Status" description="Control whether customers can see this product.">
                <div className="relative">
                  <select
                    value={form.status}
                    onChange={(event) => updateField("status", event.target.value)}
                    className="cursor-pointer w-full appearance-none rounded-xl border border-slate-200 bg-white px-3.5 py-3 pr-10 text-sm font-semibold text-slate-800 outline-none transition focus:border-[#D32F45] focus:ring-4 focus:ring-[#D32F45]/10"
                  >
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                  </select>
                  <ChevronDownIcon />
                </div>
                <div className="mt-3 flex items-start gap-3 rounded-xl bg-slate-50 px-3.5 py-3">
                  <span className={`mt-1 h-2 w-2 rounded-full ${form.status === "active" ? "bg-emerald-500" : "bg-slate-400"}`} />
                  <p className="text-xs leading-5 text-slate-500">
                    {form.status === "active"
                      ? "This product will be available to customers after it is saved."
                      : "This product stays hidden from customers until you activate it."}
                  </p>
                </div>
              </SidebarCard>

              <SidebarCard title="Organization" description="Help customers and your team find this product.">
                <div className="space-y-5">
                  <div className="relative">
                    <SelectInput
                      id="category"
                      label="Category"
                      required
                      value={form.category}
                      className='cursor-pointer'
                      onChange={(event) => updateField("category", event.target.value)}
                      error={errors.category}
                    >
                      <option value="">Select a category</option>
                      {categories.map((category) => (
                        <option key={category.value} value={category.value}>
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
                      className='cursor-pointer'
                      onChange={(event) => updateField("brand", event.target.value)}
                    >
                      <option value="">Select a brand</option>
                      {brands.map((brand) => (
                        <option key={brand.value} value={brand.value}>
                          {brand.label}
                        </option>
                      ))}
                    </SelectInput>
                    <ChevronDownIcon />
                  </div>

                  <div>
                    <label htmlFor="tags" className="mb-2 block text-sm font-semibold text-slate-800">Tags</label>
                    <TagInput tags={tags} onChange={setTags} id="tags" />
                    <p className="mt-2 text-xs text-slate-400">Press Enter or comma to add a tag.</p>
                  </div>
                </div>
              </SidebarCard>

              <SidebarCard title="Featured product" description="Feature this item in curated sections of the store.">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">Show as featured</p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">Use this for products you want to highlight.</p>
                  </div>
                  <Toggle className='cursor-pointer' checked={form.featured} onChange={(value) => updateField("featured", value)} />
                </div>
              </SidebarCard>
            </aside>
          </div>
        </main>

        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200/90 bg-white/95 backdrop-blur sm:hidden">
          <div className="mx-auto flex max-w-[1480px] items-center gap-2 p-3">
            <button
              type="button"
              onClick={onCancel}
              className="cursor-pointer flex-1 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => updateField("status", "draft")}
              className="cursor-pointer flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700"
            >
              Save draft
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="cursor-pointer flex-1 rounded-xl bg-[#D32F45] px-3 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {isSubmitting ? "Saving..." : "Add product"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
