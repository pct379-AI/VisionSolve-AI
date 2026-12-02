import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Dices, Shuffle, Sparkles, CheckCircle2, Trophy, ArrowRight, X, Flame, Shield, Target, Award } from "lucide-react";
import { Challenge, ChallengeCategory } from "../types/cyber";

interface RandomChallengePickerProps {
  allChallenges: Challenge[];
  solvedIds: number[];
  selectedCategory: ChallengeCategory;
  onPickChallenge: (challenge: Challenge) => void;
}

// Subtle cyber radar/rolling tick sound effect
const playTickChime = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(400 + Math.random() * 300, ctx.currentTime);
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.07);
  } catch {
    // Ignore audio restrictions
  }
};

const playLockChime = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.05);
      gain.gain.setValueAtTime(0.06, ctx.currentTime + idx * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.05 + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.05);
      osc.stop(ctx.currentTime + idx * 0.05 + 0.26);
    });
  } catch {
    // Ignore
  }
};

export const RandomChallengePicker: React.FC<RandomChallengePickerProps> = ({
  allChallenges,
  solvedIds,
  selectedCategory,
  onPickChallenge
}) => {
  const [isRolling, setIsRolling] = useState(false);
  const [currentDisplayChallenge, setCurrentDisplayChallenge] = useState<Challenge | null>(null);
  const [pickedChallenge, setPickedChallenge] = useState<Challenge | null>(null);
  const [showOverlay, setShowOverlay] = useState(false);
  const [forceScope, setForceScope] = useState<"category" | "all">("all");
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const allUnsolved = allChallenges.filter(c => !solvedIds.includes(c.id));
  const categoryUnsolved = selectedCategory !== "Tất cả"
    ? allUnsolved.filter(c => c.category === selectedCategory)
    : [];

  const handleStartRoll = (scope: "auto" | "category" | "all" = "auto") => {
    // Determine candidate pool
    let pool: Challenge[] = [];
    if (scope === "category" || (scope === "auto" && selectedCategory !== "Tất cả" && categoryUnsolved.length > 0)) {
      pool = categoryUnsolved.length > 0 ? categoryUnsolved : (allUnsolved.length > 0 ? allUnsolved : allChallenges);
      setForceScope("category");
    } else {
      pool = allUnsolved.length > 0 ? allUnsolved : allChallenges;
      setForceScope("all");
    }

    if (pool.length === 0) return;

    setIsRolling(true);
    setShowOverlay(true);
    setPickedChallenge(null);

    // Pick final target
    const finalTarget = pool[Math.floor(Math.random() * pool.length)];

    let ticks = 0;
    const maxTicks = 11;

    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      ticks++;
      playTickChime();
      const tempIndex = Math.floor(Math.random() * pool.length);
      setCurrentDisplayChallenge(pool[tempIndex]);

      if (ticks >= maxTicks) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setCurrentDisplayChallenge(finalTarget);
        setPickedChallenge(finalTarget);
        setIsRolling(false);
        playLockChime();
      }
    }, 65);
  };

  const handleConfirmChallenge = () => {
    if (pickedChallenge) {
      setShowOverlay(false);
      onPickChallenge(pickedChallenge);
    }
  };

  // Keyboard shortcut listener for roll overlay
  useEffect(() => {
    if (!showOverlay) return;

    const handleOverlayKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isRolling) {
        e.preventDefault();
        setShowOverlay(false);
      } else if ((e.key === "Enter" || e.key === " ") && !isRolling && pickedChallenge) {
        e.preventDefault();
        handleConfirmChallenge();
      } else if ((e.key === "r" || e.key === "R") && !isRolling) {
        e.preventDefault();
        handleStartRoll(forceScope);
      }
    };

    window.addEventListener("keydown", handleOverlayKey);
    return () => window.removeEventListener("keydown", handleOverlayKey);
  }, [showOverlay, isRolling, pickedChallenge, forceScope]);

  return (
    <>
      <button
        id="random-practice-btn"
        onClick={() => handleStartRoll("auto")}
        disabled={isRolling}
        className="px-3.5 py-2.5 rounded-lg bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-amber-950/40 active:scale-95 shrink-0 group border border-amber-300/50 cursor-pointer disabled:opacity-50"
        title="Hệ thống tự động chọn ngẫu nhiên một thử thách chưa giải để luyện tập (Phím tắt: R hoặc Alt + R)"
      >
        <Dices className={`w-4 h-4 text-slate-950 ${isRolling ? "animate-spin" : "group-hover:rotate-45 transition-transform"}`} />
        <span>Luyện Tập Ngẫu Nhiên</span>
        <kbd className="bg-slate-950/20 group-hover:bg-slate-950/30 text-slate-950 px-1.5 py-0.5 rounded text-[10px] font-mono font-black border border-slate-950/20">
          R
        </kbd>
        <span className="bg-slate-950/20 text-slate-950 px-1.5 py-0.5 rounded text-[10px] font-mono font-black hidden sm:inline-block">
          {selectedCategory !== "Tất cả" && categoryUnsolved.length > 0
            ? `${categoryUnsolved.length} bài`
            : `${allUnsolved.length} bài`}
        </span>
      </button>

      {/* High-Tech Random Selector Overlay Dialog */}
      <AnimatePresence>
        {showOverlay && (
          <div key="random-picker-overlay-container" className="fixed inset-0 z-[95] flex bg-slate-900">
            <motion.div
              key="random-picker-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isRolling && setShowOverlay(false)}
              className="absolute inset-0 bg-slate-900"
            />

            <motion.div
              key="random-picker-card"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 bg-slate-900 w-full h-full p-6 sm:p-10 flex flex-col items-center justify-center text-center overflow-y-auto"
            >
              {/* Background ambient glow */}
              <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-64 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-24 right-0 w-48 h-48 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

              <button
                onClick={() => setShowOverlay(false)}
                className="absolute top-5 right-5 text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition-colors z-20 cursor-pointer"
                title="Đóng (Esc)"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="max-w-lg w-full space-y-5 relative z-10">
                {/* Header */}
                <div className="flex items-center justify-center pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2 text-amber-400 text-xs sm:text-sm font-bold uppercase tracking-wider">
                    <Dices className={`w-5 h-5 ${isRolling ? "animate-spin text-amber-300" : "text-amber-400"}`} />
                    <span>{isRolling ? "Hệ Thống Đang Quay Số..." : "Mục Tiêu Đã Khóa!"}</span>
                  </div>
                </div>

                {/* Rolling Animation Card */}
                <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800/80 min-h-[165px] flex flex-col justify-center items-center gap-3 relative overflow-hidden">
                  {currentDisplayChallenge ? (
                    <>
                      <div className="flex items-center gap-2 flex-wrap justify-center">
                        <span className="font-mono text-xs font-bold text-amber-400 bg-amber-950/60 px-2.5 py-0.5 rounded border border-amber-500/30">
                          Bài #{currentDisplayChallenge.id}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30 font-medium">
                          {currentDisplayChallenge.category}
                        </span>
                        <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/30 flex items-center gap-1">
                          <Award className="w-3.5 h-3.5 text-amber-400" />
                          +{currentDisplayChallenge.points} pts
                        </span>
                      </div>

                      <h4 className="text-lg sm:text-xl font-bold text-white leading-snug px-2 line-clamp-2">
                        {currentDisplayChallenge.title}
                      </h4>

                      {currentDisplayChallenge.mitreTechnique ? (
                        <span className="text-[11px] font-mono text-purple-300 bg-purple-950/60 px-2.5 py-1 rounded border border-purple-500/30">
                          {currentDisplayChallenge.mitreTechnique.id}: {currentDisplayChallenge.mitreTechnique.name}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">
                          Độ khó: {currentDisplayChallenge.difficulty}
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="text-xs text-slate-400">Đang quét kho thử thách...</span>
                  )}
                </div>

                {/* Status text */}
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  {isRolling
                    ? "Đang quét danh sách các bài tập chưa giải để tìm thử thách lý tưởng cho bạn..."
                    : "Đã chọn ngẫu nhiên một thử thách hoàn toàn phù hợp. Bạn đã sẵn sàng giải mã chưa?"}
                </p>

                {/* Action Buttons */}
                <div className="pt-2 flex items-center gap-3">
                  <button
                    id="re-roll-random-challenge-btn"
                    onClick={() => handleStartRoll(forceScope)}
                    disabled={isRolling}
                    className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-50 cursor-pointer"
                    title="Quay lại một bài ngẫu nhiên khác"
                  >
                    <Shuffle className="w-4 h-4 text-amber-400" />
                    <span>Quay Lại</span>
                  </button>

                  <button
                    id="confirm-random-challenge-btn"
                    onClick={handleConfirmChallenge}
                    disabled={isRolling || !pickedChallenge}
                    className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs sm:text-sm font-bold transition-all shadow-lg shadow-emerald-950/50 flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    <span>Bắt Đầu Giải Thử Thách Này</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
