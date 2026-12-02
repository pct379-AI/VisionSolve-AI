import React, { useState } from "react";
import {
  Terminal,
  Copy,
  Check,
  Play,
  Lightbulb,
  Layers,
  Cpu,
  Shield,
  CheckCircle2
} from "lucide-react";
import { ResilientImage } from "../Common/ResilientImage";
import { VISUAL_ASSETS } from "../../utils/visualAssets";
import { GuideChapter, GuideTargetView, GuideTargetTool } from "../../data/systemGuideData";
import { useToast } from "../../context/ToastContext";

interface ChapterDetailContentProps {
  chapter: GuideChapter;
  onNavigate?: (view: GuideTargetView, tool?: GuideTargetTool) => void;
  showLaunchButton?: boolean;
}

export const ChapterDetailContent: React.FC<ChapterDetailContentProps> = ({
  chapter,
  onNavigate,
  showLaunchButton = true
}) => {
  const { toast } = useToast();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (code: string, id: string, label: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    toast.info("Đã Sao Chép", `${label} đã được lưu vào clipboard.`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="bg-slate-900/70 border border-slate-800 rounded-xl overflow-hidden">
      <ResilientImage
        src={VISUAL_ASSETS[chapter.imageKey].src}
        alt={VISUAL_ASSETS[chapter.imageKey].alt}
        caption={VISUAL_ASSETS[chapter.imageKey].title}
        aspectClassName="aspect-[21/9]"
        className="border-0 border-b border-slate-800"
        scrim
      >
        <div className="absolute bottom-4 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="text-xs font-mono text-emerald-300">
              Chương {chapter.number} · {chapter.shortcutHint}
            </div>
            <h3 className="font-display text-lg sm:text-xl font-bold text-white mt-0.5">
              {chapter.title}
            </h3>
          </div>
          {showLaunchButton && onNavigate && (
            <button
              onClick={() => onNavigate(chapter.targetView, chapter.targetTool)}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Mở Ngay {chapter.shortName}</span>
            </button>
          )}
        </div>
      </ResilientImage>

      <div className="p-6 space-y-6">
        {/* Goal & Prerequisites */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pb-5 border-b border-slate-800/80">
          <div className="md:col-span-7 space-y-1.5">
            <div className="text-xs font-semibold text-emerald-400">
              Mục Tiêu Vận Hành
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">{chapter.goal}</p>
          </div>
          <div className="md:col-span-5 p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5 text-xs">
            <div className="font-semibold text-slate-300 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-cyan-400" />
              <span>Điều Kiện & Quyền RBAC</span>
            </div>
            <p className="text-slate-400 leading-relaxed">{chapter.prerequisites}</p>
            <div className="font-mono text-[11px] text-cyan-300 pt-0.5">
              {chapter.requiredPermission}
            </div>
          </div>
        </div>

        {/* Technical Mechanism Under the Hood */}
        <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2">
          <div className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
            <Cpu className="w-4 h-4" />
            <span>Nguyên Lý Kỹ Thuật: {chapter.mechanismTitle}</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {chapter.mechanismExplanation}
          </p>
        </div>

        {/* Parameter & Concept Reference Table */}
        <div className="space-y-2.5">
          <h4 className="text-sm font-bold text-white">
            {chapter.referenceTableTitle}
          </h4>
          <div className="border border-slate-800 rounded-xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2.5 px-3.5 font-semibold whitespace-nowrap">
                    {chapter.referenceColumns[0]}
                  </th>
                  <th className="py-2.5 px-3.5 font-semibold whitespace-nowrap">
                    {chapter.referenceColumns[1]}
                  </th>
                  <th className="py-2.5 px-3.5 font-semibold">
                    {chapter.referenceColumns[2]}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {chapter.referenceRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-950/50">
                    <td className="py-2.5 px-3.5 font-mono font-semibold text-emerald-300 whitespace-nowrap">
                      {row.item}
                    </td>
                    <td className="py-2.5 px-3.5 font-mono text-slate-200">
                      {row.specification}
                    </td>
                    <td className="py-2.5 px-3.5 text-slate-300 leading-relaxed">
                      {row.meaning}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Step-by-Step SOP with Expected Outcomes */}
        <div className="space-y-4 pt-2 border-t border-slate-800/80">
          <h4 className="text-sm font-bold text-white">
            Quy Trình Thực Hiện Chuẩn Từng Bước (SOP)
          </h4>
          <div className="space-y-4">
            {chapter.steps.map((step, idx) => (
              <div
                key={idx}
                className="pb-4 border-b border-slate-800/60 last:border-b-0 last:pb-0 flex items-start gap-4"
              >
                <div className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 font-mono text-xs font-bold text-emerald-400 shrink-0 tabular-nums">
                  {step.stepNumber}
                </div>
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="text-sm font-semibold text-white">
                    {step.title}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {step.detail}
                  </p>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 text-[11px]">
                    {step.uiHint && (
                      <span className="font-mono text-slate-500">
                        Vị trí: {step.uiHint}
                      </span>
                    )}
                    <span className="text-emerald-300 flex items-center gap-1 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Kết quả kỳ vọng: {step.expectedResult}</span>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Copyable Practical Snippets */}
        {chapter.snippets.length > 0 && (
          <div className="space-y-3 pt-2 border-t border-slate-800/80">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Terminal className="w-4 h-4 text-cyan-400" />
              <span>Lệnh Mẫu & Kịch Bản Thực Hành</span>
            </h4>
            {chapter.snippets.map((snippet, idx) => {
              const sid = `${chapter.id}-snip-${idx}`;
              return (
                <div
                  key={sid}
                  className="rounded-xl bg-slate-950 border border-slate-800 overflow-hidden"
                >
                  <div className="px-3.5 py-2 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-300 font-medium">{snippet.label}</span>
                    <button
                      onClick={() => handleCopy(snippet.code, sid, snippet.label)}
                      className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-mono cursor-pointer shrink-0"
                    >
                      {copiedId === sid ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedId === sid ? "Đã chép" : "Sao chép"}</span>
                    </button>
                  </div>
                  <pre className="p-3.5 text-xs font-mono text-emerald-300 overflow-x-auto leading-relaxed">
                    <code>{snippet.code}</code>
                  </pre>
                </div>
              );
            })}
          </div>
        )}

        {/* Pro Tips & Troubleshooting */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-slate-800/80">
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4" />
              <span>Kinh Nghiệm Chuyên Gia</span>
            </h4>
            <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
              {chapter.proTips.map((tip, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="font-mono text-amber-400 shrink-0 tabular-nums">
                    0{i + 1}.
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
              <Layers className="w-4 h-4" />
              <span>Xử Lý Tình Huống Thường Gặp</span>
            </h4>
            <div className="space-y-2.5 text-xs">
              {chapter.troubleshooting.map((item, i) => (
                <div
                  key={i}
                  className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1"
                >
                  <div className="font-semibold text-white">{item.issue}</div>
                  <div className="text-slate-400 leading-relaxed">{item.resolution}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
