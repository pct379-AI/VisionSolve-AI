import React from "react";
import {
  Settings,
  X,
  Palette,
  Volume2,
  VolumeX,
  HardDrive,
  CheckCircle2,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Shield,
  Layers,
  Sliders,
  Clock
} from "lucide-react";
import { usePreferences, CyberTheme } from "../../context/PreferencesContext";
import { useToast } from "../../context/ToastContext";

interface PreferencesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const THEMES: { id: CyberTheme; name: string; description: string; colors: string; border: string }[] = [
  {
    id: "cyber_dark",
    name: "Cyber Dark (Mặc Định SOC)",
    description: "Không gian đen thẫm tiêu chuẩn SOC với điểm nhấn xanh ngọc và cyan.",
    colors: "from-slate-950 via-[#070e1b] to-emerald-950/40",
    border: "border-emerald-500/40"
  },
  {
    id: "matrix",
    name: "Matrix Terminal (Hacker Neon)",
    description: "Giao diện Matrix Terminal với ánh sáng lục neon và lưới carbon sắc nét.",
    colors: "from-[#020804] via-[#051a0b] to-[#020e06]",
    border: "border-emerald-400/60"
  },
  {
    id: "deep_ocean",
    name: "Deep Ocean (Hải Quân Biển Sâu)",
    description: "Sắc xanh lam hải quân đậm với ánh sapphire và cobalt thanh lịch.",
    colors: "from-[#030712] via-[#081736] to-[#040f26]",
    border: "border-cyan-500/50"
  },
  {
    id: "high_contrast",
    name: "High Contrast (Tương Phản Cao)",
    description: "Độ tương phản tối đa với nền đen tuyền và viền vi tính sắc sảo.",
    colors: "from-black via-zinc-950 to-black",
    border: "border-white/60"
  }
];

