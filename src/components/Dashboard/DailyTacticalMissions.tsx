import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Calendar,
  Flame,
  Award,
  Clock,
  CheckCircle2,
  ChevronRight,
  Shield,
  Zap,
  Target,
  Gift,
  RefreshCw,
  Sparkles,
  ExternalLink,
  Crown,
  TrendingUp,
  AlertCircle,
  Lock
} from "lucide-react";
import confetti from "canvas-confetti";
import { Challenge } from "../../types/cyber";
import { allChallenges } from "../../data/challengesData";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useActivityLog } from "../../context/ActivityLogContext";

interface DailyTacticalMissionsProps {
  solvedIds: number[];
  onSelectChallenge: (challenge: Challenge) => void;
  className?: string;
}

interface DailyMission {
  id: string;
  codename: string;
  objective: string;
  categoryType: "offensive" | "defensive" | "critical";
  challengeId: number;
  basePoints: number;
  badge: string;
}

interface StoredMissionsState {
  dateString: string;
  seedOffset: number;
  currentStreak: number;
  highestStreak: number;
  lastCheckInDate: string | null;
  claimedMissionIds: string[];
  claimedAllClearDate: string | null;
}

const STORAGE_KEY = "cyberlab_daily_tactical_missions_v1";

// Pseudo-random deterministic number generator from date string
function getDailySeed(dateStr: string, offset: number = 0): number {
  let hash = 0;
  const str = `${dateStr}_offset_${offset}`;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

// Format local date YYYY-MM-DD
function getLocalDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export const DailyTacticalMissions: React.FC<DailyTacticalMissionsProps> = ({
  solvedIds,
  onSelectChallenge,
  className = ""
}) => {
  const { currentUser, updateUser, hasPermission } = useAuth();
  const canAccessMissions = hasPermission("missions:daily_tactical");
  const { toast } = useToast();
  const { addActivity } = useActivityLog();

  const [todayStr, setTodayStr] = useState<string>(getLocalDateString);
  const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; seconds: number }>({
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  // Persistent state for streak and claimed rewards
  const [missionState, setMissionState] = useState<StoredMissionsState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const currentToday = getLocalDateString();
        // If it's a new day, check if streak should continue or reset
        if (parsed.dateString !== currentToday) {
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yYear = yesterday.getFullYear();
          const yMonth = String(yesterday.getMonth() + 1).padStart(2, "0");
          const yDay = String(yesterday.getDate()).padStart(2, "0");
          const yesterdayStr = `${yYear}-${yMonth}-${yDay}`;

          const maintainedStreak =
            parsed.lastCheckInDate === yesterdayStr || parsed.dateString === yesterdayStr;
          const newStreak = maintainedStreak ? parsed.currentStreak : 1;

          return {
            dateString: currentToday,
            seedOffset: 0,
            currentStreak: newStreak,
            highestStreak: Math.max(parsed.highestStreak || 1, newStreak),
            lastCheckInDate: parsed.lastCheckInDate,
            claimedMissionIds: [],
            claimedAllClearDate: null
          };
        }
        return parsed;
      }
    } catch (e) {
      console.error("Failed to load daily missions state", e);
    }

    return {
      dateString: getLocalDateString(),
      seedOffset: 0,
      currentStreak: 1,
      highestStreak: 1,
      lastCheckInDate: null,
      claimedMissionIds: [],
      claimedAllClearDate: null
    };
  });

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(missionState));
    } catch (e) {
      console.error("Failed to save daily missions state", e);
    }
  }, [missionState]);

  // Live countdown to midnight
  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setHours(24, 0, 0, 0);
      const diffMs = tomorrow.getTime() - now.getTime();

      if (diffMs <= 0) {
        // Day rolled over
        setTodayStr(getLocalDateString());
      } else {
        const hours = Math.floor(diffMs / (1000 * 60 * 60));
        const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
        setTimeLeft({ hours, minutes, seconds });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // Compute Streak Multiplier (1.0x to 2.0x)
  const streakMultiplier = useMemo(() => {
    const streak = missionState.currentStreak;
    if (streak >= 7) return 2.0;
    if (streak >= 5) return 1.5;
    if (streak >= 3) return 1.25;
    if (streak >= 2) return 1.1;
    return 1.0;
  }, [missionState.currentStreak]);

  // Generate 3 randomized daily tactical missions
  const dailyMissions = useMemo<DailyMission[]>(() => {
    const seed = getDailySeed(todayStr, missionState.seedOffset);

    // Group challenges by category pools
    const offensivePool = allChallenges.filter(
      c => c.category === "Web Exploit" || c.category === "Red Team" || c.category === "WarmUp"
    );
    const defensivePool = allChallenges.filter(
      c => c.category === "Forensic" || c.category === "Blue Team" || c.category === "Mã độc"
    );
    const criticalPool = allChallenges.filter(
      c => c.category === "HSCD" || c.category === "CyberArena" || c.category === "OSINT" || c.category === "Backlink"
    );

    const m1Chal =
      offensivePool.length > 0
        ? offensivePool[seed % offensivePool.length]
        : allChallenges[seed % allChallenges.length];

    const m2Chal =
      defensivePool.length > 0
        ? defensivePool[(seed * 3 + 7) % defensivePool.length]
        : allChallenges[(seed + 1) % allChallenges.length];

    const m3Chal =
      criticalPool.length > 0
        ? criticalPool[(seed * 7 + 13) % criticalPool.length]
        : allChallenges[(seed + 2) % allChallenges.length];

    return [
      {
        id: `mission_1_${todayStr}_${missionState.seedOffset}`,
        codename: "Chiến Dịch Mắt Đại Bàng (Eagle Eye Recon)",
        objective: `Bẻ khóa mục tiêu tiến công '${m1Chal.title}'. Khai thác lỗ hổng chu vi và thu thập cờ bí mật.`,
        categoryType: "offensive",
        challengeId: m1Chal.id,
        basePoints: 120,
        badge: "Tiến Công Nhanh"
      },
      {
        id: `mission_2_${todayStr}_${missionState.seedOffset}`,
        codename: "Chiến Dịch Khiên Thép (Iron Shield Defense)",
        objective: `Phân tích nhật ký hoặc vết tích mã độc '${m2Chal.title}'. Xác định chuỗi tấn công và kích hoạt phòng vệ.`,
        categoryType: "defensive",
        challengeId: m2Chal.id,
        basePoints: 180,
        badge: "Phòng Vệ Tác Chiến"
      },
      {
        id: `mission_3_${todayStr}_${missionState.seedOffset}`,
        codename: "Chiến Dịch Ma Trận Lượng Tử (Quantum Matrix)",
        objective: `Giải mã hoặc rà soát an toàn hạ tầng trọng yếu '${m3Chal.title}'. Khóa chặt nguy cơ rò rỉ dữ liệu.`,
        categoryType: "critical",
        challengeId: m3Chal.id,
        basePoints: 250,
        badge: "Bảo Vệ Trọng Yếu"
      }
    ];
  }, [todayStr, missionState.seedOffset]);

  // Check how many missions are solved
  const completedMissionsCount = useMemo(() => {
    return dailyMissions.filter(m => solvedIds.includes(m.challengeId)).length;
  }, [dailyMissions, solvedIds]);

  const claimedMissionsCount = useMemo(() => {
    return dailyMissions.filter(m => missionState.claimedMissionIds.includes(m.id)).length;
  }, [dailyMissions, missionState.claimedMissionIds]);

  const isAllMissionsSolved = completedMissionsCount === dailyMissions.length;
  const isAllClearClaimed = missionState.claimedAllClearDate === todayStr;
  const hasCheckedInToday = missionState.lastCheckInDate === todayStr;

  // Handler: Check-in for today
  const handleCheckInToday = () => {
    if (hasCheckedInToday) return;

    const bonusPoints = 50;
    const nextStreak = missionState.currentStreak + 1;
    const nextHighest = Math.max(missionState.highestStreak, nextStreak);

    setMissionState(prev => ({
      ...prev,
      currentStreak: nextStreak,
      highestStreak: nextHighest,
      lastCheckInDate: todayStr
    }));

    if (currentUser) {
      updateUser(currentUser.id, {
        points: (currentUser.points || 0) + bonusPoints
      });
    }

    addActivity({
      type: "system_event",
      category: "system",
      title: "Điểm Danh Tác Chiến Hàng Ngày",
      description: `Đã điểm danh tác chiến liên tục ngày thứ ${nextStreak}! Nhận +${bonusPoints} PTS thưởng tinh thần.`,
      metadata: {
        badge: "DAILY_STREAK",
        points: bonusPoints
      }
    });

    confetti({
      particleCount: 60,
      spread: 60,
      origin: { y: 0.8 }
    });

    toast.success(
      "Điểm Danh Tác Chiến Thành Công",
      `Bạn đã duy trì chuỗi ${nextStreak} ngày liên tiếp! Nhận +${bonusPoints} PTS.`
    );
  };

  // Handler: Claim single mission reward
  const handleClaimMission = (mission: DailyMission) => {
    if (missionState.claimedMissionIds.includes(mission.id)) return;
    if (!solvedIds.includes(mission.challengeId)) {
      toast.info("Chưa Hoàn Thành", "Bạn cần giải xong bài tập mục tiêu trước khi nhận thưởng.");
      return;
    }

    const earnedPoints = Math.round(mission.basePoints * streakMultiplier);

    setMissionState(prev => ({
      ...prev,
      claimedMissionIds: [...prev.claimedMissionIds, mission.id]
    }));

    if (currentUser) {
      updateUser(currentUser.id, {
        points: (currentUser.points || 0) + earnedPoints
      });
    }

    addActivity({
      type: "solve_challenge",
      category: "challenge",
      title: `Hoàn Tất: ${mission.codename}`,
      description: `Đã hoàn thành xuất sắc nhiệm vụ hàng ngày [${mission.badge}]. Nhận +${earnedPoints} PTS (Hệ số Streak ${streakMultiplier}x).`,
      metadata: {
        challengeId: mission.challengeId,
        badge: mission.badge,
        points: earnedPoints
      }
    });

    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.7 }
    });

    toast.success(
      "Nhận Thưởng Nhiệm Vụ",
      `Đã nhận +${earnedPoints} PTS từ [${mission.codename}]!`
    );
  };

  // Handler: Claim All-Clear Bonus
  const handleClaimAllClear = () => {
    if (!isAllMissionsSolved || isAllClearClaimed) return;

    const allClearBonus = Math.round(400 * streakMultiplier);

    setMissionState(prev => ({
      ...prev,
      claimedAllClearDate: todayStr
    }));

    if (currentUser) {
      updateUser(currentUser.id, {
        points: (currentUser.points || 0) + allClearBonus
      });
    }

    addActivity({
      type: "system_event",
      category: "system",
      title: "ĐẠI THẮNG: Hoàn Thành Toàn Bộ Nhiệm Vụ Hàng Ngày",
      description: `Xuất sắc bẻ khóa toàn bộ 3 mục tiêu tác chiến hôm nay! Nhận thưởng đặc biệt +${allClearBonus} PTS.`,
      metadata: {
        badge: "ALL_CLEAR",
        points: allClearBonus
      }
    });

    confetti({
      particleCount: 150,
      spread: 100,
      origin: { y: 0.6 }
    });

    toast.success(
      "Đại Thắng Toàn Bộ Nhiệm Vụ",
      `Chúc mừng chiến sĩ SOC! Đã nhận thưởng đặc biệt +${allClearBonus} PTS.`
    );
  };

  // Re-roll tactical orders if user wants
  const handleRerollOrders = () => {
    setMissionState(prev => ({
      ...prev,
      seedOffset: prev.seedOffset + 1
    }));
    toast.info("Lệnh Tác Chiến Mới", "Đã cập nhật bộ 3 nhiệm vụ tác chiến ngẫu nhiên mới.");
  };

  if (!canAccessMissions) {
    return (
      <section
        id="daily-tactical-missions-section"
        className={`rounded-2xl border border-amber-500/20 bg-[#080e1b]/95 backdrop-blur-md shadow-xl p-5 sm:p-6 ${className}`}
      >
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0 shadow-inner">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <h3 className="text-sm sm:text-base font-bold text-white">
                  Nhiệm Vụ Tác Chiến Hàng Ngày (Daily Tactical Missions)
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  RBAC Locked
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 max-w-xl">
                Chức năng này được quản lý và bảo vệ bởi Quản trị viên (Admin). Bạn cần quyền{" "}
                <code className="text-amber-300 font-mono px-1 py-0.5 rounded bg-slate-900 border border-slate-800">
                  missions:daily_tactical
                </code>{" "}
                trong Ma Trận Quyền Hạn để tham gia điểm danh chuỗi ngày và nhận thưởng.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="daily-tactical-missions-section"
      className={`rounded-2xl border border-slate-800/90 bg-[#080e1b]/95 backdrop-blur-md shadow-2xl overflow-hidden transition-all duration-300 ${className}`}
    >
      {/* Header Banner */}
      <div className="p-4 sm:p-5 border-b border-slate-800/80 bg-gradient-to-r from-slate-900/95 via-[#0d1629]/90 to-slate-900/95 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 shrink-0 shadow-sm">
            <Flame className="w-5 h-5 text-amber-400 animate-pulse" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold font-display text-white tracking-wide flex items-center gap-2">
                <span>Nhiệm Vụ Tác Chiến Hàng Ngày (Daily Tactical Missions)</span>
              </h2>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                HÔM NAY • {todayStr}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              3 mục tiêu giải mã & phòng thủ đặc biệt trong 24h. Duy trì chuỗi tác chiến để nhân đôi điểm thưởng XP!
            </p>
          </div>
        </div>

        {/* Countdown & Quick Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
          {/* Countdown Clock */}
          <div className="px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-950/80 flex items-center gap-2 text-xs">
            <Clock className="w-4 h-4 text-cyan-400 shrink-0 animate-spin-slow" />
            <div>
              <span className="text-[10px] text-slate-400 block leading-none">Hết hạn sau:</span>
              <span className="font-mono font-bold text-cyan-300 text-xs">
                {String(timeLeft.hours).padStart(2, "0")}h :{" "}
                {String(timeLeft.minutes).padStart(2, "0")}m :{" "}
                {String(timeLeft.seconds).padStart(2, "0")}s
              </span>
            </div>
          </div>

          {/* Re-roll Orders Button */}
          <button
            onClick={handleRerollOrders}
            className="px-2.5 py-1.5 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/60 hover:bg-slate-800 text-slate-400 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Tạo lại bộ nhiệm vụ ngẫu nhiên mới"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Đổi Lệnh</span>
          </button>
        </div>
      </div>

      {/* Streak & Daily Login Motivation Bar */}
      <div className="p-3 sm:px-5 border-b border-slate-800/70 bg-[#060a14]/90 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-4 flex-wrap">
          {/* Streak Indicator */}
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-orange-500/20 text-orange-400 border border-orange-500/30">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <span>Chuỗi Tác Chiến:</span>
                <span className="text-orange-400 font-mono text-sm">{missionState.currentStreak} Ngày</span>
              </div>
              <div className="text-[10px] text-slate-400">
                Kỷ lục cá nhân: <span className="text-slate-300 font-mono">{missionState.highestStreak} ngày</span>
              </div>
            </div>
          </div>

          {/* Multiplier Badge */}
          <div className="px-2.5 py-1 rounded-lg border border-purple-500/30 bg-purple-950/30 flex items-center gap-1.5 text-xs">
            <Zap className="w-3.5 h-3.5 text-purple-400" />
            <span className="text-purple-300 font-bold font-mono">x{streakMultiplier} Thưởng XP</span>
          </div>

          {/* 7-Day Visual Tracker */}
          <div className="hidden lg:flex items-center gap-1 text-[10px] font-mono">
            {[1, 2, 3, 4, 5, 6, 7].map(day => {
              const isPastOrCurrent = day <= (missionState.currentStreak % 7 || (missionState.currentStreak > 0 ? 7 : 0));
              return (
                <div
                  key={day}
                  className={`w-6 h-6 rounded-md flex items-center justify-center border transition-all ${
                    isPastOrCurrent
                      ? "bg-amber-500/20 border-amber-500/50 text-amber-300 font-bold"
                      : "bg-slate-900/60 border-slate-800 text-slate-600"
                  }`}
                  title={`Ngày ${day}`}
                >
                  {isPastOrCurrent ? "✓" : `D${day}`}
                </div>
              );
            })}
          </div>
        </div>

        {/* Daily Check-in Button */}
        <div className="flex items-center gap-2 self-end md:self-auto">
          {hasCheckedInToday ? (
            <div className="px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Đã Điểm Danh Hôm Nay (+50 PTS)</span>
            </div>
          ) : (
            <button
              onClick={handleCheckInToday}
              className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-amber-950 transition-all cursor-pointer hover:scale-[1.02] active:scale-98"
            >
              <Gift className="w-4 h-4" />
              <span>Điểm Danh Tác Chiến (+50 PTS)</span>
            </button>
          )}
        </div>
      </div>

      {/* 3 Missions Grid */}
      <div className="p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {dailyMissions.map((mission, index) => {
            const chal = allChallenges.find(c => c.id === mission.challengeId);
            const isSolved = solvedIds.includes(mission.challengeId);
            const isClaimed = missionState.claimedMissionIds.includes(mission.id);
            const earnedPoints = Math.round(mission.basePoints * streakMultiplier);

            // Styling based on categoryType
            let typeColor = "text-rose-400 border-rose-500/30 bg-rose-950/20";
            let typeLabel = "TIẾN CÔNG";
            if (mission.categoryType === "defensive") {
              typeColor = "text-cyan-400 border-cyan-500/30 bg-cyan-950/20";
              typeLabel = "PHÒNG THỦ";
            } else if (mission.categoryType === "critical") {
              typeColor = "text-purple-400 border-purple-500/30 bg-purple-950/20";
              typeLabel = "TRỌNG YẾU";
            }

            return (
              <div
                key={mission.id}
                className={`p-4 rounded-xl border transition-all flex flex-col justify-between gap-3 relative overflow-hidden ${
                  isClaimed
                    ? "bg-slate-900/40 border-slate-800/80 opacity-80"
                    : isSolved
                    ? "bg-gradient-to-b from-emerald-950/30 to-[#0a1813] border-emerald-500/50 shadow-lg shadow-emerald-950/20 ring-1 ring-emerald-500/30"
                    : "bg-slate-900/50 border-slate-800 hover:border-slate-700 hover:bg-slate-900/70"
                }`}
              >
                {/* Top Badge & Number */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-mono font-bold flex items-center justify-center border border-slate-700">
                      0{index + 1}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider border ${typeColor}`}>
                      {typeLabel}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-amber-400 flex items-center gap-1">
                      <Zap className="w-3 h-3 text-amber-400" />
                      +{earnedPoints} PTS
                    </span>
                  </div>
                </div>

                {/* Mission Codename & Target Challenge */}
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-white tracking-wide flex items-center gap-1.5">
                    {mission.codename}
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {mission.objective}
                  </p>

                  {/* Target Challenge Pill */}
                  {chal && (
                    <div
                      onClick={() => onSelectChallenge(chal)}
                      className="mt-2.5 p-2 rounded-lg bg-slate-950/80 border border-slate-800/90 hover:border-cyan-500/40 flex items-center justify-between gap-2 cursor-pointer transition-colors group"
                      title="Nhấn để mở giao diện giải bài tập này"
                    >
                      <div className="min-w-0 flex items-center gap-1.5">
                        <Target className="w-3.5 h-3.5 text-cyan-400 shrink-0 group-hover:scale-110 transition-transform" />
                        <span className="text-[11px] font-bold text-slate-200 group-hover:text-cyan-300 truncate">
                          #{chal.id}: {chal.title}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 shrink-0">
                        {chal.difficulty}
                      </span>
                    </div>
                  )}
                </div>

                {/* Action button: Claim or Go to Challenge */}
                <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between gap-2">
                  <div className="text-[10px] text-slate-500 flex items-center gap-1">
                    {isClaimed ? (
                      <span className="text-emerald-400 flex items-center gap-1 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        Đã nhận thưởng
                      </span>
                    ) : isSolved ? (
                      <span className="text-emerald-400 flex items-center gap-1 font-semibold animate-pulse">
                        <Sparkles className="w-3.5 h-3.5" />
                        Đã bẻ khóa cờ!
                      </span>
                    ) : (
                      <span className="text-slate-400">Chưa hoàn thành</span>
                    )}
                  </div>

                  {isClaimed ? (
                    <button
                      disabled
                      className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-500 text-xs font-semibold cursor-not-allowed"
                    >
                      Đã Nhận
                    </button>
                  ) : isSolved ? (
                    <button
                      onClick={() => handleClaimMission(mission)}
                      className="px-3 py-1.2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-slate-950 font-bold text-xs shadow-md shadow-emerald-950 flex items-center gap-1 transition-all cursor-pointer animate-bounce"
                    >
                      <Gift className="w-3.5 h-3.5" />
                      <span>Nhận Thưởng</span>
                    </button>
                  ) : (
                    chal && (
                      <button
                        onClick={() => onSelectChallenge(chal)}
                        className="px-2.5 py-1 rounded-lg bg-blue-600/80 hover:bg-blue-600 text-white text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <span>Vào Giải</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    )
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* All-Clear Completion Bonus Banner */}
        <div className="p-3.5 sm:p-4 rounded-xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/30 via-slate-900/60 to-purple-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 shrink-0">
              <Crown className="w-5 h-5 text-indigo-400 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-bold text-white">
                  Gói Thưởng Toàn Thắng Hôm Nay (All-Clear Daily Bonus)
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/40">
                  {completedMissionsCount}/3 Nhiệm Vụ
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Hoàn thành tất cả 3 bài tập trên để nhận thêm{" "}
                <span className="text-amber-400 font-bold font-mono">+{Math.round(400 * streakMultiplier)} PTS</span> thưởng tổng kết.
              </p>
            </div>
          </div>

          <div className="self-end sm:self-auto shrink-0">
            {isAllClearClaimed ? (
              <div className="px-3.5 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Đã Nhận Thưởng Toàn Thắng</span>
              </div>
            ) : (
              <button
                disabled={!isAllMissionsSolved}
                onClick={handleClaimAllClear}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md ${
                  isAllMissionsSolved
                    ? "bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 text-slate-950 cursor-pointer animate-pulse hover:scale-105"
                    : "bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed"
                }`}
              >
                <Award className="w-4 h-4" />
                <span>Nhận Thưởng Toàn Thắng (+{Math.round(400 * streakMultiplier)} PTS)</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
