import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  Ban,
  Binary,
  CheckCircle2,
  Copy,
  Cpu,
  Download,
  Eye,
  Gauge,
  KeyRound,
  Lock,
  Network,
  Pause,
  Play,
  Radar,
  RefreshCw,
  Search,
  Server,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  SlidersHorizontal,
  Terminal,
  Unlock,
  Wifi,
  X
} from "lucide-react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { useToast } from "../../context/ToastContext";
import { useActivityLog } from "../../context/ActivityLogContext";
import { triggerFileDownload } from "./toolDownloadGenerator";

type AlertSeverity = "Critical" | "High" | "Medium" | "Low";
type AnomalyCategory = "BRUTE_FORCE" | "DATA_ENCRYPTION" | "PORT_SCAN" | "C2_BEACON" | "NORMAL";

interface KernelSocketRecord {
  id: string;
  protocol: "TCP" | "TCP6" | "UDP" | "UDP6";
  localIp: string;
  localPort: number;
  remoteIp: string;
  remotePort: number;
  state: string;
  txQueue: number;
  rxQueue: number;
  uid: number;
  inode: string;
  pid?: number;
  processName?: string;
  attackSurfaceScore: number;
  service: string;
  exposure: "Exposed (0.0.0.0 / ::)" | "Loopback Only" | "Internal / Interface";
  riskLevel: AlertSeverity;
  anomalyFlag: string | null;
}

interface AccessTelemetryEntry {
  id: string;
  timestamp: string;
  timestampMs: number;
  sourceIp: string;
  method: string;
  path: string;
  userAgent: string;
  statusCode: number;
  latencyMs: number;
  bytesIn: number;
  payloadEntropy: number;
  chiSquareUniformity?: number;
  zScore?: number;
  compositeRisk?: number;
  anomalyType: AnomalyCategory;
  severity: AlertSeverity;
  note: string;
}

interface HostAnomalyMetrics {
  entropy?: number;
  chiSquareUniformity?: number;
  zScore?: number;
  beaconCV?: number;
  cmsEstimate?: number;
}

interface HostAnomalyAlert {
  id: string;
  timestamp: string;
  timestampMs: number;
  category: Exclude<AnomalyCategory, "NORMAL">;
  severity: AlertSeverity;
  title: string;
  description: string;
  sourceIp: string;
  targetPort: number | string;
  mitreId: string;
  mitreName: string;
  confidence: number;
  algorithm?: string;
  riskScore?: number;
  metrics?: HostAnomalyMetrics;
  evidence: string[];
  acknowledged: boolean;
}

interface HeavyHitterEntry {
  ip: string;
  requests: number;
  cmsEstimate: number;
  authFailures: number;
  uniquePathsCount: number;
  maxEntropy: number;
  chiSquareUniformity: number;
  zScore: number;
  beaconCV: number | null;
  compositeRiskScore: number;
  isBlocked: boolean;
  lastSeen: string;
}

interface BlockedIpEntry {
  ip: string;
  reason: string;
  blockedAt: string;
}

interface HostMonitorPayload {
  success: boolean;
  timestamp: string;
  hostInfo: {
    hostname: string;
    platform: string;
    cpuCount: number;
    loadAvg: number[];
    memUsedPct: number;
    totalMemGb: number;
    uptimeSec: number;
    appPort: number;
  };
  engineMetrics?: {
    algorithms: string[];
    hostRiskScore: number;
    ewmaEntropy: number;
    entropyStdDev: number;
    ewmaLatencyMs: number;
    ewmaBytesIn: number;
    cmsTotalEvents: number;
    cmsLoadFactorPct: number;
    autoMitigateEnabled: boolean;
    pidCorrelatedSockets: number;
  };
  topHeavyHitters?: HeavyHitterEntry[];
  interfaces: { name: string; family: string; address: string; internal: boolean; mac: string }[];
  processes: { pid: number; name: string }[];
  listeningPorts: KernelSocketRecord[];
  activeConnections: KernelSocketRecord[];
  accessLogs: AccessTelemetryEntry[];
  anomalyAlerts: HostAnomalyAlert[];
  blockedIps: BlockedIpEntry[];
  summary: {
    listeningCount: number;
    exposedPortCount: number;
    activeConnectionCount: number;
    accessEventsCount: number;
    bruteForceAlerts: number;
    encryptionAlerts: number;
    portScanAlerts: number;
    activeUnackedAlerts: number;
  };
}

function getSeverityStyle(sev: AlertSeverity) {
  switch (sev) {
    case "Critical":
      return {
        text: "text-red-400",
        border: "border-red-500/40",
        bg: "bg-red-950/35",
        icon: <AlertOctagon className="w-4 h-4 text-red-400 shrink-0" />
      };
    case "High":
      return {
        text: "text-orange-400",
        border: "border-orange-500/40",
        bg: "bg-orange-950/30",
        icon: <AlertTriangle className="w-4 h-4 text-orange-400 shrink-0" />
      };
    case "Medium":
      return {
        text: "text-yellow-400",
        border: "border-yellow-500/35",
        bg: "bg-yellow-950/25",
        icon: <ShieldAlert className="w-4 h-4 text-yellow-400 shrink-0" />
      };
    default:
      return {
        text: "text-emerald-400",
        border: "border-emerald-500/35",
        bg: "bg-emerald-950/20",
        icon: <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
      };
  }
}

function getCategoryLabel(cat: AnomalyCategory): string {
  switch (cat) {
    case "BRUTE_FORCE":
      return "Dò Mật Mã (Brute-Force)";
    case "DATA_ENCRYPTION":
      return "Mã Hóa Dữ Liệu (Ransomware)";
    case "PORT_SCAN":
      return "Quét Cổng / Thăm Dò";
    case "C2_BEACON":
      return "Kênh Điều Khiển C2";
    default:
      return "Bình Thường";
  }
}

function formatTimeShort(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  } catch {
    return "--:--:--";
  }
}

function formatUptime(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return `${h}h ${m}m`;
}

function getRiskColorClass(score: number): string {
  if (score >= 80) return "text-red-400";
  if (score >= 55) return "text-orange-400";
  if (score >= 30) return "text-yellow-400";
  return "text-emerald-400";
}

