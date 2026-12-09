import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  Activity,
  ArrowUpRight,
  Boxes,
  CalendarDays,
  CircleAlert,
  Clock3,
  CreditCard,
  Package,
  Plus,
  ShoppingCart,
  Users,
} from "lucide-react";
import "../../styles/admin-dashboard.css";

const currency = (value) =>
  `Rs. ${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  })}`;

const dateTime = (value) => {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const safeTimestamp = (value) => {
  const timestamp = new Date(value || 0).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
};

function GlassPanel({ children, className = "" }) {
  return <section className={`ns-dashboard-panel ${className}`}>{children}</section>;
}

function SectionHeading({ title, description, action }) {
  return (
    <div className="ns-dashboard-section-heading">
      <div className="ns-dashboard-section-copy">
        <h2>{title}</h2>
        {description ? <p>{description}</p> : null}
      </div>
      {action ? <div className="ns-dashboard-section-action">{action}</div> : null}
    </div>
  );
}

function StatCard({ label, value, caption, icon: Icon, index, reduceMotion }) {
  return (
    <motion.article
      className="ns-dashboard-stat ns-dashboard-panel ns-dashboard-interactive"
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: index * 0.055 }}
      whileHover={reduceMotion ? undefined : { y: -4 }}
    >
      <div className="ns-dashboard-stat-top">
        <span className="ns-dashboard-stat-label">{label}</span>
        <span className="ns-dashboard-stat-icon">
          <Icon size={18} strokeWidth={1.8} />
        </span>
      </div>
      <div className="ns-dashboard-stat-value">{value}</div>
      <div className="ns-dashboard-stat-caption">{caption}</div>
      <span className="ns-dashboard-stat-orb" aria-hidden="true" />
    </motion.article>
  );
}

function RevenueChart({ data }) {
  const gradientId = `ns-revenue-${useId().replace(/:/g, "")}`;
  const chartWidth = 600;
  const chartBottom = 150;
  const chartTop = 14;
  const values = data.map((item) => Number(item.revenue) || 0);
  const max = Math.max(...values, 1);
  const step = values.length > 1 ? chartWidth / (values.length - 1) : 0;
  const points = values.map((value, index) => ({
    x: values.length === 1 ? chartWidth / 2 : index * step,
    y: chartBottom - (value / max) * (chartBottom - chartTop),
    value,
    label: data[index]?.month || "",
  }));
  const pointString = points.map(({ x, y }) => `${x},${y}`).join(" ");
  const areaString = points.length
    ? `${points[0].x},${chartBottom} ${pointString} ${points[points.length - 1].x},${chartBottom}`
    : "";

  return (
    <div className="ns-dashboard-chart-wrap">
      {values.length ? (
        <>
          <svg
            className="ns-dashboard-revenue-svg"
            viewBox={`0 0 ${chartWidth} 166`}
            role="img"
            aria-label="Monthly revenue trend for the last twelve months"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#D32F45" stopOpacity="0.27" />
                <stop offset="100%" stopColor="#D32F45" stopOpacity="0.015" />
              </linearGradient>
            </defs>
            {[28, 68, 108, 148].map((y) => (
              <line
                key={y}
                x1="0"
                x2={chartWidth}
                y1={y}
                y2={y}
                className="ns-dashboard-chart-gridline"
              />
            ))}
            <polygon points={areaString} fill={`url(#${gradientId})`} />
            <polyline
              points={pointString}
              className="ns-dashboard-revenue-line"
              fill="none"
            />
            {points.map((point) => (
              <circle
                key={`${point.label}-${point.x}`}
                cx={point.x}
                cy={point.y}
                r="3.8"
                className="ns-dashboard-revenue-point"
              >
                <title>{`${point.label}: ${currency(point.value)}`}</title>
              </circle>
            ))}
          </svg>
          <div className="ns-dashboard-chart-labels">
            {data.map((item, index) => (
              <span key={`${item.month}-${index}`}>{item.month}</span>
            ))}
          </div>
        </>
      ) : (
        <div className="ns-dashboard-empty">No revenue data available yet.</div>
      )}
    </div>
  );
}

