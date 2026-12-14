import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  ArrowDownToLine,
  ChevronDown,
  Clock3,
  CreditCard,
  Package,
  Search,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContextValue.js";
import { useToast } from "../../context/ToastContextValue.js";

const EMPTY_ORDERS = [];

const currency = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const getCustomerName = (order) =>
  order?.user?.fullName || order?.user?.name || order?.user?.email || "Unknown customer";

const getItemCount = (order) =>
  order?.items?.reduce((total, item) => total + Number(item?.quantity || 0), 0) || 0;

const getProductSummary = (order) => {
  const items = order?.items || [];
  if (!items.length) return "No products";
  const firstName = items[0]?.product?.name || "Product";
  return items.length === 1 ? firstName : `${firstName} + ${items.length - 1} more`;
};

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const formatStatus = (value) =>
  String(value || "unknown").replace(/[-_]/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

function MetricCard({ icon: Icon, label, value, detail, tone = "default" }) {
  return (
    <motion.article className={`ns-management-metric${tone === "accent" ? " is-accent" : ""}`} whileHover={{ y: -3 }} transition={{ duration: 0.18 }}>
      <div className="ns-management-metric-top">
        <span className="ns-management-metric-label">{label}</span>
        <span className="ns-management-metric-icon"><Icon size={18} /></span>
      </div>
      <strong className="ns-management-metric-value">{value}</strong>
      <span className="ns-management-metric-detail">{detail}</span>
    </motion.article>
  );
}

function OrderStatus({ status }) {
  const toneByStatus = {
    delivered: "success",
    cancelled: "danger",
    pending: "warning",
    confirmed: "accent",
    processing: "accent",
    shipped: "accent",
  };
  const tone = toneByStatus[String(status || "").toLowerCase()] || "neutral";
  return (
    <span className={`ns-management-chip is-${tone}`}>
      <span className="ns-management-chip-dot" />
      {formatStatus(status)}
    </span>
  );
}

function PaymentStatus({ status }) {
  const isPaid = String(status || "").toLowerCase() === "paid";
  return (
    <span className={`ns-management-chip ${isPaid ? "is-success" : "is-warning"}`}>
      <span className="ns-management-chip-dot" />
      {isPaid ? "Paid" : formatStatus(status || "pending")}
    </span>
  );
}

function DeleteOrderDialog({ order, busy, onCancel, onConfirm }) {
  return (
    <AnimatePresence>
      {order && (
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
            aria-labelledby="ns-delete-order-title"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            <div className="ns-management-modal-icon is-danger"><AlertTriangle size={21} /></div>
            <button type="button" className="ns-management-modal-close" onClick={onCancel} disabled={busy} aria-label="Close confirmation"><X size={18} /></button>
            <p className="ns-management-eyebrow">ORDER ACTION</p>
            <h2 id="ns-delete-order-title">Remove this order?</h2>
            <p className="ns-management-modal-copy">
              Order <strong>#{order._id?.slice(-8)}</strong> will be removed from the admin list. Its order and payment history will be preserved, as described by the existing admin action.
            </p>
            <div className="ns-management-modal-actions">
              <button type="button" className="ns-management-button is-secondary" onClick={onCancel} disabled={busy}>Keep order</button>
              <button type="button" className="ns-management-button is-danger" onClick={onConfirm} disabled={busy}>
                <Trash2 size={16} /> {busy ? "Removing…" : "Remove order"}
              </button>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function Orders({ orders, onOrderDeleted }) {
  const { deleteAdminOrder } = useAuth();
  const { showToast } = useToast();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [deletingOrderId, setDeletingOrderId] = useState(null);
  const [orderToDelete, setOrderToDelete] = useState(null);

  const safeOrders = Array.isArray(orders) ? orders : EMPTY_ORDERS;

  const metrics = useMemo(() => {
    const paidOrders = safeOrders.filter((order) => String(order?.paymentStatus || "").toLowerCase() === "paid");
    const paidRevenue = paidOrders.reduce((sum, order) => sum + Number(order?.totalAmount || 0), 0);
    const awaitingAction = safeOrders.filter((order) => ["pending", "confirmed"].includes(String(order?.orderStatus || "").toLowerCase())).length;
    const inTransit = safeOrders.filter((order) => ["processing", "shipped"].includes(String(order?.orderStatus || "").toLowerCase())).length;

    return { total: safeOrders.length, paidRevenue, awaitingAction, inTransit };
  }, [safeOrders]);

  const filteredOrders = useMemo(() => {
    const search = query.trim().toLowerCase();
    return safeOrders.filter((order) => {
      const orderId = String(order?._id || "").toLowerCase();
      const shortOrderId = orderId.slice(-8);
      const customerName = getCustomerName(order).toLowerCase();
      const customerEmail = String(order?.user?.email || "").toLowerCase();
      const productNames = (order?.items || [])
        .map((item) => item?.product?.name || "")
        .join(" ")
        .toLowerCase();
      const matchesSearch = !search || [orderId, shortOrderId, customerName, customerEmail, productNames].some((value) => value.includes(search));
      const matchesStatus = !statusFilter || String(order?.orderStatus || "") === statusFilter;
      const matchesPayment = !paymentFilter || (
        paymentFilter === "paid"
          ? String(order?.paymentStatus || "").toLowerCase() === "paid"
          : String(order?.paymentStatus || "").toLowerCase() !== "paid"
      );
      return matchesSearch && matchesStatus && matchesPayment;
    });
  }, [safeOrders, query, statusFilter, paymentFilter]);

  useEffect(() => {
    if (!orderToDelete || deletingOrderId) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOrderToDelete(null);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [orderToDelete, deletingOrderId]);

  const handleDeleteOrder = async () => {
    if (!orderToDelete) return;
    const orderId = orderToDelete._id;

    try {
      setDeletingOrderId(orderId);
      await deleteAdminOrder(orderId);
      onOrderDeleted?.(orderId);
      setOrderToDelete(null);
      showToast("Order removed from the admin list.", "success");
    } catch (error) {
      showToast(error?.message || "Failed to remove order.", "error");
    } finally {
      setDeletingOrderId(null);
    }
  };

  const handleExportOrders = () => {
    if (!filteredOrders.length) {
      showToast("There are no orders in the current view to export.", "warning");
      return;
    }

    const headers = ["Order ID", "Customer", "Email", "Products", "Items", "Date", "Total Amount", "Payment Status", "Order Status"];
    const rows = filteredOrders.map((order) => [
      order?._id || "",
      getCustomerName(order),
      order?.user?.email || "",
      (order?.items || []).map((item) => item?.product?.name || "Unknown product").join(", "),
      getItemCount(order),
      order?.createdAt ? new Date(order.createdAt).toLocaleDateString("en-IN") : "",
      Number(order?.totalAmount || 0),
      order?.paymentStatus || "Pending",
      order?.orderStatus || "",
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map((value) => {
        const raw = String(value ?? "");
        const safe = /^[\s]*[=+@-]/.test(raw) ? `'${raw}` : raw;
        return `"${safe.replace(/"/g, '""')}"`;
      }).join(","))
      .join("\r\n");

    const blob = new Blob(["\uFEFF", csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `northstar-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`Exported ${filteredOrders.length} order${filteredOrders.length === 1 ? "" : "s"}.`, "success");
  };

  const clearFilters = () => {
    setQuery("");
    setStatusFilter("");
    setPaymentFilter("");
  };

  const hasFilters = Boolean(query || statusFilter || paymentFilter);

  return (
    <section className="ns-management ns-orders-page">
      <header className="ns-management-heading">
        <div>
          <p className="ns-management-eyebrow"><ShoppingBag size={13} /> ORDER MANAGEMENT</p>
          <h2>Orders</h2>
          <p className="ns-management-description">Review purchases, payment progress and fulfillment at a glance.</p>
        </div>
        <button type="button" className="ns-management-button is-secondary" onClick={handleExportOrders}>
          <ArrowDownToLine size={17} /> Export CSV
        </button>
      </header>

      <div className="ns-management-metrics-grid">
        <MetricCard icon={ShoppingBag} label="Total orders" value={metrics.total.toLocaleString("en-IN")} detail="Orders currently in your admin list" />
        <MetricCard icon={Clock3} label="Awaiting action" value={metrics.awaitingAction.toLocaleString("en-IN")} detail="Pending or confirmed orders" tone={metrics.awaitingAction > 0 ? "accent" : "default"} />
        <MetricCard icon={Truck} label="In fulfillment" value={metrics.inTransit.toLocaleString("en-IN")} detail="Processing or shipped orders" />
        <MetricCard icon={CreditCard} label="Paid revenue" value={currency(metrics.paidRevenue)} detail={`${safeOrders.filter((order) => String(order?.paymentStatus || "").toLowerCase() === "paid").length} paid orders`} />
      </div>

      <section className="ns-management-panel">
        <div className="ns-management-panel-heading">
          <div>
            <h3>Order activity</h3>
            <p>Search customers and products, filter statuses or export the current result.</p>
          </div>
          <span className="ns-management-count">{filteredOrders.length} of {safeOrders.length} orders</span>
        </div>

        <div className="ns-management-toolbar">
          <label className="ns-management-search" htmlFor="ns-order-search">
            <Search size={17} aria-hidden="true" />
            <input id="ns-order-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search order, customer, product…" />
            {query && <button type="button" className="ns-management-clear-search" onClick={() => setQuery("")} aria-label="Clear order search"><X size={15} /></button>}
          </label>

          <label className="ns-management-select-wrap">
            <Truck size={15} aria-hidden="true" />
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by order status">
              <option value="">All order statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </label>

          <label className="ns-management-select-wrap">
            <CreditCard size={15} aria-hidden="true" />
            <select value={paymentFilter} onChange={(event) => setPaymentFilter(event.target.value)} aria-label="Filter by payment status">
              <option value="">All payments</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Not paid</option>
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </label>

          {hasFilters && <button type="button" className="ns-management-text-button" onClick={clearFilters}>Clear filters</button>}
        </div>

        <div className="ns-management-table-wrap ns-scrollbar">
          <table className="ns-management-table ns-orders-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Date</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Fulfillment</th>
                <th className="is-right">Action</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {filteredOrders.map((order) => (
                  <motion.tr key={order._id} layout initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.16 }}>
                    <td>
                      <span className="ns-management-order-id">#{order?._id?.slice(-8) || "—"}</span>
                      <small className="ns-management-cell-subtext">{getItemCount(order)} item{getItemCount(order) === 1 ? "" : "s"}</small>
                    </td>
                    <td>
                      <div className="ns-order-customer">
                        <span className="ns-order-avatar">{getCustomerName(order).trim().charAt(0).toUpperCase() || "C"}</span>
                        <span className="ns-order-customer-copy">
                          <strong>{getCustomerName(order)}</strong>
                          <small>{order?.user?.email || "Email not available"}</small>
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="ns-order-product-summary">
                        <span className="ns-order-product-icon"><Package size={16} /></span>
                        <span title={getProductSummary(order)}>{getProductSummary(order)}</span>
                      </div>
                    </td>
                    <td><span className="ns-management-secondary">{formatDate(order?.createdAt)}</span></td>
                    <td><strong className="ns-management-primary-copy">{currency(order?.totalAmount)}</strong></td>
                    <td><PaymentStatus status={order?.paymentStatus} /></td>
                    <td><OrderStatus status={order?.orderStatus} /></td>
                    <td>
                      <div className="ns-management-row-actions">
                        <button type="button" className="ns-management-icon-action is-danger" onClick={() => setOrderToDelete(order)} disabled={deletingOrderId === order._id} aria-label={`Remove order ${order?._id?.slice(-8) || ""}`} title="Remove from admin list">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={8}>
                    <div className="ns-management-empty">
                      <span className="ns-management-empty-icon"><ShoppingBag size={23} /></span>
                      <strong>{safeOrders.length === 0 ? "No orders yet" : "No orders match these filters"}</strong>
                      <p>{safeOrders.length === 0 ? "Orders placed by customers will appear here." : "Try another search term or clear the active filters."}</p>
                      {hasFilters && <button type="button" className="ns-management-button is-secondary" onClick={clearFilters}>Clear filters</button>}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <DeleteOrderDialog
        order={orderToDelete}
        busy={Boolean(orderToDelete && deletingOrderId === orderToDelete._id)}
        onCancel={() => setOrderToDelete(null)}
        onConfirm={handleDeleteOrder}
      />
    </section>
  );
}
