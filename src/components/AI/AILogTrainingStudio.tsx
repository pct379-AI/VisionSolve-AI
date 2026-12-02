import React, { useState, useMemo } from "react";
import {
  Brain,
  Upload,
  Sparkles,
  Play,
  ShieldAlert,
  CheckCircle2,
  Trash2,
  RotateCcw,
  ArrowRight,
  Cpu,
  Activity,
  FileCode,
  Zap,
  RefreshCw,
  AlertTriangle,
  Layers,
  Terminal
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";
import { useToast } from "../../context/ToastContext";
import { useActivityLog } from "../../context/ActivityLogContext";
import {
  AnomalyLabel,
  appendTrainingResultToModel,
  evaluateLogsWithTrainedModel,
  removeLearnedRule,
  resetTrainedAIModel,
  useTrainedAIModel
} from "../../utils/aiTrainingStore";

interface AILogTrainingStudioProps {
  onNavigateToScanner?: () => void;
}

const LOG_TRAINING_PRESETS: Array<{
  id: string;
  title: string;
  categoryHint: AnomalyLabel;
  badge: string;
  description: string;
  logs: string;
}> = [
  {
    id: "preset_bruteforce_ssh",
    title: "Brute-Force SSH & Windows Event 4625",
    categoryHint: "BRUTE_FORCE",
    badge: "T1110 · Brute Force",
    description: "Chuỗi log xác thực thất bại tốc độ cao từ công cụ Hydra và quét mật khẩu RDP/SMB.",
    logs: `2026-11-25T17:40:01Z host-dc01 sshd[4821]: Failed password for invalid user admin from 185.220.101.47 port 51234 ssh2 (Hydra/9.5)
2026-11-25T17:40:02Z host-dc01 sshd[4822]: Failed password for root from 185.220.101.47 port 51238 ssh2
2026-11-25T17:40:03Z host-dc01 winlogbeat: EventID=4625 TargetUserName=Administrator LogonType=10 IpAddress=185.220.101.47 Status=0xC000006D SubStatus=0xC000006A
2026-11-25T17:40:04Z host-dc01 winlogbeat: EventID=4625 TargetUserName=svc_backup LogonType=3 IpAddress=185.220.101.47 FailureReason=Unknown user name or bad password
2026-11-25T17:40:06Z host-dc01 auth-guard: ALERT credential_stuffing burst 42 failed attempts in 4.8s from 185.220.101.47`
  },
  {
    id: "preset_ransomware_io",
    title: "Ransomware Mã Hóa & Xóa Shadow Copy",
    categoryHint: "DATA_ENCRYPTION",
    badge: "T1486 · Ransomware",
    description: "Sysmon Event 1 & File I/O ghi nhận lệnh vssadmin xóa bản sao lưu và đổi đuôi .locked.",
    logs: `2026-11-25T17:42:10Z wks-acc04 sysmon: EventID=1 Image=C:\\Windows\\System32\\vssadmin.exe CommandLine="vssadmin.exe delete shadows /all /quiet" ParentImage=C:\\Windows\\Temp\\blackcat_svc.exe
2026-11-25T17:42:11Z wks-acc04 sysmon: EventID=1 Image=C:\\Windows\\System32\\bcdedit.exe CommandLine="bcdedit /set {default} recoveryenabled no"
2026-11-25T17:42:13Z wks-acc04 edr-fs: FileRename C:\\Finance\\BaoCaoQuy4_2026.xlsx -> C:\\Finance\\BaoCaoQuy4_2026.xlsx.locked entropy=7.94
2026-11-25T17:42:14Z wks-acc04 edr-fs: FileCreate C:\\Users\\Accountant\\Desktop\\HOW_TO_DECRYPT_FILES.txt cipher=AES-256-GCM
2026-11-25T17:42:15Z wks-acc04 edr-proc: High entropy write burst (1840 files/sec) detected on SMB share \\\\nas01\\shared`
  },
  {
    id: "preset_c2_powershell",
    title: "PowerShell Fileless & C2 Beaconing",
    categoryHint: "C2_BEACON",
    badge: "T1059.001 · C2",
    description: "ScriptBlock Event 4104 giải mã Base64 kết hợp kết nối C2 qua cổng 4444 / Telegram Bot.",
    logs: `2026-11-25T17:45:02Z wks-dev09 powershell: EventID=4104 ScriptBlockText="powershell.exe -NoP -W Hidden -Enc JABzACAAPQAgAE4AZQB3AC0ATwBiAGoAZQBjAHQAIABOAGUAdAAuAFcAZQBiAEMAbABpAGUAbgB0AA=="
2026-11-25T17:45:04Z wks-dev09 sysmon: EventID=8 SourceImage=powershell.exe TargetImage=svchost.exe CallTrace="VirtualAlloc(0x40 RWX) -> CreateRemoteThread"
2026-11-25T17:45:08Z wks-dev09 sysmon: EventID=3 Image=svchost.exe DestinationIp=194.26.29.112 DestinationPort=4444 Protocol=tcp BeaconInterval=30s
2026-11-25T17:45:12Z wks-dev09 proxy-egress: POST https://api.telegram.org/bot7483920194/sendDocument payload=tdata_dump.zip status=200`
  },
  {
    id: "preset_lsass_cred",
    title: "Trích Xuất Bộ Nhớ LSASS & Event 1102 Wiper",
    categoryHint: "CREDENTIAL_DUMP",
    badge: "T1003.001 · LSASS",
    description: "Truy cập trái phép tiến trình lsass.exe bằng procdump/mimikatz và xóa Security Log.",
    logs: `2026-11-25T17:48:20Z srv-app02 sysmon: EventID=10 SourceImage=C:\\Temp\\procdump64.exe TargetImage=C:\\Windows\\System32\\lsass.exe GrantedAccess=0x1FFFFF
2026-11-25T17:48:22Z srv-app02 edr-mem: sekurlsa::logonpasswords signature matched in lsass_minidump.dmp
2026-11-25T17:48:25Z srv-app02 sysmon: EventID=1 CommandLine="wevtutil.exe cl Security" IntegrityLevel=System
2026-11-25T17:48:26Z srv-app02 security-log: EventID=1102 Audit log was cleared by SubjectUserName=Hacker_svc`
  },
  {
    id: "preset_dns_exfil",
    title: "DNS Tunneling & Trích Xuất Dữ Liệu Ngầm",
    categoryHint: "EXFILTRATION",
    badge: "T1048 · DNS Tunnel",
    description: "Truy vấn DNS subdomain mã hóa Base32 bất thường tuồn dữ liệu ra ngoài firewall.",
    logs: `2026-11-25T17:51:01Z dns-gw01 named: query: MZXW6YTBOI5W243QNFXGO.tunnel-c2.org IN TXT + (192.168.10.45)
2026-11-25T17:51:02Z dns-gw01 named: query: KZXW6ZDPN5XGKZLYMZUXG.tunnel-c2.org IN TXT + (192.168.10.45)
2026-11-25T17:51:03Z dns-gw01 ids-zeek: anomaly=HIGH_ENTROPY_DNS_SUBDOMAIN avg_label_len=48 qps=92 domain=tunnel-c2.org
2026-11-25T17:51:05Z dns-gw01 dlp-sensor: suspected dns_tunnel_agent.py exfiltrating 14.2 MB over UDP/53`
  }
];

const CATEGORY_LABELS: Record<AnomalyLabel, string> = {
  BRUTE_FORCE: "Dò Mật Mã (Brute-Force)",
  DATA_ENCRYPTION: "Mã Hóa Dữ Liệu (Ransomware)",
  C2_BEACON: "Kênh Điều Khiển C2",
  CREDENTIAL_DUMP: "Trích Xuất Thông Tin Xác Thực",
  PORT_SCAN: "Rà Quét Cổng / Lỗ Hổng",
  EXFILTRATION: "Tuồn Dữ Liệu Ngầm",
  LATERAL_MOVEMENT: "Di Chuyển Ngang Hệ Thống",
  BENIGN: "Lưu Lượng Bình Thường (Baseline)"
};

export const AILogTrainingStudio: React.FC<AILogTrainingStudioProps> = ({
  onNavigateToScanner
}) => {
  const { toast } = useToast();
  const { addActivity } = useActivityLog();
  const modelState = useTrainedAIModel();

  const [batchName, setBatchName] = useState<string>(LOG_TRAINING_PRESETS[0].title);
  const [categoryHint, setCategoryHint] = useState<AnomalyLabel>(LOG_TRAINING_PRESETS[0].categoryHint);
  const [rawLogs, setRawLogs] = useState<string>(LOG_TRAINING_PRESETS[0].logs);
  const [analystNotes, setAnalystNotes] = useState<string>(
    "Phân loại chính xác hành vi tấn công, trích xuất từ khóa đặc trưng và ánh xạ MITRE ATT&CK cho Real-time Threat Scanner."
  );

  const [isTraining, setIsTraining] = useState(false);
  const [trainingStage, setTrainingStage] = useState<string>("");
  const [trainingProgress, setTrainingProgress] = useState<number>(0);

  // Validation test state
  const [testLogInput, setTestLogInput] = useState<string>(
    `2026-11-25T18:05:11Z srv-core sshd: Failed password for admin from 185.220.101.47 (Hydra/9.5)
2026-11-25T18:05:14Z wks-01 sysmon: vssadmin.exe delete shadows /all /quiet -> file.docx.locked entropy=7.94`
  );

  const liveTestFindings = useMemo(() => {
    return evaluateLogsWithTrainedModel(testLogInput, modelState.rules);
  }, [testLogInput, modelState.rules]);

  const accuracyChartData = useMemo(() => {
    const basePoint = [{ step: "Khởi tạo", accuracy: modelState.baselineAccuracy }];
    const chronological = [...modelState.sessions].reverse().map((s, idx) => ({
      step: `Đợt ${idx + 1}`,
      accuracy: s.accuracyAfter
    }));
    return [...basePoint, ...chronological];
  }, [modelState.baselineAccuracy, modelState.sessions]);

  const handleLoadPreset = (preset: (typeof LOG_TRAINING_PRESETS)[number]) => {
    setBatchName(preset.title);
    setCategoryHint(preset.categoryHint);
    setRawLogs(preset.logs);
    toast.info("Đã Nạp Tập Log Giả Lập", `Đã điền dữ liệu mẫu "${preset.title}" vào bộ nạp huấn luyện.`);
  };

  const handleUploadLogFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = String(ev.target?.result || "").slice(0, 20000);
      if (content.trim()) {
        setBatchName(`Tệp Log: ${file.name}`);
        setRawLogs(content);
        toast.success("Nạp Tệp Log Thành Công", `Đã tải ${content.split(/\r?\n/).length} dòng từ ${file.name}`);
      }
    };
    reader.readAsText(file);
  };

  const handleTrainModel = async () => {
    const lines = rawLogs
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) {
      toast.error("Thiếu Dữ Liệu Log", "Vui lòng nạp hoặc dán ít nhất 1 dòng log giả lập để huấn luyện AI.");
      return;
    }

    setIsTraining(true);
    setTrainingProgress(18);
    setTrainingStage("Đang chuẩn hóa & tách đặc trưng log (Tokenizing Log Stream)...");

    try {
      const stageTimer1 = setTimeout(() => {
        setTrainingProgress(52);
        setTrainingStage("Đang chạy Gemini AI trích xuất hành vi bất thường & ánh xạ MITRE ATT&CK...");
      }, 350);

      const res = await fetch("/api/ai/train-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          batchName,
          rawLogs,
          categoryHint,
          analystNotes,
          existingRulesCount: modelState.rules.length
        })
      });

      clearTimeout(stageTimer1);
      setTrainingProgress(86);
      setTrainingStage("Đang hiệu chỉnh trọng số & đồng bộ sang Real-time Threat Scanner...");

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Huấn luyện AI thất bại.");
      }

      const updated = appendTrainingResultToModel({
        batchName,
        logLinesCount: lines.length,
        anomaliesFound: data.detectedAnomaliesCount ?? (data.learnedRules?.length || 1),
        accuracyGain: data.accuracyGain ?? 3.2,
        source: data.source === "gemini_ai" ? "gemini_ai" : "cyberlab_heuristic",
        summary: data.summary || "Đã trích xuất và cập nhật các mẫu nhận diện bất thường mới.",
        newRules: Array.isArray(data.learnedRules) ? data.learnedRules : []
      });

      setTrainingProgress(100);
      setTrainingStage(`Hoàn tất! Đã nâng cấp lên ${updated.version} (Độ chính xác: ${updated.currentAccuracy}%)`);

      addActivity({
        type: "ai_interaction",
        category: "ai",
        title: `Huấn Luyện Trợ Lý AI (${updated.version})`,
        description: `Nạp ${lines.length} dòng log "${batchName}", học thêm ${data.learnedRules?.length || 0} quy tắc phân loại mới cho Threat Scanner.`,
        metadata: {
          toolName: "AI Center · Log Training",
          badge: `${updated.currentAccuracy}% ACC`
        }
      });

      toast.success(
        `Huấn Luyện Hoàn Tất (${updated.version})`,
        `AI đã học ${data.learnedRules?.length || 0} quy tắc mới và nâng cấp khả năng phát hiện cho Real-time Threat Scanner.`
      );
    } catch (err: any) {
      toast.error("Lỗi Huấn Luyện AI", err?.message || "Không thể kết nối máy chủ huấn luyện.");
    } finally {
      setTimeout(() => {
        setIsTraining(false);
        setTrainingProgress(0);
      }, 450);
    }
  };

  const handleResetModel = () => {
    resetTrainedAIModel();
    toast.info("Đã Đặt Lại Mô Hình AI", "Toàn bộ quy tắc học bổ sung đã được đưa về trạng thái gốc v1.0.");
  };

  const severityBadgeClass = (sev: string) => {
    const s = sev.toLowerCase();
    if (s === "critical") return "bg-red-500/15 text-red-300 border-red-500/40";
    if (s === "high") return "bg-orange-500/15 text-orange-300 border-orange-500/40";
    if (s === "medium") return "bg-amber-500/15 text-amber-300 border-amber-500/40";
    return "bg-emerald-500/15 text-emerald-300 border-emerald-500/40";
  };

  return (
    <div className="space-y-6">
      {/* Top Status & Readiness Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 sm:p-6 relative overflow-hidden shadow-2xl">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-500/30 text-emerald-400">
              <Brain className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
                  Huấn Luyện Trợ Lý AI Phân Loại Log Bất Thường
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  MODEL {modelState.version}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  SYNC → THREAT SCANNER
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 max-w-3xl leading-relaxed">
                Nạp các tập nhật ký giả lập (Sysmon, SSH Auth, Ransomware I/O, DNS Tunneling) để trợ lý AI trích xuất đặc trưng hành vi, hiệu chỉnh trọng số phân loại và đồng bộ trực tiếp quy tắc phát hiện sang <strong className="text-slate-200">Real-time Threat Scanner</strong>.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onNavigateToScanner && (
              <button
                id="open-scanner-from-training-btn"
                onClick={onNavigateToScanner}
                className="px-3.5 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/40 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Mở Threat Scanner</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            {modelState.rules.length > 0 && (
              <button
                onClick={handleResetModel}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-rose-300 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Đặt lại mô hình về mặc định"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Đặt Lại</span>
              </button>
            )}
          </div>
        </div>

        {/* 4 Model Telemetry KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5 pt-4 border-t border-slate-800">
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Độ Chính Xác Phân Loại</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-black font-mono text-emerald-400 tabular-nums">
                {modelState.currentAccuracy}%
              </span>
              {modelState.sensitivityBoost > 0 && (
                <span className="text-[11px] font-mono text-cyan-400">
                  (+{modelState.sensitivityBoost}%)
                </span>
              )}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Quy Tắc Đã Học</span>
            <div className="text-xl font-black font-mono text-cyan-400 mt-1 tabular-nums">
              {modelState.rules.length}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Dòng Log Đã Nạp</span>
            <div className="text-xl font-black font-mono text-amber-400 mt-1 tabular-nums">
              {modelState.trainedSamplesCount.toLocaleString("vi-VN")}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400 block">Số Đợt Huấn Luyện</span>
            <div className="text-xl font-black font-mono text-purple-400 mt-1 tabular-nums">
              {modelState.sessions.length}
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Log Dataset Loader (Left 7 cols) & Accuracy Progression + Live Validation (Right 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Log Ingest & Training Controls */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileCode className="w-4 h-4 text-emerald-400" />
              <span>1. Nạp Tập Dữ Liệu Log Giả Lập (Simulated Training Batch)</span>
            </h3>

            <label
              htmlFor="ai-training-log-upload"
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Upload className="w-3.5 h-3.5 text-cyan-400" />
              <span>Tải File .log / .txt</span>
              <input
                id="ai-training-log-upload"
                type="file"
                accept=".log,.txt,.json,.csv"
                className="hidden"
                onChange={handleUploadLogFile}
              />
            </label>
          </div>

          {/* Preset Quick Buttons */}
          <div className="space-y-2">
            <span className="text-[11px] font-mono uppercase text-slate-400 block">
              Bộ Mẫu Log Giả Lập Chuẩn SOC:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {LOG_TRAINING_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handleLoadPreset(preset)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    batchName === preset.title
                      ? "bg-emerald-950/30 border-emerald-500/50 text-white"
                      : "bg-slate-950/70 border-slate-800 hover:border-slate-700 text-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-xs font-bold truncate">{preset.title}</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300 shrink-0">
                      {preset.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">{preset.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Metadata Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Tên Đợt Huấn Luyện (Batch Label):
              </label>
              <input
                type="text"
                value={batchName}
                onChange={(e) => setBatchName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Nhóm Hành Vi Trọng Tâm:
              </label>
              <select
                value={categoryHint}
                onChange={(e) => setCategoryHint(e.target.value as AnomalyLabel)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Raw Logs Input */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-300">
                Dữ Liệu Log Giả Lập Đầu Vào (Sysmon / Auth / Proxy / EDR):
              </label>
              <span className="text-[11px] font-mono text-slate-400">
                {rawLogs.split(/\r?\n/).filter((l) => l.trim()).length} dòng log
              </span>
            </div>
            <textarea
              id="ai-training-logs-input"
              rows={8}
              value={rawLogs}
              onChange={(e) => setRawLogs(e.target.value)}
              placeholder="Dán các dòng log bất thường giả lập để AI học cách phân loại..."
              className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-emerald-200 focus:outline-none focus:border-emerald-500 leading-relaxed resize-y"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">
              Ghi Chú Chuyên Gia (Supervisor Feedback):
            </label>
            <input
              type="text"
              value={analystNotes}
              onChange={(e) => setAnalystNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Progress Bar while Training */}
          {isTraining && (
            <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-emerald-300 font-semibold flex items-center gap-1.5">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  {trainingStage}
                </span>
                <span className="font-mono font-bold text-emerald-400">{trainingProgress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-300"
                  style={{ width: `${trainingProgress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              <span>Quy tắc trích xuất sẽ kích hoạt ngay lập tức trong Real-time Threat Scanner</span>
            </span>

            <button
              id="start-ai-log-training-btn"
              onClick={handleTrainModel}
              disabled={isTraining}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-950/50 transition-all cursor-pointer disabled:opacity-50"
            >
              {isTraining ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Đang Huấn Luyện AI...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Huấn Luyện Trợ Lý AI Ngay</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right: Accuracy Chart + Before/After Sandbox Verification */}
        <div className="lg:col-span-5 space-y-6">
          {/* Accuracy Chart */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span>Đường Cong Học Tập (Accuracy Progression)</span>
              </h3>
              <span className="text-xs font-mono font-bold text-emerald-400">
                {modelState.currentAccuracy}%
              </span>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={accuracyChartData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="aiAccFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="step" stroke="#64748b" tick={{ fontSize: 10 }} />
                  <YAxis domain={[70, 100]} stroke="#64748b" tick={{ fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderColor: "#334155",
                      borderRadius: "8px",
                      fontSize: "12px",
                      color: "#f8fafc"
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="accuracy"
                    name="Độ chính xác (%)"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#aiAccFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Live Validation Box */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Kiểm Thử Phân Loại Log Sau Huấn Luyện</span>
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                {liveTestFindings.length} khớp quy tắc
              </span>
            </div>

            <textarea
              rows={4}
              value={testLogInput}
              onChange={(e) => setTestLogInput(e.target.value)}
              className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
              placeholder="Nhập dòng log bất kỳ để kiểm chứng khả năng phân loại của mô hình vừa học..."
            />

            {modelState.rules.length === 0 ? (
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-400 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Chưa có quy tắc tùy chỉnh. Hãy nhấn "Huấn Luyện Trợ Lý AI Ngay" để kích hoạt bộ phân loại tăng cường.</span>
              </div>
            ) : liveTestFindings.length === 0 ? (
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-400">
                Chưa phát hiện dấu hiệu trùng khớp với {modelState.rules.length} quy tắc đã học trên đoạn log thử nghiệm này.
              </div>
            ) : (
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {liveTestFindings.map((f) => (
                  <div key={f.ruleId} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-white truncate">{f.ruleName}</span>
                      <span className={`px-1.5 py-0.5 rounded border text-[10px] font-mono font-bold ${severityBadgeClass(f.severity)}`}>
                        {f.severity} · {f.confidence}%
                      </span>
                    </div>
                    <div className="text-[10px] font-mono text-cyan-400">
                      {f.mitreId} · Patterns: {f.matchedPatterns.join(", ")}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Learned Detection Rules Knowledge Base */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-purple-400" />
            <span>Kho Tri Thức & Quy Tắc Đã Học Đồng Bộ Sang Real-time Threat Scanner</span>
          </h3>
          <span className="text-xs font-mono text-slate-400">
            {modelState.rules.length} quy tắc đang hoạt động
          </span>
        </div>

        {modelState.rules.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400 space-y-2">
            <Terminal className="w-8 h-8 mx-auto text-slate-600" />
            <p>Chưa có quy tắc hành vi nào được huấn luyện. Hãy chọn một tập log mẫu ở trên và nhấn nút Huấn Luyện.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {modelState.rules.map((rule) => (
              <div
                key={rule.id}
                className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-emerald-500/40 transition-all space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-1.5 py-0.5 rounded border text-[10px] font-mono font-bold ${severityBadgeClass(rule.severity)}`}>
                        {rule.severity}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30 font-mono text-[10px]">
                        {rule.mitreId}
                      </span>
                      <span className="text-[10px] font-mono text-emerald-400 font-bold">
                        {rule.confidence}% conf
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white mt-1.5">{rule.name}</h4>
                  </div>

                  <button
                    onClick={() => removeLearnedRule(rule.id)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    title="Xóa quy tắc này"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">{rule.description}</p>

                <div className="flex flex-wrap gap-1 pt-1">
                  {rule.patterns.map((p, idx) => (
                    <span
                      key={idx}
                      className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-300 font-mono text-[10px]"
                    >
                      {p}
                    </span>
                  ))}
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                  <span>Nguồn: {rule.sourceBatchName}</span>
                  <span className="text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Active in Scanner
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
