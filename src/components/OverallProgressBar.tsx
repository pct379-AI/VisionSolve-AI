import React, { useMemo } from "react";
import { CheckCircle2, Trophy, Target, Zap, Award, Sparkles, Flame, Flag } from "lucide-react";
import { Challenge, DifficultyLevel } from "../types/cyber";

interface OverallProgressBarProps {
  solvedIds: number[];
  allChallenges: Challenge[];
  onSelectUnsolvedOnly?: () => void;
  isUnsolvedOnlyActive?: boolean;
  activeDifficultyFilter?: DifficultyLevel | "ALL";
  onSelectDifficulty?: (difficulty: DifficultyLevel | "ALL") => void;
}

const DIFFICULTY_TIERS: Array<{
  level: DifficultyLevel;
  label: string;
  accentText: string;
  accentBg: string;
  accentBorder: string;
  activeRing: string;
  barGradient: string;
  dotColor: string;
}> = [
  {
    level: "Cơ bản",
    label: "Cơ bản",
    accentText: "text-emerald-400",
    accentBg: "bg-emerald-500/10",
    accentBorder: "border-emerald-500/30",
    activeRing: "ring-2 ring-emerald-400/70 border-emerald-400 bg-emerald-950/40",
    barGradient: "from-emerald-500 to-teal-400",
    dotColor: "bg-emerald-400"
  },
  {
    level: "Trung bình",
    label: "Trung bình",
    accentText: "text-cyan-400",
    accentBg: "bg-cyan-500/10",
    accentBorder: "border-cyan-500/30",
    activeRing: "ring-2 ring-cyan-400/70 border-cyan-400 bg-cyan-950/40",
    barGradient: "from-cyan-500 to-blue-400",
    dotColor: "bg-cyan-400"
  },
  {
    level: "Nâng cao",
    label: "Nâng cao",
    accentText: "text-amber-400",
    accentBg: "bg-amber-500/10",
    accentBorder: "border-amber-500/30",
    activeRing: "ring-2 ring-amber-400/70 border-amber-400 bg-amber-950/40",
    barGradient: "from-amber-500 to-orange-400",
    dotColor: "bg-amber-400"
  },
  {
    level: "Chuyên gia",
    label: "Chuyên gia",
    accentText: "text-rose-400",
    accentBg: "bg-rose-500/10",
    accentBorder: "border-rose-500/30",
    activeRing: "ring-2 ring-rose-400/70 border-rose-400 bg-rose-950/40",
    barGradient: "from-rose-500 to-red-400",
    dotColor: "bg-rose-400"
  }
];

