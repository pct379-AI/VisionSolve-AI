import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  CheckCircle2,
  AlertTriangle,
  Info,
  AlertCircle,
  X,
  Copy,
  Check,
  ShieldCheck,
  Zap,
  Terminal
} from "lucide-react";
import { useToast } from "../../context/ToastContext";
import { ToastItem, ToastType } from "../../types/toast";

interface ToastCardProps {
  toast: ToastItem;
  onDismiss: (id: string) => void;
}

const ToastCard: React.FC<ToastCardProps> = ({ toast, onDismiss }) => {
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(100);
  const [copiedText, setCopiedText] = useState(false);
  const startTimeRef = useRef<number>(Date.now());
  const remainingTimeRef = useRef<number>(toast.duration);

  // Auto-dismiss countdown with pause-on-hover
  useEffect(() => {
    if (toast.duration <= 0) return;

    let timer: NodeJS.Timeout;
    const intervalMs = 25;
    const totalDuration = toast.duration;

    timer = setInterval(() => {
      if (!isPaused) {
        remainingTimeRef.current -= intervalMs;
        const currentProgress = Math.max(0, (remainingTimeRef.current / totalDuration) * 100);
        setProgress(currentProgress);

        if (remainingTimeRef.current <= 0) {
          clearInterval(timer);
          onDismiss(toast.id);
        }
      }
    }, intervalMs);

    return () => clearInterval(timer);
  }, [toast.id, toast.duration, isPaused, onDismiss]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  // Cyber styling definitions based on toast type
  const config = {
    success: {
      badge: "THÀNH CÔNG",
      badgeColor: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
      borderColor: "border-emerald-500/60 shadow-[0_0_25px_rgba(16,185,129,0.22)]",
      glowBg: "from-emerald-950/90 via-slate-900 to-slate-900",
      progressBarColor: "bg-emerald-400",
      iconColor: "text-emerald-400",
      defaultIcon: <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
    },
    error: {
      badge: "LỖI HỆ THỐNG",
      badgeColor: "bg-rose-500/20 text-rose-300 border-rose-500/40",
      borderColor: "border-rose-500/60 shadow-[0_0_25px_rgba(244,63,94,0.22)]",
      glowBg: "from-rose-950/90 via-slate-900 to-slate-900",
      progressBarColor: "bg-rose-500",
      iconColor: "text-rose-400",
      defaultIcon: <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
    },
    warning: {
      badge: "CẢNH BÁO",
      badgeColor: "bg-amber-500/20 text-amber-300 border-amber-500/40",
      borderColor: "border-amber-500/60 shadow-[0_0_25px_rgba(245,158,11,0.22)]",
      glowBg: "from-amber-950/90 via-slate-900 to-slate-900",
      progressBarColor: "bg-amber-400",
      iconColor: "text-amber-400",
      defaultIcon: <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
    },
    info: {
      badge: "THÔNG BÁO",
      badgeColor: "bg-cyan-500/20 text-cyan-300 border-cyan-500/40",
      borderColor: "border-cyan-500/60 shadow-[0_0_25px_rgba(6,182,212,0.22)]",
      glowBg: "from-cyan-950/90 via-slate-900 to-slate-900",
      progressBarColor: "bg-cyan-400",
      iconColor: "text-cyan-400",
      defaultIcon: <Info className="w-5 h-5 text-cyan-400 shrink-0" />
    }
  }[toast.type];

  // Check if message is a flag format e.g. CyberArena{...}
  const isFlagMessage = toast.message && /CyberArena\{.*?\}/i.test(toast.message);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 25, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, y: 15, transition: { duration: 0.18 } }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className={`pointer-events-auto relative overflow-hidden rounded-xl border bg-gradient-to-br ${config.glowBg} ${config.borderColor} backdrop-blur-xl p-4 text-slate-100 shadow-2xl transition-all select-none group w-full`}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 shrink-0">
          {toast.icon || config.defaultIcon}
        </div>

        <div className="flex-1 min-w-0 pr-6">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${config.badgeColor}`}>
              {config.badge}
            </span>
            <h5 className="text-xs sm:text-sm font-bold text-white tracking-wide truncate">
              {toast.title}
            </h5>
          </div>

          {toast.message && (
            <div className="mt-1">
              {isFlagMessage ? (
                <div className="flex items-center gap-1.5 p-1.5 rounded bg-slate-950/80 border border-slate-800 font-mono text-[11px] text-cyan-300 break-all select-all">
                  <span className="flex-1">{toast.message}</span>
                  <button
                    onClick={() => handleCopy(toast.message!)}
                    className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors shrink-0"
                    title="Sao chép"
                  >
                    {copiedText ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              ) : (
                <p className="text-xs text-slate-300 leading-relaxed break-words font-sans">
                  {toast.message}
                </p>
              )}
            </div>
          )}

          {toast.action && (
            <div className="mt-2.5">
              <button
                onClick={() => {
                  toast.action?.onClick();
                  onDismiss(toast.id);
                }}
                className="text-[11px] font-bold px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white transition-colors border border-slate-700 flex items-center gap-1 cursor-pointer"
              >
                <span>{toast.action.label}</span>
              </button>
            </div>
          )}
        </div>

        {/* Close Button */}
        <button
          onClick={() => onDismiss(toast.id)}
          className="absolute top-3 right-3 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800/80 transition-colors"
          title="Đóng thông báo"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Countdown Progress Bar */}
      {toast.duration > 0 && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-slate-800/60 overflow-hidden">
          <div
            className={`h-full ${config.progressBarColor} transition-all duration-75`}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </motion.div>
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useToast();

  return (
    <div
      id="cyber-toast-viewport"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[99999] flex flex-col gap-2.5 max-w-sm sm:max-w-md w-full pointer-events-none px-3 sm:px-0"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <ToastCard key={toast.id} toast={toast} onDismiss={dismissToast} />
        ))}
      </AnimatePresence>
    </div>
  );
};
