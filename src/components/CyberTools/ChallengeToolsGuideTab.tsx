import React, { useState, useEffect } from "react";
import {
  Download,
  Terminal,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  Code,
  Sparkles,
  Shield,
  Layers,
  ChevronRight,
  Cpu,
  FolderDown,
  FileCode,
  HardDrive,
  Globe,
  AlertTriangle,
  Lightbulb,
  Info,
  Sliders
} from "lucide-react";
import { Challenge } from "../../types/cyber";
import {
  ToolDownloadItem,
  getRecommendedToolsForChallenge,
  CYBER_TACTICAL_TOOLS_REGISTRY
} from "../../data/tacticalToolsRegistry";
import { useToast } from "../../context/ToastContext";
import { triggerFileDownload } from "./toolDownloadGenerator";
import {
  auditArtifactSecurity,
  buildSignedZipBundle,
  computeSHA256,
  triggerBlobDownload
} from "../../utils/tacticalPackager";

interface ChallengeToolsGuideTabProps {
  challenge: Challenge;
}

export const ChallengeToolsGuideTab: React.FC<ChallengeToolsGuideTabProps> = ({ challenge }) => {
  const { toast } = useToast();
  const recommendedTools = getRecommendedToolsForChallenge(challenge);
  const [selectedToolId, setSelectedToolId] = useState<string>(
    recommendedTools[0]?.id || "volatility"
  );
  const [activeSubTab, setActiveSubTab] = useState<
    "workflow" | "install" | "params" | "cheatsheet" | "tips" | "script"
  >("workflow");
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [assetSha256, setAssetSha256] = useState<string>("");

  // Cập nhật tool đang chọn khi challenge thay đổi
  useEffect(() => {
    if (recommendedTools.length > 0 && !recommendedTools.some(t => t.id === selectedToolId)) {
      setSelectedToolId(recommendedTools[0].id);
    }
  }, [challenge.id]);

  const currentTool: ToolDownloadItem =
    recommendedTools.find(t => t.id === selectedToolId) ||
    CYBER_TACTICAL_TOOLS_REGISTRY[selectedToolId] ||
    recommendedTools[0] ||
    CYBER_TACTICAL_TOOLS_REGISTRY.volatility;

  useEffect(() => {
    let cancelled = false;
    if (!currentTool.downloadableAsset) {
      setAssetSha256("");
      return;
    }
    const content = currentTool.downloadableAsset.getContent(challenge);
    computeSHA256(content).then(hash => {
      if (!cancelled) setAssetSha256(hash);
    });
    return () => {
      cancelled = true;
    };
  }, [currentTool.id, challenge.id]);

  const handleCopy = (text: string, id: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCodeId(id);
    toast.info("Đã Sao Chép", `${label} đã được lưu vào clipboard.`);
    setTimeout(() => setCopiedCodeId(null), 2500);
  };

  const handleDownloadAsset = (tool: ToolDownloadItem) => {
    if (!tool.downloadableAsset) return;
    try {
      const content = tool.downloadableAsset.getContent(challenge);
      triggerFileDownload(tool.downloadableAsset.filename, content, tool.downloadableAsset.mime);
      toast.success(
        "Tải Xuống Thành Công!",
        `Đã lưu tệp ${tool.downloadableAsset.filename}${assetSha256 ? ` · SHA-256: ${assetSha256.slice(0, 12)}...` : ""}`
      );
    } catch (err) {
      toast.error("Lỗi Tải Xuống", "Không thể tạo tệp tải xuống: " + (err as Error).message);
    }
  };

  const handleDownloadSignedBundle = async (tool: ToolDownloadItem) => {
    if (!tool.downloadableAsset) return;
    try {
      const content = tool.downloadableAsset.getContent(challenge);
      const bundleName = `CyberLab_Challenge_${challenge.id}_${tool.id}.zip`;
      const result = await buildSignedZipBundle(
        [
          {
            filename: tool.downloadableAsset.filename,
            content,
            mime: tool.downloadableAsset.mime
          }
        ],
        bundleName
      );
      triggerBlobDownload(bundleName, result.zipBlob);
      toast.success(
        "Đã Đóng Gói .ZIP Kèm SBOM & ECDSA",
        `${bundleName} (nén ${result.attestation.compressionRatioPct}% · SHA256SUMS + MANIFEST.spdx.json)`
      );
    } catch (err) {
      toast.error("Lỗi Đóng Gói ZIP", (err as Error).message);
    }
  };

  const artifactName = challenge.mockArtifactData?.filename || "artifact_evidence.raw";

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950/40 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="p-1.5 rounded-lg bg-blue-500/20 text-blue-400 border border-blue-500/30">
              <Cpu className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-bold text-white tracking-wide">
              Công Cụ Tác Chiến Khuyến Nghị Cho Bài #{challenge.id}
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              {recommendedTools.length} CÔNG CỤ CHUYÊN DỤNG
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Đầy đủ link tải chính thức (Windows, Kali Linux, macOS, Docker), tài liệu cài đặt, cờ tham số và quy trình tác chiến từng bước cho "{challenge.title}".
          </p>
        </div>

        {currentTool.downloadableAsset && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleDownloadAsset(currentTool)}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Tải Script {currentTool.downloadableAsset.filename}</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownloadSignedBundle(currentTool)}
              className="px-3 py-2 rounded-xl border border-emerald-500/40 bg-emerald-950/40 hover:bg-emerald-900/50 text-emerald-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Đóng gói script kèm SHA256SUMS.txt & chữ ký ECDSA P-256"
            >
              <FolderDown className="w-4 h-4" />
              <span>Gói .ZIP + SBOM</span>
            </button>
          </div>
        )}
      </div>

      {/* Tool Selector Buttons */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {recommendedTools.map(tool => {
          const isSelected = selectedToolId === tool.id;
          return (
            <button
              key={tool.id}
              onClick={() => setSelectedToolId(tool.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 shrink-0 transition-all cursor-pointer border ${
                isSelected
                  ? "bg-slate-850 text-white border-blue-500 shadow-md shadow-blue-950/40"
                  : "bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700"
              }`}
            >
              <Terminal className={`w-3.5 h-3.5 ${isSelected ? "text-blue-400" : "text-slate-500"}`} />
              <span>{tool.name.split("(")[0].trim()}</span>
              <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono ${tool.badgeColor}`}>
                {tool.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Tool Container */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
        {/* Tool Header & Quick Access */}
        <div className="p-4 bg-slate-900/90 border-b border-slate-800">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="text-sm sm:text-base font-bold text-white">{currentTool.name}</h4>
                <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${currentTool.badgeColor}`}>
                  {currentTool.badge}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded font-mono text-slate-400 bg-slate-800 border border-slate-700 uppercase">
                  {currentTool.category}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
                {currentTool.description}
              </p>
            </div>

            {/* Quick Links / Official Releases */}
            <div className="flex items-center gap-2 flex-wrap shrink-0">
              {currentTool.downloadLinks?.webApp && (
                <a
                  href={currentTool.downloadLinks.webApp.url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 hover:text-emerald-200 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-emerald-500/40"
                  title="Mở công cụ trực tuyến trong tab mới"
                >
                  <Globe className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{currentTool.downloadLinks.webApp.label || "Mở Web App"}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}

              {currentTool.officialSite && (
                <a
                  href={currentTool.officialSite}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium flex items-center gap-1.5 transition-colors border border-slate-700"
                  title="Trang chủ chính thức của phần mềm"
                >
                  <span>Trang Chủ</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>
              )}

              {currentTool.downloadLinks?.github && (
                <a
                  href={currentTool.downloadLinks.github}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium flex items-center gap-1.5 transition-colors border border-slate-700"
                  title="Kho mã nguồn và bản phát hành GitHub Releases"
                >
                  <Code className="w-3.5 h-3.5 text-blue-400" />
                  <span>GitHub Releases</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>
              )}
            </div>
          </div>

          {/* Quick Platform Download Cards */}
          {currentTool.downloadLinks && (
            <div className="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
              {/* Windows */}
              <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800/90 flex flex-col justify-between gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-blue-300 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                    Windows (GUI/CLI)
                  </span>
                  {currentTool.downloadLinks.windows?.url && (
                    <a
                      href={currentTool.downloadLinks.windows.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] text-blue-400 hover:underline flex items-center gap-0.5"
                    >
                      <span>Tải .exe/.zip</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  )}
                </div>
                {currentTool.downloadLinks.windows?.cmd ? (
                  <button
                    onClick={() =>
                      handleCopy(currentTool.downloadLinks!.windows!.cmd!, "dl-win", "Lệnh cài Windows")
                    }
                    className="p-1.5 rounded bg-slate-900 text-left font-mono text-[10px] text-slate-300 hover:text-white flex items-center justify-between group cursor-pointer overflow-hidden"
                    title="Bấm để sao chép lệnh cài đặt Windows"
                  >
                    <span className="truncate">{currentTool.downloadLinks.windows.cmd}</span>
                    <Copy className="w-3 h-3 shrink-0 ml-1 text-slate-500 group-hover:text-blue-400" />
                  </button>
                ) : (
                  <span className="text-[11px] text-slate-400">Tải bộ cài từ trang phát hành chính thức</span>
                )}
              </div>

              {/* Linux */}
              <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800/90 flex flex-col justify-between gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-emerald-300 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    Kali / Ubuntu Linux
                  </span>
                  {currentTool.downloadLinks.linux?.url && (
                    <a
                      href={currentTool.downloadLinks.linux.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] text-emerald-400 hover:underline flex items-center gap-0.5"
                    >
                      <span>Tải .deb/tar</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  )}
                </div>
                {currentTool.downloadLinks.linux?.cmd ? (
                  <button
                    onClick={() =>
                      handleCopy(currentTool.downloadLinks!.linux!.cmd!, "dl-linux", "Lệnh cài Linux")
                    }
                    className="p-1.5 rounded bg-slate-900 text-left font-mono text-[10px] text-slate-300 hover:text-white flex items-center justify-between group cursor-pointer overflow-hidden"
                    title="Bấm để sao chép lệnh cài đặt Linux"
                  >
                    <span className="truncate">{currentTool.downloadLinks.linux.cmd}</span>
                    <Copy className="w-3 h-3 shrink-0 ml-1 text-slate-500 group-hover:text-emerald-400" />
                  </button>
                ) : (
                  <span className="text-[11px] text-slate-400">Cài đặt qua kho phần mềm chính thức</span>
                )}
              </div>

              {/* macOS */}
              <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800/90 flex flex-col justify-between gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-cyan-300 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                    macOS (Homebrew)
                  </span>
                  {currentTool.downloadLinks.macos?.url && (
                    <a
                      href={currentTool.downloadLinks.macos.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] text-cyan-400 hover:underline flex items-center gap-0.5"
                    >
                      <span>Tải .dmg</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  )}
                </div>
                {currentTool.downloadLinks.macos?.cmd ? (
                  <button
                    onClick={() =>
                      handleCopy(currentTool.downloadLinks!.macos!.cmd!, "dl-mac", "Lệnh cài macOS")
                    }
                    className="p-1.5 rounded bg-slate-900 text-left font-mono text-[10px] text-slate-300 hover:text-white flex items-center justify-between group cursor-pointer overflow-hidden"
                    title="Bấm để sao chép lệnh cài đặt macOS"
                  >
                    <span className="truncate">{currentTool.downloadLinks.macos.cmd}</span>
                    <Copy className="w-3 h-3 shrink-0 ml-1 text-slate-500 group-hover:text-cyan-400" />
                  </button>
                ) : (
                  <span className="text-[11px] text-slate-400">Cài đặt qua Homebrew / Terminal</span>
                )}
              </div>

              {/* Docker */}
              <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800/90 flex flex-col justify-between gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-purple-300 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400"></span>
                    Docker Sandbox
                  </span>
                  <span className="text-[9px] px-1 rounded bg-purple-500/20 text-purple-300 font-mono">
                    Isolated
                  </span>
                </div>
                {currentTool.downloadLinks.docker?.runCmd ? (
                  <button
                    onClick={() =>
                      handleCopy(currentTool.downloadLinks!.docker!.runCmd, "dl-dock", "Lệnh Docker")
                    }
                    className="p-1.5 rounded bg-slate-900 text-left font-mono text-[10px] text-slate-300 hover:text-white flex items-center justify-between group cursor-pointer overflow-hidden"
                    title="Bấm để sao chép lệnh Docker Run"
                  >
                    <span className="truncate">{currentTool.downloadLinks.docker.runCmd}</span>
                    <Copy className="w-3 h-3 shrink-0 ml-1 text-slate-500 group-hover:text-purple-400" />
                  </button>
                ) : (
                  <span className="text-[11px] text-slate-400">Khuyến nghị chạy trong môi trường sandbox</span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sub-Tabs Navigation */}
        <div className="px-4 bg-slate-950 border-b border-slate-800 flex items-center gap-1.5 overflow-x-auto text-xs scrollbar-none">
          {[
            { id: "workflow", label: "1. Quy Trình & Lệnh Mẫu", icon: Terminal },
            { id: "install", label: "2. Hướng Dẫn Cài Đặt (4 OS)", icon: HardDrive },
            { id: "params", label: "3. Cờ Tham Số & Cú Pháp", icon: Sliders },
            { id: "cheatsheet", label: "4. Bảng Tra Cứu Lệnh", icon: BookOpen },
            { id: "tips", label: "5. Mẹo & Cạm Bẫy (Pro Tips)", icon: Lightbulb },
            { id: "script", label: "6. Script Tự Động Hóa (.py)", icon: FileCode }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`py-2.5 px-3 font-semibold border-b-2 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                  isActive
                    ? "border-blue-500 text-blue-400 bg-slate-900/70"
                    : "border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/30"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Sub-Tab Content Body */}
        <div className="p-4 space-y-4">
          {/* SubTab 1: Workflow & Field Commands */}
          {activeSubTab === "workflow" && (
            <div className="space-y-4">
              {/* Step by Step Triage Flow */}
              {currentTool.usageGuide.stepByStepTriage && currentTool.usageGuide.stepByStepTriage.length > 0 && (
                <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800">
                  <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-2.5 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-emerald-400" />
                    <span>Quy Trình Tác Chiến Từng Bước Với {currentTool.name.split("(")[0]}</span>
                  </h5>
                  <div className="space-y-2.5">
                    {currentTool.usageGuide.stepByStepTriage.map(step => (
                      <div
                        key={step.step}
                        className="p-3 rounded-lg bg-slate-950 border border-slate-800/80 flex flex-col gap-1.5"
                      >
                        <div className="flex items-start gap-2">
                          <span className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 font-mono font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                            {step.step}
                          </span>
                          <div className="flex-1">
                            <span className="font-bold text-slate-200 text-xs">{step.title}: </span>
                            <span className="text-slate-300 text-xs leading-relaxed">{step.detail}</span>
                          </div>
                        </div>

                        {step.command && (
                          <div className="flex items-center justify-between bg-slate-900 px-2.5 py-1.5 rounded border border-slate-800/90 text-xs mt-1">
                            <code className="text-emerald-300 font-mono text-[11px] truncate">
                              {step.command}
                            </code>
                            <button
                              onClick={() => handleCopy(step.command!, `step-${step.step}`, step.title)}
                              className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 cursor-pointer shrink-0 ml-2"
                              title="Sao chép lệnh"
                            >
                              {copiedCodeId === `step-${step.step}` ? (
                                <Check className="w-3 h-3 text-emerald-400" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Standard Syntax */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-blue-400" />
                    <span>Cú pháp dòng lệnh tổng quát:</span>
                  </span>
                  <button
                    onClick={() => handleCopy(currentTool.usageGuide.syntax, "syntax", "Cú pháp")}
                    className="text-[11px] text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer"
                  >
                    {copiedCodeId === "syntax" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedCodeId === "syntax" ? "Đã chép" : "Sao chép cú pháp"}</span>
                  </button>
                </div>
                <code className="block bg-slate-900 border border-slate-800 p-3 rounded-lg text-emerald-400 font-mono text-xs select-all">
                  {currentTool.usageGuide.syntax}
                </code>
              </div>

              {/* Challenge-Specific Command */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Lệnh thực chiến áp dụng trực tiếp cho bài #{challenge.id} (Tệp "{artifactName}"):</span>
                  </span>
                  <button
                    onClick={() => handleCopy(currentTool.usageGuide.exampleCommand, "example", "Lệnh thực chiến")}
                    className="text-[11px] text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer font-semibold"
                  >
                    {copiedCodeId === "example" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedCodeId === "example" ? "Đã chép lệnh" : "Sao chép lệnh này"}</span>
                  </button>
                </div>
                <code className="block bg-slate-900 border border-amber-500/30 p-3 rounded-lg text-cyan-300 font-mono text-xs select-all shadow-inner">
                  {currentTool.usageGuide.exampleCommand}
                </code>
              </div>

              {/* Explanation Callout */}
              <div className="p-3.5 rounded-lg bg-slate-900/80 border border-slate-800 text-xs text-slate-300 leading-relaxed flex items-start gap-2.5">
                <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white">Cơ chế & Mục tiêu giải bài: </strong>
                  {currentTool.usageGuide.explanation}
                </div>
              </div>
            </div>
          )}

          {/* SubTab 2: Install Guide */}
          {activeSubTab === "install" && (
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-blue-950/20 border border-blue-500/20 text-xs text-slate-300 flex items-center gap-2">
                <Info className="w-4 h-4 text-blue-400 shrink-0" />
                <span>
                  Lựa chọn câu lệnh tương ứng với hệ điều hành của bạn. Nhấn nút <strong>Chép lệnh</strong> để dán trực tiếp vào Terminal / PowerShell.
                </span>
              </div>

              <div className="space-y-2.5">
                {/* Kali / Ubuntu */}
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-xs text-white flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                      Kali Linux / Debian / Ubuntu:
                    </span>
                    <button
                      onClick={() => handleCopy(currentTool.installGuide.kaliUbuntu, "inst-kali", "Lệnh cài Kali")}
                      className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      {copiedCodeId === "inst-kali" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedCodeId === "inst-kali" ? "Đã chép" : "Chép lệnh"}</span>
                    </button>
                  </div>
                  <code className="block bg-slate-950 p-2.5 rounded text-emerald-300 font-mono text-xs select-all">
                    {currentTool.installGuide.kaliUbuntu}
                  </code>
                </div>

                {/* macOS */}
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-xs text-white flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                      macOS (Homebrew):
                    </span>
                    <button
                      onClick={() => handleCopy(currentTool.installGuide.macos, "inst-mac", "Lệnh cài macOS")}
                      className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      {copiedCodeId === "inst-mac" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedCodeId === "inst-mac" ? "Đã chép" : "Chép lệnh"}</span>
                    </button>
                  </div>
                  <code className="block bg-slate-950 p-2.5 rounded text-cyan-300 font-mono text-xs select-all">
                    {currentTool.installGuide.macos}
                  </code>
                </div>

                {/* Windows */}
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-xs text-white flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                      Windows (PowerShell / Winget / Choco):
                    </span>
                    <button
                      onClick={() => handleCopy(currentTool.installGuide.windows, "inst-win", "Lệnh cài Windows")}
                      className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      {copiedCodeId === "inst-win" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedCodeId === "inst-win" ? "Đã chép" : "Chép lệnh"}</span>
                    </button>
                  </div>
                  <code className="block bg-slate-950 p-2.5 rounded text-blue-300 font-mono text-xs select-all">
                    {currentTool.installGuide.windows}
                  </code>
                </div>

                {/* Docker */}
                {currentTool.installGuide.docker && (
                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-xs text-white flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-purple-400"></span>
                        Docker Sandbox (Chạy cô lập an toàn):
                      </span>
                      <button
                        onClick={() => handleCopy(currentTool.installGuide.docker!, "inst-doc", "Lệnh chạy Docker")}
                        className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                      >
                        {copiedCodeId === "inst-doc" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedCodeId === "inst-doc" ? "Đã chép" : "Chép lệnh"}</span>
                      </button>
                    </div>
                    <code className="block bg-slate-950 p-2.5 rounded text-purple-300 font-mono text-xs select-all">
                      {currentTool.installGuide.docker}
                    </code>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SubTab 3: Parameters & Syntax Matrix */}
          {activeSubTab === "params" && (
            <div className="space-y-3">
              <div className="text-xs text-slate-400">
                Bảng phân tích ý nghĩa các cờ tham số (Flags) quan trọng thường dùng của <strong>{currentTool.name}</strong>:
              </div>

              {currentTool.usageGuide.parameters && currentTool.usageGuide.parameters.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border border-slate-800 rounded-lg overflow-hidden">
                    <thead className="bg-slate-900 text-slate-300 border-b border-slate-800 font-semibold">
                      <tr>
                        <th className="p-2.5">Cờ Tham Số (Flag)</th>
                        <th className="p-2.5">Kiểu Dữ Liệu</th>
                        <th className="p-2.5">Ý Nghĩa & Tác Dụng</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 bg-slate-950">
                      {currentTool.usageGuide.parameters.map((param, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/50">
                          <td className="p-2.5 font-mono text-emerald-400 font-bold whitespace-nowrap">
                            {param.flag}
                          </td>
                          <td className="p-2.5 font-mono text-blue-300 text-[11px]">
                            {param.type}
                          </td>
                          <td className="p-2.5 text-slate-300 leading-relaxed">
                            {param.description}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-6 rounded-lg bg-slate-900 text-center text-xs text-slate-400">
                  Xem thêm chi tiết các cờ nâng cao qua lệnh: <code className="text-emerald-400 font-mono">{currentTool.name.split(" ")[0].toLowerCase()} --help</code>
                </div>
              )}
            </div>
          )}

          {/* SubTab 4: Cheatsheet */}
          {activeSubTab === "cheatsheet" && (
            <div className="space-y-2">
              <div className="text-xs text-slate-400 mb-2">
                Các câu lệnh thực chiến hay dùng nhất trong các cuộc thi CTF và điều tra sự cố DFIR/SOC:
              </div>
              <div className="space-y-2">
                {currentTool.usageGuide.cheatsheet.map((item, idx) => {
                  const [cmd, ...descParts] = item.split(" : ");
                  const desc = descParts.join(" : ");
                  return (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg bg-slate-900 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 group hover:border-slate-700"
                    >
                      <code className="text-emerald-300 font-mono text-xs select-all font-semibold">
                        {cmd}
                      </code>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] text-slate-400 italic">{desc}</span>
                        <button
                          onClick={() => handleCopy(cmd, `cs-${idx}`, cmd)}
                          className="text-slate-500 hover:text-white p-1 rounded hover:bg-slate-800 cursor-pointer"
                          title="Sao chép lệnh này"
                        >
                          {copiedCodeId === `cs-${idx}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SubTab 5: Pro Tips & Pitfalls */}
          {activeSubTab === "tips" && (
            <div className="space-y-3">
              {/* Pro Tips */}
              {currentTool.usageGuide.proTips && currentTool.usageGuide.proTips.length > 0 && (
                <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/20 space-y-2">
                  <h5 className="text-xs font-bold text-emerald-400 flex items-center gap-2 uppercase tracking-wider">
                    <Lightbulb className="w-4 h-4" />
                    <span>Mẹo Tác Chiến Từ Chuyên Gia (Pro Tips)</span>
                  </h5>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {currentTool.usageGuide.proTips.map((tip, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-emerald-400 font-bold">•</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Pitfalls */}
              {currentTool.usageGuide.pitfalls && currentTool.usageGuide.pitfalls.length > 0 && (
                <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/20 space-y-2">
                  <h5 className="text-xs font-bold text-amber-400 flex items-center gap-2 uppercase tracking-wider">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Cạm Bẫy Phân Tích & Cách Khắc Phục (Pitfalls)</span>
                  </h5>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {currentTool.usageGuide.pitfalls.map((pitfall, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-amber-400 font-bold">•</span>
                        <span>{pitfall}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* SubTab 6: Automation Script */}
          {activeSubTab === "script" && (
            <div className="space-y-3">
              {currentTool.downloadableAsset ? (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-white">
                        {currentTool.downloadableAsset.filename}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 font-mono">
                        {currentTool.downloadableAsset.filetype}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          handleCopy(
                            currentTool.downloadableAsset!.getContent(challenge),
                            "script-src",
                            currentTool.downloadableAsset!.filename
                          )
                        }
                        className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        {copiedCodeId === "script-src" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedCodeId === "script-src" ? "Đã chép mã" : "Sao chép Script"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDownloadAsset(currentTool)}
                        className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Tải Về</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDownloadSignedBundle(currentTool)}
                        className="px-2.5 py-1 rounded border border-cyan-500/40 bg-cyan-950/40 hover:bg-cyan-900/50 text-cyan-300 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <FolderDown className="w-3.5 h-3.5" />
                        <span>.ZIP + SBOM</span>
                      </button>
                    </div>
                  </div>

                  {assetSha256 && (
                    <div className="mb-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400 tabular-nums">
                      <span className="truncate">
                        SHA-256: <strong className="text-emerald-300">{assetSha256}</strong>
                      </span>
                      <span className="text-cyan-300">
                        Entropy: {auditArtifactSecurity(currentTool.downloadableAsset.getContent(challenge)).shannonEntropy} H · Air-Gap Clean
                      </span>
                    </div>
                  )}

                  <pre className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-emerald-400 font-mono text-xs overflow-x-auto max-h-[300px] leading-relaxed whitespace-pre select-all">
                    {currentTool.downloadableAsset.getContent(challenge)}
                  </pre>
                </div>
              ) : (
                <div className="p-6 text-center text-slate-400 text-xs">
                  Không có script tự động hóa riêng cho công cụ này.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