function OrdersChart({ values }) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const safeValues = days.map((_, index) => Number(values[index]) || 0);
  const max = Math.max(...safeValues, 1);
  const nativeDay = new Date().getDay();
  const todayIndex = nativeDay === 0 ? 6 : nativeDay - 1;

  return (
    <div className="ns-dashboard-orders-chart">
      <div className="ns-dashboard-bars" role="img" aria-label="Orders placed each day this week">
        {safeValues.map((value, index) => {
          const height = value > 0 ? Math.max((value / max) * 100, 5) : 2;
          return (
            <div className="ns-dashboard-bar-column" key={days[index]}>
              <span className="ns-dashboard-bar-value">{value || ""}</span>
              <div className="ns-dashboard-bar-track">
                <div
                  className={`ns-dashboard-bar${index === todayIndex ? " is-today" : ""}`}
                  style={{ height: `${height}%` }}
                  title={`${days[index]}: ${value} orders`}
                />
              </div>
              <span className={`ns-dashboard-bar-label${index === todayIndex ? " is-today" : ""}`}>
                {days[index]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StatusBadge({ kind = "neutral", children }) {
  return <span className={`ns-dashboard-badge is-${kind}`}>{children}</span>;
}

function OrderTable({ orders }) {
  if (!orders.length) {
    return <div className="ns-dashboard-empty">No orders to show yet.</div>;
  }

  return (
    <div className="ns-dashboard-table-scroll">
      <table className="ns-dashboard-table">
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            <th>Total</th>
            <th>Payment</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const orderId = order._id || order.id || "—";
            const customer = order.shippingAddress?.fullName || "Customer";
            const firstProduct = order.items?.[0]?.product;
            const productName =
              typeof firstProduct === "object" ? firstProduct?.name : null;
            const status = String(order.orderStatus || "unknown").toLowerCase();
            const statusKind =
              status === "delivered" || status === "confirmed" || status === "comfirmed"
                ? "success"
                : status === "cancelled" || status === "failed"
                  ? "danger"
                  : status === "processing" || status === "shipped"
                    ? "accent"
                    : "neutral";

            return (
              <tr key={orderId}>
                <td>
                  <strong>#{String(orderId).slice(-8).toUpperCase()}</strong>
                  <small>{dateTime(order.createdAt)}</small>
                </td>
                <td>
                  <strong>{customer}</strong>
                  <small>{productName || `${order.items?.length || 0} item(s)`}</small>
                </td>
                <td className="ns-dashboard-table-amount">{currency(order.totalAmount)}</td>
                <td>
                  <StatusBadge kind={order.paymentStatus === "paid" ? "success" : "warning"}>
                    {order.paymentStatus === "paid" ? "Paid" : order.paymentStatus || "Pending"}
                  </StatusBadge>
                </td>
                <td>
                  <StatusBadge kind={statusKind}>{status}</StatusBadge>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function LowStockTable({ products }) {
  if (!products.length) {
    return (
      <div className="ns-dashboard-empty ns-dashboard-empty-success">
        <Package size={18} />
        <span>Everything looks good. No low-stock products.</span>
      </div>
    );
  }

  return (
    <div className="ns-dashboard-table-scroll">
      <table className="ns-dashboard-table ns-dashboard-stock-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>SKU</th>
            <th>Stock</th>
            <th>Rating</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product._id || product.sku || product.name}>
              <td>
                <strong>{product.name || "Unnamed product"}</strong>
                <small>{product.category || "Uncategorised"}</small>
              </td>
              <td>{product.sku || "—"}</td>
              <td>
                <span className="ns-dashboard-stock-count">
                  <CircleAlert size={13} />
                  {Number(product.stock || 0)}
                </span>
              </td>
              <td>{product.rating ? `★ ${product.rating}` : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TopProducts({ products, unitSoldMap }) {
  if (!products.length) {
    return <div className="ns-dashboard-empty">Product performance will appear here.</div>;
  }

  return (
    <div className="ns-dashboard-top-products">
      {products.map((product, index) => {
        const sold = unitSoldMap?.[String(product._id)] || 0;
        return (
          <div className="ns-dashboard-top-product" key={product._id || product.sku || product.name}>
            <span className="ns-dashboard-rank">{String(index + 1).padStart(2, "0")}</span>
            <div className="ns-dashboard-top-product-copy">
              <strong>{product.name || "Unnamed product"}</strong>
              <small>{sold} units sold</small>
            </div>
            <span className="ns-dashboard-top-product-price">{currency(product.price)}</span>
          </div>
        );
      })}
    </div>
  );
}

function ActivityList({ signup, latestOrder, lowStockCount, productCount }) {
  const activityItems = [
    {
      icon: Users,
      title: "Latest customer signup",
      detail: signup
        ? `${signup.fullName || signup.name || "New customer"} · ${dateTime(signup.createdAt)}`
        : "No new customer signup data available",
      tone: "red",
    },
    {
      icon: ShoppingCart,
      title: "Latest order",
      detail: latestOrder
        ? `#${String(latestOrder._id || latestOrder.id).slice(-8).toUpperCase()} · ${dateTime(latestOrder.createdAt)}`
        : "No orders recorded yet",
      tone: "neutral",
    },
    {
      icon: Boxes,
      title: "Inventory health",
      detail: `${lowStockCount} low-stock product(s) across ${productCount} products`,
      tone: lowStockCount > 0 ? "warning" : "success",
    },
  ];

  return (
    <div className="ns-dashboard-activity-list">
      {activityItems.map(({ icon: Icon, title, detail, tone }) => (
        <div className="ns-dashboard-activity-item" key={title}>
          <span className={`ns-dashboard-activity-icon is-${tone}`}>
            <Icon size={16} />
          </span>
          <div>
            <strong>{title}</strong>
            <p>{detail}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function OverviewDashboard({
  user,
  formattedDate,
  totalRevenue,
  orders = [],
  products = [],
  newSignupUsers = [],
  monthlyRevenue = [],
  weeklyOrders = [],
  weeklyOrderValues = [],
  lowStockProducts = [],
  topSellingProducts = [],
  unitSoldMap = {},
  onAddProduct,
  onViewOrders,
}) {
  const reduceMotion = useReducedMotion();
  const greetingHour = new Date().getHours();
  const greeting =
    greetingHour < 12 ? "Good morning" : greetingHour < 18 ? "Good afternoon" : "Good evening";

  const recentOrders = [...orders]
    .sort((a, b) => safeTimestamp(b.createdAt) - safeTimestamp(a.createdAt))
    .slice(0, 5);
  const stockAttention = [...lowStockProducts]
    .sort((a, b) => Number(a.stock || 0) - Number(b.stock || 0))
    .slice(0, 5);
  const topProducts = topSellingProducts.slice(0, 5);
  const latestOrder = [...orders].sort(
    (a, b) => safeTimestamp(b.createdAt) - safeTimestamp(a.createdAt),
  )[0];

  const stats = [
    {
      label: "Total revenue",
      value: currency(totalRevenue),
      caption: "From paid orders",
      icon: CreditCard,
    },
    {
      label: "Total orders",
      value: orders.length.toLocaleString("en-IN"),
      caption: "Orders recorded in your store",
      icon: ShoppingCart,
    },
    {
      label: "Customers",
      value: newSignupUsers.length.toLocaleString("en-IN"),
      caption: "Customer records returned by the API",
      icon: Users,
    },
    {
      label: "Products",
      value: products.length.toLocaleString("en-IN"),
      caption: "Products in your catalog",
      icon: Package,
    },
  ];

  return (
    <div className="ns-dashboard">
      <motion.section
        className="ns-dashboard-welcome ns-dashboard-panel"
        initial={reduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="ns-dashboard-welcome-copy">
          <div className="ns-dashboard-eyebrow">
            <CalendarDays size={13} />
            <span>{formattedDate}</span>
          </div>
          <h1>{greeting}, {user?.name || user?.fullName || "Admin"}.</h1>
          <p>Here’s what’s happening across your store today.</p>
        </div>
        <div className="ns-dashboard-welcome-actions">
          <button className="ns-dashboard-button is-primary" onClick={onAddProduct} type="button">
            <Plus size={16} />
            Add product
          </button>
          <button className="ns-dashboard-button is-secondary" onClick={onViewOrders} type="button">
            <ShoppingCart size={16} />
            View orders
          </button>
        </div>
        <span className="ns-dashboard-welcome-glow" aria-hidden="true" />
      </motion.section>

      <div className="ns-dashboard-stats-grid">
        {stats.map((stat, index) => (
          <StatCard key={stat.label} {...stat} index={index} reduceMotion={reduceMotion} />
        ))}
      </div>

      <div className="ns-dashboard-chart-grid">
        <GlassPanel className="ns-dashboard-revenue-panel">
          <SectionHeading
            title="Revenue overview"
            description="Monthly revenue performance for the last 12 months"
            action={<span className="ns-dashboard-range-pill">Last 12 months</span>}
          />
          <RevenueChart data={monthlyRevenue} />
        </GlassPanel>

        <GlassPanel className="ns-dashboard-orders-panel">
          <SectionHeading
            title="Orders"
            description="Orders placed this week"
            action={<span className="ns-dashboard-order-total">{weeklyOrders.length} orders</span>}
          />
          <OrdersChart values={weeklyOrderValues} />
        </GlassPanel>
      </div>

      <div className="ns-dashboard-table-grid">
        <GlassPanel>
          <SectionHeading
            title="Recent orders"
            description="Latest customer purchases across your store"
            action={
              <button className="ns-dashboard-text-action" onClick={onViewOrders} type="button">
                View all <ArrowUpRight size={14} />
              </button>
            }
          />
          <OrderTable orders={recentOrders} />
        </GlassPanel>

        <GlassPanel>
          <SectionHeading
            title="Low stock"
            description="Products that need attention"
            action={<span className="ns-dashboard-count-pill">{lowStockProducts.length} items</span>}
          />
          <LowStockTable products={stockAttention} />
        </GlassPanel>
      </div>

      <div className="ns-dashboard-bottom-grid">
        <GlassPanel>
          <SectionHeading
            title="Top selling products"
            description="Products ranked by units sold"
            action={<Activity size={17} className="ns-dashboard-heading-icon" />}
          />
          <TopProducts products={topProducts} unitSoldMap={unitSoldMap} />
        </GlassPanel>

        <GlassPanel>
          <SectionHeading
            title="Store activity"
            description="A quick snapshot of your store"
            action={<Clock3 size={17} className="ns-dashboard-heading-icon" />}
          />
          <ActivityList
            signup={newSignupUsers[0]}
            latestOrder={latestOrder}
            lowStockCount={lowStockProducts.length}
            productCount={products.length}
          />
        </GlassPanel>
      </div>
    </div>
  );
}
