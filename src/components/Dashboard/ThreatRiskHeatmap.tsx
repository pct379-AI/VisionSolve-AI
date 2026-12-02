import React, { useState, useMemo } from "react";
import {
  Activity,
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  Flame,
  Clock,
  Calendar,
  Layers,
  ChevronDown,
  ChevronUp,
  Info,
  ExternalLink,
  Target,
  Sparkles,
  Zap,
  TrendingDown,
  TrendingUp,
  BarChart3,
  Lock
} from "lucide-react";
import { Challenge, ChallengeCategory } from "../../types/cyber";
import { allChallenges } from "../../data/challengesData";
import { useAuth } from "../../context/AuthContext";

interface ThreatRiskHeatmapProps {
  solvedIds: number[];
  onSelectChallengeById?: (id: number) => void;
  className?: string;
  defaultCollapsed?: boolean;
}

interface ThreatCell {
  dayIndex: number;
  dayLabel: string;
  hourBlockIndex: number;
  hourBlockLabel: string;
  timeRange: string;
  category: ChallengeCategory;
  incidentTitle: string;
  cvss: number;
  relatedChallengeId: number;
  isNeutralized: boolean;
}

// 7 days of the week in Vietnamese
const DAYS_OF_WEEK = [
  { short: "T2", full: "Thứ Hai", dateOffset: 6 },
  { short: "T3", full: "Thứ Ba", dateOffset: 5 },
  { short: "T4", full: "Thứ Tư", dateOffset: 4 },
  { short: "T5", full: "Thứ Năm", dateOffset: 3 },
  { short: "T6", full: "Thứ Sáu", dateOffset: 2 },
  { short: "T7", full: "Thứ Bảy", dateOffset: 1 },
  { short: "CN", full: "Chủ Nhật", dateOffset: 0 }
];

// 4 tactical time blocks in 24 hours
const TIME_BLOCKS = [
  { label: "Đêm", range: "00:00 - 06:00", description: "Tấn công ngầm / Dò quét APT ban đêm" },
  { label: "Sáng", range: "06:00 - 12:00", description: "Phishing & Khai thác thông tin nhân sự" },
  { label: "Chiều", range: "12:00 - 18:00", description: "Xâm nhập dịch vụ Web / SQLi / C2 Beaconing" },
  { label: "Tối", range: "18:00 - 24:00", description: "Leo thang đặc quyền & Tống tiền Ransomware" }
];

