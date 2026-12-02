import React from "react";
import { WifiOff, ShieldAlert, Lock, BookOpen, Layers, GitCommitHorizontal } from "lucide-react";

interface OfflineToolGateCardProps {
  featureTitle: string;
  description?: string;
  cachedCount?: number;
  onGoToChallenges?: () => void;
  onGoToGuide?: () => void;
  onGoToKillChain?: () => void;
}

const GATED_CAPABILITIES = [
  "AI Malware Analyzer, AI Vision OCR & Cyber Copilot",
  "Real-time Threat Scanner & Exploit Sandbox (Pyodide)",
  "EVTX & Sysmon Hunter, Multi-Decoder Studio & CCCD OSINT",
  "Playbook Builder, Terminal SIFT/Kali & DEFCON 1 Lockdown"
];

export const OfflineToolGateCard: React.FC<OfflineToolGateCardProps> = ({
  featureTitle,
  description,
  cachedCount = 0,
  onGoToChallenges,
  onGoToGuide,
  onGoToKillChain
}) => {
  return (
    <div
      id="offline-sensitive-tool-gate"
      className="rounded-2xl border border-amber-500/35 bg-slate-900 p-6 sm:p-8 max-w-3xl mx-auto my-4 space-y-5"
    >
      <div className="flex flex-col sm:flex-row items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-400 flex items-center justify-center shrink-0">
          <WifiOff className="w-6 h-6" />
        </div>
        <div className="space-y-1.5 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-amber-400 font-bold">
            <Lock className="w-3.5 h-3.5" />
            <span>OFFLINE SECURITY GATE · KẾT NỐI MẠNG BẮT BUỘC</span>
          </div>
          <h2 className="font-display text-lg font-bold text-white leading-snug">
            {featureTitle} tạm khóa khi ngoại tuyến
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {description ||
              "Phân hệ phân tích chuyên sâu này yêu cầu kết nối trực tuyến tới máy chủ API bảo mật, kiểm định phiên và môi trường thực thi cô lập. Không có dữ liệu phân tích nhạy cảm hoặc mã khai thác nào được lưu trong bộ nhớ đệm ngoại tuyến."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-950 border border-slate-800 rounded-xl p-4">
        <div className="space-y-2">
          <div className="text-xs font-semibold text-rose-300 flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
            <span>Công cụ đang được bảo vệ (Gated Offline)</span>
          </div>
          <ul className="space-y-1.5 text-xs text-slate-400">
            {GATED_CAPABILITIES.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-rose-400 font-mono">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2 sm:border-l sm:border-slate-800 sm:pl-4">
          <div className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-emerald-400" />
            <span>Khả dụng ngoại tuyến ngay bây giờ</span>
          </div>
          <ul className="space-y-1.5 text-xs text-slate-300">
            <li className="flex items-start gap-2">
              <span className="text-emerald-400 font-mono">•</span>
              <span>
                Giao diện lõi CyberLab AI & <span className="font-mono tabular-nums text-emerald-300">{cachedCount}</span> mô tả thử thách đã lưu đệm
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-400 font-mono">•</span>
              <span>Threat Timeline theo tiến độ Cyber Kill Chain</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-400 font-mono">•</span>
              <span>Ma trận Kill-Chain & Sổ tay hướng dẫn SOP chi tiết</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        {onGoToChallenges && (
          <button
            onClick={onGoToChallenges}
            className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Mở Mô Tả Thử Thách Đã Lưu ({cachedCount})</span>
          </button>
        )}
        {onGoToKillChain && (
          <button
            onClick={onGoToKillChain}
            className="px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <GitCommitHorizontal className="w-3.5 h-3.5 text-cyan-400" />
            <span>Xem Kill-Chain</span>
          </button>
        )}
        {onGoToGuide && (
          <button
            onClick={onGoToGuide}
            className="px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5 text-teal-400" />
            <span>Đọc Sổ Tay Hướng Dẫn</span>
          </button>
        )}
      </div>
    </div>
  );
};
