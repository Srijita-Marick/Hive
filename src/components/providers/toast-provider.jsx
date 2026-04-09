"use client";

import { createContext, useCallback, useState } from "react";
import { Toast } from "@/components/ui/toast";

export const ToastContext = createContext(null);

let toastId = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback(({ type = "info", title, message, duration = 4000 }) => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, type, title, message, duration }]);
    if (duration > 0) {
      setTimeout(() => removeToast(id), duration);
    }
    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const success = useCallback((title, message) => addToast({ type: "success", title, message }), [addToast]);
  const error = useCallback((title, message) => addToast({ type: "error", title, message }), [addToast]);
  const warning = useCallback((title, message) => addToast({ type: "warning", title, message }), [addToast]);
  const info = useCallback((title, message) => addToast({ type: "info", title, message }), [addToast]);

  return (
    <ToastContext.Provider value={{ addToast, removeToast, success, error, warning, info }}>
      {children}
      <div className="fixed top-0 right-0 z-[100] flex flex-col gap-2 p-4 pt-safe max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => (
          <Toast key={toast.id} {...toast} onDismiss={() => removeToast(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