export const OverallProgressBar: React.FC<OverallProgressBarProps> = ({
  solvedIds,
  allChallenges,
  activeDifficultyFilter = "ALL",
  onSelectDifficulty
}) => {
  const solvedSet = useMemo(() => new Set(solvedIds), [solvedIds]);
  const total = allChallenges.length;
  const solvedCount = allChallenges.filter(c => solvedSet.has(c.id)).length;
  const percentage = total > 0 ? Math.round((solvedCount / total) * 100) : 0;
  const remaining = Math.max(0, total - solvedCount);

  const totalPoints = allChallenges.reduce((sum, c) => sum + c.points, 0);
  const earnedPoints = allChallenges
    .filter(c => solvedSet.has(c.id))
    .reduce((sum, c) => sum + c.points, 0);

  const difficultyFlagStats = useMemo(() => {
    return DIFFICULTY_TIERS.map(tier => {
      const items = allChallenges.filter(c => c.difficulty === tier.level);
      const foundFlags = items.filter(c => solvedSet.has(c.id)).length;
      const totalFlags = items.length;
      const pct = totalFlags > 0 ? Math.round((foundFlags / totalFlags) * 100) : 0;
      const tierEarnedPoints = items
        .filter(c => solvedSet.has(c.id))
        .reduce((sum, c) => sum + c.points, 0);

      return {
        ...tier,
        foundFlags,
        totalFlags,
        pct,
        tierEarnedPoints
      };
    });
  }, [allChallenges, solvedSet]);

  // Determine rank / badge based on %
  const getRankInfo = (pct: number) => {
    if (pct >= 100) return { title: "Huyền Thoại CyberLab (Grandmaster)", color: "text-amber-400 bg-amber-500/10 border-amber-500/30", icon: Trophy };
    if (pct >= 75) return { title: "Chuyên Gia Tác Chiến (Elite SOC/Red)", color: "text-purple-400 bg-purple-500/10 border-purple-500/30", icon: Award };
    if (pct >= 50) return { title: "Chiến Binh Thực Địa (Senior Analyst)", color: "text-blue-400 bg-blue-500/10 border-blue-500/30", icon: Flame };
    if (pct >= 25) return { title: "Chuyên Viên Triển Khai (Practitioner)", color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/30", icon: Target };
    return { title: "Tân Binh An Toàn Thông Tin (Novice)", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30", icon: Zap };
  };

  const rank = getRankInfo(percentage);
  const RankIcon = rank.icon;

  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-900/95 to-slate-950 border border-slate-800 rounded-xl p-4 sm:p-5 shadow-xl space-y-4">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-bold text-white tracking-tight">
                Tiến Độ Hoàn Thành Thử Thách
              </span>
              <span className={`text-[11px] px-2 py-0.5 rounded-md font-mono font-semibold border flex items-center gap-1 ${rank.color}`}>
                <RankIcon className="w-3 h-3" />
                <span>{rank.title}</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Tổng quan năng lực dựa trên danh sách {total} thử thách chuẩn MITRE ATT&CK & DFIR
            </p>
          </div>
        </div>

        {/* Stats Metrics */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <div className="text-right">
            <div className="text-xs text-slate-400 font-medium">Đã Giải Quyết</div>
            <div className="text-base sm:text-lg font-bold font-mono text-emerald-400 tabular-nums">
              {solvedCount} <span className="text-xs text-slate-500 font-normal">/ {total} bài</span>
            </div>
          </div>

          <div className="h-8 w-px bg-slate-800 hidden sm:block"></div>

          <div className="text-right">
            <div className="text-xs text-slate-400 font-medium">Điểm Tích Lũy</div>
            <div className="text-base sm:text-lg font-bold font-mono text-amber-400 tabular-nums">
              {earnedPoints.toLocaleString()} <span className="text-xs text-slate-500 font-normal">/ {totalPoints.toLocaleString()} pts</span>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar Container */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-slate-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Tỷ lệ hoàn tất:</span>
            <strong className="text-white text-sm tabular-nums">{percentage}%</strong>
          </span>
          <span className="text-slate-400">
            {remaining > 0 ? (
              <span>Còn lại <strong className="text-rose-400 tabular-nums">{remaining}</strong> bài chưa mở khóa</span>
            ) : (
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Hoàn thành 100% toàn bộ kho bài!
              </span>
            )}
          </span>
        </div>

        {/* Outer Bar Track */}
        <div className="relative h-3 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800/80 p-0.5">
          {/* Animated Fill Bar */}
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 shadow-sm transition-all duration-700 ease-out relative"
            style={{ width: `${percentage}%` }}
          >
            {/* Gloss Highlight */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/25 to-transparent rounded-full" />
          </div>
        </div>

        {/* Milestone Marks */}
        <div className="flex justify-between items-center px-1 text-[10px] font-mono text-slate-500 pt-0.5">
          <span className={percentage >= 0 ? "text-emerald-400 font-semibold" : ""}>0%</span>
          <span className={percentage >= 25 ? "text-cyan-400 font-semibold" : ""}>25%</span>
          <span className={percentage >= 50 ? "text-blue-400 font-semibold" : ""}>50% (Bán Phần)</span>
          <span className={percentage >= 75 ? "text-purple-400 font-semibold" : ""}>75%</span>
          <span className={percentage >= 100 ? "text-amber-400 font-bold" : ""}>100% (Grandmaster)</span>
        </div>
      </div>

      {/* Flags Found By Difficulty Breakdown */}
      <div
        id="difficulty-flags-summary"
        className="pt-3 border-t border-slate-800/80 space-y-2.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <Flag className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Tổng Số Cờ (Flags) Đã Tìm Thấy Theo Cấp Độ Khó</span>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
            <span>
              Tổng cộng:{" "}
              <strong className="text-emerald-400 tabular-nums">
                {solvedCount}/{total} flags
              </strong>
            </span>
            {activeDifficultyFilter !== "ALL" && onSelectDifficulty && (
              <button
                onClick={() => onSelectDifficulty("ALL")}
                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-[10px] cursor-pointer transition-colors"
              >
                Bỏ lọc ({activeDifficultyFilter})
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {difficultyFlagStats.map(stat => {
            const isSelected = activeDifficultyFilter === stat.level;
            const WrapperTag = onSelectDifficulty ? "button" : "div";

            return (
              <WrapperTag
                key={stat.level}
                {...(onSelectDifficulty
                  ? {
                      type: "button" as const,
                      onClick: () => onSelectDifficulty(isSelected ? "ALL" : stat.level),
                      title: isSelected
                        ? `Bỏ lọc độ khó ${stat.label}`
                        : `Lọc danh sách bài tập cấp độ ${stat.label}`
                    }
                  : {})}
                className={`text-left rounded-lg border p-2.5 transition-all ${
                  isSelected
                    ? stat.activeRing
                    : `bg-slate-950/75 border-slate-800/90 ${
                        onSelectDifficulty ? "hover:border-slate-700 hover:bg-slate-900/90 cursor-pointer" : ""
                      }`
                }`}
              >
                <div className="flex items-center justify-between gap-1.5 mb-1.5">
                  <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold ${stat.accentText}`}>
                    <span className={`w-2 h-2 rounded-full ${stat.dotColor}`} />
                    <span>{stat.label}</span>
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                    {stat.pct}%
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <Flag className={`w-3.5 h-3.5 ${stat.accentText} shrink-0`} />
                    <span className="text-base font-black font-mono text-white tabular-nums">
                      {stat.foundFlags}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                      / {stat.totalFlags} flags
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-amber-400/90 tabular-nums">
                    +{stat.tierEarnedPoints} pts
                  </span>
                </div>

                <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800/70">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${stat.barGradient} transition-all duration-500`}
                    style={{ width: `${stat.pct}%` }}
                  />
                </div>
              </WrapperTag>
            );
          })}
        </div>
      </div>
    </div>
  );
};

