import React, { useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import {
  Trophy,
  Sparkles,
  CheckCircle2,
  X,
  RotateCcw,
  ShieldCheck,
  Zap,
  ArrowRight,
  Award
} from "lucide-react";

interface CelebrationAnimationProps {
  show: boolean;
  onClose: () => void;
  challengeTitle?: string;
  challengeId?: number;
  points?: number;
  category?: string;
  mitreCode?: string;
  autoCloseDuration?: number; // ms, default 6000
}

// Subtle high-tech cyber victory sound effect using Web Audio API
const playVictoryChime = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    const startTime = ctx.currentTime;

    notes.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, startTime + index * 0.08);

      gain.gain.setValueAtTime(0, startTime + index * 0.08);
      gain.gain.linearRampToValueAtTime(0.12, startTime + index * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + index * 0.08 + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime + index * 0.08);
      osc.stop(startTime + index * 0.08 + 0.4);
    });
  } catch {
    // AudioContext blocked or not supported - silently ignore
  }
};

export const CelebrationAnimation: React.FC<CelebrationAnimationProps> = ({
  show,
  onClose,
  challengeTitle = "Thử thách An Toàn Thông Tin",
  challengeId,
  points = 100,
  category,
  mitreCode,
  autoCloseDuration = 6000
}) => {
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const fireConfettiCannon = useCallback(() => {
    // Cyber color palette: Emerald, Cyan, Amber, Violet, Rose
    const cyberColors = ["#10b981", "#06b6d4", "#f59e0b", "#a855f7", "#34d399", "#38bdf8"];

    // Left cannon
    confetti({
      particleCount: 50,
      angle: 60,
      spread: 60,
      origin: { x: 0.1, y: 0.8 },
      colors: cyberColors,
      zIndex: 9999
    });

    // Right cannon
    confetti({
      particleCount: 50,
      angle: 120,
      spread: 60,
      origin: { x: 0.9, y: 0.8 },
      colors: cyberColors,
      zIndex: 9999
    });

    // Delayed center star burst
    setTimeout(() => {
      confetti({
        particleCount: 40,
        spread: 100,
        origin: { x: 0.5, y: 0.5 },
        shapes: ["star", "circle"],
        colors: ["#fbbf24", "#34d399", "#22d3ee", "#e879f9"],
        scalar: 1.2,
        zIndex: 9999
      });
    }, 200);

    // Audio chime
    playVictoryChime();
  }, []);

  useEffect(() => {
    if (show) {
      fireConfettiCannon();

      if (autoCloseDuration > 0) {
        timerRef.current = setTimeout(() => {
          onClose();
        }, autoCloseDuration);
      }
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [show, fireConfettiCannon, onClose, autoCloseDuration]);

  return (
    <AnimatePresence>
      {show && (
        <div key="celebration-modal-container" className="fixed inset-0 z-[100] flex pointer-events-none">
          {/* Backdrop overlay */}
          <motion.div
            key="celebration-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900 pointer-events-auto"
          />

          {/* Celebration Card Dialog */}
          <motion.div
            key="celebration-card"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            className="relative pointer-events-auto bg-slate-900 w-full h-full p-6 sm:p-10 flex flex-col items-center justify-center text-center overflow-y-auto"
          >
            {/* Top decorative glow */}
            <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-64 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 right-0 w-48 h-48 bg-cyan-500/15 rounded-full blur-2xl pointer-events-none" />

            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer z-20"
              title="Đóng thông báo"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="max-w-lg w-full relative z-10">
              {/* Pulsing Trophy Badge */}
              <div className="relative mx-auto mb-5 w-24 h-24 flex items-center justify-center">
                <motion.div
                  animate={{
                    scale: [1, 1.15, 1],
                    rotate: [0, 5, -5, 0]
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 3,
                    ease: "easeInOut"
                  }}
                  className="w-24 h-24 rounded-2xl bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-emerald-500/40"
                >
                  <Trophy className="w-12 h-12 text-slate-950 stroke-[2.2]" />
                </motion.div>

                {/* Floating sparkles */}
                <motion.div
                  animate={{ scale: [0.8, 1.2, 0.8], opacity: [0.6, 1, 0.6] }}
                  transition={{ repeat: Infinity, duration: 2, delay: 0.3 }}
                  className="absolute -top-2 -right-2 p-1.5 rounded-full bg-amber-400 text-slate-950 shadow-md"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                </motion.div>

                <motion.div
                  animate={{ scale: [0.8, 1.2, 0.8], opacity: [0.6, 1, 0.6] }}
                  transition={{ repeat: Infinity, duration: 2, delay: 0.8 }}
                  className="absolute -bottom-1 -left-2 p-1 rounded-full bg-emerald-400 text-slate-950 shadow-md"
                >
                  <Zap className="w-3 h-3" />
                </motion.div>
              </div>

              {/* Title & Banner */}
              <div className="space-y-1.5 mb-5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Thử Thách Đã Được Giải Mã!</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  Xác Thực Cờ Thành Công!
                </h3>
              </div>

              {/* Challenge Details Card */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 sm:p-5 mb-5 text-left space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono font-bold text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                    #{challengeId ?? "?"}
                  </span>
                  {category && (
                    <span className="text-[11px] font-medium text-cyan-300 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/30">
                      {category}
                    </span>
                  )}
                  {mitreCode && (
                    <span className="text-[10px] font-mono text-purple-300 bg-purple-950/60 px-2 py-0.5 rounded border border-purple-500/30">
                      {mitreCode}
                    </span>
                  )}
                </div>

                <div className="font-semibold text-slate-100 text-sm sm:text-base line-clamp-2 leading-snug">
                  {challengeTitle}
                </div>

                <div className="pt-2.5 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-xs text-slate-400">Điểm thưởng tích lũy:</span>
                  <span className="font-mono font-black text-emerald-400 text-base sm:text-lg flex items-center gap-1">
                    <Award className="w-4 h-4 text-amber-400" />
                    +{points} PTS
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 justify-center">
                <button
                  id="replay-confetti-btn"
                  onClick={fireConfettiCannon}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 hover:text-white cursor-pointer"
                  title="Bắn pháo hoa ăn mừng lại"
                >
                  <RotateCcw className="w-4 h-4 text-amber-400" />
                  <span>Bắn Pháo Hoa Lại</span>
                </button>

                <button
                  id="continue-after-celebration-btn"
                  onClick={onClose}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold transition-all shadow-lg shadow-emerald-900/40 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Tiếp Tục Tác Chiến</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
