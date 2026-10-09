import React, { useMemo, useState } from "react";
import { SectionHeader, Icon, Badge } from "./AdminDashboard";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

const Orders = ({ orders = [], onOrderDeleted, }) => {

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const { deleteAdminOrder } = useAuth();
  const { showToast } = useToast();

  const [deletingOrderId, setDeletingOrderId] = useState(null);
  const [orderToDelete, setOrderToDelete] = useState(null);

  const filteredOrders = useMemo(() => {
    const search = query.trim().toLowerCase();

    return orders.filter((order) => {
      const orderId = order._id?.toString().toLowerCase() || "";

      const customerName =
        order.user?.name?.toLowerCase() ||
        order.user?.fullName?.toLowerCase() ||
        "";

      const customerEmail =
        order.user?.email?.toLowerCase() || "";

      const productNames =
        order.items
          ?.map((item) => item.product?.name || "")
          .join(" ")
          .toLowerCase() || "";

      const matchesSearch =
        !search ||
        orderId.includes(search) ||
        customerName.includes(search) ||
        customerEmail.includes(search) ||
        productNames.includes(search);

      const matchesStatus =
        !statusFilter ||
        order.orderStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, query, statusFilter]);

  const getStatusBadge = (status) => {
    switch (status) {
      case "delivered":
        return <Badge tone="success">Delivered</Badge>;

      case "cancelled":
        return <Badge tone="danger">Cancelled</Badge>;

      case "pending":
        return <Badge tone="warning">Pending</Badge>;

      case "confirmed":
        return <Badge tone="accent">Confirmed</Badge>;

      case "processing":
        return <Badge tone="accent">Processing</Badge>;

      case "shipped":
        return <Badge tone="accent">Shipped</Badge>;

      default:
        return <Badge tone="warning">{status || "Unknown"}</Badge>;
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getCustomerName = (order) => {
    return (
      order.user?.fullName ||
      order.user?.email ||
      "Unknown customer"
    );
  };

  const getProductSummary = (order) => {
    if (!order.items?.length) {
      return "No products";
    }

    const firstProduct =
      order.items[0]?.product?.name || "Product";

    if (order.items.length === 1) {
      return firstProduct;
    }

    return `${firstProduct} + ${order.items.length - 1} more`;
  };

  const handleDeleteAdminOrder = async () => {
    if (!orderToDelete) return;

    const order = orderToDelete;

    try {
      setDeletingOrderId(order._id);

      await deleteAdminOrder(order._id);

      onOrderDeleted?.(order._id);

      setOrderToDelete(null);

      showToast(
        "Order removed from admin list.",
        "success"
      );
    } catch (error) {
      showToast(
        error?.message || "Failed to remove order.",
        "error"
      );
    } finally {
      setDeletingOrderId(null);
    }
  };

  const handleExportOrders = () => {
    if (!filteredOrders.length) {
      alert("No orders available to export.");
      return;
    }

    const headers = [
      "Order ID",
      "Customer",
      "Email",
      "Products",
      "Items",
      "Date",
      "Total Amount",
      "Payment Status",
      "Order Status",
    ];

    const rows = filteredOrders.map((order) => {
      const products =
        order.items
          ?.map((item) => item.product?.name || "Unknown Product")
          .join(", ") || "";

      const totalItems =
        order.items?.reduce(
          (total, item) => total + Number(item.quantity || 0),
          0
        ) || 0;

      return [
        order._id || "",
        order.user?.name || order.user?.fullName || "",
        order.user?.email || "",
        products,
        totalItems,
        order.createdAt
          ? new Date(order.createdAt).toLocaleDateString("en-IN")
          : "",
        Number(order.totalAmount || 0),
        order.paymentStatus || "Pending",
        order.orderStatus || "",
      ];
    });

    const csvContent = [
      headers,
      ...rows,
    ]
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `northstar-orders-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,.035)] md:p-6">

      <SectionHeader
        title="Orders"
        description="Manage payments, fulfillment and delivery status"
        action={
          <button
            type="button"
            onClick={handleExportOrders}
            className="cursor-pointer inline-flex items-center gap-2 rounded-xl border border-neutral-200 px-4 py-2 text-sm font-medium transition hover:bg-neutral-50"
          >
            <Icon name="download" size={16} />
            Export
          </button>
        }
      />

      {/* Filters */}
      <div className="mt-5 flex flex-wrap gap-3">

        {/* Search */}
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search orders..."
          className="w-64 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm outline-none transition placeholder:text-neutral-400 focus:border-neutral-400"
        />

        {/* Status */}
        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="cursor-pointer appearance-none rounded-xl border border-neutral-200 bg-white px-4 py-2.5 pr-9 text-sm font-medium text-neutral-700 outline-none transition hover:bg-neutral-50"
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400">
            ▾
          </span>
        </div>

        {/* Result count */}
        <div className="flex items-center rounded-xl border border-neutral-200 px-4 py-2.5 text-sm text-neutral-500">
          {filteredOrders.length} orders
        </div>
      </div>

      {/* Table */}
      <div className="mt-5 overflow-hidden rounded-2xl border border-neutral-200">
        <div className="max-h-[65vh] overflow-auto scrollbar-thin">

          <table className="w-full min-w-[1000px] text-left text-sm">

            <thead className="sticky top-0 z-10 border-b border-neutral-200 bg-neutral-50">
              <tr>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Order
                </th>

                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Customer
                </th>

                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Products
                </th>

                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Date
                </th>

                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Total
                </th>

                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Payment
                </th>

                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Order Status
                </th>

                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-neutral-100">

              {filteredOrders.length > 0 ? (
                filteredOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="transition hover:bg-neutral-50"
                  >

                    {/* Order */}
                    <td className="px-4 py-4">
                      <p className="font-semibold text-neutral-900">
                        #{order._id?.slice(-8)}
                      </p>
                    </td>

                    {/* Customer */}
                    <td className="px-4 py-4">
                      <p className="font-medium text-neutral-900">
                        {getCustomerName(order)}
                      </p>

                      <p className="mt-0.5 text-xs text-neutral-400">
                        {order.user?.email || "—"}
                      </p>
                    </td>

                    {/* Products */}
                    <td className="px-4 py-4">
                      <p className="font-medium text-neutral-800">
                        {getProductSummary(order)}
                      </p>

                      <p className="mt-0.5 text-xs text-neutral-400">
                        {order.items?.reduce(
                          (total, item) =>
                            total + Number(item.quantity || 0),
                          0
                        )}{" "}
                        items
                      </p>
                    </td>

                    {/* Date */}
                    <td className="px-4 py-4 text-neutral-500">
                      {formatDate(order.createdAt)}
                    </td>

                    {/* Total */}
                    <td className="px-4 py-4 font-semibold text-neutral-900">
                      ₹
                      {Number(
                        order.totalAmount || 0
                      ).toLocaleString("en-IN")}
                    </td>

                    {/* Payment */}
                    <td className="px-4 py-4">
                      {order.paymentStatus === "paid" ? (
                        <Badge tone="success">
                          Paid
                        </Badge>
                      ) : (
                        <Badge tone="warning">
                          Pending
                        </Badge>
                      )}
                    </td>

                    {/* Order Status */}
                    <td className="px-4 py-4">
                      {getStatusBadge(order.orderStatus)}
                    </td>

                    {/* Action */}
                    <td className="px-4 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setOrderToDelete(order)}
                        className="cursor-pointer rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="8"
                    className="px-4 py-12 text-center text-sm text-neutral-400"
                  >
                    No orders found.
                  </td>
                </tr>
              )}

            </tbody>
          </table>

        </div>
      </div>
      
      {orderToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-order-title"
            className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M12 9v4" strokeLinecap="round" />
                <path d="M12 17h.01" strokeLinecap="round" />
                <path
                  d="M10.3 3.9 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <h2
              id="delete-order-title"
              className="text-lg font-semibold text-neutral-900"
            >
              Remove order?
            </h2>

            <p className="mt-2 text-sm leading-6 text-neutral-500">
              Are you sure you want to remove order{" "}
              <span className="font-semibold text-neutral-800">
                #{orderToDelete._id?.slice(-8)}
              </span>
              {" "}from the admin list? Its order and payment history
              will be preserved.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setOrderToDelete(null)}
                disabled={deletingOrderId === orderToDelete._id}
                className="cursor-pointer rounded-xl border border-neutral-200 px-4 py-2.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteAdminOrder}
                disabled={deletingOrderId === orderToDelete._id}
                className="cursor-pointer rounded-xl bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deletingOrderId === orderToDelete._id
                  ? "Removing..."
                  : "Remove order"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Orders;