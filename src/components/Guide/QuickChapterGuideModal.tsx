import React, { useEffect } from "react";
import { X, BookOpen, ArrowRight } from "lucide-react";
import { GUIDE_CHAPTERS, GuideChapter } from "../../data/systemGuideData";
import { ChapterDetailContent } from "./ChapterDetailContent";

interface QuickChapterGuideModalProps {
  isOpen: boolean;
  chapterId: string | null;
  onClose: () => void;
  onOpenFullManual: (chapterId: string) => void;
}

export const QuickChapterGuideModal: React.FC<QuickChapterGuideModalProps> = ({
  isOpen,
  chapterId,
  onClose,
  onOpenFullManual
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !chapterId) return null;

  const chapter: GuideChapter =
    GUIDE_CHAPTERS.find(c => c.id === chapterId) || GUIDE_CHAPTERS[0];

  return (
    <div
      className="fixed inset-0 z-50 flex bg-slate-950"
      onClick={onClose}
    >
      <div
        className="bg-slate-950 w-full h-full overflow-y-auto flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 border-b border-slate-800 bg-slate-900/95 sticky top-0 z-20 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-xs sm:text-sm font-bold text-white truncate">
              Hướng Dẫn Chuyên Sâu · Chương {chapter.number}: {chapter.shortName}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                onClose();
                onOpenFullManual(chapter.id);
              }}
              className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Mở Toàn Bộ Sổ Tay ({GUIDE_CHAPTERS.length} Chương)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              aria-label="Đóng hướng dẫn"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6">
          <ChapterDetailContent chapter={chapter} showLaunchButton={false} />
        </div>
      </div>
    </div>
  );
};
