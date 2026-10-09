import React, { useEffect, useState } from "react";
import { SectionHeader, Badge, Icon } from "./AdminDashboard";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

const Customer = () => {
  const { getAllCustomers, deleteCustomer } = useAuth();
  const { showToast } = useToast();

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingCustomerId, setDeletingCustomerId] = useState(null);
  const [customerToDelete, setCustomerToDelete] = useState(null);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        setLoading(true);

        const result = await getAllCustomers();

        // Supports either:
        // return customersArray
        // OR return { customers: customersArray }
        const customerData = Array.isArray(result)
          ? result
          : result?.customers || [];

        setCustomers(customerData);
      } catch (error) {
        console.error("Get all customers error:", error);

        showToast(
          error?.message || "Failed to fetch customers.",
          "error"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, [getAllCustomers, showToast]);

  const getInitials = (name = "") => {
    return name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  const formatDate = (date) => {
    if (!date) return "No orders";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "—";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatCurrency = (amount) => {
    return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
  };

  const handleDeleteCustomer = async () => {
    if (!customerToDelete) return;

    const customer = customerToDelete;

    try {
      setDeletingCustomerId(customer._id);

      await deleteCustomer(customer._id);

      setCustomers((current) =>
        current.filter((item) => item._id !== customer._id)
      );

      setCustomerToDelete(null);

      showToast(
        "Customer deleted successfully.",
        "success"
      );
    } catch (error) {
      showToast(
        error?.message || "Failed to delete customer.",
        "error"
      );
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
    link.download = `northstar-customers-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    showToast("Customer report exported successfully.", "success");
  };

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,.035)] md:p-6">
      <SectionHeader
        title="Customers"
        description="Customer accounts, activity and lifetime value"
        action={
          <button
            type="button"
            onClick={handleExportCSV}
            className="cursor-pointer inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!customers.length}
          >
            <Icon name="download" size={16} />
            Export CSV
          </button>
        }
      />

      <div className="mt-5 overflow-hidden rounded-2xl border border-neutral-200">
        <div className="max-h-[65vh] overflow-auto scrollbar-thin">
          <table className="w-full min-w-[840px] text-sm">
            <thead className="sticky top-0 z-10 border-b border-neutral-200 bg-neutral-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Customer
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Orders
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Total Spend
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Last Order
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Status
                </th>

                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-neutral-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="6"
                    className="px-4 py-12 text-center text-sm text-neutral-400"
                  >
                    Loading customers...
                  </td>
                </tr>
              ) : customers.length > 0 ? (
                customers.map((customer) => {
                  const status =
                    String(customer.status || "inactive").toLowerCase();

                  return (
                    <tr
                      key={customer._id}
                      className="transition hover:bg-neutral-50"
                    >
                      {/* Customer */}
                      <td className="px-4 py-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="grid size-9 shrink-0 place-items-center rounded-full bg-neutral-900 text-xs font-semibold text-white">
                            {getInitials(customer.fullName)}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate font-medium text-neutral-900">
                              {customer.fullName || "Unknown customer"}
                            </p>

                            <p className="truncate text-xs text-neutral-400">
                              {customer.email || "No email"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Orders */}
                      <td className="px-4 py-4 text-neutral-700">
                        {Number(customer.orders || 0)}
                      </td>

                      {/* Total Spend */}
                      <td className="px-4 py-4 font-semibold text-neutral-900">
                        {formatCurrency(customer.spent)}
                      </td>

                      {/* Last Order */}
                      <td className="px-4 py-4 text-neutral-500">
                        {formatDate(customer.last)}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-4">
                        {status === "active" ? (
                          <Badge tone="success">Active</Badge>
                        ) : (
                          <Badge tone="warning">
                            {customer.status || "Inactive"}
                          </Badge>
                        )}
                      </td>

                      {/* Action */}
                      <td className="px-4 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setCustomerToDelete(customer)}
                          className="cursor-pointer rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    className="px-4 py-12 text-center text-sm text-neutral-400"
                  >
                    No customers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {customerToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-customer-title"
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
              id="delete-customer-title"
              className="text-lg font-semibold text-neutral-900"
            >
              Delete customer?
            </h2>

            <p className="mt-2 text-sm leading-6 text-neutral-500">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-neutral-800">
                "{customerToDelete.fullName}"
              </span>
              ? Their account will be disabled, while existing order
              and payment history will be preserved.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setCustomerToDelete(null)}
                disabled={deletingCustomerId === customerToDelete._id}
                className="cursor-pointer rounded-xl border border-neutral-200 px-4 py-2.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteCustomer}
                disabled={deletingCustomerId === customerToDelete._id}
                className="cursor-pointer rounded-xl bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deletingCustomerId === customerToDelete._id
                  ? "Deleting..."
                  : "Delete customer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Customer;