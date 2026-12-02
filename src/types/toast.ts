import React from "react";

export type ToastType = "success" | "error" | "info" | "warning";

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  id?: string;
  duration?: number; // Milliseconds before auto-dismiss, defaults to 4000
  icon?: React.ReactNode;
  action?: ToastAction;
  playSound?: boolean;
}

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration: number;
  icon?: React.ReactNode;
  action?: ToastAction;
  createdAt: number;
  playSound?: boolean;
}

export interface ToastContextType {
  toasts: ToastItem[];
  addToast: (type: ToastType, title: string, message?: string, options?: ToastOptions) => string;
  dismissToast: (id: string) => void;
  clearAllToasts: () => void;
  clearToasts: () => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  toast: {
    success: (title: string, message?: string, options?: ToastOptions) => string;
    error: (title: string, message?: string, options?: ToastOptions) => string;
    info: (title: string, message?: string, options?: ToastOptions) => string;
    warning: (title: string, message?: string, options?: ToastOptions) => string;
    dismiss: (id: string) => void;
    clear: () => void;
  };
}