function getRiskBarClass(score: number): string {
  if (score >= 80) return "bg-red-500";
  if (score >= 55) return "bg-orange-500";
  if (score >= 30) return "bg-yellow-500";
  return "bg-emerald-500";
}

export const HostPortAccessMonitor: React.FC = () => {
  const { toast } = useToast();
  const { addActivity } = useActivityLog();

  const [data, setData] = useState<HostMonitorPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLivePolling, setIsLivePolling] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<"ports" | "access" | "telemetry" | "blocklist">("ports");
  const [portFilter, setPortFilter] = useState<"all" | "exposed" | "risk">("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [manualBlockIp, setManualBlockIp] = useState<string>("");
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [inspectedAlert, setInspectedAlert] = useState<HostAnomalyAlert | null>(null);

  const fetchTelemetry = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/telemetry/host-monitor");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json: HostMonitorPayload = await res.json();
      setData(json);
      setErrorMsg(null);
    } catch (err: any) {
      setErrorMsg(err?.message || "Không thể kết nối tới bộ thu thập telemetry máy chủ.");
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTelemetry(false);
  }, [fetchTelemetry]);

  useEffect(() => {
    if (!isLivePolling) return;
    const id = window.setInterval(() => {
      fetchTelemetry(true);
    }, 3000);
    return () => window.clearInterval(id);
  }, [isLivePolling, fetchTelemetry]);

  const handleToggleAutoMitigate = async () => {
    const nextState = !(data?.engineMetrics?.autoMitigateEnabled ?? false);
    setBusyAction("auto-mitigate");
    try {
      const res = await fetch("/api/telemetry/auto-mitigate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: nextState })
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Không thể thay đổi chính sách tự động cách ly.");
      }
      if (nextState) {
        toast.success(
          "Đã Bật Tự Động Cách Ly IP Nguy Hiểm",
          json.newlyBlocked > 0
            ? `Đã tự động cách ly ${json.newlyBlocked} IP có điểm rủi ro ≥ 88/100.`
            : "Hệ thống sẽ tự động chặn mọi IP ngoài có điểm rủi ro tổng hợp ≥ 88/100."
        );
      } else {
        toast.info("Đã Tắt Tự Động Cách Ly", "Chuyển sang chế độ giám sát và phê duyệt thủ công.");
      }
      await fetchTelemetry(true);
    } catch (err: any) {
      toast.error("Lỗi Chính Sách Cách Ly", err?.message || "Thao tác thất bại.");
    } finally {
      setBusyAction(null);
    }
  };

  const handleTriggerDrill = async (type: "brute_force" | "data_encryption" | "port_scan" | "c2_beacon") => {
    setBusyAction(type);
    try {
      const res = await fetch("/api/telemetry/simulate-anomaly", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type })
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Không thể chạy kiểm thử bất thường.");
      }

      const labelMap = {
        brute_force: "Dò Mật Mã (Brute-Force)",
        data_encryption: "Mã Hóa Dữ Liệu (Ransomware)",
        port_scan: "Quét Cổng Hệ Thống",
        c2_beacon: "Kênh C2 Beaconing"
      };
      toast.warning(`Phát Hiện Bất Thường: ${labelMap[type]}`, json.alert?.title || "Cảnh báo đã được ghi nhận.");
      addActivity({
        type: "system_event",
        category: "tool",
        title: `Cảnh Báo Host Monitor: ${labelMap[type]}`,
        description: json.alert?.description || "Phát hiện hành vi bất thường trên máy chủ hiện tại.",
        metadata: { toolName: "Host Port & Access Monitor", badge: json.alert?.severity || "Critical" }
      });
      await fetchTelemetry(true);
    } catch (err: any) {
      toast.error("Lỗi Kiểm Thử Telemetry", err?.message || "Thao tác thất bại.");
    } finally {
      setBusyAction(null);
    }
  };

  const handleBlockIp = async (ip: string, reason?: string) => {
    if (!ip.trim()) return;
    setBusyAction(`block-${ip}`);
    try {
      const res = await fetch("/api/telemetry/block-ip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ip: ip.trim(), reason })
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Không thể chặn IP.");
      }
      toast.success("Đã Chặn IP Tại Host Firewall", `Địa chỉ ${ip.trim()} đã bị cách ly khỏi mọi kết nối tới hệ thống.`);
      setManualBlockIp("");
      await fetchTelemetry(true);
    } catch (err: any) {
      toast.error("Không Thể Chặn IP", err?.message || "Địa chỉ không hợp lệ.");
    } finally {
      setBusyAction(null);
    }
  };

  const handleUnblockIp = async (ip: string) => {
    setBusyAction(`unblock-${ip}`);
    try {
      const res = await fetch("/api/telemetry/unblock-ip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ip })
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Lỗi gỡ chặn.");
      toast.info("Đã Gỡ Chặn IP", `Đã khôi phục quyền truy cập cho ${ip}.`);
      await fetchTelemetry(true);
    } catch (err: any) {
      toast.error("Lỗi Gỡ Chặn", err?.message || "Không thể gỡ chặn IP.");
    } finally {
      setBusyAction(null);
    }
  };

  const handleAckAlert = async (alertId: string) => {
    try {
      await fetch("/api/telemetry/ack-alert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alertId })
      });
      if (inspectedAlert?.id === alertId) {
        setInspectedAlert(null);
      }
      await fetchTelemetry(true);
    } catch {
      // Ignore silent ack error
    }
  };

  const handleExportReport = () => {
    if (!data) return;
    triggerFileDownload(
      `host_port_telemetry_${Date.now()}.json`,
      JSON.stringify(data, null, 2),
      "application/json;charset=utf-8"
    );
    toast.success("Đã Xuất Báo Cáo Host Telemetry", "Tệp JSON chi tiết cổng mở, socket, thuật toán và cảnh báo đã được tải xuống.");
  };

  const handleCopyCommand = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Đã Sao Chép Lệnh Ngăn Chặn", "Quy tắc tường lửa / eBPF đã được sao chép vào clipboard.");
    } catch {
      toast.error("Không Thể Sao Chép", "Trình duyệt từ chối quyền truy cập clipboard.");
    }
  };

  const filteredPorts = useMemo(() => {
    const list = data?.listeningPorts || [];
    const q = searchQuery.trim().toLowerCase();
    return list.filter(p => {
      if (portFilter === "exposed" && p.exposure !== "Exposed (0.0.0.0 / ::)") return false;
      if (portFilter === "risk" && p.riskLevel === "Low" && !p.anomalyFlag) return false;
      if (!q) return true;
      return (
        String(p.localPort).includes(q) ||
        p.service.toLowerCase().includes(q) ||
        p.localIp.toLowerCase().includes(q) ||
        p.protocol.toLowerCase().includes(q) ||
        (p.processName || "").toLowerCase().includes(q)
      );
    });
  }, [data?.listeningPorts, portFilter, searchQuery]);

  const multiMetricChartData = useMemo(() => {
    const logs = [...(data?.accessLogs || [])].slice(0, 28).reverse();
    const baseline = data?.engineMetrics?.ewmaEntropy ?? 3.2;
    return logs.map((l, idx) => ({
      name: formatTimeShort(l.timestamp) || `#${idx + 1}`,
      entropy: l.payloadEntropy,
      ewmaBaseline: baseline,
      zScoreClamped: Number(Math.min(8, Math.abs(l.zScore || 0)).toFixed(2)),
      riskScaled: Number(((l.compositeRisk || 0) / 12.5).toFixed(2)),
      rawRisk: l.compositeRisk || 0,
      rawZ: l.zScore || 0
    }));
  }, [data?.accessLogs, data?.engineMetrics?.ewmaEntropy]);

  const unackedAlerts = useMemo(
    () => (data?.anomalyAlerts || []).filter(a => !a.acknowledged),
    [data?.anomalyAlerts]
  );

  const engine = data?.engineMetrics;
  const hostRiskScore = engine?.hostRiskScore ?? 0;

  return (
    <div id="host-port-access-monitor" className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl text-slate-200 space-y-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-start sm:items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shrink-0">
            <Radar className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display font-bold text-white text-base sm:text-lg tracking-tight">
                Giám Sát Cổng Hệ Thống & Phân Tích Truy Cập Bất Thường
              </h3>
              <span className="text-[11px] font-mono text-cyan-300 tabular-nums">
                {data?.hostInfo.hostname || "localhost"} · Port {data?.hostInfo.appPort || 3000}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Phân tích nhân socket (/proc/net/* & inode-PID), Count-Min Sketch, EWMA Z-Score, Shannon Entropy + χ² Uniformity và phát hiện C2 Beaconing (CV = σ/μ).
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleAutoMitigate}
            disabled={busyAction !== null}
            className={`h-8 px-2.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 ${
              engine?.autoMitigateEnabled
                ? "bg-red-950/60 border-red-500/50 text-red-300"
                : "bg-slate-950 border-slate-700 text-slate-300 hover:text-white"
            }`}
            title="Tự động chặn IP ngoài khi điểm rủi ro tổng hợp ≥ 88/100"
          >
            {engine?.autoMitigateEnabled ? <ShieldCheck className="w-3.5 h-3.5 text-red-400" /> : <ShieldOff className="w-3.5 h-3.5 text-slate-400" />}
            <span>{engine?.autoMitigateEnabled ? "Auto-Block: Bật" : "Auto-Block: Tắt"}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsLivePolling(prev => !prev)}
            className={`h-8 px-2.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isLivePolling
                ? "bg-emerald-950/60 border-emerald-500/40 text-emerald-300"
                : "bg-slate-950 border-slate-700 text-slate-400 hover:text-white"
            }`}
            title="Bật/tắt tự động thu thập telemetry mỗi 3 giây"
          >
            {isLivePolling ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isLivePolling ? "Live 3s" : "Tạm Dừng"}</span>
          </button>

          <button
            id="host-scan-refresh-btn"
            type="button"
            onClick={() => fetchTelemetry(false)}
            disabled={loading}
            className="h-8 px-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Quét Cổng Ngay</span>
          </button>

          <button
            type="button"
            onClick={handleExportReport}
            disabled={!data}
            className="h-8 px-2.5 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-40"
            title="Xuất báo cáo telemetry JSON"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Xuất JSON</span>
          </button>
        </div>
      </div>

      {/* Host Telemetry & Streaming Engine Bar */}
      {data && (
        <div className="rounded-lg bg-slate-950 border border-slate-800 px-3.5 py-2.5 space-y-2 text-[11px] font-mono text-slate-400">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-slate-200 font-semibold flex items-center gap-1.5">
                <Server className="w-3.5 h-3.5 text-cyan-400" />
                {data.hostInfo.platform}
              </span>
              <span>·</span>
              <span className="tabular-nums">CPU: {data.hostInfo.cpuCount} cores (Load: {data.hostInfo.loadAvg.join(" / ")})</span>
              <span>·</span>
              <span className="tabular-nums">RAM: {data.hostInfo.memUsedPct}% / {data.hostInfo.totalMemGb} GB</span>
              <span>·</span>
              <span className="tabular-nums">Uptime: {formatUptime(data.hostInfo.uptimeSec)}</span>
            </div>
            <span className="text-slate-500 tabular-nums">Cập nhật: {formatTimeShort(data.timestamp)}</span>
          </div>

          {engine && (
            <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="text-cyan-300 font-semibold flex items-center gap-1.5">
                  <Binary className="w-3.5 h-3.5" />
                  Động Cơ Thuật Toán:
                </span>
                <span>EWMA Entropy: <strong className="text-slate-200 tabular-nums">{engine.ewmaEntropy} H</strong> (±{engine.entropyStdDev})</span>
                <span>·</span>
                <span>CMS Sketch: <strong className="text-slate-200 tabular-nums">{engine.cmsTotalEvents} events</strong> ({engine.cmsLoadFactorPct}% mật độ)</span>
                <span>·</span>
                <span>Socket-PID Graph: <strong className="text-emerald-300 tabular-nums">{engine.pidCorrelatedSockets} sockets</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-400">Điểm Rủi Ro Host:</span>
                <span className={`font-bold tabular-nums ${getRiskColorClass(hostRiskScore)}`}>
                  {hostRiskScore}/100
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {errorMsg && (
        <div className="p-3 rounded-lg bg-red-950/40 border border-red-500/40 text-xs text-red-300 flex items-center justify-between gap-2">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => fetchTelemetry(false)}
            className="px-2.5 py-1 rounded bg-red-600 text-white font-semibold text-xs cursor-pointer"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Cổng Đang Mở (LISTEN)</span>
            <Network className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-mono font-bold text-white tabular-nums">
            {data?.summary.listeningCount ?? 0}
          </div>
          <div className="text-[11px] text-slate-400 tabular-nums">
            {data?.summary.exposedPortCount ?? 0} cổng mở rộng (0.0.0.0 / ::)
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Socket & Truy Cập Live</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-mono font-bold text-emerald-400 tabular-nums">
            {(data?.summary.activeConnectionCount ?? 0) + (data?.summary.accessEventsCount ?? 0)}
          </div>
          <div className="text-[11px] text-slate-400 tabular-nums">
            {data?.summary.activeConnectionCount ?? 0} kernel sockets · {data?.summary.accessEventsCount ?? 0} HTTP logs
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950 border border-orange-500/30 space-y-1">
          <div className="flex items-center justify-between text-xs text-orange-300">
            <span>Dò Mật Mã & Quét Cổng</span>
            <KeyRound className="w-4 h-4 text-orange-400" />
          </div>
          <div className="text-2xl font-mono font-bold text-orange-400 tabular-nums">
            {(data?.summary.bruteForceAlerts ?? 0) + (data?.summary.portScanAlerts ?? 0)}
          </div>
          <div className="text-[11px] text-slate-400">
            Count-Min Sketch · C2 CV ≤ 0.22
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950 border border-red-500/35 space-y-1">
          <div className="flex items-center justify-between text-xs text-red-300">
            <span>Mã Hóa & Entropy Bất Thường</span>
            <Lock className="w-4 h-4 text-red-400" />
          </div>
          <div className="text-2xl font-mono font-bold text-red-400 tabular-nums">
            {data?.summary.encryptionAlerts ?? 0}
          </div>
          <div className="text-[11px] text-slate-400">
            Shannon ≥ 7.0 H · χ² Uniformity
          </div>
        </div>
      </div>

      {/* Live Anomaly Drill Bar */}
      <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="text-xs space-y-0.5">
          <div className="font-semibold text-white flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            Kiểm Thử Hệ Thống Phát Hiện Bất Thường Thời Gian Thực
          </div>
          <p className="text-[11px] text-slate-400">
            Kích hoạt tín hiệu bất thường để kiểm chứng Count-Min Sketch, Welford Z-Score, Entropy + χ² và phân tích nhịp C2 Beaconing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            id="drill-bruteforce-btn"
            type="button"
            disabled={busyAction !== null}
            onClick={() => handleTriggerDrill("brute_force")}
            className="px-2.5 py-1.5 rounded-lg bg-orange-500/15 hover:bg-orange-500/25 border border-orange-500/40 text-orange-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-40"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Thử Dò Mật Mã</span>
          </button>

          <button
            id="drill-encryption-btn"
            type="button"
            disabled={busyAction !== null}
            onClick={() => handleTriggerDrill("data_encryption")}
            className="px-2.5 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/40 text-red-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-40"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Thử Mã Hóa Dữ Liệu</span>
          </button>

          <button
            id="drill-portscan-btn"
            type="button"
            disabled={busyAction !== null}
            onClick={() => handleTriggerDrill("port_scan")}
            className="px-2.5 py-1.5 rounded-lg bg-yellow-500/15 hover:bg-yellow-500/25 border border-yellow-500/40 text-yellow-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-40"
          >
            <Radar className="w-3.5 h-3.5" />
            <span>Thử Quét Cổng</span>
          </button>

          <button
            id="drill-c2-btn"
            type="button"
            disabled={busyAction !== null}
            onClick={() => handleTriggerDrill("c2_beacon")}
            className="px-2.5 py-1.5 rounded-lg bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/40 text-purple-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-40"
          >
            <Wifi className="w-3.5 h-3.5" />
            <span>Thử C2 Beacon</span>
          </button>
        </div>
      </div>

      {/* Active Anomaly Alerts Stream */}
      {unackedAlerts.length > 0 && (
        <div id="host-anomaly-alerts-list" className="space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-red-300 flex items-center gap-1.5">
              <AlertOctagon className="w-4 h-4 text-red-400" />
              Cảnh Báo Bất Thường Đang Hoạt Động ({unackedAlerts.length})
            </span>
          </div>

          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {unackedAlerts.map(alert => {
              const st = getSeverityStyle(alert.severity);
              const isAlreadyBlocked = (data?.blockedIps || []).some(b => b.ip === alert.sourceIp);
              const isLocal = alert.sourceIp === "127.0.0.1" || alert.sourceIp === "::1" || alert.sourceIp === "Multi-Source";

              return (
                <div
                  key={alert.id}
                  className={`p-3.5 rounded-xl border ${st.border} ${st.bg} flex flex-col lg:flex-row lg:items-center justify-between gap-3`}
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {st.icon}
                      <span className={`font-bold ${st.text}`}>{alert.severity}</span>
                      <span className="text-slate-500">·</span>
                      <span className="font-semibold text-white">{alert.title}</span>
                      <span className="text-slate-500">·</span>
                      <span className="font-mono text-purple-300 text-[11px]">{alert.mitreId}</span>
                      {typeof alert.riskScore === "number" && (
                        <>
                          <span className="text-slate-500">·</span>
                          <span className={`font-mono text-[11px] font-bold tabular-nums ${getRiskColorClass(alert.riskScore)}`}>
                            Risk {alert.riskScore}/100
                          </span>
                        </>
                      )}
                      <span className="text-slate-500">·</span>
                      <span className="font-mono text-slate-400 text-[11px] tabular-nums">
                        {formatTimeShort(alert.timestamp)} ({alert.confidence}% tin cậy)
                      </span>
                    </div>

                    <p className="text-xs text-slate-300">{alert.description}</p>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-slate-400">
                      <span>IP nguồn: <strong className="text-slate-200">{alert.sourceIp}</strong></span>
                      <span>·</span>
                      <span>Cổng đích: <strong className="text-cyan-300 tabular-nums">{alert.targetPort}</strong></span>
                      {alert.algorithm && (
                        <>
                          <span>·</span>
                          <span className="text-cyan-400">{alert.algorithm}</span>
                        </>
                      )}
                      {alert.evidence.map((ev, idx) => (
                        <React.Fragment key={idx}>
                          <span>·</span>
                          <span className="text-slate-300">{ev}</span>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0 self-end lg:self-center">
                    <button
                      type="button"
                      onClick={() => setInspectedAlert(alert)}
                      className="px-2.5 py-1.5 rounded-lg border border-cyan-500/40 bg-cyan-950/50 hover:bg-cyan-900/50 text-cyan-300 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Phân Tích Thuật Toán</span>
                    </button>

                    {!isLocal && !isAlreadyBlocked && (
                      <button
                        type="button"
                        onClick={() => handleBlockIp(alert.sourceIp, alert.title)}
                        className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Ban className="w-3.5 h-3.5" />
                        <span>Chặn IP</span>
                      </button>
                    )}
                    {isAlreadyBlocked && (
                      <span className="text-[11px] font-mono text-emerald-400 font-semibold">Đã chặn IP</span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleAckAlert(alert.id)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Đã Xử Lý</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab("ports")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "ports" ? "bg-cyan-600 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
            }`}
          >
            Cổng Đang Mở ({data?.summary.listeningCount ?? 0})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("access")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "access" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            Truy Cập & Socket ({(data?.accessLogs.length ?? 0) + (data?.activeConnections.length ?? 0)})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("telemetry")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "telemetry" ? "bg-purple-600 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            Động Cơ Thuật Toán & Heavy Hitters
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("blocklist")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "blocklist" ? "bg-red-600 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            IP Bị Chặn ({data?.blockedIps.length ?? 0})
          </button>
        </div>

        {activeTab === "ports" && (
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Lọc cổng, tiến trình, IP..."
                className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/50 w-52"
              />
            </div>

            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-950 border border-slate-800 text-xs">
              <button
                type="button"
                onClick={() => setPortFilter("all")}
                className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer ${
                  portFilter === "all" ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                Tất cả
              </button>
              <button
                type="button"
                onClick={() => setPortFilter("exposed")}
                className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer ${
                  portFilter === "exposed" ? "bg-amber-500/20 text-amber-300" : "text-slate-400 hover:text-white"
                }`}
              >
                Mở rộng (0.0.0.0)
              </button>
              <button
                type="button"
                onClick={() => setPortFilter("risk")}
                className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer ${
                  portFilter === "risk" ? "bg-red-500/20 text-red-300" : "text-slate-400 hover:text-white"
                }`}
              >
                Có rủi ro
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Tab 1: Listening Ports Table */}
      {activeTab === "ports" && (
        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400 bg-slate-900/60">
                <th className="py-2.5 px-3">Cổng</th>
                <th className="py-2.5 px-3">Giao thức</th>
                <th className="py-2.5 px-3">Địa chỉ lắng nghe</th>
                <th className="py-2.5 px-3">Phạm vi phơi bày</th>
                <th className="py-2.5 px-3">Dịch vụ / Tiến trình (PID)</th>
                <th className="py-2.5 px-3">Surface Score</th>
                <th className="py-2.5 px-3">Đánh giá an ninh</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filteredPorts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-500">
                    Không có cổng lắng nghe nào khớp bộ lọc hiện tại.
                  </td>
                </tr>
              ) : (
                filteredPorts.map(port => {
                  const st = getSeverityStyle(port.riskLevel);
                  return (
                    <tr key={port.id} className="hover:bg-slate-900/60 transition-colors">
                      <td className="py-2.5 px-3 font-mono font-bold text-cyan-300 tabular-nums">
                        :{port.localPort}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-300">{port.protocol}</td>
                      <td className="py-2.5 px-3 font-mono text-slate-300 tabular-nums">{port.localIp}</td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`text-[11px] font-medium ${
                            port.exposure === "Exposed (0.0.0.0 / ::)" ? "text-amber-300" : "text-slate-400"
                          }`}
                        >
                          {port.exposure}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-white font-medium">
                        <div>{port.service}</div>
                        <div className="text-[10px] font-mono text-slate-500 tabular-nums">
                          {port.pid ? `PID ${port.pid} (${port.processName}) · ` : ""}uid:{port.uid} · inode:{port.inode}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-mono tabular-nums">
                        <div className="flex items-center gap-2">
                          <span className={`font-bold ${getRiskColorClass(port.attackSurfaceScore)}`}>
                            {port.attackSurfaceScore}
                          </span>
                          <div className="w-14 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className={`h-full ${getRiskBarClass(port.attackSurfaceScore)}`}
                              style={{ width: `${Math.min(100, port.attackSurfaceScore)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-1.5">
                          {st.icon}
                          <span className={`font-medium ${st.text}`}>
                            {port.anomalyFlag || `${port.riskLevel} · Bình thường`}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 2: Live Access Logs & Active Kernel Connections */}
      {activeTab === "access" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* Incoming HTTP/API Access Stream */}
          <div className="xl:col-span-7 rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
            <div className="px-3.5 py-2.5 border-b border-slate-800 bg-slate-900/60 flex items-center justify-between">
              <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-emerald-400" />
                Nhật Ký Truy Cập Đến Máy Chủ Hiện Tại ({data?.accessLogs.length ?? 0})
              </span>
              <span className="text-[11px] font-mono text-slate-400">Entropy · χ² · Z-Score · Risk</span>
            </div>

            <div className="max-h-96 overflow-y-auto divide-y divide-slate-800/70">
              {(data?.accessLogs || []).length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  Chưa ghi nhận lượt truy cập nào. Thử chuyển tab hoặc kích hoạt kiểm thử ở trên.
                </div>
              ) : (
                (data?.accessLogs || []).map(log => {
                  const st = getSeverityStyle(log.severity);
                  const isLocal = log.sourceIp === "127.0.0.1" || log.sourceIp === "::1";
                  return (
                    <div key={log.id} className="p-3 hover:bg-slate-900/50 transition-colors space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 min-w-0 font-mono">
                          {st.icon}
                          <span className="text-slate-400 tabular-nums text-[11px]">{formatTimeShort(log.timestamp)}</span>
                          <span className="text-cyan-300 font-semibold">{log.sourceIp}</span>
                          <span className="text-emerald-400 font-bold">{log.method}</span>
                          <span className="text-white truncate">{log.path}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 font-mono text-[11px] tabular-nums">
                          <span className={log.statusCode >= 400 ? "text-red-400 font-bold" : "text-slate-400"}>
                            {log.statusCode}
                          </span>
                          <span className="text-slate-500">{log.latencyMs}ms</span>
                          {!isLocal && log.anomalyType !== "NORMAL" && (
                            <button
                              type="button"
                              onClick={() => handleBlockIp(log.sourceIp, log.note)}
                              className="text-red-400 hover:text-red-300 underline cursor-pointer font-sans"
                            >
                              Chặn
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                        <span className={log.anomalyType !== "NORMAL" ? st.text + " font-semibold" : "text-slate-400"}>
                          {getCategoryLabel(log.anomalyType)}
                        </span>
                        <span>·</span>
                        <span>{log.note}</span>
                        {log.payloadEntropy > 0 && (
                          <>
                            <span>·</span>
                            <span className={`font-mono tabular-nums ${log.payloadEntropy >= 7 ? "text-red-400 font-bold" : "text-slate-300"}`}>
                              H={log.payloadEntropy}
                            </span>
                          </>
                        )}
                        {typeof log.chiSquareUniformity === "number" && log.chiSquareUniformity > 0 && (
                          <>
                            <span>·</span>
                            <span className="font-mono tabular-nums text-purple-300">
                              χ²={log.chiSquareUniformity}%
                            </span>
                          </>
                        )}
                        {typeof log.zScore === "number" && log.zScore !== 0 && (
                          <>
                            <span>·</span>
                            <span className={`font-mono tabular-nums ${Math.abs(log.zScore) >= 2.5 ? "text-amber-300 font-bold" : "text-slate-400"}`}>
                              Z={log.zScore}σ
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Active Kernel Socket Connections */}
          <div className="xl:col-span-5 rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
            <div className="px-3.5 py-2.5 border-b border-slate-800 bg-slate-900/60 flex items-center justify-between">
              <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Network className="w-4 h-4 text-cyan-400" />
                Socket Kết Nối Đang Hoạt Động ({data?.activeConnections.length ?? 0})
              </span>
              <span className="text-[11px] font-mono text-slate-400">/proc/net/tcp*</span>
            </div>

            <div className="max-h-96 overflow-y-auto divide-y divide-slate-800/70">
              {(data?.activeConnections || []).length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  Không có phiên socket kết nối ngoài LISTEN đang mở.
                </div>
              ) : (
                (data?.activeConnections || []).map(conn => {
                  const st = getSeverityStyle(conn.riskLevel);
                  return (
                    <div key={conn.id} className="p-2.5 hover:bg-slate-900/50 transition-colors text-[11px] font-mono space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-cyan-300 font-semibold">
                          {conn.protocol} · {conn.state} {conn.processName ? `· ${conn.processName}` : ""}
                        </span>
                        <span className={st.text}>{conn.riskLevel}</span>
                      </div>
                      <div className="text-slate-200 break-all tabular-nums">
                        {conn.localIp}:{conn.localPort} → {conn.remoteIp}:{conn.remotePort}
                      </div>
                      <div className="text-slate-500 flex items-center justify-between tabular-nums">
                        <span>txQ: {conn.txQueue}B · rxQ: {conn.rxQueue}B</span>
                        <span>{conn.pid ? `pid:${conn.pid} · ` : ""}uid:{conn.uid}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Multi-Metric Algorithmic Telemetry & Top-K Heavy Hitters */}
      {activeTab === "telemetry" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-semibold text-white">
                    Phân Tích Chuỗi Thời Gian Đa Chiều (Shannon Entropy · EWMA Baseline · Z-Score)
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Đối chiếu Entropy tức thời với đường cơ sở EWMA (α=0.25) và độ lệch chuẩn Welford Z-Score để tách biệt mã hóa Ransomware với lưu lượng thường.
                  </p>
                </div>
              </div>

              <div className="h-60 w-full">
                {multiMetricChartData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-slate-500">
                    Chưa đủ dữ liệu telemetry. Nhấn các nút Kiểm Thử ở trên để quan sát đồ thị thuật toán.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={multiMetricChartData} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                      <defs>
                        <linearGradient id="entropyFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.42} />
                          <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 10 }} />
                      <YAxis domain={[0, 8]} tick={{ fill: "#94a3b8", fontSize: 10 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0f172a",
                          borderColor: "#334155",
                          borderRadius: "8px",
                          fontSize: "11px"
                        }}
                      />
                      <ReferenceLine
                        y={7.0}
                        stroke="#ef4444"
                        strokeDasharray="4 4"
                        label={{ value: "Ngưỡng Mã Hóa 7.0 H", fill: "#f87171", fontSize: 10, position: "insideTopRight" }}
                      />
                      <Area
                        type="monotone"
                        dataKey="entropy"
                        name="Shannon Entropy (H)"
                        stroke="#22d3ee"
                        fillOpacity={1}
                        fill="url(#entropyFill)"
                        strokeWidth={2}
                      />
                      <Line
                        type="monotone"
                        dataKey="ewmaBaseline"
                        name="EWMA Baseline (H)"
                        stroke="#10b981"
                        strokeDasharray="5 3"
                        dot={false}
                        strokeWidth={1.75}
                      />
                      <Line
                        type="monotone"
                        dataKey="zScoreClamped"
                        name="Welford |Z-Score| (σ)"
                        stroke="#f59e0b"
                        dot={false}
                        strokeWidth={1.75}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              {/* Network Interfaces */}
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-2">
                <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <Wifi className="w-4 h-4 text-cyan-400" />
                  Giao Diện Mạng Host ({data?.interfaces.length ?? 0})
                </div>
                <div className="space-y-1.5 max-h-28 overflow-y-auto font-mono text-[11px]">
                  {(data?.interfaces || []).map((iface, i) => (
                    <div key={`${iface.name}-${i}`} className="flex items-center justify-between text-slate-300">
                      <span className="text-cyan-300 font-semibold">{iface.name} ({iface.family})</span>
                      <span className="tabular-nums">{iface.address}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active Kernel Processes */}
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-2">
                <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-emerald-400" />
                  Tiến Trình Đang Chạy Trên Host ({data?.processes.length ?? 0})
                </div>
                <div className="grid grid-cols-2 gap-1.5 max-h-32 overflow-y-auto font-mono text-[11px]">
                  {(data?.processes || []).map(proc => (
                    <div key={proc.pid} className="px-2 py-1 rounded bg-slate-900 text-slate-300 truncate tabular-nums">
                      <span className="text-emerald-400">{proc.pid}</span> · {proc.name}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Space-Saving Top-K Heavy Hitters & Behavioral Risk Matrix */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Gauge className="w-4 h-4 text-purple-400" />
                <span className="text-xs font-semibold text-white">
                  Space-Saving Top-K Heavy Hitters & Ma Trận Rủi Ro Hành Vi ({data?.topHeavyHitters?.length ?? 0})
                </span>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                Tổng hợp: CMS Sketch · Auth Fail · Entropy · χ² · C2 Beacon CV · Z-Score
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400 bg-slate-900/40">
                    <th className="py-2.5 px-3">IP Nguồn</th>
                    <th className="py-2.5 px-3">CMS / Req</th>
                    <th className="py-2.5 px-3">Lỗi 401/403</th>
                    <th className="py-2.5 px-3">Đường dẫn duy nhất</th>
                    <th className="py-2.5 px-3">Max Entropy / χ²</th>
                    <th className="py-2.5 px-3">Z-Score / Beacon CV</th>
                    <th className="py-2.5 px-3">Composite Risk</th>
                    <th className="py-2.5 px-3 text-right">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 font-mono text-[11px] tabular-nums">
                  {(data?.topHeavyHitters || []).length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-6 text-center text-slate-500 font-sans text-xs">
                        Chưa ghi nhận thực thể IP nổi bật trong bộ nhớ phác thảo Space-Saving.
                      </td>
                    </tr>
                  ) : (
                    (data?.topHeavyHitters || []).map(hitter => {
                      const isLocal = hitter.ip === "127.0.0.1" || hitter.ip === "::1" || hitter.ip === "localhost";
                      return (
                        <tr key={hitter.ip} className="hover:bg-slate-900/50 transition-colors">
                          <td className="py-2.5 px-3 font-bold text-cyan-300">
                            {hitter.ip}
                            {isLocal && <span className="ml-1.5 text-[10px] text-slate-500 font-normal">(Loopback)</span>}
                          </td>
                          <td className="py-2.5 px-3 text-slate-200">
                            {hitter.cmsEstimate} / {hitter.requests}
                          </td>
                          <td className={`py-2.5 px-3 ${hitter.authFailures > 0 ? "text-orange-400 font-bold" : "text-slate-400"}`}>
                            {hitter.authFailures}
                          </td>
                          <td className="py-2.5 px-3 text-slate-300">{hitter.uniquePathsCount}</td>
                          <td className="py-2.5 px-3">
                            <span className={hitter.maxEntropy >= 6.8 ? "text-red-400 font-bold" : "text-slate-300"}>
                              {hitter.maxEntropy.toFixed(2)} H
                            </span>
                            <span className="text-slate-500"> · χ² {hitter.chiSquareUniformity}%</span>
                          </td>
                          <td className="py-2.5 px-3">
                            <span className={hitter.zScore >= 2.5 ? "text-amber-300 font-bold" : "text-slate-400"}>
                              {hitter.zScore}σ
                            </span>
                            <span className="text-slate-500"> · </span>
                            <span className={hitter.beaconCV !== null && hitter.beaconCV <= 0.22 ? "text-purple-300 font-bold" : "text-slate-500"}>
                              {hitter.beaconCV !== null ? `CV ${hitter.beaconCV}` : "CV --"}
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="flex items-center gap-2">
                              <span className={`font-bold ${getRiskColorClass(hitter.compositeRiskScore)}`}>
                                {hitter.compositeRiskScore}/100
                              </span>
                              <div className="w-16 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                <div
                                  className={`h-full ${getRiskBarClass(hitter.compositeRiskScore)}`}
                                  style={{ width: `${hitter.compositeRiskScore}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-right font-sans">
                            {isLocal ? (
                              <span className="text-[11px] text-slate-500">Quản trị nội bộ</span>
                            ) : hitter.isBlocked ? (
                              <button
                                type="button"
                                onClick={() => handleUnblockIp(hitter.ip)}
                                className="px-2 py-1 rounded border border-slate-700 bg-slate-900 hover:bg-slate-800 text-emerald-300 text-[11px] font-semibold cursor-pointer"
                              >
                                Gỡ Chặn
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleBlockIp(hitter.ip, `Top-K Heavy Hitter (Risk ${hitter.compositeRiskScore}/100)`)}
                                className="px-2 py-1 rounded bg-red-600/90 hover:bg-red-500 text-white text-[11px] font-semibold cursor-pointer"
                              >
                                Cách Ly IP
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: IP Blocklist Management */}
      {activeTab === "blocklist" && (
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-xs font-semibold text-white">
                Danh Sách Chặn IP Chủ Động (Zero-Trust Host Firewall)
              </h4>
              <p className="text-[11px] text-slate-400">
                Mọi yêu cầu từ IP nằm trong danh sách này sẽ bị từ chối ở tầng ứng dụng (HTTP 403). Không cho phép chặn Loopback quản trị.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <input
                type="text"
                value={manualBlockIp}
                onChange={e => setManualBlockIp(e.target.value)}
                placeholder="Nhập IP cần chặn (vd: 185.220.101.47)"
                className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-red-500/60 w-56"
              />
              <button
                type="button"
                onClick={() => handleBlockIp(manualBlockIp, "Chặn thủ công bởi Quản trị viên SOC")}
                disabled={!manualBlockIp.trim() || busyAction !== null}
                className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-40"
              >
                <Ban className="w-3.5 h-3.5" />
                <span>Chặn IP</span>
              </button>
            </div>
          </div>

          {(data?.blockedIps || []).length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-lg">
              Chưa có IP nào trong danh sách chặn. Bạn có thể bấm "Chặn IP" ngay trên các cảnh báo bất thường hoặc bật "Auto-Block".
            </div>
          ) : (
            <div className="divide-y divide-slate-800 border border-slate-800 rounded-lg">
              {(data?.blockedIps || []).map(item => (
                <div key={item.ip} className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="space-y-0.5">
                    <div className="font-mono font-bold text-red-400">{item.ip}</div>
                    <div className="text-slate-400 text-[11px]">
                      {item.reason} · <span className="font-mono">{formatTimeShort(item.blockedAt)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleUnblockIp(item.ip)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold flex items-center gap-1 cursor-pointer self-end sm:self-center whitespace-nowrap shrink-0"
                  >
                    <Unlock className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Gỡ Chặn</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Fullscreen Algorithmic Forensics Modal */}
      {inspectedAlert && (
        <div
          className="fixed inset-0 z-50 w-full h-full bg-slate-950/95 backdrop-blur-md flex flex-col overflow-y-auto p-6 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Phân tích thuật toán cảnh báo bất thường"
        >
          <div className="max-w-5xl w-full mx-auto space-y-6">
            {/* Modal Top Bar */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className={`font-bold ${getSeverityStyle(inspectedAlert.severity).text}`}>
                    {inspectedAlert.severity}
                  </span>
                  <span className="text-slate-500">·</span>
                  <span className="text-purple-300">{inspectedAlert.mitreId} ({inspectedAlert.mitreName})</span>
                  <span className="text-slate-500">·</span>
                  <span className="text-slate-400 tabular-nums">{formatTimeShort(inspectedAlert.timestamp)}</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-display font-bold text-white">
                  {inspectedAlert.title}
                </h2>
                <p className="text-sm text-slate-300">{inspectedAlert.description}</p>
              </div>

              <button
                type="button"
                onClick={() => setInspectedAlert(null)}
                className="p-2 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white cursor-pointer shrink-0"
                title="Đóng cửa sổ phân tích"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mathematical Feature Vector */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                <div className="text-[11px] text-slate-400">Điểm Rủi Ro Tổng Hợp</div>
                <div className={`text-xl font-mono font-bold tabular-nums ${getRiskColorClass(inspectedAlert.riskScore ?? inspectedAlert.confidence)}`}>
                  {inspectedAlert.riskScore ?? inspectedAlert.confidence}/100
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                <div className="text-[11px] text-slate-400">Shannon Entropy (H)</div>
                <div className="text-xl font-mono font-bold text-cyan-300 tabular-nums">
                  {inspectedAlert.metrics?.entropy !== undefined ? `${inspectedAlert.metrics.entropy} H` : "N/A"}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                <div className="text-[11px] text-slate-400">Pearson χ² Uniformity</div>
                <div className="text-xl font-mono font-bold text-purple-300 tabular-nums">
                  {inspectedAlert.metrics?.chiSquareUniformity !== undefined ? `${inspectedAlert.metrics.chiSquareUniformity}%` : "N/A"}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                <div className="text-[11px] text-slate-400">Welford Z-Score</div>
                <div className="text-xl font-mono font-bold text-amber-300 tabular-nums">
                  {inspectedAlert.metrics?.zScore !== undefined ? `${inspectedAlert.metrics.zScore}σ` : "N/A"}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                <div className="text-[11px] text-slate-400">C2 Beacon CV / CMS</div>
                <div className="text-xl font-mono font-bold text-emerald-300 tabular-nums">
                  {inspectedAlert.metrics?.beaconCV !== undefined
                    ? `CV ${inspectedAlert.metrics.beaconCV}`
                    : inspectedAlert.metrics?.cmsEstimate !== undefined
                    ? `CMS ${inspectedAlert.metrics.cmsEstimate}`
                    : "N/A"}
                </div>
              </div>
            </div>

            {/* Algorithm Attribution & Forensics Evidence */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <Binary className="w-4 h-4 text-cyan-400" />
                  Thuật Toán Phát Hiện & Bằng Chứng Kỹ Thuật
                </div>
                <div className="text-xs font-mono text-cyan-300">
                  {inspectedAlert.algorithm || "Multi-Signal Streaming Heuristic"}
                </div>
                <ul className="space-y-1.5 text-xs font-mono text-slate-300">
                  <li>· IP Nguồn: <strong className="text-white">{inspectedAlert.sourceIp}</strong></li>
                  <li>· Cổng / Kênh Đích: <strong className="text-white">{inspectedAlert.targetPort}</strong></li>
                  {inspectedAlert.evidence.map((ev, i) => (
                    <li key={i}>· {ev}</li>
                  ))}
                </ul>
              </div>

              {/* Automated Mitigation Script Generator */}
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <Terminal className="w-4 h-4 text-emerald-400" />
                    Lệnh Ngăn Chặn Tại Nhân Linux (nftables / eBPF)
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyCommand(
                        `nft add rule inet filter input ip saddr ${inspectedAlert.sourceIp} counter drop`
                      )
                    }
                    className="px-2.5 py-1 rounded border border-slate-700 bg-slate-950 hover:bg-slate-800 text-xs text-slate-200 flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Sao chép</span>
                  </button>
                </div>
                <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-300 overflow-x-auto">
{`# Cách ly IP nguồn ở tầng L3/L4 Kernel
nft add rule inet filter input ip saddr ${inspectedAlert.sourceIp} counter drop

# Kiểm tra socket liên quan trên cổng ${inspectedAlert.targetPort}
ss -tanp | grep -E "${inspectedAlert.sourceIp}|:${inspectedAlert.targetPort}"`}
                </pre>
              </div>
            </div>

            {/* Action Footer */}
            <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-slate-800">
              {inspectedAlert.sourceIp !== "127.0.0.1" &&
                inspectedAlert.sourceIp !== "::1" &&
                inspectedAlert.sourceIp !== "Multi-Source" &&
                !(data?.blockedIps || []).some(b => b.ip === inspectedAlert.sourceIp) && (
                  <button
                    type="button"
                    onClick={() => handleBlockIp(inspectedAlert.sourceIp, inspectedAlert.title)}
                    className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Ban className="w-4 h-4" />
                    <span>Chặn IP {inspectedAlert.sourceIp} Ngay</span>
                  </button>
                )}

              <button
                type="button"
                onClick={() => handleAckAlert(inspectedAlert.id)}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Xác Nhận Đã Xử Lý</span>
              </button>

              <button
                type="button"
                onClick={() => setInspectedAlert(null)}
                className="px-4 py-2 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
