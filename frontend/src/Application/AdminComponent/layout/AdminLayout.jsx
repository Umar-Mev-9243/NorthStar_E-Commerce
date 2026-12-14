import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import AdminSidebar from "./AdminSidebar.jsx";
import AdminTopbar from "./AdminTopbar.jsx";
import "../../styles/admin-theme.css";
import "../../styles/admin-layout.css";

export default function AdminLayout({
  user,
  activeKey,
  pageTitle,
  query,
  onQueryChange,
  onNavigate,
  children,
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavigate = (section) => {
    onNavigate(section);
    setMobileOpen(false);
  };

  return (
    <div className="ns-admin ns-admin-layout">
      <AdminSidebar
        user={user}
        activeKey={activeKey}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onNavigate={handleNavigate}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className={`ns-admin-main${collapsed ? " is-collapsed" : ""}`}>
        <AdminTopbar
          user={user}
          pageTitle={pageTitle}
          query={query}
          onQueryChange={onQueryChange}
          collapsed={collapsed}
          onToggleSidebar={() => setCollapsed((current) => !current)}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onOpenProfile={() => handleNavigate("profile")}
        />

        <AnimatePresence mode="wait" initial={false}>
          <motion.main
            key={activeKey}
            className="ns-admin-content"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.2, ease: [0.2, 0.7, 0.2, 1] }}
          >
            {children}
          </motion.main>
        </AnimatePresence>
      </div>
    </div>
  );
}
