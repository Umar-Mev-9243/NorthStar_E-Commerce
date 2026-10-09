// Analytics.jsx

import React, { useMemo } from "react";
import {
  StatCard,
  SectionHeader,
  LineChart,
} from "./AdminDashboard";

const Analytics = ({ orders = [], products = [], newSignupUsers = [], }) => {
  // -----------------------------
  // PAID ORDERS
  // -----------------------------
  const paidOrders = useMemo(() => {
    return orders.filter(
      (order) => order.paymentStatus === "paid"
    );
  }, [orders]);

  // -----------------------------
  // TOTAL REVENUE
  // -----------------------------
  const totalRevenue = useMemo(() => {
    return paidOrders.reduce(
      (sum, order) => sum + Number(order.totalAmount || 0),
      0
    );
  }, [paidOrders]);

  // -----------------------------
  // AVERAGE ORDER VALUE
  // -----------------------------
  const averageOrderValue = useMemo(() => {
    if (!paidOrders.length) return 0;

    return totalRevenue / paidOrders.length;
  }, [paidOrders, totalRevenue]);

  // -----------------------------
  // CANCELLATION RATE
  // -----------------------------
  const cancellationRate = useMemo(() => {
    if (!orders.length) return 0;

    const cancelledOrders = orders.filter(
      (order) => order.orderStatus === "cancelled"
    ).length;

    return (cancelledOrders / orders.length) * 100;
  }, [orders]);

  // -----------------------------
  // MONTHLY REVENUE - LAST 12 MONTHS
  // -----------------------------
  const monthlyRevenue = useMemo(() => {
    const revenueMap = {};

    paidOrders.forEach((order) => {
      const date = new Date(order.createdAt);

      if (Number.isNaN(date.getTime())) return;

      const key = `${date.getFullYear()}-${date.getMonth()}`;

      revenueMap[key] =
        (revenueMap[key] || 0) +
        Number(order.totalAmount || 0);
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
  }, [paidOrders]);

  // -----------------------------
  // PRODUCT ID -> CATEGORY
  // -----------------------------
  const productCategoryMap = useMemo(() => {
    const map = new Map();

    products.forEach((product) => {
      if (product?._id) {
        map.set(
          String(product._id),
          product.category || "Other"
        );
      }
    });

    return map;
  }, [products]);

  // -----------------------------
  // SALES BY CATEGORY
  // -----------------------------
  const salesByCategory = useMemo(() => {
    const categoryRevenue = {};

    paidOrders.forEach((order) => {
      order.items?.forEach((item) => {
        const populatedProduct =
          item.product &&
          typeof item.product === "object"
            ? item.product
            : null;

        const productId =
          populatedProduct?._id || item.product;

        const category =
          populatedProduct?.category ||
          productCategoryMap.get(String(productId)) ||
          "Other";

        const itemRevenue =
          Number(item.price || 0) *
          Number(item.quantity || 0);

        categoryRevenue[category] =
          (categoryRevenue[category] || 0) + itemRevenue;
      });
    });

    const totalCategoryRevenue = Object.values(
      categoryRevenue
    ).reduce((sum, value) => sum + value, 0);

    if (!totalCategoryRevenue) {
      return [];
    }

    return Object.entries(categoryRevenue)
      .map(([name, revenue]) => ({
        name,
        revenue,
        percentage:
          (revenue / totalCategoryRevenue) * 100,
      }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [paidOrders, productCategoryMap]);

  // -----------------------------
  // HELPERS
  // -----------------------------
  const formatCurrency = (amount) => {
    return `₹${Number(amount || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;
  };

  const formatPercentage = (value) => {
    return `${Number(value || 0).toFixed(2)}%`;
  };

  return (
    <div className="space-y-6">

      {/* STAT CARDS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          label="Total Revenue"
          value={formatCurrency(totalRevenue)}
          delta={`${paidOrders.length} paid orders`}
          icon="chart"
        />

        <StatCard
          label="Average Order Value"
          value={formatCurrency(averageOrderValue)}
          delta="Based on paid orders"
          icon="cart"
        />

        <StatCard
          label="Paid Orders"
          value={paidOrders.length}
          delta={`${orders.length} total orders`}
          icon="arrow"
        />

        <StatCard
          label="Cancellation Rate"
          value={formatPercentage(cancellationRate)}
          delta="Of all orders"
          icon="chart"
          negative={cancellationRate > 0}
        />

      </div>

      {/* REVENUE + CATEGORY */}
      <div className="grid gap-6 xl:grid-cols-[1.65fr_1fr]">

        {/* REVENUE */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-5">

          <SectionHeader
            title="Revenue Trend"
            description="Paid revenue for the last 12 months"
            action={
              <span className="text-xs text-neutral-400">
                {formatCurrency(totalRevenue)} total
              </span>
            }
          />

          <LineChart data={monthlyRevenue} />

        </section>

        {/* SALES BY CATEGORY */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-5">

          <SectionHeader
            title="Sales by Category"
            description="Share of paid product revenue"
          />

          <div className="mt-5 space-y-5">

            {salesByCategory.length > 0 ? (
              salesByCategory.map(
                ({ name, revenue, percentage }, index) => (
                  <div key={name}>

                    <div className="mb-2 flex items-center justify-between gap-3 text-sm">

                      <span className="truncate text-neutral-700">
                        {name}
                      </span>

                      <div className="shrink-0 text-right">
                        <span className="font-semibold text-neutral-900">
                          {formatPercentage(percentage)}
                        </span>

                        <span className="ml-2 text-xs text-neutral-400">
                          {formatCurrency(revenue)}
                        </span>
                      </div>

                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-neutral-100">
                      <div
                        className={`h-full rounded-full ${
                          index === 0
                            ? "bg-[#D32F45]"
                            : "bg-neutral-900"
                        }`}
                        style={{
                          width: `${percentage}%`,
                        }}
                      />
                    </div>

                  </div>
                )
              )
            ) : (
              <div className="py-10 text-center text-sm text-neutral-400">
                No sales data available.
              </div>
            )}

          </div>

        </section>

      </div>

      {/* STORE SUMMARY */}
      <section className="rounded-2xl border border-neutral-200 bg-white p-5">

        <SectionHeader
          title="Store Summary"
          description="Current catalog and customer activity"
        />

        <div className="mt-5 grid gap-4 sm:grid-cols-3">

          <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Products
            </p>

            <p className="mt-2 text-2xl font-semibold text-neutral-950">
              {products.length}
            </p>
          </div>

          <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              New Customers
            </p>

            <p className="mt-2 text-2xl font-semibold text-neutral-950">
              {newSignupUsers.length}
            </p>
          </div>

          <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Total Orders
            </p>

            <p className="mt-2 text-2xl font-semibold text-neutral-950">
              {orders.length}
            </p>
          </div>

        </div>

      </section>

    </div>
  );
};

export default Analytics;