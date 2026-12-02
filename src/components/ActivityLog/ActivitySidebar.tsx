import React, { useMemo, useState } from "react";
import {
  Activity,
  Radio,
  Shield,
  Trophy,
  Terminal,
  FileText,
  CreditCard,
  Download,
  Bot,
  Sparkles,
  Key,
  CheckCircle2,
  Clock,
  Trash2,
  Pause,
  Play,
  Pin,
  PinOff,
  X,
  ExternalLink,
  ChevronRight,
  FileDown,
  Layers
} from "lucide-react";
import { useActivityLog } from "../../context/ActivityLogContext";
import { ActivityCategory, ActivityItem } from "../../types/activity";
import { useToast } from "../../context/ToastContext";
import { safeStorage } from "../../utils/safeStorage";
import { TacticalReportExportModal } from "./TacticalReportExportModal";

interface ActivitySidebarProps {
  onSelectChallengeById?: (id: number) => void;
  onOpenToolTab?: (tool: "scanner" | "decoder" | "evtx" | "cccd" | "terminal" | "sandbox" | "playbook") => void;
  className?: string;
  isDockedView?: boolean;
  solvedIds?: number[];
  solveTimestamps?: Record<number, number>;
}

export const ActivitySidebar: React.FC<ActivitySidebarProps> = ({
  onSelectChallengeById,
  onOpenToolTab,
  className = "",
  isDockedView = false,
  solvedIds,
  solveTimestamps
}) => {
  const {
    activities,
    clearActivities,
    isLive,
    toggleLive,
    filterCategory,
    setFilterCategory,
    isSidebarOpen,
    setIsSidebarOpen,
    isDocked,
    setIsDocked,
    addActivity
  } = useActivityLog();

  const { toast } = useToast();
  const [isExportReportOpen, setIsExportReportOpen] = useState(false);

  const effectiveSolvedIds = useMemo<number[]>(() => {
    if (Array.isArray(solvedIds)) return solvedIds;
    try {
      const saved = safeStorage.getItem("cyberlab_solved_ids");
      return saved ? JSON.parse(saved) : [1, 2, 8, 16, 20, 23, 28, 35];
    } catch {
      return [1, 2, 8, 16, 20, 23, 28, 35];
    }
  }, [solvedIds]);

  const effectiveSolveTimestamps = useMemo<Record<number, number>>(() => {
    if (solveTimestamps && Object.keys(solveTimestamps).length > 0) return solveTimestamps;
    try {
      const saved = safeStorage.getItem("cyberlab_solve_timestamps_v1");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  }, [solveTimestamps]);

  // Filter activities
  const filteredActivities = useMemo(() => {
    if (filterCategory === "all") return activities;
    return activities.filter((act) => act.category === filterCategory);
  }, [activities, filterCategory]);

  // Format relative time in Vietnamese
  const formatTimeAgo = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 10) return "Vừa xong";
    if (seconds < 60) return `${seconds}s trước`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m trước`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h trước`;
    return new Date(timestamp).toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // Render Category Icon & Color Scheme
  const getActivityVisuals = (act: ActivityItem) => {
    switch (act.type) {
      case "solve_challenge":
        return {
          icon: <Trophy className="w-4 h-4 text-emerald-400" />,
          badgeBg: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
          cardBorder: "border-emerald-500/30 hover:border-emerald-500/60"
        };
      case "copy_flag":
        return {
          icon: <Key className="w-4 h-4 text-cyan-400" />,
          badgeBg: "bg-cyan-500/10 text-cyan-300 border-cyan-500/20",
          cardBorder: "border-cyan-500/30 hover:border-cyan-500/60"
        };
      case "use_decoder":
        return {
          icon: <Terminal className="w-4 h-4 text-purple-400" />,
          badgeBg: "bg-purple-500/10 text-purple-300 border-purple-500/20",
          cardBorder: "border-purple-500/30 hover:border-purple-500/60"
        };
      case "filter_evtx":
        return {
          icon: <FileText className="w-4 h-4 text-rose-400" />,
          badgeBg: "bg-rose-500/10 text-rose-300 border-rose-500/20",
          cardBorder: "border-rose-500/30 hover:border-rose-500/60"
        };
      case "inspect_cccd":
        return {
          icon: <CreditCard className="w-4 h-4 text-amber-400" />,
          badgeBg: "bg-amber-500/10 text-amber-300 border-amber-500/20",
          cardBorder: "border-amber-500/30 hover:border-amber-500/60"
        };
      case "run_terminal":
        return {
          icon: <Terminal className="w-4 h-4 text-emerald-400" />,
          badgeBg: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
          cardBorder: "border-emerald-500/30 hover:border-emerald-500/60"
        };
      case "download_tool":
        return {
          icon: <Download className="w-4 h-4 text-blue-400" />,
          badgeBg: "bg-blue-500/10 text-blue-300 border-blue-500/20",
          cardBorder: "border-blue-500/30 hover:border-blue-500/60"
        };
      case "build_playbook":
        return {
          icon: <Layers className="w-4 h-4 text-indigo-400" />,
          badgeBg: "bg-indigo-500/10 text-indigo-300 border-indigo-500/20",
          cardBorder: "border-indigo-500/30 hover:border-indigo-500/60"
        };
      case "simulate_playbook":
        return {
          icon: <Play className="w-4 h-4 text-emerald-400" />,
          badgeBg: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
          cardBorder: "border-emerald-500/30 hover:border-emerald-500/60"
        };
      case "ai_interaction":
        return {
          icon: <Sparkles className="w-4 h-4 text-purple-400" />,
          badgeBg: "bg-purple-500/10 text-purple-300 border-purple-500/20",
          cardBorder: "border-purple-500/30 hover:border-purple-500/60"
        };
      default:
        return {
          icon: <Shield className="w-4 h-4 text-slate-400" />,
          badgeBg: "bg-slate-800 text-slate-300 border-slate-700",
          cardBorder: "border-slate-800 hover:border-slate-700"
        };
    }
  };

  const handleExportJSON = () => {
    const dataStr = JSON.stringify(activities, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CyberLab_Activity_Log_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Đã Xuất Nhật Ký", "File JSON hoạt động đã được lưu thành công.");
  };

  const handleSimulateActivity = () => {
    const samples = [
      {
        type: "use_decoder" as const,
        category: "tool" as const,
        title: "Dò Vét Cạn XOR (0x00 - 0xFF)",
        description: "Phát hiện chuỗi nhị phân chứa flag sau 256 lần thử với entropy 4.12.",
        metadata: { toolName: "Decoder Studio", badge: "XOR 1-BYTE" }
      },
      {
        type: "filter_evtx" as const,
        category: "tool" as const,
        title: "Truy Vết Event 4688: Mimikatz Dump",
        description: "Bắt gói lệnh 'powershell.exe -enc ...' trích xuất bộ nhớ tiến trình lsass.",
        metadata: { toolName: "EVTX Hunter", badge: "EVENT 4688" }
      },
      {
        type: "run_terminal" as const,
        category: "tool" as const,
        title: "Thực thi Lệnh Volatility Malfind",
        description: "Quét vùng nhớ RAM tiêm nhiễm shellcode tiến trình svchost.exe.",
        metadata: { command: "volatility windows.malfind", badge: "RAM VOLATILITY" }
      }
    ];

    const randomPick = samples[Math.floor(Math.random() * samples.length)];
    addActivity(randomPick);
    toast.info("Hoạt Động Mới Được Ghi", randomPick.title);
  };

  const categoriesConfig: { key: ActivityCategory | "all"; label: string; icon?: React.ReactNode }[] = [
    { key: "all", label: "Tất cả" },
    { key: "challenge", label: "Giải bài", icon: <Trophy className="w-3 h-3 text-emerald-400" /> },
    { key: "tool", label: "Công cụ", icon: <Terminal className="w-3 h-3 text-blue-400" /> },
    { key: "download", label: "Tải về", icon: <Download className="w-3 h-3 text-cyan-400" /> },
    { key: "ai", label: "AI", icon: <Bot className="w-3 h-3 text-purple-400" /> }
  ];

  return (
    <aside
      id="cyberlab-activity-sidebar"
      className={`bg-slate-900 border border-slate-800 rounded-xl shadow-2xl flex flex-col h-full overflow-hidden transition-all duration-300 ${className}`}
    >
      {/* Top Header */}
      <div className="p-3.5 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-white text-xs tracking-wide">Nhật Ký Tác Chiến</h3>
              {/* LIVE Stream Indicator */}
              <div
                className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border transition-all ${
                  isLive
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                    : "bg-slate-800 text-slate-400 border-slate-700"
                }`}
                title={isLive ? "Luồng hoạt động đang bật trực tiếp" : "Đã tạm dừng luồng trực tiếp"}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isLive ? "bg-emerald-400 animate-pulse" : "bg-slate-500"
                  }`}
                />
                <span>{isLive ? "LIVE" : "PAUSED"}</span>
              </div>
            </div>
            <p className="text-[10px] text-slate-400">Ghi nhận thời gian thực các thao tác</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={toggleLive}
            className={`p-1.5 rounded-lg border transition-colors ${
              isLive
                ? "bg-slate-800 border-slate-700 text-slate-300 hover:text-white"
                : "bg-emerald-600/20 border-emerald-500/30 text-emerald-300 hover:bg-emerald-600"
            }`}
            title={isLive ? "Tạm dừng cập nhật trực tiếp" : "Bật luồng trực tiếp"}
          >
            {isLive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>

          {!isDockedView && (
            <button
              onClick={() => setIsDocked(!isDocked)}
              className={`p-1.5 rounded-lg border hidden xl:inline-flex transition-colors ${
                isDocked
                  ? "bg-blue-600/20 border-blue-500/40 text-blue-300"
                  : "bg-slate-800 border-slate-700 text-slate-400 hover:text-white"
              }`}
              title={isDocked ? "Bỏ ghim (chuyển sang dạng trượt)" : "Ghim cố định thanh bên trên màn hình rộng"}
            >
              {isDocked ? <Pin className="w-3.5 h-3.5" /> : <PinOff className="w-3.5 h-3.5" />}
            </button>
          )}

          {!isDockedView && (
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700 transition-colors"
              title="Đóng thanh bên"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Chips Bar */}
      <div className="px-3 py-2 border-b border-slate-800/80 bg-slate-950/30 flex items-center gap-1.5 overflow-x-auto text-[11px] shrink-0 no-scrollbar">
        {categoriesConfig.map((cat) => {
          const isSelected = filterCategory === cat.key;
          const count =
            cat.key === "all"
              ? activities.length
              : activities.filter((a) => a.category === cat.key).length;

          return (
            <button
              key={cat.key}
              onClick={() => setFilterCategory(cat.key)}
              className={`px-2 py-1 rounded-md font-medium transition-all whitespace-nowrap flex items-center gap-1 shrink-0 ${
                isSelected
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800"
              }`}
            >
              {cat.icon}
              <span>{cat.label}</span>
              <span
                className={`text-[9px] px-1 py-0.2 rounded-full font-mono ${
                  isSelected ? "bg-emerald-800 text-emerald-200" : "bg-slate-900 text-slate-500"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Scrollable Activity List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 divide-y divide-slate-800/40">
        {filteredActivities.length === 0 ? (
          <div className="py-12 text-center text-slate-500 space-y-2">
            <Clock className="w-8 h-8 mx-auto text-slate-600" />
            <p className="text-xs font-semibold text-slate-400">Chưa có nhật ký hoạt động nào</p>
            <p className="text-[11px] text-slate-500 max-w-[200px] mx-auto">
              Hãy giải thử thách hoặc sử dụng các công cụ giải mã, nhật ký sẽ tự động xuất hiện ở đây.
            </p>
            <button
              onClick={handleSimulateActivity}
              className="mt-2 px-2.5 py-1 text-[11px] rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium transition-colors"
            >
              + Tạo thử một nhật ký mẫu
            </button>
          </div>
        ) : (
          filteredActivities.map((act) => {
            const visual = getActivityVisuals(act);
            return (
              <div
                key={act.id}
                className={`pt-2.5 first:pt-0 group transition-all`}
              >
                <div
                  className={`bg-slate-950/60 hover:bg-slate-950 border ${visual.cardBorder} rounded-lg p-2.5 transition-all text-xs space-y-1.5`}
                >
                  {/* Item Top: Icon + Title + Time */}
                  <div className="flex items-start justify-between gap-1.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <div className="p-1 rounded bg-slate-900 border border-slate-800 shrink-0">
                        {visual.icon}
                      </div>
                      <span className="font-semibold text-slate-200 truncate group-hover:text-white transition-colors">
                        {act.title}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono shrink-0 whitespace-nowrap flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      {formatTimeAgo(act.timestamp)}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-[11px] text-slate-400 leading-relaxed pl-6">
                    {act.description}
                  </p>

                  {/* Metadata Pills & Quick Jumps */}
                  <div className="pl-6 flex flex-wrap items-center gap-1.5 pt-0.5">
                    {act.metadata?.points && act.metadata.points > 0 && (
                      <span className="px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20 font-mono text-[10px] font-bold">
                        +{act.metadata.points} PTS
                      </span>
                    )}

                    {act.metadata?.badge && (
                      <span className={`px-1.5 py-0.2 rounded border font-mono text-[10px] font-bold ${visual.badgeBg}`}>
                        {act.metadata.badge}
                      </span>
                    )}

                    {act.metadata?.flagPreview && (
                      <span
                        className="px-1.5 py-0.2 rounded bg-cyan-950/60 text-cyan-300 border border-cyan-500/20 font-mono text-[10px] truncate max-w-[200px]"
                        title={act.metadata.flagPreview}
                      >
                        {act.metadata.flagPreview}
                      </span>
                    )}

                    {act.metadata?.challengeId && onSelectChallengeById && (
                      <button
                        onClick={() => onSelectChallengeById(act.metadata!.challengeId!)}
                        className="ml-auto text-[10px] font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-0.5 hover:underline"
                      >
                        <span>Mở bài</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    )}

                    {act.metadata?.toolName && onOpenToolTab && (
                      <button
                        onClick={() => {
                          const tool = act.metadata?.toolName?.toLowerCase();
                          if (tool?.includes("scan") || tool?.includes("threat")) onOpenToolTab("scanner");
                          else if (tool?.includes("decoder")) onOpenToolTab("decoder");
                          else if (tool?.includes("evtx")) onOpenToolTab("evtx");
                          else if (tool?.includes("cccd")) onOpenToolTab("cccd");
                          else if (tool?.includes("terminal")) onOpenToolTab("terminal");
                        }}
                        className="ml-auto text-[10px] font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-0.5 hover:underline"
                      >
                        <span>Mở tool</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Tactical Report Export CTA */}
      <div className="px-2.5 pt-2 pb-1 border-t border-slate-800/80 bg-slate-950/80 shrink-0">
        <button
          id="open-tactical-report-export-btn"
          onClick={() => setIsExportReportOpen(true)}
          className="w-full py-2 px-3 rounded-lg bg-gradient-to-r from-emerald-600/25 via-cyan-600/20 to-blue-600/25 hover:from-emerald-600 hover:to-cyan-600 border border-emerald-500/40 text-emerald-200 hover:text-white text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
          title="Mở trình xem trước và tải xuống Báo Cáo Tác Chiến (PDF / Markdown)"
        >
          <FileText className="w-3.5 h-3.5 shrink-0" />
          <span>Xuất Báo Cáo Tác Chiến (PDF / MD)</span>
        </button>
      </div>

      {/* Bottom Footer Bar */}
      <div className="p-2.5 border-t border-slate-800/60 bg-slate-950/60 flex items-center justify-between text-xs text-slate-400 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono">
            Tổng: <strong className="text-slate-200">{activities.length}</strong> mục
          </span>
          <button
            onClick={handleSimulateActivity}
            className="text-[10px] text-slate-500 hover:text-slate-300 transition-colors"
            title="Tạo hoạt động giả lập để kiểm tra real-time"
          >
            (+Giả lập)
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={handleExportJSON}
            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-cyan-300 transition-colors"
            title="Xuất lịch sử hoạt động thành tệp JSON"
          >
            <FileDown className="w-3.5 h-3.5" />
          </button>

          {activities.length > 0 && (
            <button
              onClick={() => {
                if (window.confirm("Bạn có chắc chắn muốn xóa sạch toàn bộ lịch sử hoạt động không?")) {
                  clearActivities();
                  toast.info("Đã Xóa Nhật Ký", "Toàn bộ lịch sử hoạt động đã được làm mới.");
                }
              }}
              className="p-1.5 rounded hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
              title="Xóa sạch nhật ký hoạt động"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Fullscreen Tactical Operations Report Modal */}
      <TacticalReportExportModal
        isOpen={isExportReportOpen}
        onClose={() => setIsExportReportOpen(false)}
        activities={activities}
        solvedIds={effectiveSolvedIds}
        solveTimestamps={effectiveSolveTimestamps}
      />
    </aside>
  );
};
