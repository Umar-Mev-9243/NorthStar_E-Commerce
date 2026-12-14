import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  AlertTriangle,
  ArrowDownToLine,
  CircleUserRound,
  Search,
  ShoppingBag,
  Trash2,
  Users,
  UserRoundCheck,
  Wallet,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContextValue.js";
import { useToast } from "../../context/ToastContextValue.js";
import "../styles/admin-insights.css";

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date) => {
  if (!date) return "No orders yet";

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getInitials = (name = "") =>
  String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "NS";

function CustomerMetric({ icon: Icon, label, value, detail, accent = false }) {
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

function CustomerStatus({ status }) {
  const normalized = String(status || "inactive").toLowerCase();
  const isActive = normalized === "active";

  return (
    <span className={`ns-insights-status ${isActive ? "is-active" : "is-inactive"}`}>
      <span className="ns-insights-status-dot" />
      {isActive ? "Active" : status || "Inactive"}
    </span>
  );
}

const Customer = () => {
  const { getAllCustomers, deleteCustomer } = useAuth();
  const { showToast } = useToast();

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingCustomerId, setDeletingCustomerId] = useState(null);
  const [customerToDelete, setCustomerToDelete] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    let isCurrent = true;

    const fetchCustomers = async () => {
      try {
        setLoading(true);
        const result = await getAllCustomers();
        const customerData = Array.isArray(result)
          ? result
          : Array.isArray(result?.customers)
            ? result.customers
            : [];

        if (isCurrent) setCustomers(customerData);
      } catch (error) {
        console.error("Get all customers error:", error);
        if (isCurrent) {
          showToast(error?.message || "Failed to fetch customers.", "error");
        }
      } finally {
        if (isCurrent) setLoading(false);
      }
    };

    fetchCustomers();
    return () => {
      isCurrent = false;
    };
  }, [getAllCustomers, showToast]);

  const customerStats = useMemo(() => {
    const activeCount = customers.filter(
      (customer) => String(customer.status || "inactive").toLowerCase() === "active"
    ).length;
    const customersWithOrders = customers.filter(
      (customer) => Number(customer.orders || 0) > 0
    ).length;
    const totalSpend = customers.reduce(
      (sum, customer) => sum + Number(customer.spent || 0),
      0
    );

    return {
      total: customers.length,
      active: activeCount,
      withOrders: customersWithOrders,
      totalSpend,
    };
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return customers.filter((customer) => {
      const matchesSearch = !normalizedQuery || [
        customer.fullName,
        customer.email,
        customer._id,
      ].some((value) => String(value || "").toLowerCase().includes(normalizedQuery));

      const normalizedStatus = String(customer.status || "inactive").toLowerCase();
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && normalizedStatus === "active") ||
        (statusFilter === "inactive" && normalizedStatus !== "active");

      return matchesSearch && matchesStatus;
    });
  }, [customers, searchQuery, statusFilter]);

  const handleDeleteCustomer = async () => {
    if (!customerToDelete?._id) return;

    const customer = customerToDelete;

    try {
      setDeletingCustomerId(customer._id);
      await deleteCustomer(customer._id);

      setCustomers((current) =>
        current.filter((item) => item._id !== customer._id)
      );
      setCustomerToDelete(null);
      showToast("Customer deleted successfully.", "success");
    } catch (error) {
      showToast(error?.message || "Failed to delete customer.", "error");
    } finally {
      setDeletingCustomerId(null);
    }
  };

  const handleExportCSV = () => {
    if (!customers.length) {
      showToast("No customers available to export.", "error");
      return;
    }

    const headers = [
      "Customer ID",
      "Customer Name",
      "Email",
      "Orders",
      "Total Spend",
      "Last Order",
      "Status",
    ];

    const rows = customers.map((customer) => [
      customer._id || "",
      customer.fullName || "",
      customer.email || "",
      Number(customer.orders || 0),
      Number(customer.spent || 0),
      customer.last ? formatDate(customer.last) : "",
      customer.status || "",
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF", csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `northstar-customers-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast("Customer report exported successfully.", "success");
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="ns-insights ns-customers-page">
      <header className="ns-insights-heading">
        <div>
          <p className="ns-insights-eyebrow"><Users size={13} /> CUSTOMER RELATIONSHIPS</p>
          <h1>Customers</h1>
          <p className="ns-insights-description">
            Understand your customer base, account activity and lifetime value.
          </p>
        </div>
        <button
          type="button"
          className="ns-insights-button is-primary"
          onClick={handleExportCSV}
          disabled={!customers.length}
        >
          <ArrowDownToLine size={16} /> Export CSV
        </button>
      </header>

      <section className="ns-insights-metrics-grid" aria-label="Customer summary">
        <CustomerMetric
          icon={Users}
          label="Total customers"
          value={customerStats.total.toLocaleString("en-IN")}
          detail="Customer records returned by the store"
          accent
        />
        <CustomerMetric
          icon={UserRoundCheck}
          label="Active customers"
          value={customerStats.active.toLocaleString("en-IN")}
          detail="Accounts marked active"
        />
        <CustomerMetric
          icon={ShoppingBag}
          label="Customers with orders"
          value={customerStats.withOrders.toLocaleString("en-IN")}
          detail="Customers with at least one recorded order"
        />
        <CustomerMetric
          icon={Wallet}
          label="Customer spend"
          value={formatCurrency(customerStats.totalSpend)}
          detail="Sum of the customer spend values provided"
        />
      </section>

      <section className="ns-insights-panel">
        <div className="ns-insights-panel-heading">
          <div>
            <h2>Customer directory</h2>
            <p>Search and review customer account activity.</p>
          </div>
          <span className="ns-insights-count">
            {filteredCustomers.length.toLocaleString("en-IN")} of {customers.length.toLocaleString("en-IN")} customers
          </span>
        </div>

        <div className="ns-insights-toolbar">
          <label className="ns-insights-search">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search name, email or customer ID"
              aria-label="Search customers"
            />
            {searchQuery && (
              <button
                type="button"
                className="ns-insights-clear"
                onClick={() => setSearchQuery("")}
                aria-label="Clear customer search"
              >
                <X size={14} />
              </button>
            )}
          </label>

          <label className="ns-insights-select-wrap">
            <span className="sr-only">Filter customers by status</span>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive / other</option>
            </select>
          </label>
        </div>

        <div className="ns-insights-table-wrap">
          <table className="ns-insights-table ns-customer-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Orders</th>
                <th>Total spend</th>
                <th>Last order</th>
                <th>Status</th>
                <th className="is-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6">
                    <div className="ns-insights-loading">
                      <span className="ns-insights-spinner" /> Loading customers…
                    </div>
                  </td>
                </tr>
              ) : filteredCustomers.length > 0 ? (
                filteredCustomers.map((customer, index) => (
                  <motion.tr
                    key={customer._id || customer.email || `${customer.fullName}-${index}`}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: Math.min(index * 0.018, 0.18) }}
                  >
                    <td>
                      <div className="ns-insights-customer-identity">
                        <span className="ns-insights-avatar">{getInitials(customer.fullName)}</span>
                        <span className="ns-insights-customer-copy">
                          <strong>{customer.fullName || "Unknown customer"}</strong>
                          <small>{customer.email || "No email provided"}</small>
                        </span>
                      </div>
                    </td>
                    <td><span className="ns-insights-number">{Number(customer.orders || 0).toLocaleString("en-IN")}</span></td>
                    <td><span className="ns-insights-primary-value">{formatCurrency(customer.spent)}</span></td>
                    <td>{formatDate(customer.last)}</td>
                    <td><CustomerStatus status={customer.status} /></td>
                    <td>
                      <div className="ns-insights-row-actions">
                        <button
                          type="button"
                          className="ns-insights-icon-action is-danger"
                          onClick={() => setCustomerToDelete(customer)}
                          aria-label={`Delete ${customer.fullName || "customer"}`}
                          title="Delete customer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6">
                    <div className="ns-insights-empty">
                      <span className="ns-insights-empty-icon"><CircleUserRound size={21} /></span>
                      <strong>{customers.length ? "No matching customers" : "No customers yet"}</strong>
                      <p>
                        {customers.length
                          ? "Try another search term or status filter."
                          : "Customer accounts will appear here when they are available."}
                      </p>
                      {customers.length > 0 && (searchQuery || statusFilter !== "all") && (
                        <button
                          type="button"
                          className="ns-insights-button is-secondary"
                          onClick={() => {
                            setSearchQuery("");
                            setStatusFilter("all");
                          }}
                        >
                          Clear filters
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <AnimatePresence>
        {customerToDelete && (
          <motion.div
            className="ns-insights-modal-backdrop"
            role="presentation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !deletingCustomerId) {
                setCustomerToDelete(null);
              }
            }}
          >
            <motion.section
              className="ns-insights-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="ns-delete-customer-title"
              initial={{ opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              <button
                type="button"
                className="ns-insights-modal-close"
                onClick={() => setCustomerToDelete(null)}
                disabled={Boolean(deletingCustomerId)}
                aria-label="Close confirmation"
              >
                <X size={17} />
              </button>
              <div className="ns-insights-modal-icon is-danger"><AlertTriangle size={21} /></div>
              <p className="ns-insights-eyebrow">ACCOUNT ACTION</p>
              <h2 id="ns-delete-customer-title">Delete customer?</h2>
              <p className="ns-insights-modal-copy">
                Are you sure you want to delete <strong>{customerToDelete.fullName || "this customer"}</strong>? Their account will be disabled, while existing order and payment history will be preserved.
              </p>
              <div className="ns-insights-modal-actions">
                <button
                  type="button"
                  className="ns-insights-button is-secondary"
                  onClick={() => setCustomerToDelete(null)}
                  disabled={Boolean(deletingCustomerId)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="ns-insights-button is-danger"
                  onClick={handleDeleteCustomer}
                  disabled={Boolean(deletingCustomerId)}
                >
                  <Trash2 size={15} />
                  {deletingCustomerId ? "Deleting…" : "Delete customer"}
                </button>
              </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </MotionConfig>
  );
};

export default Customer;
