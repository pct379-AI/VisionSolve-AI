import React, { createContext, useContext, useState, useCallback, useMemo } from "react";
import { ToastContextType, ToastItem, ToastOptions, ToastType } from "../types/toast";

const ToastContext = createContext<ToastContextType | null>(null);

// Audio synthesizer for cyber feedback sounds
const playToastAudio = (type: ToastType) => {
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();

    if (type === "success") {
      // Ascending triumphant cyber chime
      const freqs = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.05);
        gain.gain.setValueAtTime(0.04, ctx.currentTime + idx * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.05 + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.05);
        osc.stop(ctx.currentTime + idx * 0.05 + 0.23);
      });
    } else if (type === "error") {
      // Low dual warning buzzer
      const freqs = [220, 196];
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);
        gain.gain.setValueAtTime(0.05, ctx.currentTime + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.08);
        osc.stop(ctx.currentTime + idx * 0.08 + 0.19);
      });
    } else if (type === "warning") {
      // Alert pulse
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.18);
    } else {
      // Info: crisp high-tech blip
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.03, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    }
  } catch {
    // Gracefully ignore audio restrictions if autoplay blocked
  }
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("cyberlab_toast_sound");
      return saved !== null ? saved === "true" : true;
    } catch {
      return true;
    }
  });

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("cyberlab_toast_sound", String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const clearAllToasts = useCallback(() => {
    setToasts([]);
  }, []);

  const clearToasts = clearAllToasts;

  const addToast = useCallback(
    (type: ToastType, title: string, message?: string, options?: ToastOptions) => {
      const id = options?.id || `toast-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const duration = options?.duration !== undefined ? options.duration : (type === "error" ? 5000 : 4000);
      const playSound = options?.playSound !== false && soundEnabled;

      if (playSound) {
        playToastAudio(type);
      }

      const newToast: ToastItem = {
        id,
        type,
        title,
        message,
        duration,
        icon: options?.icon,
        action: options?.action,
        createdAt: Date.now(),
        playSound
      };

      setToasts((prev) => {
        // Keep max 5 toasts, replacing if duplicate id
        const filtered = prev.filter((t) => t.id !== id);
        if (filtered.length >= 5) {
          return [...filtered.slice(1), newToast];
        }
        return [...filtered, newToast];
      });

      return id;
    },
    [soundEnabled]
  );

  const toast = useMemo(
    () => ({
      success: (title: string, message?: string, options?: ToastOptions) =>
        addToast("success", title, message, options),
      error: (title: string, message?: string, options?: ToastOptions) =>
        addToast("error", title, message, options),
      info: (title: string, message?: string, options?: ToastOptions) =>
        addToast("info", title, message, options),
      warning: (title: string, message?: string, options?: ToastOptions) =>
        addToast("warning", title, message, options),
      dismiss: dismissToast,
      clear: clearAllToasts
    }),
    [addToast, dismissToast, clearAllToasts]
  );

  return (
    <ToastContext.Provider
      value={{
        toasts,
        addToast,
        dismissToast,
        clearAllToasts,
        clearToasts,
        soundEnabled,
        toggleSound,
        toast
      }}
    >
      {children}
    </ToastContext.Provider>
  );
};

const fallbackToastContext: ToastContextType = {
  toasts: [],
  addToast: () => "",
  dismissToast: () => {},
  clearAllToasts: () => {},
  clearToasts: () => {},
  soundEnabled: false,
  toggleSound: () => {},
  toast: {
    success: () => "",
    error: () => "",
    warning: () => "",
    info: () => "",
    dismiss: () => {},
    clear: () => {}
  }
};

export const useToast = (): ToastContextType => {
  const context = useContext(ToastContext);
  if (!context) {
    return fallbackToastContext;
  }
  return context;
};
