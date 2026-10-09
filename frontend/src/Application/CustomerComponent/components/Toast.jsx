import React, { useEffect } from "react";

export default function Toast({ toast, onClose }) {
  
  useEffect(() => {
    if (!toast) return;
    
    const timer = setTimeout(() => {
      onClose();
    }, 5000);
    
    return () => clearTimeout(timer);
  }, [toast, onClose]);
  
  if (!toast) return null;
  
  const styles = {
    success: {
      border: "border-green-200",
      icon: "✓",
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
    },

    error: {
      border: "border-red-200",
      icon: "!",
      iconBg: "bg-red-100",
      iconColor: "text-red-600",
    },

    warning: {
      border: "border-yellow-200",
      icon: "!",
      iconBg: "bg-yellow-100",
      iconColor: "text-yellow-600",
    },

    info: {
      border: "border-blue-200",
      icon: "i",
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
  };

  const style = styles[toast.type] || styles.info;

  return (
    <div
      className={`fixed right-5 top-5 z-[9999] flex w-[360px] items-start gap-3 rounded-xl border bg-white p-4 shadow-lg ${style.border}`}
    >
      {/* Icon */}
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-bold ${style.iconBg} ${style.iconColor}`}
      >
        {style.icon}
      </div>

      {/* Message */}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-neutral-900">
          {toast.title}
        </p>

        <p className="mt-1 text-sm text-neutral-500">
          {toast.message}
        </p>
      </div>

      {/* Close */}
      <button
        type="button"
        onClick={onClose}
        className="cursor-pointer text-lg leading-none text-neutral-400 transition hover:text-neutral-700"
      >
        ×
      </button>
    </div>
  );
}