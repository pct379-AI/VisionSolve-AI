import React, { useState } from "react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
  Legend
} from "recharts";
import {
  Shield,
  Swords,
  Crosshair,
  Award,
  Zap,
  TrendingUp,
  Cpu,
  Target,
  FileSearch,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";
import { ChallengeCategory } from "../types/cyber";
import { allChallenges } from "../data/challengesData";

interface CyberRadarStatsProps {
  solvedIds: number[];
  onSelectCategoryFilter?: (category: ChallengeCategory) => void;
}

interface RadarDataPoint {
  categoryKey: string;
  categoryName: ChallengeCategory;
  shortName: string;
  solvedCount: number;
  totalCount: number;
  proficiencyScore: number; // 0 to 100%
  earnedPoints: number;
  totalPoints: number;
  pointScore: number; // 0 to 100%
  fullMark: number;
  benchmarkScore: number; // 100 for baseline target
}

// Custom Radar Tooltip component defined at top-level to ensure React 19 compatibility
interface CustomRadarTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: RadarDataPoint }>;
  metricMode?: "count" | "points";
}

const CustomRadarTooltip: React.FC<CustomRadarTooltipProps> = ({ active, payload, metricMode = "count" }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const val = metricMode === "count" ? data.proficiencyScore : data.pointScore;
    return (
      <div className="bg-slate-900/95 backdrop-blur-md border border-slate-700 rounded-xl p-3.5 shadow-2xl text-xs space-y-2 min-w-[210px] z-50">
        <div className="flex items-center justify-between pb-1.5 border-b border-slate-800">
          <span className="font-bold text-white text-sm">{data.shortName}</span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            {val}% Thành thạo
          </span>
        </div>

        <div className="space-y-1.5 text-slate-300">
          <div className="flex justify-between items-center">
            <span className="text-slate-400">Tiến độ bài đã giải:</span>
            <span className="font-mono font-bold text-cyan-300">
              {data.solvedCount} / {data.totalCount} bài
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400">Điểm số tích lũy:</span>
            <span className="font-mono font-bold text-amber-300">
              {data.earnedPoints} / {data.totalPoints} pts
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400">Đánh giá năng lực:</span>
            <span className="font-medium text-emerald-300">
              {val >= 80 ? "Xuất sắc" : val >= 50 ? "Thành thạo" : val > 0 ? "Đang tiến bộ" : "Chưa khai phá"}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export const CyberRadarStats: React.FC<CyberRadarStatsProps> = ({
  solvedIds,
  onSelectCategoryFilter
}) => {
  const [metricMode, setMetricMode] = useState<"count" | "points">("count");
  const [showBenchmark, setShowBenchmark] = useState<boolean>(true);

  // Define the core tactical categories to map
  const tacticalDomains: { key: string; name: ChallengeCategory; short: string; desc: string }[] = [
    { key: "forensics", name: "Forensic", short: "Forensics", desc: "Điều tra số, EVTX Logs, RAM & Network Tunnels" },
    { key: "malware", name: "Mã độc", short: "Mã Độc / Reverse", desc: "Phân tích Ransomware AES, Bot C2 & Macro VBA" },
    { key: "redteam", name: "Red Team", short: "Red Team (Offense)", desc: "Khai thác Brute-force, SQLi, IDOR & C2 Exfil" },
    { key: "blueteam", name: "Blue Team", short: "Blue Team (SOC)", desc: "Giám sát SIEM, phân tích nhật ký & bắt dấu vết" },
    { key: "webexploit", name: "Web Exploit", short: "Web Exploit", desc: "JWT Forgery, Header Bypass & Lỗ hổng Web" },
    { key: "osint", name: "OSINT", short: "OSINT / CCCD", desc: "Định danh công dân, QR Code & Dữ liệu mở" },
    { key: "hscd", name: "HSCD", short: "HSCD / Điều Tra", desc: "Hồ sơ chuyên đề an ninh & Tình báo chiến dịch" },
    { key: "warmup", name: "WarmUp", short: "WarmUp & Mã Hóa", desc: "Mã Morse, giải mã cổ điển & Kỹ năng nền tảng" }
  ];

  // Calculate radar data
  const radarData: RadarDataPoint[] = tacticalDomains.map(domain => {
    // Collect challenges in this domain (match category or related categories)
    let domainChallenges = allChallenges.filter(c => {
      if (domain.name === "WarmUp") {
        return c.category === "WarmUp" || c.category === "CyberArena";
      }
      return c.category === domain.name;
    });

    // Fallback if none (should have plenty in our dataset)
    if (domainChallenges.length === 0) {
      domainChallenges = allChallenges.filter(c => c.category.includes(domain.name));
    }

    const totalCount = domainChallenges.length;
    const solvedCount = domainChallenges.filter(c => solvedIds.includes(c.id)).length;
    const proficiencyScore = totalCount > 0 ? Math.round((solvedCount / totalCount) * 100) : 0;

    const totalPoints = domainChallenges.reduce((sum, c) => sum + c.points, 0);
    const earnedPoints = domainChallenges
      .filter(c => solvedIds.includes(c.id))
      .reduce((sum, c) => sum + c.points, 0);
    const pointScore = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;

    return {
      categoryKey: domain.key,
      categoryName: domain.name,
      shortName: domain.short,
      solvedCount,
      totalCount,
      proficiencyScore,
      earnedPoints,
      totalPoints,
      pointScore,
      fullMark: 100,
      benchmarkScore: 100
    };
  });

  // Calculate overall proficiency index
  const avgProficiency = Math.round(
    radarData.reduce((sum, d) => sum + (metricMode === "count" ? d.proficiencyScore : d.pointScore), 0) /
      radarData.length
  );

  // Determine tactical rank title
  const getRankTitle = (score: number) => {
    if (score >= 90) return { title: "Chỉ Huy Tác Chiến Không Gian Mạng (Cyber Master)", color: "text-amber-400" };
    if (score >= 70) return { title: "Chuyên Gia An Toàn Thông Tin Cấp Cao (Senior Hunter)", color: "text-emerald-400" };
    if (score >= 50) return { title: "Chiến Binh Thực Chiến Dày Dạn (Tactical Operator)", color: "text-cyan-400" };
    if (score >= 25) return { title: "Thực Tập Sinh An Ninh Triển Vọng (Security Apprentice)", color: "text-blue-400" };
    return { title: "Tân Binh Không Gian Mạng (Cyber Initiate)", color: "text-slate-400" };
  };

  const currentRank = getRankTitle(avgProficiency);

  // Find lowest and highest domain for strategic recommendation
  const sortedDomains = [...radarData].sort((a, b) => {
    const scoreA = metricMode === "count" ? a.proficiencyScore : a.pointScore;
    const scoreB = metricMode === "count" ? b.proficiencyScore : b.pointScore;
    return scoreA - scoreB;
  });

  const lowestDomain = sortedDomains[0];
  const highestDomain = sortedDomains[sortedDomains.length - 1];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl space-y-5 text-slate-200">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-white text-base">Biểu Đồ Radar: Mức Độ Thành Thạo Chuyên Môn CTF</h3>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-500/30">
                Recharts Radar
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Đo lường năng lực thực chiến đa chiều theo các phân hệ: Forensics, Mã độc, Red Team, Blue Team, Web & OSINT
            </p>
          </div>
        </div>

        {/* View mode toggles */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
            <button
              id="radar-toggle-count"
              onClick={() => setMetricMode("count")}
              className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                metricMode === "count"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Theo Tỷ Lệ Bài Giải
            </button>
            <button
              id="radar-toggle-points"
              onClick={() => setMetricMode("points")}
              className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                metricMode === "points"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Theo Điểm Tích Lũy
            </button>
          </div>

          <button
            id="radar-toggle-benchmark"
            onClick={() => setShowBenchmark(!showBenchmark)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1.5 ${
              showBenchmark
                ? "bg-slate-800 border-slate-700 text-slate-200"
                : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
            title="Bật/tắt đường chuẩn mục tiêu 100%"
          >
            <Crosshair className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Chuẩn 100%</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Radar Chart + Analytics Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left Column: Recharts Radar Visualization */}
        <div className="lg:col-span-7 bg-slate-950 rounded-xl border border-slate-800/90 p-3 sm:p-4 flex flex-col items-center justify-center relative min-h-[380px]">
          {/* Radar Center Index Overlay Badge */}
          <div className="absolute top-3 left-3 flex items-center gap-2 bg-slate-900/80 px-2.5 py-1 rounded-lg border border-slate-800 text-[11px]">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-slate-400">Chỉ số thành thạo trung bình:</span>
            <span className="font-mono font-bold text-emerald-300">{avgProficiency}%</span>
          </div>

          <div className="w-full h-[320px] sm:h-[340px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                <PolarGrid stroke="#334155" strokeDasharray="3 3" />
                <PolarAngleAxis
                  dataKey="shortName"
                  stroke="#94a3b8"
                  tick={{ fill: "#cbd5e1", fontSize: 11, fontWeight: 500 }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  stroke="#475569"
                  tick={{ fill: "#64748b", fontSize: 9 }}
                />

                {/* Benchmark Radar Area */}
                {showBenchmark && (
                  <Radar
                    name="Mục tiêu tối đa (100%)"
                    dataKey="benchmarkScore"
                    stroke="#0284c7"
                    strokeWidth={1}
                    strokeDasharray="4 4"
                    fill="#0284c7"
                    fillOpacity={0.05}
                  />
                )}

                {/* User Proficiency Radar Area */}
                <Radar
                  name="Năng lực thực tế"
                  dataKey={metricMode === "count" ? "proficiencyScore" : "pointScore"}
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fill="#10b981"
                  fillOpacity={0.4}
                  dot={{ r: 4, fill: "#10b981", stroke: "#022c22", strokeWidth: 1.5 }}
                  activeDot={{ r: 6, fill: "#34d399", stroke: "#ffffff", strokeWidth: 2 }}
                />

                <Tooltip content={<CustomRadarTooltip metricMode={metricMode} />} />
                <Legend
                  wrapperStyle={{ paddingTop: "10px", fontSize: "11px" }}
                  formatter={value => <span className="text-slate-300 text-[11px]">{value}</span>}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Column: Proficiency Breakdown & Strategic Advisory */}
        <div className="lg:col-span-5 space-y-4">
          {/* Tactical Rank Card */}
          <div className="bg-slate-950 rounded-xl border border-slate-800 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 font-semibold uppercase tracking-wider">Hồ Sơ Năng Lực Hiện Tại:</span>
              <Award className="w-4 h-4 text-amber-400" />
            </div>
            <div className={`font-bold text-sm sm:text-base ${currentRank.color}`}>
              {currentRank.title}
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Dựa trên {solvedIds.length} cờ CTF đã giải mã thành công trong toàn bộ kho 30+ thử thách.
            </p>
          </div>

          {/* Quick Domain Proficiency Mini-Bars */}
          <div className="bg-slate-950 rounded-xl border border-slate-800 p-4 space-y-2.5">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
              Chi Tiết Từng Phân Hệ:
            </span>

            <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
              {radarData.map(domain => {
                const score = metricMode === "count" ? domain.proficiencyScore : domain.pointScore;
                return (
                  <div
                    key={domain.categoryKey}
                    onClick={() => onSelectCategoryFilter && onSelectCategoryFilter(domain.categoryName)}
                    className="group cursor-pointer p-1.5 rounded-lg hover:bg-slate-900 transition-colors"
                    title={`Xem danh sách thử thách danh mục ${domain.categoryName}`}
                  >
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="text-slate-300 font-medium group-hover:text-emerald-300 transition-colors truncate">
                        {domain.shortName}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-slate-500 font-mono">
                          {domain.solvedCount}/{domain.totalCount} bài
                        </span>
                        <span className="text-xs font-mono font-bold text-emerald-400 w-10 text-right">
                          {score}%
                        </span>
                      </div>
                    </div>
                    {/* Progress Track */}
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 rounded-full transition-all duration-500"
                        style={{ width: `${score}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Strategic Advice Card */}
          <div className="bg-gradient-to-br from-slate-950 to-slate-900 rounded-xl border border-slate-800 p-3.5 text-xs space-y-1.5">
            <div className="flex items-center gap-1.5 text-cyan-400 font-semibold">
              <Zap className="w-4 h-4 shrink-0" />
              <span>Gợi ý tác chiến tiếp theo:</span>
            </div>
            <p className="text-slate-300 leading-relaxed text-[11px]">
              {lowestDomain.proficiencyScore < 100 ? (
                <>
                  Phân hệ <strong className="text-emerald-300">{lowestDomain.shortName}</strong> đang có mức độ hoàn thiện thấp nhất ({lowestDomain.solvedCount}/{lowestDomain.totalCount} bài). Bạn nên tập trung bóc tách các thử thách trong phân hệ này để nâng cao điểm radar toàn diện.
                </>
              ) : (
                <>
                  Chúc mừng! Bạn đã hoàn thiện 100% tất cả các lĩnh vực an toàn thông tin trên ma trận thử thách.
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