export const ThreatRiskHeatmap: React.FC<ThreatRiskHeatmapProps> = ({
  solvedIds,
  onSelectChallengeById,
  className = "",
  defaultCollapsed = false
}) => {
  const { hasPermission } = useAuth();
  const canViewHeatmap = hasPermission("heatmap:view");
  const [isCollapsed, setIsCollapsed] = useState<boolean>(defaultCollapsed);
  const [viewMode, setViewMode] = useState<"timeline" | "categories">("timeline");
  const [hoveredCell, setHoveredCell] = useState<ThreatCell | null>(null);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>("ALL");

  // Map challenges into 7x4 tactical timeline cells (28 cells)
  const timelineCells = useMemo<ThreatCell[]>(() => {
    const cells: ThreatCell[] = [];
    let chalIdx = 0;

    DAYS_OF_WEEK.forEach((day, dIdx) => {
      TIME_BLOCKS.forEach((block, bIdx) => {
        // Map to a distinct challenge in allChallenges
        const chal = allChallenges[chalIdx % allChallenges.length];
        const isNeutralized = solvedIds.includes(chal.id);
        chalIdx++;

        // Compute simulated CVSS based on challenge difficulty
        let cvss = 6.5;
        if (chal.difficulty === "Chuyên gia") cvss = 9.8;
        else if (chal.difficulty === "Nâng cao") cvss = 8.8;
        else if (chal.difficulty === "Trung bình") cvss = 6.8;
        else if (chal.difficulty === "Cơ bản") cvss = 4.2;

        cells.push({
          dayIndex: dIdx,
          dayLabel: day.full,
          hourBlockIndex: bIdx,
          hourBlockLabel: block.label,
          timeRange: block.range,
          category: chal.category,
          incidentTitle: chal.title,
          cvss,
          relatedChallengeId: chal.id,
          isNeutralized
        });
      });
    });

    return cells;
  }, [solvedIds]);

  // Summary Metrics
  const totalCells = timelineCells.length;
  const neutralizedCount = timelineCells.filter((c) => c.isNeutralized).length;
  const activeThreatsCount = totalCells - neutralizedCount;
  const riskIndex = Math.round((activeThreatsCount / totalCells) * 100);

  // Group by category for Category Matrix view
  const categoryStats = useMemo(() => {
    const cats: Record<
      string,
      { total: number; solved: number; challenges: Challenge[] }
    > = {};

    allChallenges.forEach((c) => {
      if (!cats[c.category]) {
        cats[c.category] = { total: 0, solved: 0, challenges: [] };
      }
      cats[c.category].total++;
      cats[c.category].challenges.push(c);
      if (solvedIds.includes(c.id)) {
        cats[c.category].solved++;
      }
    });

    return Object.entries(cats).map(([name, stat]) => ({
      name,
      total: stat.total,
      solved: stat.solved,
      open: stat.total - stat.solved,
      riskRatio: stat.total > 0 ? (stat.total - stat.solved) / stat.total : 0,
      challenges: stat.challenges
    }));
  }, [solvedIds]);

  if (!canViewHeatmap) {
    return (
      <section
        id="dashboard-threat-risk-heatmap-locked"
        className={`rounded-2xl border border-amber-500/20 bg-[#070d18]/95 backdrop-blur-md shadow-xl p-5 sm:p-6 ${className}`}
      >
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0 shadow-inner">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <h3 className="text-sm sm:text-base font-bold text-white">
                  Bản Đồ Nhiệt Rủi Ro & Mối Đe Dọa Tác Chiến (Risk Heatmap)
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  RBAC Locked
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 max-w-xl">
                Chức năng này được quản lý và bảo vệ bởi Quản trị viên (Admin). Bạn cần quyền{" "}
                <code className="text-amber-300 font-mono px-1 py-0.5 rounded bg-slate-900 border border-slate-800">
                  heatmap:view
                </code>{" "}
                trong Ma Trận Quyền Hạn để phân tích các vector rủi ro theo thời gian.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="dashboard-threat-risk-heatmap"
      className={`rounded-2xl border border-slate-800/90 bg-[#070d18]/95 backdrop-blur-md shadow-2xl transition-all duration-300 overflow-hidden ${className}`}
    >
      {/* Header Banner */}
      <div className="p-4 sm:p-5 border-b border-slate-800/80 bg-gradient-to-r from-slate-900/95 via-[#0c1629]/90 to-slate-900/95 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 shrink-0 shadow-sm">
            <ShieldAlert className="w-5 h-5 text-rose-400 animate-pulse" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold font-display text-white tracking-wide">
                Bản Đồ Nhiệt Rủi Ro & Mối Đe Dọa Tác Chiến (Risk Heatmap)
              </h2>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider border ${
                  riskIndex > 60
                    ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                    : riskIndex > 30
                    ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                    : "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                }`}
              >
                Chỉ số Rủi Ro: {riskIndex}% {riskIndex > 60 ? "(Nguy Hiểm)" : riskIndex > 30 ? "(Cần Theo Dõi)" : "(An Toàn Tối Đa)"}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Phân tích trực quan các mối đe dọa đang hoạt động dựa trên các bài tập và lỗ hổng bạn đã giải quyết
            </p>
          </div>
        </div>

        {/* View Switcher & Collapse */}
        <div className="flex items-center gap-2 self-end md:self-auto">
          <div className="flex items-center bg-slate-950/80 p-1 rounded-lg border border-slate-800 text-xs">
            <button
              onClick={() => setViewMode("timeline")}
              className={`px-2.5 py-1 rounded font-semibold transition-all flex items-center gap-1.5 ${
                viewMode === "timeline"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>7 Ngày x 24h</span>
            </button>
            <button
              onClick={() => setViewMode("categories")}
              className={`px-2.5 py-1 rounded font-semibold transition-all flex items-center gap-1.5 ${
                viewMode === "categories"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Theo Phân Hệ</span>
            </button>
          </div>

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            title={isCollapsed ? "Mở rộng Heatmap" : "Thu gọn Heatmap"}
          >
            {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 border-b border-slate-800/80 bg-slate-950/50 divide-x divide-slate-800/80 text-xs">
        <div className="p-3 sm:px-4 flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400 shrink-0">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-medium">Mối Đe Dọa Hoạt Động</span>
            <span className="text-base sm:text-lg font-bold font-mono text-rose-300">
              {activeThreatsCount}
            </span>
            <span className="text-[10px] text-slate-500 ml-1">chưa giải</span>
          </div>
        </div>

        <div className="p-3 sm:px-4 flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-medium">Đã Triệt Tiêu An Toàn</span>
            <span className="text-base sm:text-lg font-bold font-mono text-emerald-300">
              {neutralizedCount}
            </span>
            <span className="text-[10px] text-slate-500 ml-1">đã xử lý</span>
          </div>
        </div>

        <div className="p-3 sm:px-4 flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 shrink-0">
            <Target className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-medium">Tỷ Lệ Kiểm Soát</span>
            <span className="text-base sm:text-lg font-bold font-mono text-cyan-300">
              {100 - riskIndex}%
            </span>
            <span className="text-[10px] text-slate-500 ml-1">bảo vệ</span>
          </div>
        </div>

        <div className="p-3 sm:px-4 flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 shrink-0">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-medium">Khung Giờ Đỉnh Điểm</span>
            <span className="text-xs sm:text-sm font-bold font-mono text-purple-300">
              18:00 - 24:00
            </span>
            <span className="text-[10px] text-slate-500 block">Rủi ro cao nhất</span>
          </div>
        </div>
      </div>

      {/* Main Heatmap Content */}
      {!isCollapsed && (
        <div className="p-4 sm:p-5 space-y-4">
          {viewMode === "timeline" ? (
            /* Mode 1: 7 Days x 4 Time Blocks Grid */
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1.5 font-medium">
                  <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                  Ma Trận Thời Điểm Xâm Nhập & Mức Độ Đe Dọa (7 Ngày Qua)
                </span>
                <div className="flex items-center gap-3 text-[11px]">
                  <span className="flex items-center gap-1 text-emerald-400">
                    <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                    Đã Triệt Tiêu (An Toàn)
                  </span>
                  <span className="flex items-center gap-1 text-amber-400">
                    <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" />
                    Rủi Ro Trung Bình
                  </span>
                  <span className="flex items-center gap-1 text-rose-400">
                    <span className="w-2.5 h-2.5 rounded-sm bg-rose-600 animate-pulse" />
                    Mối Đe Dọa Đang Hoạt Động
                  </span>
                </div>
              </div>

              {/* Heatmap Grid Container */}
              <div className="overflow-x-auto pb-2">
                <div className="min-w-[640px]">
                  {/* Column Headers (Days of week) */}
                  <div className="grid grid-cols-8 gap-2 mb-2 text-center text-xs font-semibold text-slate-400">
                    <div className="text-left text-slate-500 pl-2">Khung Giờ</div>
                    {DAYS_OF_WEEK.map((day) => (
                      <div key={day.short} className="py-1 rounded bg-slate-900/60 border border-slate-800/60">
                        <span className="font-bold text-slate-200">{day.short}</span>
                        <span className="text-[10px] text-slate-500 block">{day.full}</span>
                      </div>
                    ))}
                  </div>

                  {/* 4 Rows (Time Blocks) */}
                  {TIME_BLOCKS.map((block, bIdx) => (
                    <div key={block.label} className="grid grid-cols-8 gap-2 mb-2 items-center">
                      {/* Row Label */}
                      <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800/60 text-left">
                        <div className="text-xs font-bold text-slate-200">{block.label}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{block.range}</div>
                      </div>

                      {/* 7 Days Cells for this block */}
                      {DAYS_OF_WEEK.map((day, dIdx) => {
                        const cell = timelineCells.find(
                          (c) => c.dayIndex === dIdx && c.hourBlockIndex === bIdx
                        );
                        if (!cell) return <div key={dIdx} className="h-14 rounded-lg bg-slate-900/30" />;

                        // Intensity color
                        let cellStyle = "bg-rose-950/40 border-rose-500/50 hover:border-rose-400 text-rose-300";
                        let badgeBg = "bg-rose-500/20 text-rose-300";
                        let statusText = "MỐI ĐE DỌA ĐANG MỞ";

                        if (cell.isNeutralized) {
                          cellStyle = "bg-emerald-950/30 border-emerald-500/40 hover:border-emerald-400 text-emerald-300";
                          badgeBg = "bg-emerald-500/20 text-emerald-300";
                          statusText = "ĐÃ TRIỆT TIÊU";
                        } else if (cell.cvss < 7.0) {
                          cellStyle = "bg-amber-950/30 border-amber-500/40 hover:border-amber-400 text-amber-300";
                          badgeBg = "bg-amber-500/20 text-amber-300";
                          statusText = "RỦI RO TRUNG BÌNH";
                        }

                        return (
                          <div
                            key={dIdx}
                            onMouseEnter={() => setHoveredCell(cell)}
                            onClick={() => onSelectChallengeById && onSelectChallengeById(cell.relatedChallengeId)}
                            className={`h-14 p-1.5 rounded-lg border transition-all cursor-pointer flex flex-col justify-between group hover:scale-[1.03] hover:z-10 shadow-sm relative ${cellStyle}`}
                            title={`Nhấn để mở bài tập #${cell.relatedChallengeId}: ${cell.incidentTitle}`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[9px] font-mono font-bold truncate max-w-[50px] opacity-80">
                                #{cell.relatedChallengeId}
                              </span>
                              <span className={`text-[8px] font-mono font-bold px-1 rounded ${badgeBg}`}>
                                CVSS {cell.cvss}
                              </span>
                            </div>

                            <div className="text-[10px] font-semibold truncate group-hover:text-white leading-tight">
                              {cell.incidentTitle}
                            </div>

                            <div className="flex items-center justify-between text-[8px] opacity-70">
                              <span className="truncate">{cell.category}</span>
                              {cell.isNeutralized ? (
                                <ShieldCheck className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
                              ) : (
                                <AlertTriangle className="w-2.5 h-2.5 text-rose-400 shrink-0 animate-pulse" />
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Mode 2: Category Matrix View */
            <div className="space-y-3">
              <div className="text-xs text-slate-400 font-medium flex items-center justify-between">
                <span>Ma Trận Rủi Ro Tác Chiến Theo Phân Hệ Bài Tập</span>
                <span className="text-slate-500 text-[11px]">Nhấn vào bài tập để mở giải trực tiếp</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {categoryStats.map((cat) => {
                  const percentSafe = cat.total > 0 ? Math.round((cat.solved / cat.total) * 100) : 0;
                  const isComplete = cat.solved === cat.total;

                  return (
                    <div
                      key={cat.name}
                      className={`p-3.5 rounded-xl border transition-all ${
                        isComplete
                          ? "bg-emerald-950/20 border-emerald-500/30"
                          : cat.open > 2
                          ? "bg-rose-950/20 border-rose-500/30"
                          : "bg-slate-900/60 border-slate-800"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-white flex items-center gap-1.5">
                          {isComplete ? (
                            <ShieldCheck className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <ShieldAlert className="w-4 h-4 text-rose-400" />
                          )}
                          {cat.name}
                        </span>
                        <span className={`text-[11px] font-mono font-bold ${
                          isComplete ? "text-emerald-400" : "text-amber-400"
                        }`}>
                          {cat.solved}/{cat.total} ({percentSafe}%)
                        </span>
                      </div>

                      {/* Progress bar */}
                      <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden mb-2.5">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isComplete ? "bg-emerald-500" : percentSafe > 40 ? "bg-amber-500" : "bg-rose-500"
                          }`}
                          style={{ width: `${percentSafe}%` }}
                        />
                      </div>

                      {/* Challenges chips */}
                      <div className="flex flex-wrap gap-1">
                        {cat.challenges.slice(0, 4).map((c) => {
                          const isSolved = solvedIds.includes(c.id);
                          return (
                            <button
                              key={c.id}
                              onClick={() => onSelectChallengeById && onSelectChallengeById(c.id)}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-all flex items-center gap-1 ${
                                isSolved
                                  ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 line-through opacity-70"
                                  : "bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 hover:border-slate-500"
                              }`}
                              title={`Bài #${c.id}: ${c.title}`}
                            >
                              <span>#{c.id}</span>
                            </button>
                          );
                        })}
                        {cat.challenges.length > 4 && (
                          <span className="text-[10px] text-slate-500 self-center">
                            +{cat.challenges.length - 4} khác
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Interactive Cell Inspection Banner */}
          {hoveredCell && (
            <div className="p-3 rounded-xl border border-cyan-500/30 bg-[#091322] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs animate-in fade-in duration-150">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 shrink-0">
                  <Info className="w-4 h-4" />
                </div>
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white truncate">
                      {hoveredCell.dayLabel} ({hoveredCell.timeRange}) • #{hoveredCell.relatedChallengeId}: {hoveredCell.incidentTitle}
                    </span>
                    <span
                      className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                        hoveredCell.isNeutralized
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                          : "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                      }`}
                    >
                      {hoveredCell.isNeutralized ? "ĐÃ TRIỆT TIÊU AN TOÀN" : "MỐI ĐE DỌA HOẠT ĐỘNG (CVSS " + hoveredCell.cvss + ")"}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300">
                    Phân hệ: <span className="text-cyan-400 font-semibold">{hoveredCell.category}</span> • Trạng thái phòng ngự:{" "}
                    {hoveredCell.isNeutralized
                      ? "Đã nộp cờ và vô hiệu hóa mối đe dọa thành công."
                      : "Lỗ hổng đang mở trong chu vi mạng. Cần giải bài tập để phòng thủ!"}
                  </p>
                </div>
              </div>

              <button
                onClick={() => onSelectChallengeById && onSelectChallengeById(hoveredCell.relatedChallengeId)}
                className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-all shrink-0 cursor-pointer self-end sm:self-auto shadow-md"
              >
                <span>Xử Lý Bài Tập Ngay</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
