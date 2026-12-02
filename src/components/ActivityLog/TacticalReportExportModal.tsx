import React, { useMemo, useState } from "react";
import {
  FileText,
  FileDown,
  X,
  Trophy,
  Terminal,
  CheckCircle2,
  Copy,
  Check,
  Clock,
  Shield,
  Sparkles,
  Download
} from "lucide-react";
import { ActivityItem } from "../../types/activity";
import { allChallenges } from "../../data/challengesData";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useActivityLog } from "../../context/ActivityLogContext";
import {
  buildTacticalReportData,
  downloadTacticalMarkdownReport,
  downloadTacticalPdfReport,
  generateTacticalMarkdownReport
} from "../../utils/tacticalReportExporter";

interface TacticalReportExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  activities: ActivityItem[];
  solvedIds: number[];
  solveTimestamps?: Record<number, number>;
}

export const TacticalReportExportModal: React.FC<TacticalReportExportModalProps> = ({
  isOpen,
  onClose,
  activities,
  solvedIds,
  solveTimestamps = {}
}) => {
  const { currentUser } = useAuth();
  const { toast } = useToast();
  const { addActivity } = useActivityLog();

  const [includeChallenges, setIncludeChallenges] = useState(true);
  const [includeTools, setIncludeTools] = useState(true);
  const [includeTimeline, setIncludeTimeline] = useState(true);
  const [previewTab, setPreviewTab] = useState<"visual" | "markdown">("visual");
  const [copiedMd, setCopiedMd] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const reportData = useMemo(() => {
    return buildTacticalReportData({
      activities,
      allChallenges,
      solvedIds,
      solveTimestamps,
      operator: currentUser
        ? {
            fullName: currentUser.fullName,
            username: currentUser.username,
            role: currentUser.role,
            unit: currentUser.unit,
            points: currentUser.points
          }
        : undefined
    });
  }, [activities, solvedIds, solveTimestamps, currentUser]);

  const markdownPreview = useMemo(() => {
    return generateTacticalMarkdownReport(reportData, {
      includeChallenges,
      includeTools,
      includeTimeline
    });
  }, [reportData, includeChallenges, includeTools, includeTimeline]);

  if (!isOpen) return null;

  const handleExportMarkdown = () => {
    const filename = downloadTacticalMarkdownReport(reportData, {
      includeChallenges,
      includeTools,
      includeTimeline
    });
    addActivity({
      type: "download_tool",
      category: "download",
      title: "Xuất Báo Cáo Tác Chiến (Markdown)",
      description: `Đã tải xuống tệp ${filename} (${reportData.solvedChallenges.length} thử thách, ${reportData.toolsUsed.length} công cụ).`,
      metadata: { format: "MARKDOWN", fileName: filename, badge: "REPORT .MD" }
    });
    toast.success("Xuất Báo Cáo Markdown Thành Công", `Đã lưu tệp ${filename}`);
  };

  const handleExportPdf = () => {
    try {
      setIsExportingPdf(true);
      const filename = downloadTacticalPdfReport(reportData, {
        includeChallenges,
        includeTools,
        includeTimeline
      });
      addActivity({
        type: "download_tool",
        category: "download",
        title: "Xuất Báo Cáo Tác Chiến (PDF)",
        description: `Đã kết xuất báo cáo PDF ${filename} (${reportData.solvedChallenges.length} thử thách, ${reportData.toolsUsed.length} công cụ).`,
        metadata: { format: "PDF", fileName: filename, badge: "REPORT .PDF" }
      });
      toast.success("Xuất Báo Cáo PDF Thành Công", `Đã lưu tệp ${filename}`);
    } catch (err: any) {
      toast.error("Lỗi Xuất PDF", err?.message || "Không thể kết xuất tệp PDF.");
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(markdownPreview);
    setCopiedMd(true);
    toast.info("Đã Sao Chép Markdown", "Nội dung báo cáo tác chiến đã được sao chép.");
    setTimeout(() => setCopiedMd(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[70] flex bg-slate-950 animate-in fade-in duration-150">
      <div className="w-full h-full bg-slate-950 flex flex-col overflow-hidden">
        {/* Top Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-900/90 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              <FileDown className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-black text-white tracking-tight">
                  Xuất Báo Cáo Tác Chiến SOC
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  PDF & MARKDOWN
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Tổng hợp thử thách đã hoàn thành, công cụ SOC đã vận hành và nhật ký sự kiện theo thời gian thực
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="export-report-md-btn"
              onClick={handleExportMarkdown}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 hover:text-white border border-cyan-500/30 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>Tải Markdown (.md)</span>
            </button>

            <button
              id="export-report-pdf-btn"
              onClick={handleExportPdf}
              disabled={isExportingPdf}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-emerald-950/50 transition-all cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>{isExportingPdf ? "Đang Tạo PDF..." : "Tải PDF (.pdf)"}</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
              aria-label="Đóng cửa sổ xuất báo cáo"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Executive Summary KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-[10px] font-mono uppercase text-slate-400">Thử Thách Hoàn Thành</div>
                <div className="text-2xl font-black font-mono text-emerald-400 mt-1 tabular-nums">
                  {reportData.solvedChallenges.length}{" "}
                  <span className="text-sm text-slate-500 font-normal">/ {reportData.totalChallengesCount}</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">Tỷ lệ: {reportData.completionRate}%</div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-[10px] font-mono uppercase text-slate-400">Tổng Điểm Tích Lũy</div>
                <div className="text-2xl font-black font-mono text-amber-400 mt-1 tabular-nums">
                  {reportData.totalSolvedPoints.toLocaleString("vi-VN")}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">Điểm thưởng CTF</div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-[10px] font-mono uppercase text-slate-400">Công Cụ Đã Dùng</div>
                <div className="text-2xl font-black font-mono text-cyan-400 mt-1 tabular-nums">
                  {reportData.toolsUsed.length}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Tổng {reportData.toolsUsed.reduce((s, t) => s + t.count, 0)} lượt thao tác
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-[10px] font-mono uppercase text-slate-400">Nhật Ký Hoạt Động</div>
                <div className="text-2xl font-black font-mono text-purple-400 mt-1 tabular-nums">
                  {reportData.activities.length}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">Cán bộ: {reportData.operator.username}</div>
              </div>
            </div>

            {/* Content Options & Preview Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <span className="font-bold text-slate-300 flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  Nội dung báo cáo:
                </span>

                <label className="inline-flex items-center gap-2 cursor-pointer text-slate-300 hover:text-white">
                  <input
                    type="checkbox"
                    checked={includeChallenges}
                    onChange={(e) => setIncludeChallenges(e.target.checked)}
                    className="accent-emerald-500 w-3.5 h-3.5"
                  />
                  <span>Thử thách hoàn thành ({reportData.solvedChallenges.length})</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer text-slate-300 hover:text-white">
                  <input
                    type="checkbox"
                    checked={includeTools}
                    onChange={(e) => setIncludeTools(e.target.checked)}
                    className="accent-cyan-500 w-3.5 h-3.5"
                  />
                  <span>Công cụ đã sử dụng ({reportData.toolsUsed.length})</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer text-slate-300 hover:text-white">
                  <input
                    type="checkbox"
                    checked={includeTimeline}
                    onChange={(e) => setIncludeTimeline(e.target.checked)}
                    className="accent-purple-500 w-3.5 h-3.5"
                  />
                  <span>Nhật ký chi tiết</span>
                </label>
              </div>

              <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800">
                <button
                  onClick={() => setPreviewTab("visual")}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                    previewTab === "visual"
                      ? "bg-emerald-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Xem Dạng Bảng
                </button>
                <button
                  onClick={() => setPreviewTab("markdown")}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                    previewTab === "markdown"
                      ? "bg-cyan-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Xem Mã Markdown
                </button>
              </div>
            </div>

            {previewTab === "visual" ? (
              <div className="space-y-6">
                {/* Challenges Table */}
                {includeChallenges && (
                  <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                    <div className="px-4 py-3 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-emerald-400" />
                        <span>Tóm Tắt Thử Thách Đã Hoàn Thành</span>
                      </h3>
                      <span className="text-xs font-mono text-emerald-400">{reportData.solvedChallenges.length} bài</span>
                    </div>

                    {reportData.solvedChallenges.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400">
                        Chưa có thử thách nào hoàn thành trong phiên hiện tại.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-950/60 text-slate-400 font-mono uppercase text-[10px]">
                            <tr>
                              <th className="px-4 py-2.5">ID</th>
                              <th className="px-4 py-2.5">Tên thử thách</th>
                              <th className="px-4 py-2.5">Phân hệ</th>
                              <th className="px-4 py-2.5">MITRE ATT&CK</th>
                              <th className="px-4 py-2.5">Điểm</th>
                              <th className="px-4 py-2.5">Thời gian</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/70">
                            {reportData.solvedChallenges.map((ch) => (
                              <tr key={ch.id} className="hover:bg-slate-950/40">
                                <td className="px-4 py-2.5 font-mono font-bold text-emerald-400">#{ch.id}</td>
                                <td className="px-4 py-2.5 font-semibold text-white">{ch.title}</td>
                                <td className="px-4 py-2.5 text-slate-300">{ch.category}</td>
                                <td className="px-4 py-2.5 font-mono text-purple-300">
                                  {ch.mitreTechnique ? `${ch.mitreTechnique.id}` : "N/A"}
                                </td>
                                <td className="px-4 py-2.5 font-mono font-bold text-amber-400">+{ch.points}</td>
                                <td className="px-4 py-2.5 text-slate-400 font-mono text-[11px]">
                                  {ch.solvedAt
                                    ? new Date(ch.solvedAt).toLocaleString("vi-VN")
                                    : "Phiên trước"}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* Tools Used Table */}
                {includeTools && (
                  <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                    <div className="px-4 py-3 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <Terminal className="w-4 h-4 text-cyan-400" />
                        <span>Thống Kê Công Cụ Tác Chiến Đã Sử Dụng</span>
                      </h3>
                      <span className="text-xs font-mono text-cyan-400">{reportData.toolsUsed.length} công cụ</span>
                    </div>

                    {reportData.toolsUsed.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400">
                        Chưa ghi nhận lượt sử dụng công cụ nào trong nhật ký hoạt động.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-950/60 text-slate-400 font-mono uppercase text-[10px]">
                            <tr>
                              <th className="px-4 py-2.5">Công cụ SOC</th>
                              <th className="px-4 py-2.5">Số lượt</th>
                              <th className="px-4 py-2.5">Thẻ / Module</th>
                              <th className="px-4 py-2.5">Gần nhất</th>
                              <th className="px-4 py-2.5">Chi tiết thao tác</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/70">
                            {reportData.toolsUsed.map((tool) => (
                              <tr key={tool.toolName} className="hover:bg-slate-950/40">
                                <td className="px-4 py-2.5 font-semibold text-white">{tool.toolName}</td>
                                <td className="px-4 py-2.5 font-mono font-bold text-cyan-400">{tool.count}x</td>
                                <td className="px-4 py-2.5">
                                  <div className="flex flex-wrap gap-1">
                                    {(tool.sampleBadges.length > 0 ? tool.sampleBadges : ["Standard"]).slice(0, 3).map((b) => (
                                      <span
                                        key={b}
                                        className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[10px] border border-slate-700"
                                      >
                                        {b}
                                      </span>
                                    ))}
                                  </div>
                                </td>
                                <td className="px-4 py-2.5 text-slate-400 font-mono text-[11px]">
                                  {new Date(tool.lastUsedAt).toLocaleString("vi-VN")}
                                </td>
                                <td className="px-4 py-2.5 text-slate-300 max-w-md truncate">
                                  {tool.recentDescriptions[0] || "Thực thi phân tích an toàn thông tin"}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* Activity Timeline Preview */}
                {includeTimeline && (
                  <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                    <div className="px-4 py-3 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <Clock className="w-4 h-4 text-purple-400" />
                        <span>Nhật Ký Hoạt Động Gần Nhất</span>
                      </h3>
                      <span className="text-xs font-mono text-purple-400">
                        {Math.min(18, reportData.activities.length)} mục hiển thị
                      </span>
                    </div>
                    <div className="divide-y divide-slate-800/70">
                      {reportData.activities.slice(0, 18).map((act) => (
                        <div key={act.id} className="px-4 py-2.5 flex items-start justify-between gap-3 text-xs">
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-100 flex items-center gap-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              <span className="truncate">{act.title}</span>
                            </div>
                            <p className="text-[11px] text-slate-400 pl-5 mt-0.5">{act.description}</p>
                          </div>
                          <span className="text-[10px] font-mono text-slate-500 shrink-0">
                            {new Date(act.timestamp).toLocaleTimeString("vi-VN")}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                <div className="px-4 py-3 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-mono text-cyan-400 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Markdown Output Preview</span>
                  </span>
                  <button
                    onClick={handleCopyMarkdown}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedMd ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedMd ? "Đã sao chép" : "Sao chép"}</span>
                  </button>
                </div>
                <pre className="p-4 sm:p-5 text-xs font-mono text-slate-200 whitespace-pre-wrap leading-relaxed overflow-x-auto max-h-[60vh]">
                  {markdownPreview}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
