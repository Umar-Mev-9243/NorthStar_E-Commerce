import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import Toast from "../Application/CustomerComponent/components/Toast.jsx";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);

  const showToast = useCallback(
    (message, type = "info", title = null) => {
      const defaultTitles = {
        success: "Success",
        error: "Error",
        warning: "Warning",
        info: "Info",
      };

      setToast({
        id: Date.now(),
        message,
        type,
        title: title || defaultTitles[type] || "Notification",
      });
    },
    []
  );

  const hideToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext.Provider
      value={{
        showToast,
        hideToast,
      }}
    >
      {children}

      <Toast toast={toast} onClose={hideToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error(
      "useToast must be used inside ToastProvider"
    );
  }

  return context;
}