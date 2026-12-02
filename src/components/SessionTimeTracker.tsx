import React, { useState, useEffect, useRef } from "react";
import {
  Clock,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Zap,
  Target,
  Trophy,
  CheckCircle2,
  Copy,
  Check,
  ChevronDown,
  Activity,
  Shield,
  Flame,
  Info
} from "lucide-react";
import { useToast } from "../context/ToastContext";
import { useActivityLog } from "../context/ActivityLogContext";
import { Challenge } from "../types/cyber";

interface SessionTimeTrackerProps {
  solvedIds: number[];
  allChallenges: Challenge[];
}

const SESSION_STORAGE_KEY = "cyberlab_session_start_time_v1";
const SESSION_ACCUMULATED_KEY = "cyberlab_session_accumulated_v1";
const SESSION_PAUSED_KEY = "cyberlab_session_paused_v1";

export const SessionTimeTracker: React.FC<SessionTimeTrackerProps> = ({
  solvedIds,
  allChallenges
}) => {
  const { toast } = useToast();
  const { addActivity } = useActivityLog();

  // Initialize start time or read from sessionStorage
  const [startTime, setStartTime] = useState<number>(() => {
    const saved = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (saved) return parseInt(saved, 10);
    const now = Date.now();
    sessionStorage.setItem(SESSION_STORAGE_KEY, now.toString());
    return now;
  });

  const [isPaused, setIsPaused] = useState<boolean>(() => {
    return sessionStorage.getItem(SESSION_PAUSED_KEY) === "true";
  });

  const [accumulatedSeconds, setAccumulatedSeconds] = useState<number>(() => {
    const saved = sessionStorage.getItem(SESSION_ACCUMULATED_KEY);
    return saved ? parseInt(saved, 10) : 0;
  });

  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isOpenPopover, setIsOpenPopover] = useState<boolean>(false);
  const [copiedStats, setCopiedStats] = useState<boolean>(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  // Track initial solved count at the start of this session to measure session solves
  const [initialSolvedCount] = useState<number>(() => {
    const count = sessionStorage.getItem("cyberlab_session_initial_solved");
    if (count !== null) return parseInt(count, 10);
    sessionStorage.setItem("cyberlab_session_initial_solved", solvedIds.length.toString());
    return solvedIds.length;
  });

  const sessionSolvedCount = Math.max(0, solvedIds.length - initialSolvedCount);

  // Calculate points earned in this session
  const sessionPointsEarned = allChallenges
    .filter(c => solvedIds.includes(c.id))
    .slice(-sessionSolvedCount || 0)
    .reduce((acc, curr) => acc + curr.points, 0);

  // Timer Tick Hook
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      const currentElapsed = Math.floor((Date.now() - startTime) / 1000) + accumulatedSeconds;
      setElapsedSeconds(currentElapsed);
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime, isPaused, accumulatedSeconds]);

  // Sync to sessionStorage periodically
  useEffect(() => {
    sessionStorage.setItem(SESSION_ACCUMULATED_KEY, elapsedSeconds.toString());
  }, [elapsedSeconds]);

  // Click outside listener for popover
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsOpenPopover(false);
      }
    };
    if (isOpenPopover) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpenPopover]);

  // Format Helpers
  const formatTime = (totalSecs: number) => {
    const hours = Math.floor(totalSecs / 3600);
    const minutes = Math.floor((totalSecs % 3600) / 60);
    const seconds = totalSecs % 60;
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  };

  const formatStartTimeStr = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  };

  // Toggle Pause/Resume
  const handleTogglePause = () => {
    if (isPaused) {
      // Resuming
      const newStart = Date.now();
      setStartTime(newStart);
      setIsPaused(false);
      sessionStorage.setItem(SESSION_STORAGE_KEY, newStart.toString());
      sessionStorage.setItem(SESSION_PAUSED_KEY, "false");
      toast.info("Đã Tiếp Tục Phiên", "Đồng hồ theo dõi thời gian giải mã đã được kích hoạt lại.");
    } else {
      // Pausing
      const currentTotal = elapsedSeconds;
      setAccumulatedSeconds(currentTotal);
      setIsPaused(true);
      sessionStorage.setItem(SESSION_ACCUMULATED_KEY, currentTotal.toString());
      sessionStorage.setItem(SESSION_PAUSED_KEY, "true");
      toast.warning("Đã Tạm Dừng Phiên", "Thời gian làm việc hiện tại đã được tạm dừng lưu lại.");
    }
  };

  // Reset Session
  const handleResetSession = () => {
    const now = Date.now();
    setStartTime(now);
    setAccumulatedSeconds(0);
    setElapsedSeconds(0);
    setIsPaused(false);
    sessionStorage.setItem(SESSION_STORAGE_KEY, now.toString());
    sessionStorage.setItem(SESSION_ACCUMULATED_KEY, "0");
    sessionStorage.setItem(SESSION_PAUSED_KEY, "false");
    sessionStorage.setItem("cyberlab_session_initial_solved", solvedIds.length.toString());

    toast.success("Đã Đặt Lại Phiên Mới", "Bộ đếm thời gian và chỉ số tác chiến phiên đã trở về 00:00:00.");
    addActivity({
      type: "system_event",
      category: "system",
      title: "Khởi Tạo Phiên Tác Chiến Mới",
      description: "Người dùng đã đặt lại bộ đếm thời gian phiên làm việc.",
      metadata: { badge: "TIMER_RESET" }
    });
  };

  // Copy Session Report
  const handleCopyReport = () => {
    const report = `[CYBERLAB SOC OPERATIONAL SESSION REPORT]
------------------------------------------------
- Thoi Gian Bat Dau: ${formatStartTimeStr(startTime)}
- Tong Thoi Gian Tac Chien: ${formatTime(elapsedSeconds)} (${elapsedSeconds} giay)
- Trang Thai: ${isPaused ? "Tam Dung" : "Dang Hoat Dong (LIVE)"}
- So Thu Thach Giai Trong Phien: ${sessionSolvedCount} bai
- Tong Diem Tich Luy Phien: +${sessionPointsEarned} pts
- Tong Diem He Thong: ${allChallenges.filter(c => solvedIds.includes(c.id)).reduce((a, b) => a + b.points, 0)} pts
- Ngay Thuc Hien: ${new Date().toLocaleDateString("vi-VN")}
------------------------------------------------`;

    navigator.clipboard.writeText(report);
    setCopiedStats(true);
    toast.success("Đã Sao Chép Báo Cáo Phiên", "Báo cáo thống kê phiên làm việc đã được lưu vào clipboard.");
    setTimeout(() => setCopiedStats(false), 2500);
  };

  return (
    <div className="relative" ref={popoverRef}>
      {/* Trigger Button on Header */}
      <button
        id="session-time-tracker-btn"
        onClick={() => setIsOpenPopover(!isOpenPopover)}
        className={`h-8 px-2 rounded-lg border text-xs font-mono font-semibold flex items-center gap-1.5 transition-all cursor-pointer group whitespace-nowrap shrink-0 ${
          isPaused
            ? "bg-amber-950/40 border-amber-500/40 text-amber-300 hover:border-amber-400 shadow-sm shadow-amber-950/50"
            : "bg-slate-900/90 border-slate-800 hover:border-emerald-500/60 text-slate-200 hover:text-white shadow-sm"
        }`}
        title={`Thời gian phiên tác chiến: ${formatTime(elapsedSeconds)} (Nhấn để xem chi tiết)`}
        aria-label="Theo dõi thời gian phiên tác chiến"
      >
        <Clock className={`w-3.5 h-3.5 shrink-0 ${isPaused ? "text-amber-400" : "text-emerald-400"}`} />

        <span className={`hidden sm:inline tabular-nums tracking-tight ${isPaused ? "text-amber-300" : "text-emerald-400 font-bold"}`}>
          {formatTime(elapsedSeconds)}
        </span>

        {sessionSolvedCount > 0 && (
          <span className="hidden md:inline-flex items-center gap-0.5 px-1 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[10px] tabular-nums">
            +{sessionSolvedCount}
          </span>
        )}

        <ChevronDown className={`w-3 h-3 text-slate-400 shrink-0 transition-transform ${isOpenPopover ? "rotate-180" : ""}`} />
      </button>

      {/* Popover Card */}
      {isOpenPopover && (
        <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl p-4 z-50 text-xs space-y-4 animate-in fade-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-white text-sm">Theo Dõi Phiên Tác Chiến</h4>
                <p className="text-[10px] text-slate-400">SOC Live Session Dashboard</p>
              </div>
            </div>

            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border flex items-center gap-1 ${
                isPaused
                  ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                  : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isPaused ? "bg-amber-400" : "bg-emerald-400 animate-pulse"}`}></span>
              <span>{isPaused ? "TẠM DỪNG" : "ĐANG CHẠY"}</span>
            </span>
          </div>

          {/* Main Big Digital Clock */}
          <div className="bg-slate-900 border border-slate-800/90 rounded-xl p-4 text-center space-y-1 relative overflow-hidden">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl pointer-events-none"></div>
            <div className="text-[10px] text-slate-400 uppercase tracking-widest font-mono font-semibold">
              Tổng Thời Gian Phân Tích & Giải Mã
            </div>
            <div className="text-3xl sm:text-4xl font-mono font-black tracking-wider text-emerald-400 drop-shadow-sm">
              {formatTime(elapsedSeconds)}
            </div>
            <div className="text-[10px] text-slate-500 font-mono">
              Bắt đầu lúc: {formatStartTimeStr(startTime)}
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
              <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                <Target className="w-3.5 h-3.5 text-cyan-400" />
                <span>Giải Trong Phiên</span>
              </div>
              <div className="text-lg font-bold font-mono text-cyan-300">
                {sessionSolvedCount} <span className="text-xs text-slate-500 font-normal">bài</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
              <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                <span>Điểm Trong Phiên</span>
              </div>
              <div className="text-lg font-bold font-mono text-amber-400">
                +{sessionPointsEarned} <span className="text-xs text-slate-500 font-normal">pts</span>
              </div>
            </div>
          </div>

          {/* Efficiency Pace Note */}
          <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-start gap-2 text-[11px] text-slate-300">
            <Flame className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              {sessionSolvedCount > 0 ? (
                <span>
                  Hiệu suất tác chiến: Trung bình{" "}
                  <strong className="text-emerald-300 font-mono">
                    {Math.round(elapsedSeconds / 60 / sessionSolvedCount)} phút
                  </strong>{" "}
                  / 1 thử thách.
                </span>
              ) : (
                <span>
                  Chưa ghi nhận bài giải mới trong phiên này. Hãy chọn một thử thách để bắt đầu giải mã!
                </span>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={handleTogglePause}
              className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer border ${
                isPaused
                  ? "bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500"
                  : "bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border-amber-500/40"
              }`}
            >
              {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5 fill-current" />}
              <span>{isPaused ? "Tiếp Tục Đếm" : "Tạm Dừng"}</span>
            </button>

            <button
              onClick={handleResetSession}
              className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-800 cursor-pointer"
              title="Đặt lại bộ đếm về 0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Đặt Lại</span>
            </button>

            <button
              onClick={handleCopyReport}
              className="px-3 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-blue-500/30 cursor-pointer"
              title="Sao chép báo cáo chi tiết phiên làm việc"
            >
              {copiedStats ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedStats ? "Đã Chép" : "Báo Cáo"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
