import { useMemo } from "react";
import { MotionConfig, motion } from "motion/react";
import {
  Activity,
  Banknote,
  ChartNoAxesCombined,
  CreditCard,
  Package,
  ShoppingCart,
  Users,
} from "lucide-react";
import "../styles/admin-insights.css";

const EMPTY_ARRAY = Object.freeze([]);

const CATEGORY_COLORS = [
  "#D32F45",
  "#F06A7B",
  "#A91E34",
  "#E5A0AA",
  "#873244",
  "#C9B0B4",
  "#8D7479",
];

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const formatPercentage = (value) => `${Number(value || 0).toFixed(2)}%`;

const formatCompactCurrency = (amount) => {
  const value = Number(amount || 0);
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(0)}k`;
  return `₹${Math.round(value)}`;
};

function AnalyticsMetric({ icon: Icon, label, value, detail, accent = false }) {
  return (
    <motion.article
      className={`ns-insights-metric${accent ? " is-accent" : ""}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32 }}
      whileHover={{ y: -3 }}
    >
      <div className="ns-insights-metric-top">
        <span className="ns-insights-metric-label">{label}</span>
        <span className="ns-insights-metric-icon"><Icon size={17} /></span>
      </div>
      <strong className="ns-insights-metric-value">{value}</strong>
      <span className="ns-insights-metric-detail">{detail}</span>
    </motion.article>
  );
}

