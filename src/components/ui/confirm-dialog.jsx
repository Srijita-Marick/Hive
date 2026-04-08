"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

export function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmLabel = "Confirm", variant = "danger" }) {
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  async function handleConfirm() {
    setIsLoading(true);
    try {
      await onConfirm();
    } finally {
      setIsLoading(false);
      onClose();
    }
  }

  const confirmStyles = {
    danger: "bg-red-500 hover:bg-red-600 text-white",
    warning: "bg-amber-500 hover:bg-amber-600 text-white",
    primary: "bg-hive-honey hover:bg-hive-amber text-white",
  };

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/40" onClick={onClose} aria-hidden="true" />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl" role="alertdialog" aria-labelledby="confirm-title" aria-describedby="confirm-message">
          <div className="flex items-start gap-3">
            {variant === "danger" && (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100">
                <AlertTriangle className="h-5 w-5 text-red-500" />
              </div>
            )}
            <div>
              <h3 id="confirm-title" className="text-base font-semibold text-slate-900">{title}</h3>
              {message && <p id="confirm-message" className="mt-1 text-sm text-slate-500">{message}</p>}
            </div>
          </div>
          <div className="mt-5 flex gap-3 justify-end">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              disabled={isLoading}
              className={cn("rounded-lg px-4 py-2.5 text-sm font-medium transition-colors", confirmStyles[variant])}
            >
              {isLoading ? "..." : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export function useConfirmDialog() {
  const [state, setState] = useState({ isOpen: false, title: "", message: "", confirmLabel: "", variant: "danger", onConfirm: () => {} });

  function confirm({ title, message, confirmLabel = "Confirm", variant = "danger" }) {
    return new Promise((resolve) => {
      setState({
        isOpen: true,
        title,
        message,
        confirmLabel,
        variant,
        onConfirm: () => resolve(true),
      });
    });
  }

  function close() {
    setState((prev) => ({ ...prev, isOpen: false }));
  }

  const dialogProps = { ...state, onClose: close };

  return { confirm, dialogProps, ConfirmDialog };
}
