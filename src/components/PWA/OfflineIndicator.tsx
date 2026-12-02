import React, { useEffect, useState } from "react";
import { WifiOff, ShieldAlert, Database, RefreshCw, CheckCircle2, X } from "lucide-react";

interface OfflineIndicatorProps {
  isOnline: boolean;
  cachedChallengeCount: number;
  onJumpToCachedChallenges?: () => void;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({
  isOnline,
  cachedChallengeCount,
  onJumpToCachedChallenges
}) => {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [swReadyBanner, setSwReadyBanner] = useState(false);

  useEffect(() => {
    const onOfflineReady = () => setSwReadyBanner(true);
    const onUpdateAvailable = () => setUpdateAvailable(true);

    window.addEventListener("cyberlab_sw_offline_ready", onOfflineReady);
    window.addEventListener("cyberlab_sw_update_available", onUpdateAvailable);

    return () => {
      window.removeEventListener("cyberlab_sw_offline_ready", onOfflineReady);
      window.removeEventListener("cyberlab_sw_update_available", onUpdateAvailable);
    };
  }, []);

  if (isOnline && !updateAvailable && !swReadyBanner) {
    return null;
  }

  return (
    <div className="space-y-2">
      {!isOnline && (
        <div
          id="pwa-offline-status-banner"
          role="status"
          aria-live="polite"
          className="rounded-xl border border-amber-500/40 bg-slate-950 p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3"
        >
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div className="p-2 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-400 shrink-0">
              <WifiOff className="w-4 h-4" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-amber-300">
                <span>CHẾ ĐỘ NGOẠI TUYẾN (PWA OFFLINE MODE)</span>
                <span className="font-mono text-[11px] text-slate-300 tabular-nums">
                  · <Database className="w-3 h-3 inline mr-1 text-emerald-400" />
                  {cachedChallengeCount} mô tả thử thách đã lưu bộ nhớ đệm
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Bạn vẫn truy cập được giao diện lõi, Threat Timeline và các mô tả thử thách đã lưu trước đó. Các công cụ phân tích nhạy cảm (AI & Vision, Threat Scanner, Exploit Sandbox, EVTX/Decoder/Terminal, DEFCON 1) đã tạm khóa để đảm bảo toàn vẹn bảo mật.
              </p>
            </div>
          </div>

          {onJumpToCachedChallenges && (
            <button
              onClick={onJumpToCachedChallenges}
              className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-end md:self-auto"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              <span>Xem Mô Tả Đã Lưu</span>
            </button>
          )}
        </div>
      )}

      {isOnline && updateAvailable && (
        <div className="rounded-xl border border-cyan-500/40 bg-slate-950 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs">
          <span className="text-cyan-200 flex items-center gap-2">
            <RefreshCw className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span>Đã có bản cập nhật mới cho Service Worker & bộ nhớ đệm CyberLab AI.</span>
          </span>
          <button
            onClick={() => window.location.reload()}
            className="px-3 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
          >
            Tải Lại Ngay
          </button>
        </div>
      )}

      {isOnline && swReadyBanner && !updateAvailable && (
        <div className="rounded-xl border border-emerald-500/30 bg-slate-950 px-3.5 py-2 flex items-center justify-between gap-3 text-xs">
          <span className="text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Service Worker đã kích hoạt: giao diện lõi và {cachedChallengeCount} mô tả thử thách sẵn sàng cho chế độ ngoại tuyến.</span>
          </span>
          <button
            onClick={() => setSwReadyBanner(false)}
            className="p-1 rounded text-slate-400 hover:text-white cursor-pointer"
            aria-label="Đóng thông báo PWA"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
