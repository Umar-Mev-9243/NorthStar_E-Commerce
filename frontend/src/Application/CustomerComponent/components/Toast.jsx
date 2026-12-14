import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import "../../styles/toast.css";

const TOAST_VARIANTS = {
  success: { Icon: CheckCircle2, label: "Success" },
  error: { Icon: AlertCircle, label: "Error" },
  warning: { Icon: TriangleAlert, label: "Warning" },
  info: { Icon: Info, label: "Information" },
};

export default function Toast({ toast, onClose }) {
  if (!toast) return null;

  const variant = TOAST_VARIANTS[toast.type] || TOAST_VARIANTS.info;
  const Icon = variant.Icon;
  const isUrgent = toast.type === "error";

  return (
    <div
      className={`ns-toast ns-toast--${toast.type || "info"}`}
      role={isUrgent ? "alert" : "status"}
      aria-live={isUrgent ? "assertive" : "polite"}
      aria-atomic="true"
    >
      <span className="ns-toast-icon" aria-hidden="true">
        <Icon size={18} strokeWidth={2} />
      </span>
      <div className="ns-toast-copy">
        <p className="ns-toast-title">{toast.title || variant.label}</p>
        <p className="ns-toast-message">{toast.message}</p>
      </div>
      <button type="button" className="ns-toast-close" onClick={onClose} aria-label="Dismiss notification">
        <X size={16} />
      </button>
    </div>
  );
}
