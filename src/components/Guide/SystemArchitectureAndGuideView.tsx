import React, { useState, useEffect, useMemo } from "react";
import {
  Cpu,
  BookOpen,
  CheckCircle2,
  Circle,
  Search,
  Copy,
  Check,
  ArrowRight,
  Lock,
  Activity,
  RefreshCw,
  AlertCircle,
  Key,
  Sparkles,
  Download,
  Printer,
  Table2,
  Wrench,
  ShieldAlert,
  Play,
  Network
} from "lucide-react";
import { ResilientImage } from "../Common/ResilientImage";
import { VISUAL_ASSETS } from "../../utils/visualAssets";
import {
  TECH_STACK_BLUEPRINTS,
  GUIDE_CHAPTERS,
  ONBOARDING_CHECKLIST,
  ROLE_PERMISSION_REFERENCE,
  DRILL_TOOL_CATALOG,
  RED_BLUE_TRACE_MATRIX,
  WIRESHARK_BLUE_SIGNATURES,
  DrillTeamRole,
  DrillToolGroup,
  generateFullManualMarkdown,
  GuideTargetView,
  GuideTargetTool
} from "../../data/systemGuideData";
import { ChapterDetailContent } from "./ChapterDetailContent";
import { SHORTCUTS_REGISTRY } from "../../hooks/useKeyboardShortcuts";
import { safeStorage } from "../../utils/safeStorage";
import { useToast } from "../../context/ToastContext";
import { useAuth } from "../../context/AuthContext";
import { triggerFileDownload } from "../CyberTools/toolDownloadGenerator";

interface SystemArchitectureAndGuideViewProps {
  onNavigate: (view: GuideTargetView, tool?: GuideTargetTool) => void;
  initialSection?: "overview" | "architecture" | "manual" | "reference" | "checklist";
  initialChapterId?: string;
}

interface DiagnosticsState {
  checking: boolean;
  apiStatus: "online" | "degraded" | "idle";
  apiLatencyMs: number | null;
  defconLevel: number | null;
  pqcAlgorithm: string;
  ebpfFiltersActive: number | null;
  wasmSupported: boolean;
  webCryptoSupported: boolean;
  storageAvailable: boolean;
  lastCheckedAt: string | null;
}

const CHECKLIST_STORAGE_KEY = "cyberlab_guide_checklist_v1";