export const PreferencesModal: React.FC<PreferencesModalProps> = ({ isOpen, onClose }) => {
  const { preferences, setTheme, setSoundEnabled, updatePreferences, resetPreferences, isSavedSynced } =
    usePreferences();
  const { toast, toggleSound } = useToast();

  if (!isOpen) return null;

  const handleToggleSound = () => {
    const next = !preferences.soundEnabled;
    setSoundEnabled(next);
    toggleSound();
    toast.info("Âm Thanh", next ? "Đã bật âm thanh thông báo" : "Đã tắt âm thanh thông báo");
  };

  const handleReset = () => {
    if (window.confirm("Bạn có chắc chắn muốn khôi phục toàn bộ cấu hình cá nhân về mặc định?")) {
      resetPreferences();
      toast.success("Khôi Phục Cấu Hình", "Đã đặt lại cấu hình mặc định của hệ thống.");
    }
  };

  const formatLastSaved = (isoString?: string) => {
    if (!isoString) return "Vừa xong";
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    } catch {
      return "Vừa xong";
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex bg-[#0b111e] animate-in fade-in duration-150">
      <div
        className="w-full h-full bg-[#0b111e] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-gradient-to-r from-slate-900 via-[#0d1627] to-slate-900 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-wide flex items-center gap-2">
                Cấu Hình Cá Nhân & Trải Nghiệm Người Dùng
              </h3>
              <p className="text-xs text-slate-400">
                Tự động lưu và đồng bộ tức thì lên trình duyệt của bạn
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto text-xs sm:text-sm">
          <div className="max-w-4xl mx-auto w-full space-y-6">
          {/* Storage & Auto-save Status Card */}
          <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-950/20 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 shrink-0">
                <HardDrive className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-white flex items-center gap-1.5">
                  <span>Trạng Thái Tự Động Lưu Trình Duyệt (localStorage)</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div className="text-slate-400 text-xs">
                  Cấu hình (Theme, âm thanh, tiến độ, bộ lọc) được lưu tự động theo thời gian thực.
                </div>
              </div>
            </div>
            <div className="text-right shrink-0">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                {isSavedSynced ? "ĐÃ ĐỒNG BỘ" : "ĐANG LƯU..."}
              </span>
              <span className="text-[10px] text-slate-500 block mt-0.5">
                Lần cuối: {formatLastSaved(preferences.lastSavedAt)}
              </span>
            </div>
          </div>

          {/* 1. Theme Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white flex items-center gap-2">
                <Palette className="w-4 h-4 text-cyan-400" />
                Chủ Đề Giao Diện (Visual Cyber Theme)
              </span>
              <span className="text-xs text-slate-400">Chọn phong cách bạn thích</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {THEMES.map((t) => {
                const isSelected = preferences.theme === t.id;
                return (
                  <div
                    key={t.id}
                    onClick={() => setTheme(t.id)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                      isSelected
                        ? `${t.border} bg-slate-900 shadow-md ring-1 ring-emerald-500/50`
                        : "border-slate-800 bg-slate-900/40 hover:bg-slate-900 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`font-bold text-xs ${isSelected ? "text-white" : "text-slate-300"}`}>
                        {t.name}
                      </span>
                      {isSelected && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      )}
                    </div>
                    <div className={`h-4 rounded-md bg-gradient-to-r ${t.colors} border border-slate-700`} />
                    <p className="text-[11px] text-slate-400 leading-snug">
                      {t.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. Sound Preferences */}
          <div className="space-y-3 pt-2 border-t border-slate-800/80">
            <span className="font-bold text-white flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-emerald-400" />
              Âm Thanh Tác Chiến & Phản Hồi
            </span>

            <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/50 flex items-center justify-between gap-4">
              <div>
                <div className="font-semibold text-white">Âm thanh hiệu ứng Toast & Cờ nộp</div>
                <div className="text-xs text-slate-400">
                  Phát âm thanh synthesizer khi giải thành công bài tập, cảnh báo lỗi hoặc nhận huy hiệu.
                </div>
              </div>

              <button
                onClick={handleToggleSound}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer shrink-0 ${
                  preferences.soundEnabled
                    ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300 hover:bg-emerald-500/30"
                    : "bg-slate-800 border-slate-700 text-slate-500 hover:text-slate-400"
                }`}
                title={preferences.soundEnabled ? "Tắt âm thanh" : "Bật âm thanh"}
              >
                {preferences.soundEnabled ? (
                  <Volume2 className="w-5 h-5 text-emerald-400" />
                ) : (
                  <VolumeX className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* 3. Layout and Auto-save Details */}
          <div className="space-y-3 pt-2 border-t border-slate-800/80">
            <span className="font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-400" />
              Tùy Biến Bố Cục Màn Hình
            </span>

            <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/50 flex items-center justify-between gap-4">
              <div>
                <div className="font-semibold text-white">Cố Định Thanh Hoạt Động & Bảng Xếp Hạng (Docked Sidebar)</div>
                <div className="text-xs text-slate-400">
                  Hiển thị Bảng Xếp Hạng Top 5 và Nhật Ký Tác Chiến cố định bên cạnh màn hình làm việc.
                </div>
              </div>

              <button
                onClick={() => updatePreferences({ isDocked: !preferences.isDocked })}
                className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-all ${
                  preferences.isDocked
                    ? "bg-purple-600 text-white border-purple-500"
                    : "bg-slate-800 text-slate-400 border-slate-700"
                }`}
              >
                {preferences.isDocked ? "BẬT" : "TẮT"}
              </button>
            </div>
          </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/70 flex items-center justify-between gap-3 shrink-0">
          <button
            onClick={handleReset}
            className="px-3 py-1.5 rounded-lg border border-slate-800 hover:border-rose-500/40 text-slate-400 hover:text-rose-400 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Khôi Phục Mặc Định</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-950 cursor-pointer transition-all active:scale-95"
          >
            Đóng & Lưu Thay Đổi
          </button>
        </div>
      </div>
    </div>
  );
};
