import React, { useState } from "react";
import { Download, Share, X, Smartphone, CheckCircle2 } from "lucide-react";
import { usePWAInstall } from "../../hooks/usePWAInstall";
import { useToast } from "../../context/ToastContext";

export const PWAInstallButton: React.FC = () => {
  const { canInstall, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const { toast } = useToast();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // Hide completely when already running as installed standalone app
  if (isInstalled) return null;
  if (!canInstall && !isIOS) return null;

  const handleInstallClick = async () => {
    if (canInstall) {
      const accepted = await promptInstall();
      if (accepted) {
        toast.success(
          "Đã Cài Đặt CyberLab AI (PWA)",
          "Ứng dụng đã được thêm vào thiết bị và sẵn sàng truy cập ngoại tuyến."
        );
      }
      return;
    }

    if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      <button
        id="pwa-install-btn"
        onClick={handleInstallClick}
        className="w-8 h-8 rounded-lg text-cyan-400 hover:text-white hover:bg-slate-800/90 flex items-center justify-center transition-colors cursor-pointer shrink-0"
        title="Cài đặt CyberLab AI làm ứng dụng PWA (hỗ trợ xem ngoại tuyến)"
        aria-label="Cài đặt ứng dụng PWA"
      >
        <Download className="w-4 h-4" />
      </button>

      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex bg-slate-900">
          <div className="bg-slate-900 w-full h-full p-6 sm:p-10 overflow-y-auto flex flex-col items-center justify-center relative">
            <button
              onClick={() => setShowIOSGuide(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              aria-label="Đóng hướng dẫn cài đặt"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="max-w-lg w-full space-y-5">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">
                  <Smartphone className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-white">Cài Đặt CyberLab AI trên iOS</h3>
                  <p className="text-xs text-slate-400">Thêm vào Màn hình chính qua Safari</p>
                </div>
              </div>

              <ol className="space-y-3 text-xs sm:text-sm text-slate-300 bg-slate-950 border border-slate-800 rounded-xl p-5">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono font-bold text-cyan-400 tabular-nums">1.</span>
                  <span>
                    Nhấn biểu tượng <strong className="text-white inline-flex items-center gap-1">Chia sẻ <Share className="w-3.5 h-3.5 text-cyan-400 inline" /></strong> trên thanh công cụ Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono font-bold text-cyan-400 tabular-nums">2.</span>
                  <span>
                    Cuộn xuống và chọn <strong className="text-white">"Thêm vào Màn hình chính" (Add to Home Screen)</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono font-bold text-cyan-400 tabular-nums">3.</span>
                  <span>
                    Xác nhận <strong className="text-white">"Thêm"</strong> để truy cập giao diện lõi và mô tả thử thách ngoại tuyến.
                  </span>
                </li>
              </ol>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-[11px] text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Công cụ phân tích nhạy cảm vẫn được bảo vệ khi ngoại tuyến
                </span>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
                >
                  Đã Hiểu
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
