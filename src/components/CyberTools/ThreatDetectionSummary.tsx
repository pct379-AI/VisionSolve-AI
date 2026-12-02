import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  AlertCircle,
  ShieldCheck,
  History,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  BarChart3,
  Globe,
  RefreshCw,
  ExternalLink,
  ShieldAlert,
  Radar,
  TrendingUp
} from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

export interface HistoricalScanRecord {
  id: string;
  timestamp: number;
  mode: "quick" | "full" | "memory" | "network";
  modeName: string;
  filesScanned: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  total: number;
  status: "completed" | "cancelled";
}

export interface ThreatIntelInputItem {
  id: string;
  fileName: string;
  threatName: string;
  severity: string;
  mitreId: string;
  mitreName: string;
  sha256: string;
  category?: string;
  entropy?: number;
  detectedAt?: string;
}

interface NormalizedFeedItem {
  id: string;
  source: "CISA KEV" | "NIST NVD" | "CyberLab Threat Feed";
  title: string;
  description: string;
  publishedAt: string;
  cvssScore?: number;
  severity: string;
  ransomwareCampaign?: boolean;
  requiredAction?: string;
  referenceUrl?: string;
}

interface ThreatInsightGroup {
  rank: number;
  threat: ThreatIntelInputItem;
  queryKeyword: string;
  mitreUrl: string | null;
  feedItems: NormalizedFeedItem[];
  correlatedHostAlerts: {
    id: string;
    title: string;
    sourceIp: string;
    timestamp: string;
    severity: string;
  }[];
}

interface ThreatIntelResponse {
  success: boolean;
  fetchedAt: string;
  feeds: {
    cisaKevLive: boolean;
    cisaCatalogVersion?: string;
    cisaDateReleased?: string;
    nvdLive: boolean;
  };
  insights: ThreatInsightGroup[];
  error?: string;
}

interface ThreatDetectionSummaryProps {
  history: HistoricalScanRecord[];
  activeScanCounts?: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  topThreats?: ThreatIntelInputItem[];
  isScanning?: boolean;
  activeFilterSeverity?: string;
  onFilterBySeverity?: (severity: string) => void;
  onClearHistory?: () => void;
}

function getSeverityStyle(severity: string) {
  const s = (severity || "").toLowerCase();
  if (s === "critical") {
    return {
      text: "text-red-400",
      border: "border-red-500/40",
      bg: "bg-red-950/35",
      icon: <AlertOctagon className="w-3.5 h-3.5 text-red-400 shrink-0" />
    };
  }
  if (s === "high") {
    return {
      text: "text-orange-400",
      border: "border-orange-500/40",
      bg: "bg-orange-950/30",
      icon: <AlertTriangle className="w-3.5 h-3.5 text-orange-400 shrink-0" />
    };
  }
  if (s === "medium") {
    return {
      text: "text-yellow-400",
      border: "border-yellow-500/35",
      bg: "bg-yellow-950/25",
      icon: <AlertCircle className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
    };
  }
  return {
    text: "text-emerald-400",
    border: "border-emerald-500/35",
    bg: "bg-emerald-950/25",
    icon: <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
  };
}

