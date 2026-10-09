import { useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { Money } from "../components/CustomerUI";
import { useEffect } from "react";
import { useToast } from "../../../context/ToastContext";

export default function Orders({ onNavigate }) {
  const [orders, setOrders] = useState([]);

  const { getAllOrders, deleteOrder } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    (async () => {
      try {
        const Allorders = await getAllOrders();
        console.log(Allorders);
        setOrders(Allorders.orders);

      } catch (error) {
        console.error(error?.response?.data?.message || "cannot fetch orders");

        showToast(error?.response?.data?.message || "cannot fetch orders", "error");

      }
    })()
  }, [])

  const handleDeleteOrder = async (orderId) => {
    try {
      await deleteOrder(orderId);

      setOrders((currentOrders) =>
        currentOrders.filter(
          (order) => order._id !== orderId
        )
      );

      showToast(
        "Order removed from history.",
        "success"
      );
    } catch (error) {
      showToast(
        error?.response?.data?.message ||
        "Failed to delete order.",
        "error"
      );
    }
  };

  return (
    <section>

      <div className="mb-7">
        <p className="text-xs uppercase tracking-[.18em] text-neutral-400">
          Orders
        </p>

        <h1 className="mt-2 text-3xl font-semibold">
          Your order history
        </h1>
      </div>

      <div className="space-y-3">
        {orders.length === 0 && (
          <section className="rounded-3xl border border-dashed border-neutral-300 bg-white p-14 text-center">

            <h2 className="text-xl font-semibold">
              Your order history is empty.
            </h2>

            <p className="mt-2 text-sm text-neutral-500">
              You haven't placed any orders yet.
            </p>

            <button
              onClick={() => onNavigate("shop")}
              className="cursor-pointer mt-5 rounded-xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white"
            >
              Browse products
            </button>

          </section>
        )}
        {orders?.map((order) => (
          <div
            key={order._id}
            className="rounded-2xl border border-neutral-200 bg-white p-5"
          >
            <div key={order._id}>
              {order.items.map((item) => (
                <img
                  key={item._id}
                  src={item.product?.imageUrl}
                  alt={item.product?.name}
                  className="h-16 w-16 rounded-xl object-cover"
                />
              ))}
            </div>

            <div className="flex items-center justify-between">

              <div>
                <p className="font-semibold">
                  Order #{order._id}
                </p>

                <p className="mt-1 text-sm text-neutral-500">
                  {new Date(order.createdAt).toLocaleDateString()} · {order.items.map((item) => (

                    <span key={item._id}>
                      {item.product.name} x {item.quantity}
                    </span>
                  ))}

                </p>
                <button
                  type="button"
                  onClick={() =>
                    handleDeleteOrder(order._id)
                  }
                  className="cursor-pointer rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  Delete
                </button>

              </div>


              <div className="flex items-center gap-4">

                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs text-emerald-700">
                  {order.orderStatus}
                </span>

                <Money value={order.totalAmount} />

              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}