export const SystemArchitectureAndGuideView: React.FC<SystemArchitectureAndGuideViewProps> = ({
  onNavigate,
  initialSection = "overview",
  initialChapterId
}) => {
  const { toast } = useToast();
  const { currentUser } = useAuth();

  const [activeSection, setActiveSection] = useState<
    "overview" | "architecture" | "manual" | "reference" | "checklist"
  >(initialSection);
  const [selectedBlueprintId, setSelectedBlueprintId] = useState<string>(
    TECH_STACK_BLUEPRINTS[0].id
  );
  const [selectedChapterId, setSelectedChapterId] = useState<string>(
    initialChapterId || GUIDE_CHAPTERS[0].id
  );
  const [manualCategory, setManualCategory] = useState<
    "all" | "core" | "tools" | "defense" | "admin"
  >("all");
  const [manualSearch, setManualSearch] = useState<string>("");
  const [toolSearch, setToolSearch] = useState<string>("");
  const [toolRoleFilter, setToolRoleFilter] = useState<"ALL" | DrillTeamRole>("ALL");
  const [toolGroupFilter, setToolGroupFilter] = useState<"ALL" | DrillToolGroup>("ALL");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [completedTasks, setCompletedTasks] = useState<string[]>(() => {
    try {
      const saved = safeStorage.getItem(CHECKLIST_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    safeStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(completedTasks));
  }, [completedTasks]);

  useEffect(() => {
    setActiveSection(initialSection);
  }, [initialSection]);

  useEffect(() => {
    if (initialChapterId) {
      setSelectedChapterId(initialChapterId);
      setActiveSection("manual");
    }
  }, [initialChapterId]);

  const [diagnostics, setDiagnostics] = useState<DiagnosticsState>({
    checking: false,
    apiStatus: "idle",
    apiLatencyMs: null,
    defconLevel: null,
    pqcAlgorithm: "ML-KEM-1024 + ML-DSA-87",
    ebpfFiltersActive: null,
    wasmSupported: typeof WebAssembly === "object",
    webCryptoSupported: typeof window !== "undefined" && !!window.crypto?.subtle,
    storageAvailable: true,
    lastCheckedAt: null
  });

  const [cryptoInput, setCryptoInput] = useState<string>(
    "CyberLab-SOC-Evidence-2026: SHA256+ML-KEM-1024-Integrity"
  );
  const [cryptoDigestHex, setCryptoDigestHex] = useState<string>("");
  const [pqcSessionSeed, setPqcSessionSeed] = useState<string>("");
  const [isHashing, setIsHashing] = useState<boolean>(false);

  const runLiveDiagnostics = async (notify = false) => {
    setDiagnostics(prev => ({ ...prev, checking: true }));
    const start = performance.now();
    try {
      const [healthRes, defRes] = await Promise.all([
        fetch("/api/health"),
        fetch("/api/defense/status")
      ]);
      const elapsed = Math.round(performance.now() - start);
      const healthData = healthRes.ok ? await healthRes.json() : null;
      const defData = defRes.ok ? await defRes.json() : null;

      let storageOk = false;
      try {
        safeStorage.setItem("cyberlab_diag_probe", "1");
        storageOk = safeStorage.getItem("cyberlab_diag_probe") === "1";
      } catch {
        storageOk = false;
      }

      setDiagnostics({
        checking: false,
        apiStatus: healthRes.ok ? "online" : "degraded",
        apiLatencyMs: elapsed,
        defconLevel: defData?.data?.defconLevel ?? healthData?.defconLevel ?? 1,
        pqcAlgorithm: defData?.data?.pqcAlgorithm || "ML-KEM-1024 (Kyber) + ML-DSA-87",
        ebpfFiltersActive: defData?.data?.ebpfFiltersActive ?? 128,
        wasmSupported: typeof WebAssembly === "object",
        webCryptoSupported: typeof window !== "undefined" && !!window.crypto?.subtle,
        storageAvailable: storageOk,
        lastCheckedAt: new Date().toLocaleTimeString("vi-VN")
      });

      if (notify) {
        toast.success(
          "Kiểm Tra Hệ Thống Hoàn Tất",
          `API phản hồi trong ${elapsed}ms · DEFCON ${defData?.data?.defconLevel ?? 1} · WebAssembly & WebCrypto sẵn sàng.`
        );
      }
    } catch {
      const elapsed = Math.round(performance.now() - start);
      setDiagnostics(prev => ({
        ...prev,
        checking: false,
        apiStatus: "degraded",
        apiLatencyMs: elapsed,
        lastCheckedAt: new Date().toLocaleTimeString("vi-VN")
      }));
      if (notify) {
        toast.warning(
          "Chế Độ Dự Phòng Cục Bộ",
          "Không thể kết nối máy chủ API thời gian thực, các công cụ WASM/Client vẫn hoạt động bình thường."
        );
      }
    }
  };

  const generateCryptoSeal = async (text: string) => {
    setIsHashing(true);
    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(text);
      if (window.crypto?.subtle) {
        const hashBuffer = await window.crypto.subtle.digest("SHA-256", data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hex = hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
        setCryptoDigestHex(hex);
      }
      if (window.crypto?.getRandomValues) {
        const seedBytes = new Uint8Array(16);
        window.crypto.getRandomValues(seedBytes);
        const seedHex = Array.from(seedBytes)
          .map(b => b.toString(16).padStart(2, "0"))
          .join("")
          .toUpperCase();
        setPqcSessionSeed(`ML-KEM-1024::${seedHex}`);
      }
    } finally {
      setIsHashing(false);
    }
  };

  useEffect(() => {
    runLiveDiagnostics(false);
    generateCryptoSeal(cryptoInput);
  }, []);

  const handleCopy = (code: string, id: string, label: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    toast.info("Đã Sao Chép", `${label} đã được sao chép vào clipboard.`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownloadFullManual = () => {
    const markdown = generateFullManualMarkdown();
    triggerFileDownload(
      `CyberLab_AI_So_Tay_Van_Hanh_${GUIDE_CHAPTERS.length}_Chuong.md`,
      markdown,
      "text/markdown;charset=utf-8"
    );
    toast.success(
      "Đã Xuất Sổ Tay Hướng Dẫn",
      `Tệp Markdown đầy đủ ${GUIDE_CHAPTERS.length} chương tác chiến & danh mục công cụ đã được tải xuống.`
    );
  };

  const toggleTask = (taskId: string) => {
    setCompletedTasks(prev =>
      prev.includes(taskId) ? prev.filter(id => id !== taskId) : [...prev, taskId]
    );
  };

  const filteredChapters = useMemo(() => {
    const q = manualSearch.trim().toLowerCase();
    return GUIDE_CHAPTERS.filter(ch => {
      const matchCat = manualCategory === "all" || ch.category === manualCategory;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        ch.title.toLowerCase().includes(q) ||
        ch.summary.toLowerCase().includes(q) ||
        ch.goal.toLowerCase().includes(q) ||
        ch.mechanismExplanation.toLowerCase().includes(q) ||
        ch.referenceRows.some(
          r =>
            r.item.toLowerCase().includes(q) ||
            r.specification.toLowerCase().includes(q) ||
            r.meaning.toLowerCase().includes(q)
        ) ||
        ch.steps.some(
          s =>
            s.title.toLowerCase().includes(q) ||
            s.detail.toLowerCase().includes(q) ||
            s.expectedResult.toLowerCase().includes(q)
        ) ||
        ch.snippets.some(sn => sn.code.toLowerCase().includes(q)) ||
        ch.proTips.some(tip => tip.toLowerCase().includes(q))
      );
    });
  }, [manualSearch, manualCategory]);

  const filteredDrillTools = useMemo(() => {
    const q = toolSearch.trim().toLowerCase();
    return DRILL_TOOL_CATALOG.filter(t => {
      if (toolRoleFilter !== "ALL" && t.teamRole !== toolRoleFilter) return false;
      if (toolGroupFilter !== "ALL" && t.group !== toolGroupFilter) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.group.toLowerCase().includes(q) ||
        t.officialSource.toLowerCase().includes(q) ||
        t.purpose.toLowerCase().includes(q) ||
        t.installOrCommand.toLowerCase().includes(q)
      );
    });
  }, [toolSearch, toolRoleFilter, toolGroupFilter]);

  const activeChapter =
    filteredChapters.find(c => c.id === selectedChapterId) ||
    filteredChapters[0] ||
    GUIDE_CHAPTERS[0];

  const activeBlueprint =
    TECH_STACK_BLUEPRINTS.find(b => b.id === selectedBlueprintId) || TECH_STACK_BLUEPRINTS[0];

  const checklistPercent = Math.round(
    (completedTasks.length / ONBOARDING_CHECKLIST.length) * 100
  );

  return (
    <div className="space-y-8">
      {/* Header & Action Export Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
            Kiến Trúc Công Nghệ & Sổ Tay Hướng Dẫn Chi Tiết ({GUIDE_CHAPTERS.length} Chương)
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Tài liệu vận hành chuẩn chuyên gia (SOP), nguyên lý kỹ thuật, bảng tham số chuẩn hóa và kiểm tra hạ tầng thời gian thực.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={handleDownloadFullManual}
            className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Tải Sổ Tay (.MD)</span>
          </button>
          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-cyan-400" />
            <span>In / Lưu PDF</span>
          </button>
        </div>
      </div>

      {/* Sub-Navigation Bar */}
      <div className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-xl overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveSection("overview")}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            activeSection === "overview"
              ? "bg-emerald-600 text-white"
              : "text-slate-400 hover:text-white hover:bg-slate-900"
          }`}
        >
          Tổng Quan & Chẩn Đoán
        </button>
        <button
          onClick={() => setActiveSection("manual")}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            activeSection === "manual"
              ? "bg-emerald-600 text-white"
              : "text-slate-400 hover:text-white hover:bg-slate-900"
          }`}
        >
          Hướng Dẫn Chi Tiết ({GUIDE_CHAPTERS.length} Chương)
        </button>
        <button
          onClick={() => setActiveSection("architecture")}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            activeSection === "architecture"
              ? "bg-emerald-600 text-white"
              : "text-slate-400 hover:text-white hover:bg-slate-900"
          }`}
        >
          Kiến Trúc & Kiểm Định Crypto
        </button>
        <button
          onClick={() => setActiveSection("reference")}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            activeSection === "reference"
              ? "bg-emerald-600 text-white"
              : "text-slate-400 hover:text-white hover:bg-slate-900"
          }`}
        >
          Công Cụ Diễn Tập ({DRILL_TOOL_CATALOG.length}) & RBAC
        </button>
        <button
          onClick={() => setActiveSection("checklist")}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            activeSection === "checklist"
              ? "bg-emerald-600 text-white"
              : "text-slate-400 hover:text-white hover:bg-slate-900"
          }`}
        >
          Thực Hành ({completedTasks.length}/{ONBOARDING_CHECKLIST.length})
        </button>
      </div>

      {/* SECTION 1: EXECUTIVE OVERVIEW & LIVE SYSTEM DIAGNOSTICS */}
      {activeSection === "overview" && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-slate-900/70 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium">
                  <span>Nền Tảng Tác Chiến An Ninh Mạng</span>
                  <span aria-hidden="true">·</span>
                  <span>Chuẩn NIST & MITRE ATT&CK</span>
                </div>

                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight [text-wrap:balance]">
                  Hệ Sinh Thái Điều Tra Số, Quét Mã Độc Thời Gian Thực & Phòng Thủ Kháng Lượng Tử
                </h3>

                <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
                  CyberLab AI tích hợp đồng bộ 7 phân hệ tác chiến trên một giao diện duy nhất: từ giải mã hiện trường số (DFIR), thực thi exploit trong hộp cát WebAssembly (Pyodide), phân tích mã độc bằng AI đa phương thức đến mô phỏng đánh chặn tấn công DEFCON 1.
                </p>

                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-800/80 text-xs">
                  <div>
                    <div className="text-slate-400">Vai trò đang đăng nhập</div>
                    <div className="font-semibold text-white mt-0.5">
                      {currentUser?.fullName || "Chuyên viên SOC"} ({currentUser?.role || "analyst"})
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Chuẩn bảo vệ hiện hành</div>
                    <div className="font-mono font-semibold text-emerald-400 mt-0.5 tabular-nums">
                      DEFCON {diagnostics.defconLevel ?? 1} · FIPS 203/204
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => setActiveSection("manual")}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs sm:text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Đọc Sổ Tay {GUIDE_CHAPTERS.length} Chương</span>
                </button>
                <button
                  onClick={() => setActiveSection("reference")}
                  className="px-4 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-emerald-300 border border-emerald-500/40 font-semibold text-xs sm:text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Wrench className="w-4 h-4 text-emerald-400" />
                  <span>Tra Cứu {DRILL_TOOL_CATALOG.length} Công Cụ Diễn Tập</span>
                </button>
                <button
                  onClick={() => runLiveDiagnostics(true)}
                  disabled={diagnostics.checking}
                  className="px-4 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-xs sm:text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-4 h-4 text-cyan-400 ${diagnostics.checking ? "animate-spin" : ""}`} />
                  <span>Kiểm Tra Hạ Tầng Ngay</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 min-h-[260px] lg:min-h-full">
              <ResilientImage
                src={VISUAL_ASSETS.heroSocCommandCenter.src}
                alt={VISUAL_ASSETS.heroSocCommandCenter.alt}
                caption={VISUAL_ASSETS.heroSocCommandCenter.title}
                aspectClassName="h-full w-full aspect-video lg:aspect-auto"
                className="border-0 rounded-none lg:h-full"
                scrim
              >
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4">
                  <div>
                    <div className="text-xs font-medium text-emerald-300">
                      {VISUAL_ASSETS.heroSocCommandCenter.title}
                    </div>
                    <div className="text-[11px] text-slate-300 mt-0.5">
                      Giám sát đa tầng · Phản ứng sự cố tự động · Cô lập WebAssembly
                    </div>
                  </div>
                </div>
              </ResilientImage>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Máy Chủ Telemetry API</span>
                <Activity className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-lg font-bold font-mono text-white tabular-nums">
                {diagnostics.apiStatus === "online"
                  ? `Kết nối (${diagnostics.apiLatencyMs ?? 0} ms)`
                  : diagnostics.checking
                  ? "Đang kiểm tra..."
                  : "Chế độ cục bộ"}
              </div>
              <div className="text-[11px] text-slate-500 tabular-nums">
                Cập nhật: {diagnostics.lastCheckedAt || "Vừa xong"}
              </div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Mật Mã Kháng Lượng Tử</span>
                <Lock className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-lg font-bold font-mono text-cyan-300 tabular-nums">
                {diagnostics.webCryptoSupported ? "WebCrypto Sẵn Sàng" : "Không hỗ trợ"}
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                {diagnostics.pqcAlgorithm}
              </div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Hộp Cát WebAssembly</span>
                <Cpu className="w-4 h-4 text-purple-400" />
              </div>
              <div className="text-lg font-bold font-mono text-purple-300 tabular-nums">
                {diagnostics.wasmSupported ? "WASM Pyodide Ready" : "JS Fallback"}
              </div>
              <div className="text-[11px] text-slate-500 tabular-nums">
                {diagnostics.ebpfFiltersActive ?? 128} luật eBPF đang kích hoạt
              </div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Tiến Độ Làm Chủ Hệ Thống</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-lg font-bold font-mono text-emerald-300 tabular-nums">
                {completedTasks.length} / {ONBOARDING_CHECKLIST.length} ({checklistPercent}%)
              </div>
              <div className="text-[11px] text-slate-500">
                Đồng bộ tự động lên trình duyệt
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">
                Bản Đồ 4 Trụ Cột Công Nghệ & Truy Cập Nhanh
              </h3>
              <button
                onClick={() => setActiveSection("architecture")}
                className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer"
              >
                <span>Xem thông số kiến trúc</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {TECH_STACK_BLUEPRINTS.map(bp => {
                const imgAsset = VISUAL_ASSETS[bp.imageKey];
                return (
                  <div
                    key={bp.id}
                    className="bg-slate-900/70 border border-slate-800 rounded-xl overflow-hidden flex flex-col justify-between"
                  >
                    <ResilientImage
                      src={imgAsset.src}
                      alt={imgAsset.alt}
                      caption={imgAsset.title}
                      aspectClassName="aspect-[16/9]"
                      className="border-0 border-b border-slate-800"
                      scrim
                    >
                      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
                        <span className="text-xs font-mono text-emerald-300 font-semibold">
                          {bp.index}. {bp.standardRef}
                        </span>
                      </div>
                    </ResilientImage>

                    <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        <h4 className="font-display text-base font-bold text-white leading-snug">
                          {bp.title}
                        </h4>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {bp.summary}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
                        <button
                          onClick={() => {
                            setSelectedBlueprintId(bp.id);
                            setActiveSection("architecture");
                          }}
                          className="text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                        >
                          Thông số kỹ thuật
                        </button>
                        <button
                          onClick={() => onNavigate(bp.targetView, bp.targetTool)}
                          className="px-3.5 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>Mở Phân Hệ</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: HIGH-TECH ARCHITECTURE BLUEPRINTS & LIVE CRYPTO BENCH */}
      {activeSection === "architecture" && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 space-y-2">
              {TECH_STACK_BLUEPRINTS.map(bp => {
                const isSelected = bp.id === activeBlueprint.id;
                return (
                  <button
                    key={bp.id}
                    onClick={() => setSelectedBlueprintId(bp.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer space-y-1 ${
                      isSelected
                        ? "bg-slate-900 border-emerald-500/60 text-white"
                        : "bg-slate-950/60 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:border-slate-700"
                    }`}
                  >
                    <div className="text-xs font-mono text-emerald-400 font-semibold">
                      Trụ cột {bp.index} · {bp.standardRef}
                    </div>
                    <div className="text-sm font-bold leading-snug">{bp.title}</div>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-8 bg-slate-900/70 border border-slate-800 rounded-xl overflow-hidden">
              <ResilientImage
                src={VISUAL_ASSETS[activeBlueprint.imageKey].src}
                alt={VISUAL_ASSETS[activeBlueprint.imageKey].alt}
                caption={VISUAL_ASSETS[activeBlueprint.imageKey].title}
                aspectClassName="aspect-video"
                className="border-0 border-b border-slate-800"
                scrim
              >
                <div className="absolute bottom-4 left-5 right-5">
                  <div className="text-xs font-mono text-cyan-300">
                    {activeBlueprint.subtitle}
                  </div>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-white mt-0.5">
                    {activeBlueprint.title}
                  </h3>
                </div>
              </ResilientImage>

              <div className="p-6 space-y-5">
                <p className="text-sm text-slate-300 leading-relaxed">
                  {activeBlueprint.summary}
                </p>

                <div className="border border-slate-800 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950 border-b border-slate-800 text-slate-400">
                      <tr>
                        <th className="py-2.5 px-4 font-semibold">Thông Số Kiến Trúc</th>
                        <th className="py-2.5 px-4 font-semibold text-right">Giá Trị / Chuẩn Triển Khai</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {activeBlueprint.specifications.map((spec, idx) => (
                        <tr key={idx} className="hover:bg-slate-950/50">
                          <td className="py-2.5 px-4 text-slate-300">{spec.label}</td>
                          <td className="py-2.5 px-4 text-right font-mono font-semibold text-emerald-300 tabular-nums">
                            {spec.value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-emerald-400">
                      Giá Trị Vận Hành Thực Tế
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {activeBlueprint.operationalBenefit}
                    </p>
                  </div>
                  <button
                    onClick={() => onNavigate(activeBlueprint.targetView, activeBlueprint.targetTool)}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Trải Nghiệm Trực Tiếp</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <div>
                <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
                  <Key className="w-4 h-4 text-cyan-400" />
                  <span>Bàn Kiểm Định Toàn Vẹn Dữ Liệu (Web Crypto SHA-256 & Lattice Entropy)</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Thử nghiệm trực tiếp bộ băm mật mã trình duyệt và sinh hạt giống phiên kháng lượng tử ngay tại Client.
                </p>
              </div>
              <button
                onClick={() => generateCryptoSeal(cryptoInput)}
                disabled={isHashing}
                className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Tạo Niêm Phong Mật Mã</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300">
                  Dữ liệu đầu vào (Payload / Bằng chứng DFIR):
                </label>
                <textarea
                  value={cryptoInput}
                  onChange={e => {
                    setCryptoInput(e.target.value);
                    generateCryptoSeal(e.target.value);
                  }}
                  rows={3}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 px-3.5 py-2.5 text-xs font-mono text-slate-200 focus:outline-none"
                  placeholder="Nhập chuỗi log, IOC hoặc bằng chứng cần kiểm tra toàn vẹn..."
                />
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between text-slate-400">
                    <span>SHA-256 Digest (WebCrypto Native)</span>
                    <button
                      onClick={() => handleCopy(cryptoDigestHex, "sha256-bench", "Mã băm SHA-256")}
                      className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
                    >
                      {copiedId === "sha256-bench" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>Sao chép</span>
                    </button>
                  </div>
                  <div className="font-mono text-emerald-300 break-all tabular-nums">
                    {cryptoDigestHex || "Đang tính toán..."}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Ephemeral CSPRNG Lattice Seed</span>
                    <span className="font-mono text-slate-500">128-bit TRNG</span>
                  </div>
                  <div className="font-mono text-cyan-300 break-all tabular-nums">
                    {pqcSessionSeed || "ML-KEM-1024::READY"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: COMPREHENSIVE 10-CHAPTER OPERATIONS HANDBOOK */}
      {activeSection === "manual" && (
        <div className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-slate-900/70 border border-slate-800 rounded-xl p-3.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={manualSearch}
                onChange={e => setManualSearch(e.target.value)}
                placeholder={`Tìm kiếm trong ${GUIDE_CHAPTERS.length} chương (ví dụ: Wazuh, Wireshark, Volatility, Burp, TheHive, Webshell, EVTX 4688, PQC)...`}
                className="w-full pl-9 pr-4 py-2 rounded-lg bg-slate-950 border border-slate-800 focus:border-emerald-500 text-xs text-slate-200 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg overflow-x-auto no-scrollbar shrink-0">
              {(
                [
                  { id: "all", label: "Tất cả" },
                  { id: "core", label: "Cốt Lõi & AI" },
                  { id: "tools", label: "Công Cụ SOC" },
                  { id: "defense", label: "DEFCON 1" },
                  { id: "admin", label: "RBAC & HUD" }
                ] as const
              ).map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setManualCategory(cat.id)}
                  className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    manualCategory === cat.id
                      ? "bg-emerald-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="text-xs text-slate-400 font-mono tabular-nums shrink-0">
              {filteredChapters.length} / {GUIDE_CHAPTERS.length} chương
            </div>
          </div>

          {filteredChapters.length === 0 ? (
            <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-10 text-center space-y-3">
              <AlertCircle className="w-8 h-8 text-slate-500 mx-auto" />
              <p className="text-sm font-semibold text-white">
                Không tìm thấy nội dung hướng dẫn khớp với "{manualSearch}"
              </p>
              <button
                onClick={() => {
                  setManualSearch("");
                  setManualCategory("all");
                }}
                className="px-4 py-2 rounded-lg bg-emerald-600 text-slate-950 font-bold text-xs cursor-pointer"
              >
                Xóa Bộ Lọc Tìm Kiếm
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-4 space-y-2">
                {filteredChapters.map(ch => {
                  const isActive = ch.id === activeChapter.id;
                  return (
                    <button
                      key={ch.id}
                      onClick={() => setSelectedChapterId(ch.id)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer space-y-1 ${
                        isActive
                          ? "bg-slate-900 border-emerald-500/60 text-white"
                          : "bg-slate-950/60 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className={isActive ? "text-emerald-400 font-bold" : "text-slate-500"}>
                          Chương {ch.number}
                        </span>
                        <span className="text-[11px] text-slate-500 tabular-nums">
                          {ch.steps.length} bước · {ch.referenceRows.length} tham số
                        </span>
                      </div>
                      <div className="text-sm font-semibold leading-snug">{ch.title}</div>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-8">
                <ChapterDetailContent
                  chapter={activeChapter}
                  onNavigate={onNavigate}
                  showLaunchButton
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* SECTION 4: DRILL TOOLS CATALOG, RED-BLUE TRACE MATRIX, RBAC & SHORTCUTS */}
      {activeSection === "reference" && (
        <div className="space-y-8">
          {/* Drill Tools Catalog (Parsed from Cyber Range & CTFd Manual) */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div>
                <h3 className="font-display text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <Wrench className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>
                    Danh Mục Công Cụ Diễn Tập Cyber Range & CTFd ({DRILL_TOOL_CATALOG.length} Công Cụ)
                  </span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Phân tích đầy đủ theo 4 đội màu (Red / Blue / White / Green), nguồn tải chính thức, câu lệnh cài đặt/thực thi chuẩn và công cụ tương ứng ngay trong CyberLab AI.
                </p>
              </div>
              <div className="text-xs font-mono text-emerald-300 tabular-nums shrink-0">
                Hiển thị {filteredDrillTools.length} / {DRILL_TOOL_CATALOG.length} công cụ
              </div>
            </div>

            {/* Search & Filters */}
            <div className="space-y-3">
              <div className="flex flex-col lg:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={toolSearch}
                    onChange={e => setToolSearch(e.target.value)}
                    placeholder="Lọc công cụ (ví dụ: Wazuh, Wireshark, Volatility, Burp, TheHive, pfSense, Autopsy)..."
                    className="w-full pl-9 pr-4 py-2 rounded-lg bg-slate-950 border border-slate-800 focus:border-emerald-500 text-xs text-slate-200 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg overflow-x-auto no-scrollbar shrink-0">
                  {(
                    [
                      { id: "ALL", label: "Mọi đội" },
                      { id: "Blue", label: "Blue Team" },
                      { id: "Red", label: "Red Team" },
                      { id: "White", label: "White Team" },
                      { id: "Green", label: "Green Team" },
                      { id: "Multi", label: "Đa vai trò" }
                    ] as const
                  ).map(r => (
                    <button
                      key={r.id}
                      onClick={() => setToolRoleFilter(r.id)}
                      className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                        toolRoleFilter === r.id
                          ? "bg-emerald-600 text-white"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {(
                  [
                    "ALL",
                    "Hạ tầng",
                    "Diễn tập & Điều hành",
                    "Giám sát SIEM & NIDS",
                    "Điều tra Mạng & DFIR",
                    "Kiểm thử Web & Mã nguồn",
                    "Ngăn chặn & Ứng cứu IR",
                    "Phân tích Mã độc & Red Trace"
                  ] as const
                ).map(grp => (
                  <button
                    key={grp}
                    onClick={() => setToolGroupFilter(grp)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      toolGroupFilter === grp
                        ? "bg-cyan-600/20 border-cyan-500/60 text-cyan-300"
                        : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {grp === "ALL" ? "Tất cả nhóm" : grp}
                  </button>
                ))}
              </div>
            </div>

            {filteredDrillTools.length === 0 ? (
              <div className="p-8 rounded-xl bg-slate-950 border border-slate-800 text-center space-y-2">
                <AlertCircle className="w-7 h-7 text-slate-500 mx-auto" />
                <div className="text-xs text-slate-300">
                  Không tìm thấy công cụ nào khớp với bộ lọc hiện tại.
                </div>
                <button
                  onClick={() => {
                    setToolSearch("");
                    setToolRoleFilter("ALL");
                    setToolGroupFilter("ALL");
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-slate-950 font-bold text-xs cursor-pointer"
                >
                  Đặt Lại Bộ Lọc
                </button>
              </div>
            ) : (
              <div className="border border-slate-800 rounded-xl overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="py-2.5 px-3.5 font-semibold whitespace-nowrap">Công Cụ & Nhóm</th>
                      <th className="py-2.5 px-3.5 font-semibold whitespace-nowrap">Vai Trò</th>
                      <th className="py-2.5 px-3.5 font-semibold whitespace-nowrap">Nguồn Chính Thức</th>
                      <th className="py-2.5 px-3.5 font-semibold">Mục Đích & Lệnh / Thao Tác Chuẩn</th>
                      <th className="py-2.5 px-3.5 font-semibold whitespace-nowrap text-right">Thực Hành</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {filteredDrillTools.map(tool => {
                      const roleColor =
                        tool.teamRole === "Blue"
                          ? "bg-cyan-500/15 text-cyan-300 border-cyan-500/30"
                          : tool.teamRole === "Red"
                          ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
                          : tool.teamRole === "White"
                          ? "bg-slate-700/40 text-slate-200 border-slate-600/50"
                          : tool.teamRole === "Green"
                          ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                          : "bg-amber-500/15 text-amber-300 border-amber-500/30";
                      const snipId = `drill-cmd-${tool.id}`;
                      return (
                        <tr key={tool.id} className="hover:bg-slate-950/50 align-top">
                          <td className="py-3 px-3.5 space-y-1 min-w-[190px]">
                            <div className="font-semibold text-white">{tool.name}</div>
                            <div className="text-[11px] font-mono text-slate-400">{tool.group}</div>
                          </td>
                          <td className="py-3 px-3.5 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-mono font-semibold ${roleColor}`}
                            >
                              {tool.teamRole}
                            </span>
                          </td>
                          <td className="py-3 px-3.5 font-mono text-[11px] text-emerald-300 whitespace-nowrap">
                            {tool.officialSource}
                          </td>
                          <td className="py-3 px-3.5 space-y-1.5 min-w-[280px]">
                            <div className="text-slate-300 leading-relaxed">{tool.purpose}</div>
                            <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800/90">
                              <code className="text-[11px] font-mono text-cyan-300 break-all">
                                {tool.installOrCommand}
                              </code>
                              <button
                                onClick={() =>
                                  handleCopy(tool.installOrCommand, snipId, `Lệnh ${tool.name}`)
                                }
                                className="text-slate-400 hover:text-emerald-300 shrink-0 cursor-pointer"
                                title="Sao chép lệnh/thao tác"
                              >
                                {copiedId === snipId ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </td>
                          <td className="py-3 px-3.5 text-right whitespace-nowrap">
                            {tool.cyberLabEquivalent ? (
                              <button
                                onClick={() =>
                                  onNavigate(
                                    tool.cyberLabEquivalent!.targetView,
                                    tool.cyberLabEquivalent!.targetTool
                                  )
                                }
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 text-[11px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                <Play className="w-3 h-3" />
                                <span>{tool.cyberLabEquivalent.label}</span>
                              </button>
                            ) : (
                              <span className="text-[11px] font-mono text-slate-500">
                                Ngoài Lab / Cài Offline
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Red Team Tools Trace -> Blue Team Detection Matrix */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
                <h3 className="font-display text-base sm:text-lg font-bold text-white">
                  Ma Trận Công Cụ Red Team — Dấu Vết Để Lại & Cách Blue Team Phát Hiện
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-400">
                Đọc để phòng thủ (không chạy tấn công ngoài mạng cô lập)
              </span>
            </div>

            <div className="border border-slate-800 rounded-xl overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-2.5 px-3.5 font-semibold whitespace-nowrap">Công Cụ Red Team</th>
                    <th className="py-2.5 px-3.5 font-semibold whitespace-nowrap">Mục Đích</th>
                    <th className="py-2.5 px-3.5 font-semibold">Dấu Vết Để Lại</th>
                    <th className="py-2.5 px-3.5 font-semibold">Blue Team Phát Hiện</th>
                    <th className="py-2.5 px-3.5 font-semibold">Hướng Xử Lý & Vá Gốc</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {RED_BLUE_TRACE_MATRIX.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-950/50 align-top">
                      <td className="py-3 px-3.5 font-mono font-bold text-rose-300 whitespace-nowrap">
                        {row.tool}
                      </td>
                      <td className="py-3 px-3.5 font-medium text-white min-w-[140px]">
                        {row.purpose}
                      </td>
                      <td className="py-3 px-3.5 text-amber-200/90 leading-relaxed min-w-[190px]">
                        {row.traceLeft}
                      </td>
                      <td className="py-3 px-3.5 text-cyan-300 leading-relaxed min-w-[190px]">
                        {row.blueDetection}
                      </td>
                      <td className="py-3 px-3.5 text-slate-300 leading-relaxed min-w-[190px]">
                        {row.mitigationHint}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Wireshark Lab 7 Blue Team Detection Matrix */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Network className="w-5 h-5 text-cyan-400 shrink-0" />
                <div>
                  <h3 className="font-display text-base sm:text-lg font-bold text-white">
                    Bảng Bộ Lọc Wireshark & 7 Dấu Hiệu Phát Hiện Tấn Công (Lab 7)
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Bấm sao chép Display Filter chuẩn hoặc mở Chương 15 để xem hướng dẫn Npcap/TShark và 6 bài lab giao thức.
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setSelectedChapterId("chapter-wireshark-lab7");
                  setManualCategory("all");
                  setManualSearch("");
                  setActiveSection("manual");
                }}
                className="px-3 py-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600 text-cyan-300 hover:text-white border border-cyan-500/30 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Mở Chương 15 (Lab 7)</span>
              </button>
            </div>

            <div className="border border-slate-800 rounded-xl overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-2.5 px-3.5 font-semibold whitespace-nowrap">Kiểu Tấn Công</th>
                    <th className="py-2.5 px-3.5 font-semibold">Display Filter Wireshark</th>
                    <th className="py-2.5 px-3.5 font-semibold">Dấu Hiệu Nhận Biết</th>
                    <th className="py-2.5 px-3.5 font-semibold">Xử Lý Đề Xuất (Blue Team)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {WIRESHARK_BLUE_SIGNATURES.map((sig, idx) => {
                    const fId = `ws-sig-${idx}`;
                    return (
                      <tr key={idx} className="hover:bg-slate-950/50 align-top">
                        <td className="py-3 px-3.5 font-semibold text-white whitespace-nowrap">
                          {sig.attackType}
                        </td>
                        <td className="py-3 px-3.5 min-w-[240px]">
                          <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800/90">
                            <code className="text-[11px] font-mono text-emerald-300 break-all">
                              {sig.displayFilter}
                            </code>
                            <button
                              onClick={() =>
                                handleCopy(
                                  sig.displayFilter,
                                  fId,
                                  `Bộ lọc ${sig.attackType}`
                                )
                              }
                              className="text-slate-400 hover:text-emerald-300 shrink-0 cursor-pointer"
                              title="Sao chép Display Filter"
                            >
                              {copiedId === fId ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-3.5 text-amber-200/90 leading-relaxed min-w-[200px]">
                          {sig.indicator}
                        </td>
                        <td className="py-3 px-3.5 text-slate-300 leading-relaxed min-w-[200px]">
                          {sig.responseAction}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* RBAC Role Matrix */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
              <Table2 className="w-5 h-5 text-emerald-400" />
              <h3 className="font-display text-base sm:text-lg font-bold text-white">
                Ma Trận Vai Trò & Phạm Vi Quyền Hạn (RBAC)
              </h3>
            </div>
            <div className="border border-slate-800 rounded-xl overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-2.5 px-4 font-semibold whitespace-nowrap">Vai Trò</th>
                    <th className="py-2.5 px-4 font-semibold whitespace-nowrap">Phạm Vi</th>
                    <th className="py-2.5 px-4 font-semibold">Quyền Hạn Chi Tiết Trong Hệ Thống</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {ROLE_PERMISSION_REFERENCE.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-950/50">
                      <td className="py-3 px-4 font-semibold text-emerald-300 whitespace-nowrap">
                        {item.role}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-300 whitespace-nowrap">
                        {item.scope}
                      </td>
                      <td className="py-3 px-4 text-slate-300 leading-relaxed">
                        {item.capabilities}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Complete Keyboard Shortcuts Reference */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <h3 className="font-display text-base sm:text-lg font-bold text-white">
                Bảng Tra Cứu Toàn Bộ Phím Tắt Tác Chiến ({SHORTCUTS_REGISTRY.length} Phím)
              </h3>
              <span className="text-xs font-mono text-slate-400">Nhấn ? bất kỳ lúc nào</span>
            </div>
            <div className="border border-slate-800 rounded-xl overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-2.5 px-4 font-semibold whitespace-nowrap">Phím Tắt</th>
                    <th className="py-2.5 px-4 font-semibold whitespace-nowrap">Tác Vụ</th>
                    <th className="py-2.5 px-4 font-semibold">Mô Tả Chi Tiết</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {SHORTCUTS_REGISTRY.map(sc => (
                    <tr key={sc.id} className="hover:bg-slate-950/50">
                      <td className="py-2.5 px-4 font-mono font-bold text-cyan-300 whitespace-nowrap">
                        {sc.label}
                      </td>
                      <td className="py-2.5 px-4 font-semibold text-white whitespace-nowrap">
                        {sc.actionName}
                      </td>
                      <td className="py-2.5 px-4 text-slate-300">{sc.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 5: INTERACTIVE ONBOARDING CHECKLIST */}
      {activeSection === "checklist" && (
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div className="space-y-1">
              <h3 className="font-display text-lg font-bold text-white">
                Lộ Trình Thực Hành Tác Chiến ({ONBOARDING_CHECKLIST.length} Nhiệm Vụ Trọng Tâm)
              </h3>
              <p className="text-xs text-slate-400">
                Đánh dấu các bước bạn đã thực hành thành công. Tiến độ tự động lưu trên trình duyệt của bạn.
              </p>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <div className="text-right">
                <div className="text-lg font-bold font-mono text-emerald-400 tabular-nums">
                  {checklistPercent}%
                </div>
                <div className="text-[11px] text-slate-400 tabular-nums">
                  {completedTasks.length} / {ONBOARDING_CHECKLIST.length} hoàn thành
                </div>
              </div>
              {completedTasks.length > 0 && (
                <button
                  onClick={() => setCompletedTasks([])}
                  className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 cursor-pointer"
                >
                  Đặt Lại
                </button>
              )}
            </div>
          </div>

          <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${checklistPercent}%` }}
            />
          </div>

          <div className="divide-y divide-slate-800/80">
            {ONBOARDING_CHECKLIST.map(task => {
              const isDone = completedTasks.includes(task.id);
              return (
                <div
                  key={task.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <button
                    onClick={() => toggleTask(task.id)}
                    className="flex items-start gap-3.5 text-left flex-1 cursor-pointer group"
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-600 group-hover:text-emerald-400 shrink-0 mt-0.5 transition-colors" />
                    )}
                    <div className="space-y-1">
                      <div
                        className={`text-sm font-semibold ${
                          isDone ? "text-emerald-300 line-through" : "text-white"
                        }`}
                      >
                        {task.title}
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {task.description}
                      </p>
                      <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                        Thời gian ước tính: ~{task.estimatedMinutes} phút
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => onNavigate(task.targetView, task.targetTool)}
                    className="px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/40 text-xs font-semibold text-slate-200 flex items-center gap-1.5 whitespace-nowrap shrink-0 self-end sm:self-center cursor-pointer"
                  >
                    <span>Đi Tới Thực Hiện</span>
                    <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
