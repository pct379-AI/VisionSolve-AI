import React, { useMemo } from "react";
import {
  Search,
  Filter,
  Shield,
  Target,
  Sparkles,
  X,
  RotateCcw,
  CheckCircle2,
  SlidersHorizontal,
  ChevronDown,
  Layers,
  Zap,
  Tag
} from "lucide-react";
import { Challenge, ChallengeCategory, DifficultyLevel } from "../types/cyber";
import { RandomChallengePicker } from "./RandomChallengePicker";

export interface FilterState {
  searchTerm: string;
  category: ChallengeCategory;
  difficulty: DifficultyLevel | "ALL";
  mitreTactic: string; // "ALL" or specific tactic name like "Defense Evasion", "Credential Access", etc.
  status: "all" | "unsolved" | "solved";
  pointsRange: "ALL" | "0-150" | "151-250" | "251-350" | "351+";
}

interface ChallengeFilterBarProps {
  filters: FilterState;
  onFilterChange: (newFilters: Partial<FilterState>) => void;
  onResetFilters: () => void;
  allChallenges?: Challenge[];
  solvedIds?: number[];
  categories?: { name: ChallengeCategory; count: number }[];
  onPickRandomChallenge: (challenge: Challenge) => void;
}

export const ChallengeFilterBar: React.FC<ChallengeFilterBarProps> = ({
  filters,
  onFilterChange,
  onResetFilters,
  allChallenges = [],
  solvedIds = [],
  categories = [],
  onPickRandomChallenge
}) => {
  // Extract all unique MITRE Tactics and their challenge count
  const mitreTacticsList = useMemo(() => {
    const tacticMap = new Map<string, number>();
    (allChallenges || []).forEach(c => {
      if (c.mitreTechnique?.tactic) {
        const tactic = c.mitreTechnique.tactic.trim();
        tacticMap.set(tactic, (tacticMap.get(tactic) || 0) + 1);
      }
    });

    const list = Array.from(tacticMap.entries()).map(([name, count]) => ({
      name,
      count
    }));
    return list.sort((a, b) => b.count - a.count);
  }, [allChallenges]);

  // Specific success rate & completion count for each difficulty tier
  const difficultyStats = useMemo(() => {
    const levels: DifficultyLevel[] = ["Cơ bản", "Trung bình", "Nâng cao", "Chuyên gia"];
    return levels.map(level => {
      const total = (allChallenges || []).filter(c => c.difficulty === level).length;
      const solved = (allChallenges || []).filter(c => c.difficulty === level && (solvedIds || []).includes(c.id)).length;
      const percentage = total > 0 ? Math.round((solved / total) * 100) : 0;
      return {
        level,
        total,
        solved,
        percentage
      };
    });
  }, [allChallenges, solvedIds]);

  // Count active filters (excluding defaults)
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.searchTerm.trim() !== "") count++;
    if (filters.category !== "Tất cả") count++;
    if (filters.difficulty !== "ALL") count++;
    if (filters.mitreTactic !== "ALL") count++;
    if (filters.status !== "all") count++;
    if (filters.pointsRange !== "ALL") count++;
    return count;
  }, [filters]);

  // Points Range presets
  const pointsPresets = [
    { label: "Mọi thang điểm", value: "ALL" },
    { label: "100 - 150 pts (Nhập môn)", value: "0-150" },
    { label: "200 - 250 pts (Tiêu chuẩn)", value: "151-250" },
    { label: "300 - 350 pts (Chuyên sâu)", value: "251-350" },
    { label: "400+ pts (Master)", value: "351+" }
  ];

  return (
    <div className="bg-[#0b111e]/90 backdrop-blur-md border border-slate-800/90 rounded-xl p-4 sm:p-5 shadow-2xl space-y-4">
      {/* Top row: Search Bar & Primary Actions */}
      <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        {/* Search input with keyboard shortcut badge */}
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="challenge-search-input"
            type="text"
            placeholder="Tìm kiếm theo ID (#1, #20), tên bài, kỹ thuật MITRE, cờ mẫu... (Phím tắt: / hoặc Ctrl+K)"
            value={filters.searchTerm}
            onChange={e => onFilterChange({ searchTerm: e.target.value })}
            className="w-full bg-slate-950/90 border border-slate-800 focus:border-emerald-500/80 rounded-xl pl-10 pr-24 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/40 transition-all shadow-inner"
          />
          {filters.searchTerm ? (
            <button
              onClick={() => onFilterChange({ searchTerm: "" })}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white rounded transition-colors cursor-pointer"
              title="Xóa tìm kiếm"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:flex items-center gap-1 pointer-events-none">
              <kbd className="px-1.5 py-0.5 bg-slate-900 border border-slate-700/80 rounded text-[10px] font-mono text-slate-300 shadow-sm">
                Ctrl
              </kbd>
              <span className="text-[10px] text-slate-500 font-bold">+</span>
              <kbd className="px-1.5 py-0.5 bg-slate-900 border border-slate-700/80 rounded text-[10px] font-mono text-slate-300 shadow-sm">
                K
              </kbd>
            </div>
          )}
        </div>

        {/* Action Controls Group */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Random Challenge Picker */}
          <RandomChallengePicker
            allChallenges={allChallenges}
            solvedIds={solvedIds}
            selectedCategory={filters.category}
            onPickChallenge={onPickRandomChallenge}
          />

          {/* Status Filter */}
          <select
            id="status-filter"
            value={filters.status}
            onChange={e => onFilterChange({ status: e.target.value as any })}
            className="bg-slate-950/90 border border-slate-800 text-slate-300 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:border-emerald-500/80 cursor-pointer font-medium shadow-sm transition-colors"
          >
            <option value="all">Mọi trạng thái</option>
            <option value="unsolved">Chưa giải ({allChallenges.length - solvedIds.length})</option>
            <option value="solved">Đã hoàn thành ({solvedIds.length})</option>
          </select>

          {/* Difficulty Dropdown with Progress Rate */}
          <select
            id="difficulty-filter"
            value={filters.difficulty}
            onChange={e => onFilterChange({ difficulty: e.target.value as any })}
            className={`bg-slate-950/90 border text-xs rounded-xl px-3 py-2.5 focus:outline-none cursor-pointer font-medium shadow-sm transition-colors ${
              filters.difficulty !== "ALL"
                ? "border-emerald-500/80 text-emerald-300 bg-emerald-950/30"
                : "border-slate-800 text-slate-300"
            }`}
          >
            <option value="ALL">
              Mọi độ khó ({solvedIds.length}/{allChallenges.length} bài • {allChallenges.length > 0 ? Math.round((solvedIds.length / allChallenges.length) * 100) : 0}%)
            </option>
            {difficultyStats.map(({ level, solved, total, percentage }) => (
              <option key={level} value={level}>
                {level} ({solved}/{total} giải • {percentage}%)
              </option>
            ))}
          </select>

          {/* MITRE ATT&CK Tactic Dropdown */}
          <div className="relative">
            <select
              id="mitre-tactic-filter"
              value={filters.mitreTactic}
              onChange={e => onFilterChange({ mitreTactic: e.target.value })}
              className={`bg-slate-950/90 border text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:border-cyan-500 cursor-pointer font-medium transition-colors shadow-sm ${
                filters.mitreTactic !== "ALL"
                  ? "border-cyan-500/60 text-cyan-300 bg-cyan-950/30"
                  : "border-slate-800 text-slate-300"
              }`}
            >
              <option value="ALL">Nhóm MITRE Tactic (Tất cả)</option>
              {mitreTacticsList.map(item => (
                <option key={item.name} value={item.name}>
                  {item.name} ({item.count} bài)
                </option>
              ))}
            </select>
          </div>

          {/* Points Range Selector */}
          <select
            id="points-range-filter"
            value={filters.pointsRange}
            onChange={e => onFilterChange({ pointsRange: e.target.value as any })}
            className={`bg-slate-950/90 border text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500 cursor-pointer font-medium transition-colors shadow-sm ${
              filters.pointsRange !== "ALL"
                ? "border-amber-500/60 text-amber-300 bg-amber-950/30"
                : "border-slate-800 text-slate-300"
            }`}
          >
            {pointsPresets.map(preset => (
              <option key={preset.value} value={preset.value}>
                {preset.label}
              </option>
            ))}
          </select>

          {/* Reset All Button */}
          {activeFilterCount > 0 && (
            <button
              onClick={onResetFilters}
              className="text-xs px-3 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 transition-colors shrink-0 flex items-center gap-1.5 cursor-pointer font-semibold shadow-sm"
              title="Đặt lại toàn bộ tiêu chí lọc"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Đặt lại ({activeFilterCount})</span>
            </button>
          )}
        </div>
      </div>

      {/* Middle row: Category Chips Slider */}
      <div className="space-y-1.5 pt-1">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1.5 font-semibold text-slate-300">
            <Layers className="w-3.5 h-3.5 text-emerald-400" />
            <span>Phân hệ tác chiến:</span>
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
          {(categories || []).map(cat => {
            const isSelected = filters.category === cat.name;
            return (
              <button
                key={cat.name}
                id={`cat-${cat.name}`}
                onClick={() => onFilterChange({ category: cat.name })}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? "bg-emerald-600 text-white shadow-md shadow-emerald-900/30 font-semibold"
                    : "bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                }`}
              >
                <span>{cat.name}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isSelected ? "bg-emerald-800 text-emerald-200" : "bg-slate-900 text-slate-500"
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Difficulty Level Progress Indicators & Interactive Filter */}
      <div className="space-y-2 pt-1 border-t border-slate-800/70">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1.5 font-semibold text-slate-300">
            <Target className="w-3.5 h-3.5 text-amber-400" />
            <span>Tiến độ theo cấp độ thử thách (Tỷ lệ giải thành công):</span>
          </span>
          <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
            Tổng cộng: {solvedIds.length}/{allChallenges.length} đã giải ({allChallenges.length > 0 ? Math.round((solvedIds.length / allChallenges.length) * 100) : 0}%)
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {difficultyStats.map(({ level, total, solved, percentage }) => {
            const isSelected = filters.difficulty === level;
            const config = {
              "Cơ bản": {
                stars: "★☆☆☆",
                selectedBg: "bg-emerald-950/70 border-emerald-500 text-emerald-200 shadow-emerald-950/50 shadow-md",
                barColor: "bg-emerald-400",
                accentText: "text-emerald-400",
                badgeBg: isSelected ? "bg-emerald-500 text-slate-950 font-bold" : "bg-emerald-900/40 text-emerald-300"
              },
              "Trung bình": {
                stars: "★★☆☆",
                selectedBg: "bg-cyan-950/70 border-cyan-500 text-cyan-200 shadow-cyan-950/50 shadow-md",
                barColor: "bg-cyan-400",
                accentText: "text-cyan-400",
                badgeBg: isSelected ? "bg-cyan-500 text-slate-950 font-bold" : "bg-cyan-900/40 text-cyan-300"
              },
              "Nâng cao": {
                stars: "★★★☆",
                selectedBg: "bg-amber-950/70 border-amber-500 text-amber-200 shadow-amber-950/50 shadow-md",
                barColor: "bg-amber-400",
                accentText: "text-amber-400",
                badgeBg: isSelected ? "bg-amber-500 text-slate-950 font-bold" : "bg-amber-900/40 text-amber-300"
              },
              "Chuyên gia": {
                stars: "★★★★",
                selectedBg: "bg-rose-950/70 border-rose-500 text-rose-200 shadow-rose-950/50 shadow-md",
                barColor: "bg-rose-400",
                accentText: "text-rose-400",
                badgeBg: isSelected ? "bg-rose-500 text-slate-950 font-bold" : "bg-rose-900/40 text-rose-300"
              }
            }[level];

            return (
              <button
                key={level}
                id={`difficulty-tier-card-${level}`}
                onClick={() => onFilterChange({ difficulty: isSelected ? "ALL" : level })}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 group relative overflow-hidden ${
                  isSelected
                    ? config.selectedBg
                    : "bg-slate-950/80 border-slate-800/90 hover:border-slate-700 hover:bg-slate-900/80 text-slate-300"
                }`}
                title={`Bấm để ${isSelected ? "hủy lọc" : "lọc"} thử thách cấp độ ${level} (${solved}/${total} bài - ${percentage}%)`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-xs font-bold text-white group-hover:text-slate-100 truncate">{level}</span>
                    <span className={`text-[10px] font-mono shrink-0 ${config.accentText}`}>{config.stars}</span>
                  </div>
                  <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded font-bold shrink-0 transition-colors ${config.badgeBg}`}>
                    {percentage}%
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                  <span>{solved}/{total} hoàn thành</span>
                  {isSelected && (
                    <span className="text-[10px] text-emerald-300 font-sans font-semibold">Đang lọc</span>
                  )}
                </div>

                {/* Visual Progress Bar Indicator */}
                <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800/80">
                  <div
                    className={`h-full ${config.barColor} rounded-full transition-all duration-500`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom row: MITRE Tactic Quick Badges & Active Filter Tags Bar */}
      <div className="pt-2 border-t border-slate-800/80 space-y-2">
        {/* Quick MITRE ATT&CK Tactic Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto text-[11px] no-scrollbar py-0.5">
          <span className="text-slate-400 shrink-0 flex items-center gap-1 font-mono font-medium text-[10px] uppercase tracking-wider pr-1">
            <Shield className="w-3 h-3 text-cyan-400" />
            <span>MITRE Tactics:</span>
          </span>

          <button
            onClick={() => onFilterChange({ mitreTactic: "ALL" })}
            className={`px-2 py-0.5 rounded-md font-mono shrink-0 transition-colors cursor-pointer border ${
              filters.mitreTactic === "ALL"
                ? "bg-cyan-950/60 border-cyan-500/50 text-cyan-300 font-bold"
                : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            Tất cả
          </button>

          {mitreTacticsList.map(item => {
            const isSelected = filters.mitreTactic === item.name;
            return (
              <button
                key={item.name}
                onClick={() => onFilterChange({ mitreTactic: isSelected ? "ALL" : item.name })}
                className={`px-2 py-0.5 rounded-md font-mono shrink-0 transition-colors flex items-center gap-1 cursor-pointer border ${
                  isSelected
                    ? "bg-cyan-500 text-slate-950 font-bold border-cyan-400 shadow-sm"
                    : "bg-slate-950 border-slate-800 text-slate-300 hover:border-cyan-500/40 hover:text-cyan-300"
                }`}
              >
                <span>{item.name}</span>
                <span className={`text-[9px] px-1 rounded ${isSelected ? "bg-cyan-700 text-white" : "bg-slate-900 text-slate-400"}`}>
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Filters Summary Chips (If any active) */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
            <span className="text-slate-400 text-[10px] font-mono uppercase tracking-wider">Đang lọc theo:</span>

            {filters.searchTerm && (
              <span className="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-slate-200 flex items-center gap-1 font-mono">
                <span>Từ khóa: "{filters.searchTerm}"</span>
                <button
                  onClick={() => onFilterChange({ searchTerm: "" })}
                  className="hover:text-rose-400 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {filters.category !== "Tất cả" && (
              <span className="px-2 py-0.5 rounded-md bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 flex items-center gap-1 font-medium">
                <span>Phân hệ: {filters.category}</span>
                <button
                  onClick={() => onFilterChange({ category: "Tất cả" })}
                  className="hover:text-rose-400 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {filters.difficulty !== "ALL" && (
              <span className="px-2 py-0.5 rounded-md bg-purple-950/60 border border-purple-500/40 text-purple-300 flex items-center gap-1 font-medium">
                <span>Độ khó: {filters.difficulty}</span>
                <button
                  onClick={() => onFilterChange({ difficulty: "ALL" })}
                  className="hover:text-rose-400 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {filters.mitreTactic !== "ALL" && (
              <span className="px-2 py-0.5 rounded-md bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 flex items-center gap-1 font-mono">
                <span>Tactic: {filters.mitreTactic}</span>
                <button
                  onClick={() => onFilterChange({ mitreTactic: "ALL" })}
                  className="hover:text-rose-400 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {filters.pointsRange !== "ALL" && (
              <span className="px-2 py-0.5 rounded-md bg-amber-950/60 border border-amber-500/40 text-amber-300 flex items-center gap-1 font-mono">
                <span>Điểm: {filters.pointsRange} pts</span>
                <button
                  onClick={() => onFilterChange({ pointsRange: "ALL" })}
                  className="hover:text-rose-400 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {filters.status !== "all" && (
              <span className="px-2 py-0.5 rounded-md bg-blue-950/60 border border-blue-500/40 text-blue-300 flex items-center gap-1 font-medium">
                <span>Trạng thái: {filters.status === "solved" ? "Đã giải" : "Chưa giải"}</span>
                <button
                  onClick={() => onFilterChange({ status: "all" })}
                  className="hover:text-rose-400 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
