import { AnimatePresence, motion } from "motion/react";
import {
  BarChart3,
  CircleUserRound,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  ChevronRight,
} from "lucide-react";
import { ASCIItoInitials } from "../../../utils/ASCIItoInitials.js";

const NAV_ITEMS = [
  { key: "dashboard", label: "Overview", icon: LayoutDashboard },
  { key: "products", label: "Products", icon: Package },
  { key: "orders", label: "Orders", icon: ShoppingCart },
  { key: "customers", label: "Customers", icon: Users },
  { key: "analytics", label: "Analytics", icon: BarChart3 },
];

export default function AdminSidebar({
  user,
  activeKey,
  collapsed,
  mobileOpen,
  onNavigate,
  onCloseMobile,
}) {
  // Keep the drawer expanded on small screens even when desktop is collapsed.
  const isCompact = collapsed && !mobileOpen;

  const navigateTo = (section) => {
    onNavigate(section);
    onCloseMobile();
  };

  return (
    <>
      <AnimatePresence>
        {mobileOpen && (
          <motion.button
            type="button"
            aria-label="Close navigation menu"
            className="ns-admin-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onCloseMobile}
          />
        )}
      </AnimatePresence>

      <aside
        className={`ns-admin-sidebar${isCompact ? " is-collapsed" : ""}${mobileOpen ? " is-mobile-open" : ""}`}
        aria-label="Admin navigation"
      >
        <button
          type="button"
          className="ns-admin-brand"
          onClick={() => navigateTo("dashboard")}
          aria-label="North Star admin overview"
        >
          <span className="ns-admin-brand-mark" aria-hidden="true">N</span>
          <span className="ns-admin-brand-copy">
            <strong>North Star</strong>
            <small>ADMIN CONSOLE</small>
          </span>
        </button>

        <div className="ns-admin-sidebar-label">WORKSPACE</div>

        <nav className="ns-admin-nav">
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
            const isActive = activeKey === key;

            return (
              <motion.button
                key={key}
                type="button"
                className={`ns-admin-nav-link${isActive ? " is-active" : ""}`}
                onClick={() => navigateTo(key)}
                title={isCompact ? label : undefined}
                aria-label={label}
                aria-current={isActive ? "page" : undefined}
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.985 }}
                transition={{ duration: 0.16 }}
              >
                <span className="ns-admin-nav-icon" aria-hidden="true">
                  <Icon size={18} strokeWidth={1.8} />
                </span>
                <span className="ns-admin-nav-label">{label}</span>
                {isActive && !isCompact && (
                  <ChevronRight
                    className="ns-admin-nav-chevron"
                    size={15}
                    aria-hidden="true"
                  />
                )}
              </motion.button>
            );
          })}
        </nav>

        <div className="ns-admin-sidebar-bottom">
          <button
            type="button"
            className={`ns-admin-user-card${activeKey === "profile" ? " is-active" : ""}`}
            onClick={() => navigateTo("profile")}
            title={isCompact ? "Administrator profile" : undefined}
          >
            <span className="ns-admin-avatar" aria-hidden="true">
              {ASCIItoInitials(user?.fullName || "Admin")}
            </span>
            <span className="ns-admin-user-copy">
              <strong>{user?.fullName || "Administrator"}</strong>
              <small>Administrator</small>
            </span>
            {!isCompact && (
              <CircleUserRound
                className="ns-admin-user-action"
                size={17}
                aria-hidden="true"
              />
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