export const ThreatDetectionSummary: React.FC<ThreatDetectionSummaryProps> = ({
  history,
  activeScanCounts,
  topThreats = [],
  isScanning = false,
  activeFilterSeverity = "all",
  onFilterBySeverity,
  onClearHistory
}) => {
  const [showHistoryTable, setShowHistoryTable] = useState(false);
  const [showThreatIntel, setShowThreatIntel] = useState(false);
  const [chartViewMode, setChartViewMode] = useState<"total" | "breakdown">("total");
  const [intelLoading, setIntelLoading] = useState(false);
  const [intelError, setIntelError] = useState<string | null>(null);
  const [intelData, setIntelData] = useState<ThreatIntelResponse | null>(null);
  const lastFetchedSignatureRef = useRef<string>("");

  const topThreeThreats = useMemo(() => topThreats.slice(0, 3), [topThreats]);
  const topThreeSignature = useMemo(
    () => topThreeThreats.map(t => `${t.id}:${t.severity}:${t.mitreId}`).join("|"),
    [topThreeThreats]
  );

  const fetchThreatIntel = useCallback(async (force = false) => {
    if (topThreeThreats.length === 0) {
      setIntelData(null);
      setIntelError(null);
      lastFetchedSignatureRef.current = "";
      return;
    }
    if (!force && lastFetchedSignatureRef.current === topThreeSignature && intelData) {
      return;
    }

    setIntelLoading(true);
    setIntelError(null);
    try {
      const resp = await fetch("/api/threat-intel/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ threats: topThreeThreats })
      });
      const json: ThreatIntelResponse = await resp.json();
      if (!resp.ok || !json.success) {
        throw new Error(json.error || "Không thể truy vấn Threat Intelligence Feed.");
      }
      setIntelData(json);
      lastFetchedSignatureRef.current = topThreeSignature;
    } catch (err: any) {
      setIntelError(err?.message || "Lỗi kết nối máy chủ Threat Intelligence.");
    } finally {
      setIntelLoading(false);
    }
  }, [topThreeThreats, topThreeSignature, intelData]);

  useEffect(() => {
    if (showThreatIntel) {
      fetchThreatIntel(false);
    }
  }, [showThreatIntel, topThreeSignature, fetchThreatIntel]);

  const historicalTotals = history.reduce(
    (acc, rec) => {
      acc.critical += rec.critical;
      acc.high += rec.high;
      acc.medium += rec.medium;
      acc.low += rec.low;
      acc.filesScanned += rec.filesScanned;
      return acc;
    },
    { critical: 0, high: 0, medium: 0, low: 0, filesScanned: 0 }
  );

  // Include active in-progress scan findings before it is committed to history
  const liveOffset = isScanning && activeScanCounts
    ? activeScanCounts
    : { critical: 0, high: 0, medium: 0, low: 0 };

  const totals = {
    critical: historicalTotals.critical + liveOffset.critical,
    high: historicalTotals.high + liveOffset.high,
    medium: historicalTotals.medium + liveOffset.medium,
    low: historicalTotals.low + liveOffset.low
  };

  const grandTotal = totals.critical + totals.high + totals.medium + totals.low;
  const totalScansCount = history.length + (isScanning ? 1 : 0);
  const latestTimestamp = history.length > 0 ? history[0].timestamp : null;

  const pct = (val: number) => (grandTotal > 0 ? Math.round((val / grandTotal) * 100) : 0);

  const severityRows = [
    {
      key: "Critical",
      label: "Critical",
      viLabel: "Nguy cấp",
      count: totals.critical,
      share: pct(totals.critical),
      icon: AlertOctagon,
      iconColor: "text-red-400",
      valueColor: "text-red-400",
      barColor: "bg-red-500",
      activeRing: "bg-red-950/35"
    },
    {
      key: "High",
      label: "High",
      viLabel: "Cao",
      count: totals.high,
      share: pct(totals.high),
      icon: AlertTriangle,
      iconColor: "text-orange-400",
      valueColor: "text-orange-400",
      barColor: "bg-orange-500",
      activeRing: "bg-orange-950/35"
    },
    {
      key: "Medium",
      label: "Medium",
      viLabel: "Trung bình",
      count: totals.medium,
      share: pct(totals.medium),
      icon: AlertCircle,
      iconColor: "text-yellow-400",
      valueColor: "text-yellow-400",
      barColor: "bg-yellow-400",
      activeRing: "bg-yellow-950/30"
    },
    {
      key: "Low",
      label: "Low",
      viLabel: "Thấp",
      count: totals.low,
      share: pct(totals.low),
      icon: ShieldCheck,
      iconColor: "text-emerald-400",
      valueColor: "text-emerald-400",
      barColor: "bg-emerald-500",
      activeRing: "bg-emerald-950/30"
    }
  ];

  const formatTimestamp = (ts: number | string) => {
    try {
      return new Date(ts).toLocaleString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch {
      return "--:--";
    }
  };

  // Build 30-day daily frequency series ending today
  const thirtyDaySeries = useMemo(() => {
    const toLocalDateKey = (d: Date) => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${y}-${m}-${day}`;
    };

    const buckets = new Map<
      string,
      {
        dateKey: string;
        shortDate: string;
        fullDate: string;
        total: number;
        critical: number;
        high: number;
        medium: number;
        low: number;
        scans: number;
      }
    >();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateKey = toLocalDateKey(d);
      const shortDate = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
      const fullDate = d.toLocaleDateString("vi-VN", {
        weekday: "short",
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
      });
      buckets.set(dateKey, {
        dateKey,
        shortDate,
        fullDate,
        total: 0,
        critical: 0,
        high: 0,
        medium: 0,
        low: 0,
        scans: 0
      });
    }

    for (const rec of history) {
      const d = new Date(rec.timestamp);
      const key = toLocalDateKey(d);
      const slot = buckets.get(key);
      if (slot) {
        slot.total += rec.total;
        slot.critical += rec.critical;
        slot.high += rec.high;
        slot.medium += rec.medium;
        slot.low += rec.low;
        slot.scans += 1;
      }
    }

    if (isScanning && activeScanCounts) {
      const todayKey = toLocalDateKey(today);
      const todaySlot = buckets.get(todayKey);
      if (todaySlot) {
        todaySlot.critical += activeScanCounts.critical;
        todaySlot.high += activeScanCounts.high;
        todaySlot.medium += activeScanCounts.medium;
        todaySlot.low += activeScanCounts.low;
        todaySlot.total +=
          activeScanCounts.critical +
          activeScanCounts.high +
          activeScanCounts.medium +
          activeScanCounts.low;
        todaySlot.scans += 1;
      }
    }

    return Array.from(buckets.values());
  }, [history, isScanning, activeScanCounts]);

  const thirtyDayTotals = useMemo(() => {
    let total30d = 0;
    let peakDayCount = 0;
    let peakDayLabel = "--";
    for (const day of thirtyDaySeries) {
      total30d += day.total;
      if (day.total > peakDayCount) {
        peakDayCount = day.total;
        peakDayLabel = day.shortDate;
      }
    }
    return { total30d, peakDayCount, peakDayLabel };
  }, [thirtyDaySeries]);

  return (
    <section
      id="threat-detection-summary-widget"
      aria-label="Threat Detection Summary"
      className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden"
    >
      {/* Top Bar */}
      <div className="px-5 py-4 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <BarChart3 className="w-4 h-4 text-cyan-400 shrink-0" />
            <h2 className="font-display text-sm sm:text-base font-bold text-white tracking-tight">
              Threat Detection Summary
            </h2>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              · {totalScansCount} phiên quét lịch sử · {grandTotal} mối đe dọa tích lũy
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Tổng hợp số lượng mối đe dọa theo 4 cấp độ (Critical, High, Medium, Low) qua toàn bộ các lượt quét lịch sử
            {latestTimestamp ? ` · Lượt gần nhất: ${formatTimestamp(latestTimestamp)}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-end md:self-auto">
          <button
            id="toggle-threat-intel-btn"
            type="button"
            aria-pressed={showThreatIntel}
            onClick={() => setShowThreatIntel(prev => !prev)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              showThreatIntel
                ? "border-cyan-500/50 bg-cyan-950/60 text-cyan-300"
                : "border-slate-800 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white"
            }`}
            title="Bật/tắt dữ liệu Threat Intelligence Feed thời gian thực cho Top 3 mối đe dọa nghiêm trọng nhất"
          >
            <Globe className={`w-3.5 h-3.5 ${showThreatIntel ? "text-cyan-300" : "text-cyan-400"}`} />
            <span>Threat Intelligence Insights</span>
          </button>

          {history.length > 0 && (
            <button
              id="toggle-scan-history-btn"
              onClick={() => setShowHistoryTable(prev => !prev)}
              className="px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <History className="w-3.5 h-3.5 text-cyan-400" />
              <span>Lịch Sử Quét ({history.length})</span>
              {showHistoryTable ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          )}

          {onClearHistory && history.length > 0 && (
            <button
              id="reset-scan-history-btn"
              onClick={onClearHistory}
              className="px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-rose-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Xóa toàn bộ thống kê lịch sử quét"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Đặt Lại Lịch Sử</span>
            </button>
          )}
        </div>
      </div>

      {/* 4-Column Severity Summary Strip (Flat single-elevation with hairline dividers) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-800">
        {severityRows.map(item => {
          const Icon = item.icon;
          const isFiltered = activeFilterSeverity.toLowerCase() === item.key.toLowerCase();

          return (
            <button
              key={item.key}
              type="button"
              id={`summary-severity-${item.key.toLowerCase()}`}
              onClick={() => {
                if (!onFilterBySeverity) return;
                onFilterBySeverity(isFiltered ? "all" : item.key);
              }}
              className={`p-4 sm:p-5 text-left transition-colors flex flex-col justify-between gap-3 ${
                onFilterBySeverity ? "cursor-pointer hover:bg-slate-800/40" : "cursor-default"
              } ${isFiltered ? item.activeRing : ""}`}
              title={
                onFilterBySeverity
                  ? `Nhấn để lọc kết quả hiện tại theo mức ${item.label}`
                  : `${item.label} (${item.viLabel})`
              }
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                  <Icon className={`w-4 h-4 ${item.iconColor}`} />
                  <span>{item.label}</span>
                  <span className="text-slate-500 font-normal">· {item.viLabel}</span>
                </span>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  {item.share}%
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-2">
                <span className={`text-2xl sm:text-3xl font-bold font-mono tabular-nums tracking-tight ${item.valueColor}`}>
                  {item.count.toLocaleString()}
                </span>
                <span className="text-[11px] text-slate-500 font-mono">
                  {isFiltered ? "Đang lọc" : "phát hiện"}
                </span>
              </div>

              <div className="w-full h-1 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${item.barColor}`}
                  style={{ width: `${item.share}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Stacked Ratio Bar & Legend */}
      <div className="px-5 py-3 border-t border-slate-800 bg-slate-950/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex-1 flex items-center gap-3 min-w-0">
          <span className="text-xs font-medium text-slate-400 whitespace-nowrap shrink-0">
            Tỷ lệ phân bổ lịch sử
          </span>
          <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden flex">
            {grandTotal > 0 ? (
              severityRows.map(item =>
                item.count > 0 ? (
                  <div
                    key={item.key}
                    className={`h-full ${item.barColor}`}
                    style={{ width: `${(item.count / grandTotal) * 100}%` }}
                    title={`${item.label}: ${item.count} (${item.share}%)`}
                  />
                ) : null
              )
            ) : (
              <div className="h-full w-full bg-slate-800" />
            )}
          </div>
        </div>

        <div className="text-xs font-mono text-slate-400 tabular-nums whitespace-nowrap shrink-0">
          Tổng đối tượng đã kiểm toán: <span className="text-slate-200 font-semibold">{historicalTotals.filesScanned.toLocaleString()}</span>
        </div>
      </div>

      {/* 30-Day Threat Detection Frequency Line Chart (Recharts) */}
      <div
        id="threat-30d-frequency-chart"
        className="px-5 py-4 border-t border-slate-800 bg-slate-900/60 space-y-3"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <TrendingUp className="w-4 h-4 text-cyan-400 shrink-0" />
            <h3 className="text-xs sm:text-sm font-bold text-white tracking-tight">
              Tần Suất Phát Hiện Mối Đe Dọa (30 Ngày Qua)
            </h3>
            <span className="text-[11px] font-mono text-slate-400 tabular-nums">
              · 30 ngày: <strong className="text-cyan-300">{thirtyDayTotals.total30d}</strong> mối đe dọa · Đỉnh ngày:{" "}
              <strong className="text-slate-200">
                {thirtyDayTotals.peakDayCount} ({thirtyDayTotals.peakDayLabel})
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-950 border border-slate-800 self-end sm:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setChartViewMode("total")}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                chartViewMode === "total"
                  ? "bg-cyan-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Tổng & Nguy Cấp
            </button>
            <button
              type="button"
              onClick={() => setChartViewMode("breakdown")}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                chartViewMode === "breakdown"
                  ? "bg-cyan-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Theo 4 Cấp Độ
            </button>
          </div>
        </div>

        <div className="h-[210px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={thirtyDaySeries} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis
                dataKey="shortDate"
                stroke="#64748b"
                tick={{ fontSize: 10, fill: "#94a3b8" }}
                tickLine={false}
                axisLine={{ stroke: "#1e293b" }}
                minTickGap={16}
              />
              <YAxis
                allowDecimals={false}
                stroke="#64748b"
                tick={{ fontSize: 10, fill: "#94a3b8" }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload || payload.length === 0) return null;
                  const row = payload[0]?.payload;
                  if (!row) return null;
                  return (
                    <div className="bg-slate-950/95 border border-slate-700 rounded-lg px-3 py-2.5 text-xs shadow-xl space-y-1.5">
                      <div className="font-semibold text-white border-b border-slate-800 pb-1 flex items-center justify-between gap-4">
                        <span>{row.fullDate}</span>
                        <span className="font-mono text-[11px] text-slate-400 tabular-nums">{row.scans} phiên quét</span>
                      </div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-[11px] tabular-nums">
                        <span className="text-cyan-300">Tổng: {row.total}</span>
                        <span className="text-red-400">Critical: {row.critical}</span>
                        <span className="text-orange-400">High: {row.high}</span>
                        <span className="text-yellow-400">Medium: {row.medium}</span>
                        <span className="text-emerald-400">Low: {row.low}</span>
                      </div>
                    </div>
                  );
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: "11px", paddingTop: "6px" }}
                iconType="plainline"
              />
              {chartViewMode === "total" ? (
                <>
                  <Line
                    type="monotone"
                    dataKey="total"
                    name="Tổng mối đe dọa"
                    stroke="#22d3ee"
                    strokeWidth={2.25}
                    dot={{ r: 2, fill: "#22d3ee", strokeWidth: 0 }}
                    activeDot={{ r: 5, fill: "#22d3ee", stroke: "#0f172a", strokeWidth: 2 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="critical"
                    name="Critical (Nguy cấp)"
                    stroke="#f87171"
                    strokeWidth={2}
                    strokeDasharray="4 3"
                    dot={{ r: 2, fill: "#f87171", strokeWidth: 0 }}
                    activeDot={{ r: 4.5, fill: "#f87171", stroke: "#0f172a", strokeWidth: 2 }}
                  />
                </>
              ) : (
                <>
                  <Line
                    type="monotone"
                    dataKey="critical"
                    name="Critical"
                    stroke="#ef4444"
                    strokeWidth={2}
                    dot={{ r: 2, fill: "#ef4444", strokeWidth: 0 }}
                    activeDot={{ r: 4.5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="high"
                    name="High"
                    stroke="#f97316"
                    strokeWidth={2}
                    dot={{ r: 2, fill: "#f97316", strokeWidth: 0 }}
                    activeDot={{ r: 4.5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="medium"
                    name="Medium"
                    stroke="#eab308"
                    strokeWidth={1.75}
                    dot={{ r: 1.5, fill: "#eab308", strokeWidth: 0 }}
                    activeDot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="low"
                    name="Low"
                    stroke="#10b981"
                    strokeWidth={1.75}
                    dot={{ r: 1.5, fill: "#10b981", strokeWidth: 0 }}
                    activeDot={{ r: 4 }}
                  />
                </>
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Expandable Threat Intelligence Insights Panel */}
      {showThreatIntel && (
        <div
          id="threat-intelligence-insights-panel"
          className="border-t border-slate-800 bg-slate-950"
        >
          {/* Feed Header Strip */}
          <div className="px-5 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-900/50">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="font-bold text-cyan-300 flex items-center gap-1.5">
                <Radar className="w-4 h-4 text-cyan-400" />
                <span>Threat Intelligence Insights · Top 3 Mối Đe Dọa Nghiêm Trọng Nhất</span>
              </span>
              {intelData?.feeds && (
                <span className="font-mono text-[11px] text-slate-400">
                  CISA KEV ({intelData.feeds.cisaKevLive ? `Live v${intelData.feeds.cisaCatalogVersion || ""}` : "Offline"}) · NIST NVD v2.0 ({intelData.feeds.nvdLive ? "Live" : "Fallback"})
                  {intelData.fetchedAt ? ` · Cập nhật ${formatTimestamp(intelData.fetchedAt)}` : ""}
                </span>
              )}
            </div>

            <button
              id="refresh-threat-intel-btn"
              type="button"
              onClick={() => fetchThreatIntel(true)}
              disabled={intelLoading || topThreeThreats.length === 0}
              className="px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${intelLoading ? "animate-spin" : ""}`} />
              <span>{intelLoading ? "Đang kéo Feed..." : "Làm Mới Feed"}</span>
            </button>
          </div>

          {/* Body */}
          {topThreeThreats.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 space-y-1">
              <p className="font-semibold text-slate-300">Chưa có mối đe dọa nào được phát hiện để truy vấn Threat Feed.</p>
              <p>Hãy chạy một phiên quét hệ thống hoặc khôi phục dữ liệu quét để xem thông tin tình báo lỗ hổng theo thời gian thực.</p>
            </div>
          ) : intelError ? (
            <div className="p-5 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-300 bg-rose-950/20">
              <span>{intelError}</span>
              <button
                type="button"
                onClick={() => fetchThreatIntel(true)}
                className="px-3 py-1.5 rounded-lg border border-rose-500/40 bg-rose-950/40 hover:bg-rose-900/50 text-rose-200 font-semibold cursor-pointer"
              >
                Thử lại
              </button>
            </div>
          ) : intelLoading && !intelData ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
              {[1, 2, 3].map(idx => (
                <div key={idx} className="p-4 space-y-3 animate-pulse">
                  <div className="h-4 w-3/4 bg-slate-800 rounded" />
                  <div className="h-3 w-1/2 bg-slate-800/70 rounded" />
                  <div className="h-20 bg-slate-900 border border-slate-800 rounded-lg" />
                  <div className="h-20 bg-slate-900 border border-slate-800 rounded-lg" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
              {(intelData?.insights || []).map(group => {
                const sevStyle = getSeverityStyle(group.threat.severity);
                return (
                  <div key={group.threat.id} className="p-4 space-y-3 flex flex-col justify-between">
                    <div className="space-y-3">
                      {/* Ranked Threat Header */}
                      <div className={`p-3 rounded-xl border ${sevStyle.border} ${sevStyle.bg} space-y-1.5`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${sevStyle.text}`}>
                            {sevStyle.icon}
                            <span>#{group.rank} · {group.threat.severity.toUpperCase()}</span>
                          </span>
                          {group.mitreUrl ? (
                            <a
                              href={group.mitreUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] font-mono text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1"
                              title="Mở kỹ thuật trên MITRE ATT&CK"
                            >
                              <span>{group.threat.mitreId}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <span className="text-[11px] font-mono text-slate-400">{group.threat.mitreId}</span>
                          )}
                        </div>

                        <div className="text-xs font-bold text-white break-words">
                          {group.threat.threatName}
                        </div>

                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                          <span className="truncate" title={group.threat.fileName}>{group.threat.fileName}</span>
                          {group.threat.sha256 && (
                            <span className="shrink-0 text-slate-500">
                              SHA256: {group.threat.sha256.slice(0, 10)}…
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Correlated Local Host Alerts */}
                      {group.correlatedHostAlerts.length > 0 && (
                        <div className="p-2.5 rounded-lg border border-amber-500/35 bg-amber-950/20 space-y-1">
                          <div className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5">
                            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                            <span>Khớp Cảnh Báo Live Host ({group.correlatedHostAlerts.length})</span>
                          </div>
                          {group.correlatedHostAlerts.map(ha => (
                            <div key={ha.id} className="text-[11px] text-slate-300 flex items-center justify-between gap-2">
                              <span className="truncate">{ha.title}</span>
                              <span className="font-mono text-amber-300 shrink-0">{ha.sourceIp}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Live Threat Feed Items */}
                      <div className="space-y-2">
                        {group.feedItems.map(item => (
                          <div
                            key={`${group.threat.id}-${item.id}`}
                            className="p-2.5 rounded-lg border border-slate-800 bg-slate-900/70 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              <span className="font-mono font-bold text-cyan-300">
                                {item.source}
                                {item.ransomwareCampaign ? " · Ransomware" : ""}
                              </span>
                              <span className="font-mono text-slate-400 tabular-nums">
                                {item.cvssScore !== undefined ? `CVSS ${item.cvssScore} · ` : ""}
                                {item.publishedAt ? item.publishedAt.slice(0, 10) : ""}
                              </span>
                            </div>

                            <div className="text-xs font-semibold text-slate-100 leading-snug">
                              {item.title}
                            </div>

                            <p className="text-[11px] text-slate-400 leading-relaxed">
                              {item.description}
                            </p>

                            {item.requiredAction && (
                              <p className="text-[11px] text-emerald-300/90 leading-snug">
                                Khuyến nghị CISA: {item.requiredAction}
                              </p>
                            )}

                            {item.referenceUrl && (
                              <a
                                href={item.referenceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-400 hover:text-cyan-300"
                              >
                                <span>Xem hồ sơ CVE / Advisory</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Expandable Historical Scan Log Table */}
      {showHistoryTable && (
        <div className="border-t border-slate-800 bg-slate-950 overflow-x-auto">
          {history.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">
              Chưa có lịch sử phiên quét nào được ghi nhận. Hãy chạy một lượt quét để bắt đầu lưu thống kê.
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-medium">
                  <th className="py-2.5 px-4">Thời Gian</th>
                  <th className="py-2.5 px-4">Chế Độ Quét</th>
                  <th className="py-2.5 px-4 text-right">Đối Tượng</th>
                  <th className="py-2.5 px-4 text-right text-red-400">Critical</th>
                  <th className="py-2.5 px-4 text-right text-orange-400">High</th>
                  <th className="py-2.5 px-4 text-right text-yellow-400">Medium</th>
                  <th className="py-2.5 px-4 text-right text-emerald-400">Low</th>
                  <th className="py-2.5 px-4 text-right">Tổng</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {history.slice(0, 10).map(row => (
                  <tr key={row.id} className="hover:bg-slate-900/60 transition-colors">
                    <td className="py-2.5 px-4 font-mono text-slate-400 tabular-nums whitespace-nowrap">
                      {formatTimestamp(row.timestamp)}
                    </td>
                    <td className="py-2.5 px-4 text-slate-200 font-medium">
                      {row.modeName}
                      {row.status === "cancelled" && (
                        <span className="text-slate-500 font-normal"> · Đã hủy sớm</span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-slate-300 tabular-nums">
                      {row.filesScanned.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono font-semibold text-red-400 tabular-nums">
                      {row.critical}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono font-semibold text-orange-400 tabular-nums">
                      {row.high}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono font-semibold text-yellow-400 tabular-nums">
                      {row.medium}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono font-semibold text-emerald-400 tabular-nums">
                      {row.low}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono font-bold text-white tabular-nums">
                      {row.total}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </section>
  );
};
