import { useAuth } from "../../../context/AuthContextValue.js";
import { Icon } from "../components/CustomerUI";


export default function Account({
  user,
  wishlistCount,
  onNavigate,
  orders,
}) {

  const { logOut } = useAuth();

  return (
    <section>

      <div className="mb-7">
        <p className="text-xs uppercase tracking-[.18em] text-neutral-400">
          Account
        </p>

        <h1 className="mt-2 text-3xl font-semibold">
          Welcome back, {user?.fullName || "Customer"}.
        </h1>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">

        <div className="rounded-2xl bg-neutral-950 p-6 text-white">
          <div className="grid size-14 place-items-center rounded-full bg-white/10 font-semibold">
            {user?.fullName
              ?.split(" ")
              .map((name) => name[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </div>

          <h2 className="mt-4 font-semibold">
            {user?.fullName}
          </h2>

          <p className="mt-1 text-sm text-white/50">
            {user?.email}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">

          <button
            onClick={() => onNavigate("orders")}
            className="cursor-pointer rounded-2xl border border-neutral-200 bg-white p-5 text-left"
          >
            <p className="font-semibold">
              My orders
            </p>

            <p className="mt-2 text-sm text-neutral-500">
              {orders?.length} orders
            </p>
          </button>

          <button
            onClick={() => onNavigate("wishlist")}
            className="cursor-pointer rounded-2xl border border-neutral-200 bg-white p-5 text-left"
          >
            <p className="font-semibold">
              Wishlist
            </p>

            <p className="mt-2 text-sm text-neutral-500">
              {wishlistCount} items
            </p>
          </button>

          <button
            type="button"
            onClick={logOut}
            className="cursor-pointer flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100"
          >
            <Icon name="logout" size={17} />
            Logout
          </button>

        </div>
      </div>
    </section>
  );
}