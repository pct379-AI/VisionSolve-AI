import React, { useState, useEffect, useRef } from "react";
import { X, Shield, Terminal, Code, FileText, CheckCircle2, AlertCircle, Copy, Check, Sparkles, Send, Play, BookOpen, Key, Dices, Shuffle, Keyboard, Cpu, Download, HardDriveDownload, WifiOff, Lock, Clock, Pause, RotateCcw, ListChecks, CheckSquare, Square } from "lucide-react";
import { Challenge } from "../types/cyber";
import { CelebrationAnimation } from "./CelebrationAnimation";
import { useToast } from "../context/ToastContext";
import { useActivityLog } from "../context/ActivityLogContext";
import { useAuth } from "../context/AuthContext";
import { ChallengeToolsGuideTab } from "./CyberTools/ChallengeToolsGuideTab";
import { getRecommendedToolsForChallenge } from "../data/tacticalToolsRegistry";
import {
  formatChallengeDuration,
  loadChallengeTimer,
  saveChallengeTimer
} from "../utils/challengeTimers";
import {
  loadChallengeSubtasks,
  saveChallengeSubtasks
} from "../utils/challengeSubtasks";

interface ChallengeDetailModalProps {
  challenge: Challenge | null;
  isOpen: boolean;
  onClose: () => void;
  isSolved: boolean;
  onSolve: (id: number) => void;
  onOpenAIChat: (challenge: Challenge) => void;
  isRandomlySelected?: boolean;
  onNextRandom?: () => void;
  isOnline?: boolean;
}

