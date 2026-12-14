import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContextValue.js";
import { useToast } from "../../context/ToastContextValue.js";
import Profile from "./Profile.jsx";
import Analytics from "./Analytics.jsx";
import Customer from "./Customer.jsx";
import Products from "./Product.jsx";
import Orders from "./Order.jsx";
import { useNavigate, useLocation } from "react-router";
import AdminLayout from "./layout/AdminLayout.jsx";
import OverviewDashboard from "./dashboard/OverviewDashboard.jsx";
import { useCallback } from "react";
import "../styles/admin-management.css";

const COLORS = {
  red: "#D32F45",
  redSoft: "#FBECEF",
  ink: "#171717",
  muted: "#737373",
  line: "#E7E7E7",
};

const navItems = [
  ["dashboard", "Dashboard"],
  ["products", "Products"],
  ["orders", "Orders"],
  ["customers", "Customers"],
  ["analytics", "Analytics"],
];

export function Icon({ name, size = 18, stroke = 1.8 }) {
  const paths = {
    dashboard:
      "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
    box: "M21 8 12 3 3 8l9 5 9-5Zm-18 0v8l9 5 9-5V8M12 13v8",
    layers: "m12 2 9 5-9 5-9-5 9-5Zm-9 10 9 5 9-5M3 17l9 5 9-5",
    cart: "M3 4h2l2 11h9l3-8H6m3 13h.01M17 20h.01",
    users:
      "M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0Zm8-1a3 3 0 0 0-1-5.8M18 21v-2a4 4 0 0 0-3-3.87",
    chart: "M4 19V5m0 14h16M8 16v-4m4 4V8m4 8v-6",
    star:
      "m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z",
    tag:
      "M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0l-8.2-8.2A2 2 0 0 1 1.8 11V5a3 3 0 0 1 3-3h6a2 2 0 0 1 1.4.6l8.4 8.4a2 2 0 0 1 0 2.4ZM7 7h.01",
    settings:
      "M12 15.5A3.5 3.5 0 1 0 12 8a3.5 3.5 0 0 0 0 7.5ZM19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3l-.6.2a1.7 1.7 0 0 0-1.1 1.6v.2h-2.6v-.2a1.7 1.7 0 0 0-1.1-1.6l-.6-.2a1.7 1.7 0 0 0-1.9.3l-.1.1-1.8-1.8.1-.1A1.7 1.7 0 0 0 6.6 15l-.2-.6a1.7 1.7 0 0 0-1.6-1.1h-.2v-2.6h.2a1.7 1.7 0 0 0 1.6-1.1l.2-.6a1.7 1.7 0 0 0-.3-1.9l-.1-.1L8 5.2l.1.1a1.7 1.7 0 0 0 1.9.3l.6-.2a1.7 1.7 0 0 0 1.1-1.6v-.2h2.6v.2a1.7 1.7 0 0 0 1.1 1.6l.6.2a1.7 1.7 0 0 0 1.9-.3l.1-.1 1.8 1.8-.1.1a1.7 1.7 0 0 0-.3 1.9l.2.6a1.7 1.7 0 0 0 1.6 1.1h.2v2.6h-.2a1.7 1.7 0 0 0-1.6 1.1l-.2.6Z",
    search: "m21 21-4.3-4.3M10.8 18a7.2 7.2 0 1 1 0-14.4 7.2 7.2 0 0 1 0 14.4Z",
    bell: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4",
    menu: "M4 6h16M4 12h16M4 18h16",
    chevron: "m6 9 6 6 6-6",
    plus: "M12 5v14M5 12h14",
    arrow: "M5 12h14m-6-6 6 6-6 6",
    more: "M5 12h.01M12 12h.01M19 12h.01",
    download: "M12 3v12m0 0 4-4m-4 4-4-4M5 21h14",
    profile:
      "M20 21a8 8 0 0 0-16 0M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name] || paths.dashboard} />
    </svg>
  );
}