function RevenueTrendChart({ data, totalRevenue }) {
  const width = 760;
  const height = 250;
  const padding = { top: 18, right: 18, bottom: 35, left: 54 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const values = data.map((item) => Number(item.revenue) || 0);
  const maxValue = Math.max(...values, 1);
  const points = values.map((value, index) => ({
    x: padding.left + (data.length <= 1 ? chartWidth / 2 : (index / (data.length - 1)) * chartWidth),
    y: padding.top + chartHeight - (value / maxValue) * chartHeight,
    value,
    label: data[index]?.month || "",
  }));
  const linePath = points
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(2)},${point.y.toFixed(2)}`)
    .join(" ");
  const areaPath = points.length
    ? `${linePath} L ${points[points.length - 1].x},${padding.top + chartHeight} L ${points[0].x},${padding.top + chartHeight} Z`
    : "";
  const gridValues = [1, 0.66, 0.33, 0];

  return (
    <div className="ns-analytics-chart-wrap">
      <div className="ns-analytics-chart-meta">
        <div>
          <span className="ns-analytics-chart-kicker">PAID REVENUE</span>
          <strong>{formatCurrency(totalRevenue)}</strong>
        </div>
        <span className="ns-analytics-period">Last 12 months</span>
      </div>
      {values.every((value) => value === 0) ? (
        <div className="ns-insights-chart-empty">
          <ChartNoAxesCombined size={24} />
          <strong>No paid revenue recorded</strong>
          <span>Revenue will appear here after paid orders are recorded.</span>
        </div>
      ) : (
        <svg
          className="ns-analytics-line-chart"
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          role="img"
          aria-label="Monthly paid revenue trend for the last 12 months"
        >
          <defs>
            <linearGradient id="nsRevenueArea" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#D32F45" stopOpacity="0.29" />
              <stop offset="100%" stopColor="#D32F45" stopOpacity="0.015" />
            </linearGradient>
            <linearGradient id="nsRevenueLine" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="#A91E34" />
              <stop offset="100%" stopColor="#F06A7B" />
            </linearGradient>
          </defs>

          {gridValues.map((fraction) => {
            const y = padding.top + chartHeight * (1 - fraction);
            return (
              <g key={fraction}>
                <line
                  x1={padding.left}
                  x2={width - padding.right}
                  y1={y}
                  y2={y}
                  stroke="rgba(244,242,239,.105)"
                  strokeDasharray="4 7"
                />
                <text x={padding.left - 10} y={y + 3} textAnchor="end" className="ns-analytics-axis-label">
                  {formatCompactCurrency(maxValue * fraction)}
                </text>
              </g>
            );
          })}

          {areaPath && <path d={areaPath} fill="url(#nsRevenueArea)" />}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke="url(#nsRevenueLine)"
              strokeWidth="3.3"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          )}
          {points.map((point, index) => (
            <g key={`${point.label}-${index}`}>
              <circle cx={point.x} cy={point.y} r="7" fill="#D32F45" opacity="0.13" />
              <circle cx={point.x} cy={point.y} r="3.8" fill="#211b1d" stroke="#F06A7B" strokeWidth="2" />
              <title>{`${point.label}: ${formatCurrency(point.value)}`}</title>
              <text
                x={point.x}
                y={height - 10}
                textAnchor="middle"
                className="ns-analytics-axis-label"
              >
                {point.label}
              </text>
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}

function CategoryBreakdown({ items }) {
  const radius = 66;
  const circumference = 2 * Math.PI * radius;
  const segments = items.map((item, index) => {
    const offset = items
      .slice(0, index)
      .reduce((sum, previous) => sum + (previous.percentage / 100) * circumference, 0);
    const length = (item.percentage / 100) * circumference;

    return {
      ...item,
      color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
      dashArray: `${length} ${circumference - length}`,
      dashOffset: -offset,
    };
  });

  return (
    <div className="ns-analytics-category-content">
      {segments.length ? (
        <>
          <div className="ns-analytics-donut-wrap">
            <svg viewBox="0 0 180 180" role="img" aria-label="Paid product revenue share by category">
              <circle cx="90" cy="90" r={radius} fill="none" stroke="rgba(244,242,239,.075)" strokeWidth="17" />
              {segments.map((segment) => (
                <circle
                  key={segment.name}
                  cx="90"
                  cy="90"
                  r={radius}
                  fill="none"
                  stroke={segment.color}
                  strokeWidth="17"
                  strokeDasharray={segment.dashArray}
                  strokeDashoffset={segment.dashOffset}
                  transform="rotate(-90 90 90)"
                  strokeLinecap="butt"
                >
                  <title>{`${segment.name}: ${formatPercentage(segment.percentage)}`}</title>
                </circle>
              ))}
              <text x="90" y="85" textAnchor="middle" className="ns-analytics-donut-total">{segments.length}</text>
              <text x="90" y="104" textAnchor="middle" className="ns-analytics-donut-caption">CATEGORIES</text>
            </svg>
          </div>
          <div className="ns-analytics-category-list">
            {segments.map((segment) => (
              <div className="ns-analytics-category-row" key={segment.name}>
                <span className="ns-analytics-category-dot" style={{ background: segment.color }} />
                <span className="ns-analytics-category-name" title={segment.name}>{segment.name}</span>
                <strong>{formatPercentage(segment.percentage)}</strong>
                <small>{formatCurrency(segment.revenue)}</small>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="ns-insights-chart-empty is-compact">
          <Package size={23} />
          <strong>No category sales yet</strong>
          <span>Category revenue appears after paid orders contain product items.</span>
        </div>
      )}
    </div>
  );
}

const Analytics = ({ orders = EMPTY_ARRAY, products = EMPTY_ARRAY, newSignupUsers = EMPTY_ARRAY }) => {
  const safeOrders = orders;
  const safeProducts = products;
  const safeSignupUsers = newSignupUsers;

  const paidOrders = useMemo(
    () => safeOrders.filter((order) => order.paymentStatus === "paid"),
    [safeOrders]
  );

  const totalRevenue = useMemo(
    () => paidOrders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0),
    [paidOrders]
  );

  const averageOrderValue = paidOrders.length ? totalRevenue / paidOrders.length : 0;

  const cancellationRate = useMemo(() => {
    if (!safeOrders.length) return 0;
    const cancelledOrders = safeOrders.filter(
      (order) => order.orderStatus === "cancelled"
    ).length;
    return (cancelledOrders / safeOrders.length) * 100;
  }, [safeOrders]);

  const monthlyRevenue = useMemo(() => {
    const revenueMap = {};

    paidOrders.forEach((order) => {
      const date = new Date(order.createdAt);
      if (Number.isNaN(date.getTime())) return;

      const key = `${date.getFullYear()}-${date.getMonth()}`;
      revenueMap[key] = (revenueMap[key] || 0) + Number(order.totalAmount || 0);
    });

    const result = [];
    const today = new Date();

    for (let index = 11; index >= 0; index -= 1) {
      const date = new Date(today.getFullYear(), today.getMonth() - index, 1);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      result.push({
        month: date.toLocaleString("en-US", { month: "short" }),
        revenue: revenueMap[key] || 0,
      });
    }

    return result;
  }, [paidOrders]);

  const productCategoryMap = useMemo(() => {
    const map = new Map();
    safeProducts.forEach((product) => {
      if (product?._id) {
        map.set(String(product._id), product.category || "Other");
      }
    });
    return map;
  }, [safeProducts]);

  const salesByCategory = useMemo(() => {
    const categoryRevenue = {};

    paidOrders.forEach((order) => {
      order.items?.forEach((item) => {
        const populatedProduct =
          item.product && typeof item.product === "object" ? item.product : null;
        const productId = populatedProduct?._id || item.product;
        const category =
          populatedProduct?.category ||
          productCategoryMap.get(String(productId)) ||
          "Other";
        const itemRevenue = Number(item.price || 0) * Number(item.quantity || 0);

        categoryRevenue[category] = (categoryRevenue[category] || 0) + itemRevenue;
      });
    });

    const totalCategoryRevenue = Object.values(categoryRevenue).reduce(
      (sum, value) => sum + value,
      0
    );

    if (!totalCategoryRevenue) return [];

    return Object.entries(categoryRevenue)
      .map(([name, revenue]) => ({
        name,
        revenue,
        percentage: (revenue / totalCategoryRevenue) * 100,
      }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [paidOrders, productCategoryMap]);

  const paidRate = safeOrders.length
    ? (paidOrders.length / safeOrders.length) * 100
    : 0;

  return (
    <MotionConfig reducedMotion="user">
    <div className="ns-insights ns-analytics-page">
      <header className="ns-insights-heading">
        <div>
          <p className="ns-insights-eyebrow"><ChartNoAxesCombined size={13} /> STORE PERFORMANCE</p>
          <h1>Analytics</h1>
          <p className="ns-insights-description">
            Track paid revenue, order performance and product category contribution.
          </p>
        </div>
        <span className="ns-analytics-live-label"><span /> Based on current store data</span>
      </header>

      <section className="ns-insights-metrics-grid" aria-label="Analytics summary">
        <AnalyticsMetric
          icon={Banknote}
          label="Total revenue"
          value={formatCurrency(totalRevenue)}
          detail={`${paidOrders.length.toLocaleString("en-IN")} paid orders`}
          accent
        />
        <AnalyticsMetric
          icon={ShoppingCart}
          label="Average order value"
          value={formatCurrency(averageOrderValue)}
          detail="Average of paid order totals"
        />
        <AnalyticsMetric
          icon={CreditCard}
          label="Paid orders"
          value={paidOrders.length.toLocaleString("en-IN")}
          detail={`${safeOrders.length.toLocaleString("en-IN")} total orders`}
        />
        <AnalyticsMetric
          icon={Activity}
          label="Cancellation rate"
          value={formatPercentage(cancellationRate)}
          detail="Cancelled orders ÷ all orders"
        />
      </section>

      <section className="ns-analytics-main-grid">
        <motion.article
          className="ns-insights-panel ns-analytics-revenue-panel"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, delay: 0.05 }}
        >
          <div className="ns-insights-panel-heading">
            <div>
              <h2>Revenue trend</h2>
              <p>Monthly revenue from paid orders over the last 12 months.</p>
            </div>
            <span className="ns-analytics-panel-icon"><ChartNoAxesCombined size={17} /></span>
          </div>
          <RevenueTrendChart data={monthlyRevenue} totalRevenue={totalRevenue} />
        </motion.article>

        <motion.article
          className="ns-insights-panel ns-analytics-category-panel"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, delay: 0.1 }}
        >
          <div className="ns-insights-panel-heading">
            <div>
              <h2>Sales by category</h2>
              <p>Share of paid product-item revenue.</p>
            </div>
            <span className="ns-analytics-panel-icon"><Package size={17} /></span>
          </div>
          <CategoryBreakdown items={salesByCategory} />
        </motion.article>
      </section>

      <section className="ns-insights-panel ns-analytics-summary-panel">
        <div className="ns-insights-panel-heading">
          <div>
            <h2>Store summary</h2>
            <p>Current catalog, signup records and order totals supplied to this view.</p>
          </div>
          <span className="ns-analytics-panel-icon"><Activity size={17} /></span>
        </div>
        <div className="ns-analytics-summary-grid">
          <div className="ns-analytics-summary-item">
            <span className="ns-analytics-summary-icon"><Package size={17} /></span>
            <div><small>Products</small><strong>{safeProducts.length.toLocaleString("en-IN")}</strong></div>
          </div>
          <div className="ns-analytics-summary-item">
            <span className="ns-analytics-summary-icon"><Users size={17} /></span>
            <div><small>New customers</small><strong>{safeSignupUsers.length.toLocaleString("en-IN")}</strong></div>
          </div>
          <div className="ns-analytics-summary-item">
            <span className="ns-analytics-summary-icon"><ShoppingCart size={17} /></span>
            <div><small>Total orders</small><strong>{safeOrders.length.toLocaleString("en-IN")}</strong></div>
          </div>
        </div>
        <div className="ns-analytics-paid-rate">
          <div>
            <span>Paid order share</span>
            <strong>{formatPercentage(paidRate)}</strong>
          </div>
          <div className="ns-analytics-paid-track">
            <span style={{ width: `${Math.min(100, Math.max(0, paidRate))}%` }} />
          </div>
        </div>
      </section>
    </div>
    </MotionConfig>
  );
};

export default Analytics;
