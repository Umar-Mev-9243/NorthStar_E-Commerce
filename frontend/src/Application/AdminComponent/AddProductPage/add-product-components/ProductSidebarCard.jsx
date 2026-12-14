
export function Toggle({ checked, onChange, disabled = false, label = "Toggle featured product" }) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`ns-product-toggle${checked ? " is-checked" : ""}`}
    >
      <span />
    </button>
  );
}

export function SidebarCard({ title, description, children, action }) {
  return (
    <section className="ns-product-side-card">
      <div className="ns-product-side-card-heading">
        <div>
          <h3>{title}</h3>
          {description && <p>{description}</p>}
        </div>
        {action}
      </div>
      <div className="ns-product-side-card-body">{children}</div>
    </section>
  );
}