export const ChallengeDetailModal: React.FC<ChallengeDetailModalProps> = ({
  challenge,
  isOpen,
  onClose,
  isSolved,
  onSolve,
  onOpenAIChat,
  isRandomlySelected = false,
  onNextRandom,
  isOnline = true
}) => {
  const { toast } = useToast();
  const { addActivity } = useActivityLog();
  const { hasPermission, currentUser } = useAuth();
  const canSolve = hasPermission("challenges:solve");
  const canViewSolution = hasPermission("challenges:view_solution");
  const [activeTab, setActiveTab] = useState<"walkthrough" | "solver" | "artifact" | "tools" | "detection" | "ai_playbook">("walkthrough");
  const [submittedFlag, setSubmittedFlag] = useState("");
  const [flagStatus, setFlagStatus] = useState<"idle" | "success" | "error">("idle");
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedFlag, setCopiedFlag] = useState(false);
  const [generatedPlaybook, setGeneratedPlaybook] = useState<string | null>(null);
  const [loadingPlaybook, setLoadingPlaybook] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  // Per-challenge real-time timer state & refs
  const [timerSeconds, setTimerSeconds] = useState<number>(0);
  const [timerPaused, setTimerPaused] = useState<boolean>(false);
  const [solvedInSeconds, setSolvedInSeconds] = useState<number | undefined>(undefined);
  const baseSecondsRef = useRef<number>(0);
  const lastReportedRef = useRef<number>(0);
  const runStartMsRef = useRef<number | null>(null);
  const timerPausedRef = useRef<boolean>(false);
  const solvedInSecondsRef = useRef<number | undefined>(undefined);

  // Per-challenge sub-tasks completion state
  const [completedSubtasks, setCompletedSubtasks] = useState<number[]>([]);

  // Load saved timer & sub-tasks, and reset transient inputs when modal opens or challenge switches
  useEffect(() => {
    if (!isOpen || !challenge) return;

    const saved = loadChallengeTimer(challenge.id);
    const initialSecs = saved?.elapsedSeconds ?? 0;
    const initialSolved = saved?.solvedInSeconds;
    const initialPaused = saved ? saved.isPaused : isSolved;

    baseSecondsRef.current = initialSecs;
    lastReportedRef.current = initialSecs;
    timerPausedRef.current = initialPaused;
    solvedInSecondsRef.current = initialSolved;
    runStartMsRef.current = initialPaused ? null : Date.now();

    setTimerSeconds(initialSecs);
    setSolvedInSeconds(initialSolved);
    setTimerPaused(initialPaused);
    setSubmittedFlag("");
    setFlagStatus("idle");
    setGeneratedPlaybook(null);

    const totalSteps = challenge.investigationSteps?.length ?? 0;
    const savedSteps = loadChallengeSubtasks(challenge.id);
    if (savedSteps !== null) {
      setCompletedSubtasks(savedSteps.filter(i => i >= 0 && i < totalSteps));
    } else if (isSolved && totalSteps > 0) {
      setCompletedSubtasks(Array.from({ length: totalSteps }, (_, idx) => idx));
    } else {
      setCompletedSubtasks([]);
    }
  }, [isOpen, challenge?.id]);

  const handleToggleSubtask = (stepIndex: number) => {
    if (!challenge) return;
    setCompletedSubtasks(prev => {
      const exists = prev.includes(stepIndex);
      const next = exists ? prev.filter(i => i !== stepIndex) : [...prev, stepIndex].sort((a, b) => a - b);
      saveChallengeSubtasks(challenge.id, next);
      return next;
    });
  };

  const handleCompleteAllSubtasks = () => {
    if (!challenge) return;
    const totalSteps = challenge.investigationSteps?.length ?? 0;
    const allIndices = Array.from({ length: totalSteps }, (_, idx) => idx);
    setCompletedSubtasks(allIndices);
    saveChallengeSubtasks(challenge.id, allIndices);
  };

  const handleResetSubtasks = () => {
    if (!challenge) return;
    setCompletedSubtasks([]);
    saveChallengeSubtasks(challenge.id, []);
  };

  // Real-time ticker (anchored to Date.now() to prevent drift when tab throttles)
  useEffect(() => {
    if (!isOpen || !challenge || timerPaused) return;

    const challengeId = challenge.id;
    runStartMsRef.current = Date.now();

    const flushTimer = () => {
      if (runStartMsRef.current === null) return baseSecondsRef.current;
      const elapsed = baseSecondsRef.current + Math.floor((Date.now() - runStartMsRef.current) / 1000);
      return elapsed;
    };

    const interval = window.setInterval(() => {
      const next = flushTimer();
      if (next !== lastReportedRef.current) {
        lastReportedRef.current = next;
        setTimerSeconds(next);
        saveChallengeTimer(challengeId, {
          elapsedSeconds: next,
          solvedInSeconds: solvedInSecondsRef.current,
          isPaused: false,
          updatedAt: Date.now()
        });
      }
    }, 250);

    return () => {
      window.clearInterval(interval);
      const finalSecs = flushTimer();
      baseSecondsRef.current = finalSecs;
      lastReportedRef.current = finalSecs;
      runStartMsRef.current = null;
      saveChallengeTimer(challengeId, {
        elapsedSeconds: finalSecs,
        solvedInSeconds: solvedInSecondsRef.current,
        isPaused: timerPausedRef.current,
        updatedAt: Date.now()
      });
    };
  }, [isOpen, challenge?.id, timerPaused]);

  const getCurrentExactSeconds = (): number => {
    if (runStartMsRef.current !== null && !timerPausedRef.current) {
      return baseSecondsRef.current + Math.floor((Date.now() - runStartMsRef.current) / 1000);
    }
    return baseSecondsRef.current;
  };

  const handleToggleTimerPause = () => {
    if (!challenge) return;
    if (timerPaused) {
      timerPausedRef.current = false;
      setTimerPaused(false);
      saveChallengeTimer(challenge.id, {
        elapsedSeconds: baseSecondsRef.current,
        solvedInSeconds: solvedInSecondsRef.current,
        isPaused: false,
        updatedAt: Date.now()
      });
    } else {
      const exact = getCurrentExactSeconds();
      baseSecondsRef.current = exact;
      lastReportedRef.current = exact;
      runStartMsRef.current = null;
      timerPausedRef.current = true;
      setTimerSeconds(exact);
      setTimerPaused(true);
      saveChallengeTimer(challenge.id, {
        elapsedSeconds: exact,
        solvedInSeconds: solvedInSecondsRef.current,
        isPaused: true,
        updatedAt: Date.now()
      });
    }
  };

  const handleResetTimer = () => {
    if (!challenge) return;
    baseSecondsRef.current = 0;
    lastReportedRef.current = 0;
    solvedInSecondsRef.current = undefined;
    runStartMsRef.current = timerPausedRef.current ? null : Date.now();
    setTimerSeconds(0);
    setSolvedInSeconds(undefined);
    saveChallengeTimer(challenge.id, {
      elapsedSeconds: 0,
      solvedInSeconds: undefined,
      isPaused: timerPausedRef.current,
      updatedAt: Date.now()
    });
    toast.info("Đã Đặt Lại Đồng Hồ", `Bộ đếm thời gian cho Bài #${challenge.id} đã về 00:00:00.`);
  };

  const recordSolveTimer = (challengeId: number): number => {
    const exact = getCurrentExactSeconds();
    baseSecondsRef.current = exact;
    lastReportedRef.current = exact;
    runStartMsRef.current = null;
    timerPausedRef.current = true;
    solvedInSecondsRef.current = exact;
    setTimerSeconds(exact);
    setSolvedInSeconds(exact);
    setTimerPaused(true);
    saveChallengeTimer(challengeId, {
      elapsedSeconds: exact,
      solvedInSeconds: exact,
      isPaused: true,
      updatedAt: Date.now()
    });
    return exact;
  };

  // Keyboard shortcut listener for modal operations
  useEffect(() => {
    if (!isOpen || !challenge) return;

    const handleModalKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      // Alt + 1..6 to switch modal tabs
      if (e.altKey) {
        if (e.key === "1") {
          e.preventDefault();
          setActiveTab("walkthrough");
          return;
        }
        if (e.key === "2") {
          e.preventDefault();
          setActiveTab("solver");
          return;
        }
        if (e.key === "3") {
          e.preventDefault();
          setActiveTab("artifact");
          return;
        }
        if (e.key === "4") {
          e.preventDefault();
          setActiveTab("tools");
          return;
        }
        if (e.key === "5") {
          e.preventDefault();
          setActiveTab("detection");
          return;
        }
        if (e.key === "6") {
          e.preventDefault();
          setActiveTab("ai_playbook");
          return;
        }
      }

      if (isInput) return;

      // Space or N to pick next random challenge
      if ((e.key === " " || e.key === "n" || e.key === "N") && onNextRandom) {
        e.preventDefault();
        onNextRandom();
        return;
      }

      // C to copy flag
      if ((e.key === "c" || e.key === "C") && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        handleCopyFlag();
        return;
      }
    };

    window.addEventListener("keydown", handleModalKeyDown);
    return () => window.removeEventListener("keydown", handleModalKeyDown);
  }, [isOpen, onClose, onNextRandom, challenge]);

  const handleFlagSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!challenge) return;

    if (!isOnline) {
      toast.warning(
        "Tạm Khóa Khi Ngoại Tuyến",
        "Chức năng nộp Flag yêu cầu kết nối mạng để xác thực phiên."
      );
      return;
    }

    if (!canSolve) {
      toast.warning(
        "Chưa Được Cấp Quyền Nộp Flag",
        `Tài khoản (${currentUser?.role || "Khách"}) chưa có quyền nộp bài theo ma trận RBAC. Hãy liên hệ Quản trị viên.`
      );
      return;
    }

    const cleanInput = submittedFlag.trim();
    if (!cleanInput) {
      toast.warning("Chưa nhập cờ", "Vui lòng nhập cờ định dạng CyberArena{...} trước khi nộp.");
      return;
    }

    if (cleanInput === challenge.extractedFlag || cleanInput.toLowerCase() === challenge.extractedFlag.toLowerCase()) {
      const solveDuration = recordSolveTimer(challenge.id);
      const formattedDuration = formatChallengeDuration(solveDuration);
      handleCompleteAllSubtasks();
      setFlagStatus("success");
      onSolve(challenge.id);
      setShowCelebration(true);
      toast.success(
        "Giải Mã Thành Công!",
        `Chúc mừng! Bạn đã giải quyết bài "${challenge.title}" (+${challenge.points} PTS) trong ${formattedDuration}.`
      );
      addActivity({
        type: "solve_challenge",
        category: "challenge",
        title: `Hoàn Thành #${challenge.id}: ${challenge.title}`,
        description: `Nộp đúng Flag định dạng CyberArena{...} (+${challenge.points} PTS · Thời gian: ${formattedDuration})`,
        metadata: {
          challengeId: challenge.id,
          challengeTitle: challenge.title,
          points: challenge.points,
          flagPreview: challenge.extractedFlag,
          solveTimeSeconds: solveDuration,
          solveTimeFormatted: formattedDuration
        }
      });
    } else {
      setFlagStatus("error");
      toast.error(
        "Cờ Không Chính Xác!",
        "Chuỗi cờ chưa khớp với dữ liệu hệ thống. Hãy kiểm tra lại format CyberArena{...}!"
      );
    }
  };

  const handleMarkSolved = () => {
    if (!challenge) return;
    if (!isOnline) {
      toast.warning("Tạm Khóa Khi Ngoại Tuyến", "Cần kết nối mạng để cập nhật trạng thái giải bài.");
      return;
    }
    if (!canSolve) {
      toast.warning("Chưa Được Cấp Quyền", "Tài khoản hiện tại chưa được cấp quyền hoàn thành và ghi điểm bài tập.");
      return;
    }
    const solveDuration = recordSolveTimer(challenge.id);
    const formattedDuration = formatChallengeDuration(solveDuration);
    handleCompleteAllSubtasks();
    setSubmittedFlag(challenge.extractedFlag);
    setFlagStatus("success");
    onSolve(challenge.id);
    setShowCelebration(true);
    toast.success(
      "Đã Ghi Nhận Thử Thách",
      `Thử thách "${challenge.title}" đã được đánh dấu hoàn thành (+${challenge.points} PTS · ${formattedDuration}).`
    );
    addActivity({
      type: "solve_challenge",
      category: "challenge",
      title: `Hoàn Thành #${challenge.id}: ${challenge.title}`,
      description: `Đã xác nhận giải thành công (+${challenge.points} PTS · Thời gian: ${formattedDuration})`,
      metadata: {
        challengeId: challenge.id,
        challengeTitle: challenge.title,
        points: challenge.points,
        flagPreview: challenge.extractedFlag,
        solveTimeSeconds: solveDuration,
        solveTimeFormatted: formattedDuration
      }
    });
  };

  const handleCopyCode = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
    toast.info("Đã Sao Chép Script Giải Mã", "Mã nguồn solver đã được lưu vào clipboard.");
  };

  const handleCopyFlag = () => {
    if (!challenge) return;
    if (!isOnline) {
      toast.warning("Tạm Khóa Khi Ngoại Tuyến", "Dữ liệu cờ đáp án không lưu trong bộ nhớ đệm ngoại tuyến.");
      return;
    }
    if (!canViewSolution) {
      toast.warning("Quyền Hạn Bị Khóa", "Vai trò của bạn chưa được cấp quyền xem cờ giải mẫu (challenges:view_solution).");
      return;
    }
    navigator.clipboard.writeText(challenge.extractedFlag);
    setCopiedFlag(true);
    setTimeout(() => setCopiedFlag(false), 2000);
    toast.info("Đã Sao Chép Cờ Đáp Án", challenge.extractedFlag);
    addActivity({
      type: "copy_flag",
      category: "challenge",
      title: `Sao Chép Flag #${challenge.id}`,
      description: `Lưu cờ "${challenge.extractedFlag}" vào bộ nhớ tạm`,
      metadata: {
        challengeId: challenge.id,
        flagPreview: challenge.extractedFlag
      }
    });
  };

  const handleGeneratePlaybook = async () => {
    if (!challenge) return;
    if (!isOnline) {
      toast.warning("Tạm Khóa Khi Ngoại Tuyến", "AI Playbook yêu cầu kết nối trực tuyến tới Gemini Threat Engine.");
      return;
    }
    setLoadingPlaybook(true);
    try {
      const res = await fetch("/api/ai/playbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          challengeId: challenge.id,
          title: challenge.title,
          category: challenge.category,
          mitreTechnique: challenge.mitreTechnique?.name
        })
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }
      const data = await res.json();
      setGeneratedPlaybook(data.playbook);
      toast.success("Khởi Tạo Playbook Thành Công", "Kịch bản tác chiến AI đã được thiết lập.");
    } catch (e: any) {
      setGeneratedPlaybook(`Lỗi khi tạo playbook: ${e.message}`);
      toast.error("Lỗi Hệ Thống Khi Tạo Playbook", e.message || "Không thể kết nối đến máy chủ AI.");
    } finally {
      setLoadingPlaybook(false);
    }
  };

  useEffect(() => {
    if (!isOnline && activeTab !== "walkthrough") {
      setActiveTab("walkthrough");
    }
  }, [isOnline, activeTab]);

  const difficultyColors = {
    "Cơ bản": "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    "Trung bình": "bg-blue-500/20 text-blue-300 border-blue-500/30",
    "Nâng cao": "bg-amber-500/20 text-amber-300 border-amber-500/30",
    "Chuyên gia": "bg-rose-500/20 text-rose-300 border-rose-500/30"
  };

  if (!isOpen || !challenge) return null;

  return (
    <div className="fixed inset-0 z-50 flex bg-slate-950 overflow-hidden">
      <div className="bg-slate-900 w-full h-full flex flex-col overflow-hidden animate-in fade-in duration-200">
        {/* Header */}
        <div className="bg-slate-950 p-5 border-b border-slate-800 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-emerald-400 shrink-0 mt-0.5">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="font-mono text-xs text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                  Bài #{challenge.id}
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30 font-medium">
                  {challenge.category}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded border font-medium ${difficultyColors[challenge.difficulty]}`}>
                  {challenge.difficulty}
                </span>
                <span className="text-xs font-mono font-bold text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-500/30">
                  +{challenge.points} Điểm
                </span>

                {isRandomlySelected && (
                  <span className="text-xs px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1 font-semibold">
                    <Dices className="w-3.5 h-3.5 text-amber-400" />
                    Luyện Tập Ngẫu Nhiên
                  </span>
                )}

                {onNextRandom && (
                  <button
                    id="modal-next-random-btn"
                    onClick={onNextRandom}
                    className="text-xs px-2.5 py-0.5 rounded bg-amber-500/10 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 hover:border-amber-400 flex items-center gap-1.5 font-medium transition-all cursor-pointer group"
                    title="Đổi sang thử thách ngẫu nhiên chưa giải khác (Phím Space hoặc N)"
                  >
                    <Shuffle className="w-3 h-3 text-amber-400" />
                    <span>Đổi Bài Khác</span>
                    <kbd className="px-1 py-0.2 bg-slate-900/90 border border-amber-500/40 rounded text-[9px] font-mono font-bold text-amber-300 group-hover:border-amber-300">
                      Space
                    </kbd>
                  </button>
                )}

                {isSolved ? (
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1 font-semibold">
                      <CheckCircle2 className="w-3 h-3" /> ĐÃ HOÀN THÀNH
                    </span>
                    <button
                      id="modal-replay-celebration-btn"
                      onClick={() => setShowCelebration(true)}
                      className="text-xs px-2 py-0.5 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1 font-medium transition-colors cursor-pointer"
                      title="Kích hoạt hiệu ứng ăn mừng pháo hoa"
                    >
                      <Sparkles className="w-3 h-3 text-amber-400" />
                      <span>Ăn Mừng 🎉</span>
                    </button>
                  </div>
                ) : (
                  <button
                    id="modal-mark-solved-btn"
                    onClick={handleMarkSolved}
                    className="text-xs px-2.5 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center gap-1.5 transition-all shadow-sm shadow-emerald-950/40 cursor-pointer"
                    title="Đánh dấu thử thách này đã giải thành công"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Đánh Dấu Đã Giải</span>
                  </button>
                )}
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-white leading-snug">{challenge.title}</h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Per-Challenge Real-time Timer HUD */}
            <div
              id="per-challenge-timer"
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border transition-colors ${
                solvedInSeconds !== undefined && timerPaused
                  ? "bg-emerald-950/35 border-emerald-500/40 text-emerald-300"
                  : timerPaused
                  ? "bg-amber-950/30 border-amber-500/40 text-amber-300"
                  : "bg-slate-900 border-slate-700/80 text-slate-100"
              }`}
              title={`Thời gian thực dành cho Bài #${challenge.id}`}
            >
              <div className="flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    timerPaused
                      ? solvedInSeconds !== undefined
                        ? "bg-emerald-400"
                        : "bg-amber-400"
                      : "bg-emerald-400 animate-pulse"
                  }`}
                />
                <Clock className="w-3.5 h-3.5 text-slate-400 hidden sm:block shrink-0" />
                <div className="flex flex-col leading-none">
                  <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400 whitespace-nowrap">
                    {solvedInSeconds !== undefined && timerPaused
                      ? `Đã giải #${challenge.id}`
                      : timerPaused
                      ? `Tạm dừng #${challenge.id}`
                      : `Thời gian bài #${challenge.id}`}
                  </span>
                  <span
                    id="per-challenge-timer-value"
                    className={`font-mono font-bold text-xs sm:text-sm tabular-nums ${
                      solvedInSeconds !== undefined && timerPaused
                        ? "text-emerald-300"
                        : timerPaused
                        ? "text-amber-300"
                        : "text-emerald-400"
                    }`}
                  >
                    {formatChallengeDuration(timerSeconds)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 pl-1.5 border-l border-slate-800">
                <button
                  id="per-challenge-timer-toggle"
                  type="button"
                  onClick={handleToggleTimerPause}
                  className="p-1.5 rounded-lg bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
                  title={timerPaused ? "Tiếp tục đếm thời gian" : "Tạm dừng đồng hồ"}
                  aria-label={timerPaused ? "Tiếp tục đếm thời gian" : "Tạm dừng đồng hồ"}
                >
                  {timerPaused ? (
                    <Play className="w-3.5 h-3.5 text-emerald-400 fill-current" />
                  ) : (
                    <Pause className="w-3.5 h-3.5 text-amber-400 fill-current" />
                  )}
                </button>
                <button
                  id="per-challenge-timer-reset"
                  type="button"
                  onClick={handleResetTimer}
                  className="p-1.5 rounded-lg bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer shrink-0"
                  title="Đặt lại đồng hồ bài này về 00:00:00"
                  aria-label="Đặt lại đồng hồ bài này"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <kbd className="hidden sm:inline-block px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded text-[10px] font-mono text-slate-400">
              Esc
            </kbd>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              title="Đóng (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-slate-900/90 px-5 border-b border-slate-800 flex items-center gap-2 overflow-x-auto text-xs">
          {[
            { id: "walkthrough", label: "1. Mô Tả & Giải Pháp", icon: BookOpen, offlineAllowed: true },
            { id: "solver", label: "2. Solver Script (Code)", icon: Code, offlineAllowed: false },
            { id: "artifact", label: "3. Dữ Liệu Bằng Chứng", icon: FileText, offlineAllowed: false },
            { id: "tools", label: "4. Công Cụ & Cài Đặt", icon: Cpu, badge: "PRO", offlineAllowed: false },
            { id: "detection", label: "5. Quy Tắc Phát Hiện SOC", icon: Terminal, offlineAllowed: false },
            { id: "ai_playbook", label: "6. AI Playbook", icon: Sparkles, offlineAllowed: false }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const isGatedOffline = !isOnline && !tab.offlineAllowed;
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 py-3 px-3 font-semibold border-b-2 transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? "border-emerald-500 text-emerald-400 bg-slate-850/40"
                    : isGatedOffline
                    ? "border-transparent text-slate-500 hover:text-amber-300"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                {isGatedOffline ? <Lock className="w-3.5 h-3.5 text-amber-400" /> : <Icon className="w-3.5 h-3.5" />}
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-300 font-mono font-bold border border-blue-500/30">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Sub-tasks Real-time Progress Bar Strip */}
        {(() => {
          const totalSubtasks = challenge.investigationSteps?.length ?? 0;
          if (totalSubtasks === 0) return null;
          const completedCount = completedSubtasks.length;
          const remainingCount = Math.max(0, totalSubtasks - completedCount);
          const percent = Math.round((completedCount / totalSubtasks) * 100);
          const isAllDone = completedCount === totalSubtasks;

          return (
            <div
              id="challenge-subtasks-progress-bar"
              className="bg-slate-950/90 px-5 py-2.5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
                  <ListChecks className={`w-4 h-4 shrink-0 ${isAllDone ? "text-emerald-400" : "text-cyan-400"}`} />
                  <span>Tiến Độ Nhiệm Vụ Phụ (Sub-tasks):</span>
                </span>
                <span className="font-mono font-bold text-white tabular-nums">
                  {completedCount}/{totalSubtasks}
                </span>
                <span className="text-slate-600">·</span>
                {isAllDone ? (
                  <span className="text-emerald-400 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Đã hoàn thành toàn bộ bước điều tra</span>
                  </span>
                ) : (
                  <span className="text-slate-400">
                    Còn lại <strong className="text-amber-300 font-mono tabular-nums">{remainingCount}</strong> nhiệm vụ
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="flex-1 sm:w-56 md:w-72 h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800 p-0.5">
                  <div
                    role="progressbar"
                    aria-valuenow={percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Phần trăm hoàn thành nhiệm vụ phụ"
                    className={`h-full rounded-full transition-all duration-500 ease-out ${
                      isAllDone
                        ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                        : "bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400"
                    }`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <span
                  id="challenge-subtasks-percent"
                  className={`text-xs font-mono font-bold tabular-nums w-10 text-right shrink-0 ${
                    isAllDone ? "text-emerald-400" : percent > 0 ? "text-cyan-300" : "text-slate-400"
                  }`}
                >
                  {percent}%
                </span>
                {isOnline && activeTab !== "walkthrough" && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("walkthrough")}
                    className="px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-semibold text-cyan-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Mở Checklist
                  </button>
                )}
              </div>
            </div>
          );
        })()}

        {/* Modal Body */}
        <div className="flex-1 p-5 overflow-y-auto space-y-5 text-slate-200 text-xs sm:text-sm">
          {!isOnline && (
            <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-500/35 flex items-start gap-2.5 text-xs text-amber-200">
              <WifiOff className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-amber-300">Đang xem bản lưu ngoại tuyến (Mô tả thử thách đã lưu đệm)</div>
                <p className="text-slate-300 mt-0.5 leading-relaxed">
                  Mô tả bối cảnh và ánh xạ MITRE ATT&CK khả dụng ngoại tuyến. Mã khai thác Solver, bằng chứng thô, quy tắc SOC, AI Playbook và nộp Flag được khóa bảo vệ cho đến khi có mạng.
                </p>
              </div>
            </div>
          )}

          {!isOnline && activeTab !== "walkthrough" && (
            <div className="p-6 rounded-xl bg-slate-950 border border-amber-500/30 text-center space-y-3">
              <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-white">Công cụ & Dữ liệu phân tích nhạy cảm bị khóa khi ngoại tuyến</h4>
              <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                Tab này chứa mã khai thác, dữ liệu hiện trường hoặc kết nối AI cần truy cập trực tuyến. Hãy kết nối mạng trở lại để mở khóa.
              </p>
              <button
                onClick={() => setActiveTab("walkthrough")}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
              >
                Quay lại Mô tả đã lưu
              </button>
            </div>
          )}

          {/* Tab 1: Walkthrough / Cached Description */}
          {activeTab === "walkthrough" && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Bối cảnh sự cố / Thử thách:</h4>
                <p className="text-white leading-relaxed">{challenge.description}</p>
                {challenge.scenario && (
                  <div className="mt-3 p-3 rounded-lg bg-slate-900/90 border border-slate-800 text-xs text-slate-300 italic">
                    "{challenge.scenario}"
                  </div>
                )}
              </div>

              {/* Quick Tools Callout */}
              {(() => {
                const tools = getRecommendedToolsForChallenge(challenge);
                return tools.length > 0 ? (
                  <div className="p-3.5 rounded-xl bg-slate-900/90 border border-blue-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400 border border-blue-500/30 shrink-0">
                        <Cpu className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">Công cụ & phần mềm khuyến nghị:</span>
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-300 font-semibold">
                            {tools.length} TOOLS
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                          {tools.map(t => (
                            <span key={t.id} className="text-[11px] px-2 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-800 font-mono flex items-center gap-1">
                              <span>{t.name.split("(")[0].trim()}</span>
                              <span className={`text-[9px] px-1 rounded ${t.badgeColor}`}>{t.badge}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveTab("tools")}
                      className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shrink-0 cursor-pointer shadow-sm"
                    >
                      <span>Xem Hướng Dẫn & Tải Tool (Tab 4)</span>
                      <HardDriveDownload className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : null;
              })()}

              {challenge.mitreTechnique && (
                <div className="p-3.5 rounded-xl bg-purple-950/30 border border-purple-500/20 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-purple-400">{challenge.mitreTechnique.id}</span>
                    <span className="text-white font-medium">{challenge.mitreTechnique.name}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-mono text-[11px]">
                    Tactic: {challenge.mitreTechnique.tactic}
                  </span>
                </div>
              )}

              {/* Step-by-step investigation (Online Only) */}
              {isOnline ? (
                <>
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                          Các bước điều tra &amp; Nhiệm vụ phụ (Sub-tasks):
                        </h4>
                        <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                          ({completedSubtasks.length}/{challenge.investigationSteps.length} hoàn thành)
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {completedSubtasks.length < challenge.investigationSteps.length && (
                          <button
                            type="button"
                            onClick={handleCompleteAllSubtasks}
                            className="px-2.5 py-1 rounded-md bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            Hoàn tất tất cả
                          </button>
                        )}
                        {completedSubtasks.length > 0 && (
                          <button
                            type="button"
                            onClick={handleResetSubtasks}
                            className="px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            Đặt lại
                          </button>
                        )}
                      </div>
                    </div>

                    <ol className="space-y-2">
                      {challenge.investigationSteps.map((step, idx) => {
                        const isDone = completedSubtasks.includes(idx);
                        return (
                          <li key={idx}>
                            <button
                              type="button"
                              onClick={() => handleToggleSubtask(idx)}
                              aria-pressed={isDone}
                              className={`w-full text-left flex items-start gap-2.5 p-2.5 rounded-lg border transition-all cursor-pointer ${
                                isDone
                                  ? "bg-emerald-950/25 border-emerald-500/35 text-slate-400"
                                  : "bg-slate-900/70 border-slate-800 hover:border-slate-700 text-slate-200"
                              }`}
                            >
                              {isDone ? (
                                <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                              ) : (
                                <Square className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                              )}
                              <span
                                className={`w-5 h-5 rounded-full font-mono font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5 ${
                                  isDone
                                    ? "bg-emerald-500/20 text-emerald-400"
                                    : "bg-slate-800 text-slate-300"
                                }`}
                              >
                                {idx + 1}
                              </span>
                              <span className={`text-xs leading-relaxed ${isDone ? "line-through text-slate-400" : "text-slate-200"}`}>
                                {step}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  </div>

                  {/* Sample CLI Commands */}
                  {challenge.sampleCommands && challenge.sampleCommands.length > 0 && (
                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5">
                      <h4 className="text-xs font-semibold text-blue-400 uppercase tracking-wider mb-2">Lệnh thực thi mẫu (Command Line):</h4>
                      {challenge.sampleCommands.map((cmd, idx) => (
                        <div key={idx} className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] text-slate-400">
                            <span className="font-bold text-slate-300">Công cụ: {cmd.tool}</span>
                            <span>{cmd.explanation}</span>
                          </div>
                          <code className="block bg-slate-900 border border-slate-800 p-2.5 rounded-lg text-emerald-300 font-mono text-xs select-all">
                            {cmd.command}
                          </code>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Technical Deep Dive */}
                  {challenge.technicalDeepDive && (
                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                      <h4 className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-2">Phân tích kỹ thuật chuyên sâu (Deep Dive):</h4>
                      <p className="text-slate-300 text-xs leading-relaxed">{challenge.technicalDeepDive}</p>
                    </div>
                  )}
                </>
              ) : (
                challenge.keyArtifacts &&
                challenge.keyArtifacts.length > 0 && (
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Hiện vật chính liên quan (Từ bản mô tả đã lưu):
                    </h4>
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {challenge.keyArtifacts.map((item, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <span className="text-emerald-400 font-mono">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              )}
            </div>
          )}

          {/* Tab 2: Solver Script */}
          {isOnline && activeTab === "solver" && (
            <div className="space-y-3">
              {!canViewSolution ? (
                <div className="p-8 rounded-xl bg-slate-950 border border-slate-800 text-center space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
                    <Shield className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-white">Quyền Truy Cập Bị Hạn Chế (RBAC Lock)</h4>
                  <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                    Vai trò hiện tại của bạn ({currentUser?.role || "Khách"}) chưa được cấp quyền{" "}
                    <code className="text-amber-300 font-mono">challenges:view_solution</code> để xem mã nguồn solver và cờ trích xuất.
                    Vui lòng liên hệ Quản trị viên hệ thống để được nâng cấp quyền hạn.
                  </p>
                </div>
              ) : challenge.solverScript ? (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-white">{challenge.solverScript.title}</span>
                    <button
                      onClick={() => handleCopyCode(challenge.solverScript!.code)}
                      className="text-xs px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1 transition-colors"
                    >
                      {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedCode ? "Đã sao chép mã" : "Sao chép Python"}
                    </button>
                  </div>
                  <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-emerald-400 font-mono text-xs overflow-x-auto leading-relaxed whitespace-pre select-all">
                    {challenge.solverScript.code}
                  </pre>
                </div>
              ) : (
                <div className="p-8 text-center text-slate-400">Chưa có solver script cho bài này.</div>
              )}
            </div>
          )}

          {/* Tab 3: Artifact */}
          {isOnline && activeTab === "artifact" && (
            <div className="space-y-3">
              {challenge.mockArtifactData ? (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono text-slate-400">
                      Tệp tin mẫu: <strong className="text-white">{challenge.mockArtifactData.filename}</strong> (Định dạng: {challenge.mockArtifactData.type.toUpperCase()})
                    </span>
                    <button
                      onClick={() => handleCopyCode(challenge.mockArtifactData!.content)}
                      className="text-xs px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1 transition-colors"
                    >
                      {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedCode ? "Đã sao chép" : "Sao chép dữ liệu"}
                    </button>
                  </div>
                  <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 font-mono text-xs overflow-x-auto max-h-[360px] whitespace-pre-wrap select-all">
                    {challenge.mockArtifactData.content}
                  </pre>
                </div>
              ) : (
                <div className="p-8 text-center text-slate-400">Không có tệp bằng chứng đính kèm.</div>
              )}
            </div>
          )}

          {/* Tab 4: Tools & Dedicated Downloads */}
          {isOnline && activeTab === "tools" && (
            <ChallengeToolsGuideTab challenge={challenge} />
          )}

          {/* Tab 5: Detection Rule */}
          {isOnline && activeTab === "detection" && (
            <div className="space-y-3">
              {challenge.detectionRule ? (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                        {challenge.detectionRule.type}
                      </span>
                      <span className="text-xs font-semibold text-white">{challenge.detectionRule.ruleTitle}</span>
                    </div>
                    <button
                      onClick={() => handleCopyCode(challenge.detectionRule!.ruleContent)}
                      className="text-xs px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1 transition-colors"
                    >
                      {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedCode ? "Đã sao chép luật" : "Sao chép Rule"}
                    </button>
                  </div>
                  <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-blue-300 font-mono text-xs overflow-x-auto leading-relaxed whitespace-pre select-all">
                    {challenge.detectionRule.ruleContent}
                  </pre>
                </div>
              ) : (
                <div className="p-8 text-center text-slate-400">Chưa cấu hình quy tắc giám sát SOC cho bài này.</div>
              )}
            </div>
          )}

          {/* Tab 6: AI Playbook */}
          {isOnline && activeTab === "ai_playbook" && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    Tạo Quy Trình Ứng Phó Sự Cố Tự Động (AI Incident Playbook)
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Sử dụng Gemini 2.5 để tự động xây dựng quy trình SOP phòng vệ và khắc phục hậu quả theo chuẩn NIST SP 800-61.
                  </p>
                </div>
                <button
                  id="generate-playbook-btn"
                  onClick={handleGeneratePlaybook}
                  disabled={loadingPlaybook}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 shrink-0 disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{loadingPlaybook ? "Đang suy luận..." : "Tạo Playbook Ngay"}</span>
                </button>
              </div>

              {generatedPlaybook && (
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-sans text-xs leading-relaxed text-slate-200 whitespace-pre-wrap select-text">
                  {generatedPlaybook}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Flag Submission & Action Footer */}
        <div className="bg-slate-950 p-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          {!isOnline ? (
            <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-amber-300">
              <span className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Nộp Flag, xem đáp án và phân tích AI tạm khóa khi ngoại tuyến.</span>
              </span>
              <button
                onClick={onClose}
                className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                Đóng Cửa Sổ
              </button>
            </div>
          ) : (
            <>
              {/* Flag Submission Form */}
              <form onSubmit={handleFlagSubmit} className="flex-1 w-full flex items-center gap-2">
                <div className="relative flex-1">
                  <Key className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="modal-flag-input"
                    type="text"
                    value={submittedFlag}
                    onChange={e => {
                      setSubmittedFlag(e.target.value);
                      setFlagStatus("idle");
                    }}
                    placeholder="Nhập cờ định dạng: CyberArena{...}"
                    className={`w-full bg-slate-900 border rounded-lg pl-9 pr-3 py-2 text-xs sm:text-sm font-mono text-emerald-300 placeholder-slate-500 focus:outline-none ${
                      flagStatus === "error"
                        ? "border-rose-500"
                        : flagStatus === "success"
                        ? "border-emerald-500"
                        : "border-slate-800 focus:border-emerald-500"
                    }`}
                  />
                </div>
                <button
                  id="submit-flag-btn"
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition-colors shrink-0 flex items-center gap-1 shadow-sm"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Nộp Cờ</span>
                </button>
              </form>

              {/* Quick Reveal / AI helper buttons */}
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  id="auto-fill-flag-btn"
                  onClick={() => {
                    setSubmittedFlag(challenge.extractedFlag);
                    toast.info("Đã Điền Cờ Tự Động", "Flag đáp án đã được điền vào ô nộp bài.");
                  }}
                  className="text-xs px-2.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors flex items-center gap-1"
                  title="Điền tự động cờ đáp án vào ô nhập"
                >
                  <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Điền Cờ</span>
                </button>

                <button
                  id="modal-copy-flag-btn"
                  onClick={handleCopyFlag}
                  className="text-xs px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors flex items-center gap-1.5 cursor-pointer group"
                  title="Sao chép cờ đáp án vào clipboard (Phím C)"
                >
                  {copiedFlag ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Key className="w-3.5 h-3.5 text-amber-400" />}
                  <span>{copiedFlag ? "Đã sao chép!" : "Xem Cờ"}</span>
                  <kbd className="px-1 py-0.2 bg-slate-950 border border-slate-700 rounded text-[9px] font-mono font-bold text-amber-300 group-hover:border-amber-400">
                    C
                  </kbd>
                </button>

                <button
                  onClick={() => {
                    onClose();
                    onOpenAIChat(challenge);
                  }}
                  className="text-xs px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium transition-colors flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Hỏi AI về bài này</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* React Celebration & Confetti Animation Component */}
      <CelebrationAnimation
        show={showCelebration}
        onClose={() => setShowCelebration(false)}
        challengeTitle={challenge.title}
        challengeId={challenge.id}
        points={challenge.points}
        category={challenge.category}
        mitreCode={challenge.mitreTechnique?.id}
      />
    </div>
  );
};