export function Badge({ children, tone = "neutral" }) {
  const styles = {
    success: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    warning: "bg-amber-50 text-amber-700 ring-amber-200",
    danger: "bg-red-50 text-red-700 ring-red-200",
    neutral: "bg-neutral-100 text-neutral-700 ring-neutral-200",
    accent: "bg-[#fbecef] text-[#a62236] ring-[#f1c8d0]",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${styles[tone]}`}
    >
      {children}
    </span>
  );
}

export function StatCard({
  label,
  value,
  icon,
}) {
  return (
    <div className="group rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-[0_10px_30px_-18px_rgba(23,23,23,.28)] ring-1 ring-black/[0.02] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_38px_-18px_rgba(23,23,23,.34)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#a62236]/75">
            {label}
          </p>

          <p className="mt-2 text-2xl font-semibold tracking-tight text-neutral-950">
            {value}
          </p>

        </div>

        <div className="grid size-10 place-items-center rounded-xl bg-neutral-950 text-white shadow-[0_8px_18px_-10px_rgba(23,23,23,.75)] transition-transform duration-200 group-hover:scale-105">
          <Icon name={icon} />
        </div>
      </div>
    </div>
  );
}

export function LineChart({ data = [] }) {
  const values = data.map((item) => Number(item.revenue) || 0);
  const labels = data.map((item) => item.month);

  const max = Math.max(...values, 1);

  const points = values
    .map(
      (value, index) =>
        `${index * 48},${140 - (value / max) * 110}`
    )
    .join(" ");

  const area = `0,140 ${points} 528,140`;

  return (
    <div className="mt-5 h-64 w-full overflow-hidden rounded-2xl border border-neutral-100 bg-[radial-gradient(circle_at_top_right,_rgba(211,47,69,.07),_transparent_38%),linear-gradient(180deg,#fafafa_0%,#f7f7f8_100%)] p-3 shadow-inner shadow-neutral-100/80">

      <svg
        viewBox="0 0 528 150"
        className="h-full w-full"
        preserveAspectRatio="none"
      >
        {/* Grid lines */}
        {[30, 65, 100, 135].map((y) => (
          <line
            key={y}
            x1="0"
            x2="528"
            y1={y}
            y2={y}
            stroke="#eaeaea"
            strokeDasharray="4 6"
          />
        ))}

        {/* Area */}
        {values.length > 0 && (
          <polygon
            points={area}
            fill="#f7dfe4"
            opacity=".65"
          />
        )}

        {/* Line */}
        {values.length > 0 && (
          <polyline
            points={points}
            fill="none"
            stroke={COLORS.red}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Points */}
        {values.map((value, index) => (
          <circle
            key={`${labels[index]}-${index}`}
            cx={index * 48}
            cy={140 - (value / max) * 110}
            r="3.5"
            fill="white"
            stroke={COLORS.red}
            strokeWidth="2"
          />
        ))}
      </svg>

      <div className="flex justify-between px-2 text-[11px] font-medium text-neutral-400">
        {labels.map((label, index) => (
          <span key={`${label}-${index}`}>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function BarChart({ values = [] }) {
  const maxOrders = Math.max(...values, 1);

  const chartValues = values.map(
    (value) => (value / maxOrders) * 100
  );

  const todayIndex =
    new Date().getDay() === 0
      ? 6
      : new Date().getDay() - 1;

  const days = [
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
    "Sat",
    "Sun",
  ];

  return (
    <div className="mt-5 rounded-2xl border border-neutral-100 bg-[linear-gradient(180deg,#fafafa_0%,#f7f7f8_100%)] p-4 shadow-inner shadow-neutral-100/80">
      <div className="flex h-48 items-end gap-3 sm:gap-4">
        {chartValues.map((value, index) => (
          <div
            key={days[index]}
            className="flex h-full flex-1 flex-col items-center gap-2"
          >
            <div className="flex min-h-0 w-full flex-1 items-end">
              <div
                className={`w-full rounded-t-xl transition-all duration-300 ${index === todayIndex
                  ? "bg-[#D32F45]"
                  : "bg-neutral-900"
                  }`}
                style={{
                  height: `${value}%`,
                  opacity: index === todayIndex ? 1 : 0.88,
                }}
              />
            </div>

            <span className="text-[11px] text-neutral-400">
              {days[index]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MiniTable({ type, product, orders }) {
  const data =
    type === "orders"
      ? orders
      : product?.filter(
        (item) => item.stock <= item.lowStockThreshold
      );

  return (
    <div className="northstar-scrollbar mt-4 max-h-[300px] min-w-0 overflow-auto pr-1">
      <table
        className={`w-full text-left text-sm ${type === "orders" ? "min-w-[620px]" : "min-w-[520px]"
          }`}
      >
        <thead className="sticky top-0 z-10">
          <tr className="border-y border-neutral-200 bg-neutral-50/95 text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-400 backdrop-blur">
            {type === "orders" ? (
              <>
                <th className="px-3 py-3 text-left">Order</th>
                <th className="px-3 py-3 text-left">Customer</th>
                <th className="px-3 py-3 text-left">Total</th>
                <th className="px-3 py-3 text-left">Payment</th>
                <th className="px-3 py-3 text-left">Status</th>
              </>
            ) : (
              <>
                <th className="px-3 py-3 text-left">Product</th>
                <th className="px-3 py-3 text-left">SKU</th>
                <th className="px-3 py-3 text-left">Stock</th>
                <th className="px-3 py-3 text-left">Rating</th>
                <th className="px-3 py-3 text-left">Status</th>
              </>
            )}
          </tr>
        </thead>

        <tbody className="divide-y divide-neutral-100">
          {data?.map((row) =>
            type === "orders" ? (
              <tr
                key={row._id}
                className="transition-colors hover:bg-neutral-50/80"
              >
                <td className="px-3 py-3.5 align-middle font-medium text-neutral-900">
                  #ORD-{row._id}

                  <div className="mt-0.5 text-xs text-neutral-400">
                    {new Date(row.createdAt).toLocaleString(
                      "en-IN",
                      {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      }
                    )}
                  </div>
                </td>

                <td className="px-3 py-3.5 align-middle text-neutral-600">
                  {row.shippingAddress.fullName}

                  <div className="mt-0.5 text-xs text-neutral-400">
                    {row.items[0].product.name}
                  </div>
                </td>

                <td className="px-3 py-3.5 align-middle font-medium">
                  Rs.
                  {Number(row.totalAmount).toLocaleString("en-IN")}
                </td>

                <td className="px-3 py-3.5 align-middle">
                  {row.paymentStatus === "paid" ? (
                    <Badge tone="success">Paid</Badge>
                  ) : (
                    <Badge tone="warning">Pending</Badge>
                  )}
                </td>

                <td className="px-3 py-3.5 align-middle">
                  {row.orderStatus === "comfirmed" ? (
                    <Badge tone="success">Confirmed</Badge>
                  ) : row.orderStatus === "processing" ? (
                    <Badge tone="accent">Processing</Badge>
                  ) : (
                    <Badge tone="neutral">
                      {row.orderStatus}
                    </Badge>
                  )}
                </td>
              </tr>
            ) : (
              <tr
                key={row.sku}
                className="transition-colors hover:bg-neutral-50/80"
              >
                <td className="px-3 py-3.5 align-middle">
                  <div className="font-medium text-neutral-900">
                    {row.name}
                  </div>

                  <div className="mt-0.5 text-[11px] text-neutral-400">
                    {row.category}
                  </div>
                </td>

                <td className="px-3 py-3.5 align-middle text-neutral-500">
                  {row.sku}
                </td>

                <td
                  className={`px-3 py-3.5 align-middle font-medium ${row.stock <= row.lowStockThreshold
                    ? "text-red-600"
                    : "text-neutral-800"
                    }`}
                >
                  {row.stock}
                </td>

                <td className="px-3 py-3.5 align-middle">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2 py-1 text-xs font-medium text-neutral-700 ring-1 ring-amber-100">
                    <span className="text-amber-500">★</span>
                    {row.rating}
                  </span>
                </td>

                <td className="px-3 py-3.5 align-middle">
                  {row.status === "draft" ? (
                    <Badge tone="warning">Draft</Badge>
                  ) : (
                    <Badge tone="success">Active</Badge>
                  )}
                </td>
              </tr>
            )
          )}
        </tbody>
      </table>
    </div>
  );
}

export function SectionHeader({
  title,
  description,
  action,
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="text-lg font-semibold text-neutral-950">
          {title}
        </h2>

        {description && (
          <p className="mt-1 text-sm text-neutral-500">
            {description}
          </p>
        )}
      </div>

      {action}
    </div>
  );
}

export default function AdminDashboard() {
  const {
    user,
    message,
    getAllProducts,
    getAllOrdersForAdmin,
    getNewSignupUser,
  } = useAuth();

  const { showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [newSignupUsers, setNewSignupUsers] = useState([]);

  const location = useLocation();

  const [active, setActive] = useState(
    location.state?.activeSection || "dashboard"
  );

  const [query, setQuery] = useState("");

  const navigate = useNavigate();

  const date = new Date();
  const formattedDate = date.toLocaleDateString(
    "en-US",
    {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  );

  const HandleAddProduct = () => {
    navigate("/addproduct");
  };
  const handleOrderDeleted = useCallback((orderId) => {
    setOrders((currentOrders) =>
      currentOrders.filter((order) => order._id !== orderId)
    );
  }, []);

  const handleProductDeleted = useCallback((productId) => {
    setProducts((currentProducts) =>
      currentProducts.filter((product) => product._id !== productId)
    );
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const Allproducts = await getAllProducts();
        setProducts(Allproducts);
      } catch (error) {
        showToast(
          error?.response?.data?.message || error?.message || "Unable to load products.",
          "error",
          "Products unavailable"
        );
      }
    })();
  }, [getAllProducts, showToast]);

  useEffect(() => {
    (async () => {
      try {
        const allOrders = await getAllOrdersForAdmin();
        setOrders(allOrders.orders);
      } catch (error) {
        showToast(
          error?.response?.data?.message || error?.message || "Unable to load orders.",
          "error",
          "Orders unavailable"
        );

        return;
      }
    })();
  }, [getAllOrdersForAdmin, showToast]);

  useEffect(() => {
    (async () => {
      try {
        const newSignupUsers = await getNewSignupUser();
        setNewSignupUsers(newSignupUsers);

      } catch (error) {
        showToast(
          error?.response?.data?.message ||
            error?.message ||
            "Unable to load customer information.",
          "error",
          "Customer data unavailable"
        );
      }
    })();
  }, [getNewSignupUser, showToast]);

  const unitSoldMap = useMemo(() => {
    return (
      orders?.reduce((acc, order) => {
        order.items?.forEach((item) => {
          const productId = item.product?._id?.toString() || item.product?.toString();
          if (!productId) return;

          acc[productId] = (acc[productId] || 0) + Number(item.quantity || 0);

        });
        return acc;
      }, {})
    )
  }, [orders]);

  const topSellingProducts = useMemo(() => {
    return [...(products || [])].sort((a, b) => {
      const soldB = unitSoldMap?.[String(b?._id)] || 0;
      const soldA = unitSoldMap?.[String(a?._id)] || 0;
      return soldB - soldA;
    });
  }, [products, unitSoldMap]);

  const lowStockProducts = useMemo(() => {
    return (products || []).filter((item) => {
      const stock = Number(item?.stock || 0);
      const threshold = Number(item?.lowStockThreshold ?? 5);
      return stock > 0 && stock <= threshold;
    });
  }, [products]);

  //Total revenue calculation.
  const totalRevenue = useMemo(() => {
    return orders?.filter((order) => order.paymentStatus === "paid")
      .reduce((total, order) => {
        return total + Number(order.totalAmount || 0);
      }, 0);
  }, [orders]);

  //Bar chart for weekly orders
  const WeeklyOrder = useMemo(() => {
    const today = new Date();
    const day = today.getDay();
    const diff = day === 0 ? 6 : day - 1;

    const StartOfWeek = new Date(today);
    StartOfWeek.setDate(today.getDate() - diff);
    StartOfWeek.setHours(0, 0, 0, 0);

    return orders?.filter((order) => {
      const orderDate = new Date(order.createdAt);

      return orderDate >= StartOfWeek && orderDate <= today;
    });
  }, [orders]);

  const values = useMemo(() => {
    const dailyOrders = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };

    WeeklyOrder?.forEach((order) => {
      const day = new Date(order.createdAt).toLocaleDateString("en-US", { weekday: "short" });

      dailyOrders[day]++;
    });

    return Object.values(dailyOrders)
  }, [WeeklyOrder]);

  //Line chart for monthly revenue.
  const monthlyRevenue = useMemo(() => {
    const revenueMap = {};

    (orders || [])
      .filter((order) => String(order?.paymentStatus || "").toLowerCase() === "paid")
      .forEach((order) => {
        const orderDate = new Date(order.createdAt);
        if (Number.isNaN(orderDate.getTime())) return;

        const key = `${orderDate.getFullYear()}-${orderDate.getMonth()}`;
        revenueMap[key] = (revenueMap[key] || 0) + Number(order.totalAmount || 0);
      });

    const result = [];
    const today = new Date();

    for (let i = 11; i >= 0; i--) {
      const date = new Date(
        today.getFullYear(),
        today.getMonth() - i,
        1
      );

      const key = `${date.getFullYear()}-${date.getMonth()}`;

      result.push({
        month: date.toLocaleString("en-US", {
          month: "short",
        }),
        revenue: revenueMap[key] || 0,
      });
    }

    return result;
  }, [orders]);

  const renderDashboard = () => (
    <OverviewDashboard
      user={user}
      formattedDate={formattedDate}
      totalRevenue={totalRevenue}
      orders={orders}
      products={products}
      newSignupUsers={newSignupUsers}
      monthlyRevenue={monthlyRevenue}
      weeklyOrders={WeeklyOrder || []}
      weeklyOrderValues={values}
      lowStockProducts={lowStockProducts}
      topSellingProducts={topSellingProducts}
      unitSoldMap={unitSoldMap}
      onAddProduct={HandleAddProduct}
      onViewOrders={() => setActive("orders")}
    />
  );

  const pageTitle =
    active === "profile"
      ? "Profile"
      : navItems.find(([key]) => key === active)?.[1] || "Dashboard";

  return (
    <AdminLayout
      user={user}
      activeKey={active}
      pageTitle={pageTitle}
      query={query}
      onQueryChange={setQuery}
      onNavigate={setActive}
    >
            {message && (
              <p className="mt-3 rounded-lg border border-green-500/20 bg-green-500/10 px-3 py-2 text-sm text-green-400">
                {message}
              </p>
            )}

            {active === "dashboard" && renderDashboard()}
            {active === "orders" && ( <Orders orders={orders} onOrderDeleted={handleOrderDeleted} /> )}
            {active === "products" && (
              <Products products={products} onProductDeleted={handleProductDeleted} />
            )}
            {active === "customers" && <Customer />}
            {active === "analytics" && (<Analytics orders={orders} products={products} newSignupUsers={newSignupUsers} />)}
            {active === "profile" && <Profile />}

            {[
              "categories",
              "reviews",
              "coupons",
              "settings",
            ].includes(active) && (
                <section className="rounded-2xl border border-neutral-200 bg-white p-8 shadow-[0_10px_30px_rgba(0,0,0,.035)]">
                  <p className="text-xs uppercase tracking-[.18em] text-neutral-400">
                    Module
                  </p>

                  <h1 className="mt-2 text-2xl font-semibold">
                    {pageTitle}
                  </h1>

                  <p className="mt-2 max-w-xl text-sm text-neutral-500">
                    This view is ready to connect to your API and dedicated
                    route. Keep the same reusable table, form, modal and
                    status components across the module.
                  </p>

                  <button className="mt-6 inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-4 py-2.5 text-sm font-medium text-white">
                    <Icon name="plus" size={16} />
                    Create {pageTitle.slice(0, -1)}
                  </button>
                </section>
              )}
    </AdminLayout>
  );
}
