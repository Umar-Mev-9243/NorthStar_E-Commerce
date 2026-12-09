import {
  ChevronDown,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
} from "lucide-react";
import { ASCIItoInitials } from "../../../utils/ASCIItoInitials.js";

export default function AdminTopbar({
  user,
  pageTitle,
  query,
  onQueryChange,
  collapsed,
  onToggleSidebar,
  onOpenMobileMenu,
  onOpenProfile,
}) {
  return (
    <header className="ns-admin-topbar">
      <div className="ns-admin-topbar-leading">
        <button
          type="button"
          className="ns-admin-icon-button ns-admin-mobile-menu"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={19} />
        </button>

        <button
          type="button"
          className="ns-admin-icon-button ns-admin-desktop-collapse"
          onClick={onToggleSidebar}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>

        <div className="ns-admin-page-heading">
          <span>WORKSPACE <i>/</i> NORTH STAR</span>
          <h1>{pageTitle}</h1>
        </div>
      </div>

      <label className="ns-admin-search" htmlFor="ns-admin-quick-search">
        <Search size={17} aria-hidden="true" />
        <input
          id="ns-admin-quick-search"
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search orders, products, customers"
          aria-label="Search orders, products and customers"
        />
        <kbd>⌘ K</kbd>
      </label>

      <button
        type="button"
        className="ns-admin-profile-trigger"
        onClick={onOpenProfile}
        aria-label="Open administrator profile"
      >
        <span className="ns-admin-avatar ns-admin-avatar--topbar" aria-hidden="true">
          {ASCIItoInitials(user?.fullName || "Admin")}
        </span>
        <span className="ns-admin-profile-trigger-copy">
          <strong>{user?.fullName || "Administrator"}</strong>
          <small>Admin account</small>
        </span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
    </header>
  );
}
