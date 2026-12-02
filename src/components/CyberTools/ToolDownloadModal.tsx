import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  CheckSquare,
  Code2,
  Copy,
  CreditCard,
  Download,
  FileArchive,
  FileCheck2,
  FileCode,
  FileText,
  FolderArchive,
  HardDriveDownload,
  Info,
  Layers,
  Lock,
  Radar,
  Search,
  ShieldAlert,
  ShieldCheck,
  Square,
  Terminal,
  Upload,
  X
} from "lucide-react";
import { useToast } from "../../context/ToastContext";
import {
  auditArtifactSecurity,
  buildSignedZipBundle,
  computeCRC32,
  computeSHA256,
  computeSHA512,
  formatCRC32Hex,
  generateSelfExtractingShellBundle,
  PackagerInputFile,
  scoreFuzzyBM25,
  SignedBundleAttestation,
  StaticAuditResult,
  triggerBlobDownload,
  verifyBundleAttestation
} from "../../utils/tacticalPackager";
import {
  triggerFileDownload,
  generateDecoderOfflineHTML,
  generateDecoderPythonScript,
  generateEVTXOfflineHTML,
  generateEVTXPythonScript,
  generateEVTXDatasetJSON,
  generateSigmaRulesYAML,
  generateCCCDOfflineHTML,
  generateCCCDPythonScript,
  generateCCCDProvincesJSON,
  generateTerminalOfflineHTML,
  generateTerminalBashScript,
  generateTerminalPythonScript,
  generateAllInOneSuiteHTML,
  generatePlaybookOfflineHTML,
  generatePlaybookSOPMarkdown,
  generatePlaybookPythonScript,
  generateHostGuardianPythonScript,
  generateEbpfNftablesShieldScript
} from "./toolDownloadGenerator";

interface ToolDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTool?: "all" | "playbook" | "decoder" | "evtx" | "cccd" | "terminal" | "sandbox" | "host";
}

interface ToolFileSpec {
  id: string;
  name: string;
  type: string;
  mime: string;
  badge: string;
  desc: string;
  tags: string;
  getContent: () => string;
}

interface ToolSuiteSpec {
  id: string;
  name: string;
  category: string;
  version: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  files: ToolFileSpec[];
}

interface ComputedFileMeta {
  sha256: string;
  sha512Short: string;
  crc32: string;
  audit: StaticAuditResult;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export const ToolDownloadModal: React.FC<ToolDownloadModalProps> = ({
  isOpen,
  onClose,
  initialTool = "all"
}) => {
  const { toast } = useToast();
  const [activeCategory, setActiveCategory] = useState<string>(initialTool);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedFileIds, setSelectedFileIds] = useState<Set<string>>(new Set());
  const [fileMetaMap, setFileMetaMap] = useState<Record<string, ComputedFileMeta>>({});
  const [previewFile, setPreviewFile] = useState<{ suiteName: string; file: ToolFileSpec; content: string } | null>(null);
  const [packagingBusy, setPackagingBusy] = useState<"zip" | "sh" | null>(null);
  const [lastAttestation, setLastAttestation] = useState<SignedBundleAttestation | null>(null);
  const [attestationVerified, setAttestationVerified] = useState<boolean | null>(null);
  const [showVerifierPanel, setShowVerifierPanel] = useState<boolean>(false);
  const [localVerifyResult, setLocalVerifyResult] = useState<{
    filename: string;
    size: number;
    sha256: string;
    crc32: string;
    matchedTool?: string;
  } | null>(null);
  const [decoderExportDepth, setDecoderExportDepth] = useState<1 | 2 | 3>(1);

  useEffect(() => {
    setActiveCategory(initialTool);
  }, [initialTool]);

  const toolsData: ToolSuiteSpec[] = useMemo(
    () => [
      {
        id: "host",
        name: "Host Port Guardian & Zero-Trust Kernel Shield",
        category: "host",
        version: "v5.0 PRO",
        icon: Radar,
        description:
          "Đọc bảng socket /proc/net/tcp*, ánh xạ Inode → PID, tính Shannon Entropy + χ² Uniformity và tạo quy tắc tường lửa nftables chặn IP tấn công.",
        files: [
          {
            id: "host-py",
            name: "host_port_guardian.py",
            type: "Python 3 Linux Kernel CLI",
            mime: "text/x-python;charset=utf-8",
            badge: "Python 3 CLI",
            desc: "Quét cổng LISTEN, ánh xạ PID từ /proc/<pid>/fd và kiểm định entropy/χ² trên luồng tệp hoặc log.",
            tags: "linux proc net tcp pid inode entropy chi-square port scan guardian",
            getContent: generateHostGuardianPythonScript
          },
          {
            id: "host-sh",
            name: "ebpf_nftables_shield.sh",
            type: "Bash Kernel Containment Script",
            mime: "application/x-sh;charset=utf-8",
            badge: "Bash Shield",
            desc: "Sinh quy tắc nftables drop IP độc hại và kiểm tra socket đang mở trên máy chủ Linux.",
            tags: "nftables ebpf firewall drop ip containment linux server",
            getContent: generateEbpfNftablesShieldScript
          }
        ]
      },
      {
        id: "decoder",
        name: "CyberChef Mini & Cryptographic Engineering Studio",
        category: "decoder",
        version: "v4.5 PRO",
        icon: Terminal,
        description:
          "Giải mã 1 cấp, 2 cấp, 3 cấp lồng nhau (Base64, Base32, Hex, URL, ROT-N, Morse, Binary, XOR); quét vét cạn 25 khóa Caesar & 256 khóa XOR.",
        files: [
          {
            id: "dec-html",
            name: `CyberLab_Decoder_Studio_${decoderExportDepth}Cap_Offline.html`,
            type: "Web App Offline (HTML5 + CSS + JS)",
            mime: "text/html;charset=utf-8",
            badge: `HTML · ${decoderExportDepth} Cấp`,
            desc: `Trang web độc lập mặc định ${decoderExportDepth} cấp giải mã, cho phép chuyển đổi linh hoạt 1/2/3 cấp ngay khi chạy offline.`,
            tags: "base64 base32 hex rot13 morse xor cyberchef decoder offline html 1 cap 2 cap 3 cap",
            getContent: () => generateDecoderOfflineHTML({ defaultDepth: decoderExportDepth })
          },
          {
            id: "dec-py",
            name: `cyberlab_crypto_solver_${decoderExportDepth}cap.py`,
            type: "Python 3 CLI",
            mime: "text/x-python;charset=utf-8",
            badge: `Python 3 · ${decoderExportDepth} Cấp`,
            desc: `Script CLI mặc định ${decoderExportDepth} cấp hỗ trợ --depth 1|2|3, --op1/--op2/--op3, --chain, --caesar-bruteforce, --xor-bruteforce, --magic.`,
            tags: "python cli crypto solver xor caesar magic auto decode depth chain",
            getContent: () => generateDecoderPythonScript({ defaultDepth: decoderExportDepth })
          }
        ]
      },
      {
        id: "evtx",
        name: "EVTX & Sysmon Log Hunter (Forensics & SIEM)",
        category: "evtx",
        version: "v4.5 PRO",
        icon: FileText,
        description:
          "Điều tra hiện trường sự cố số, phân tích chuỗi tấn công MITRE ATT&CK, phát hiện xóa vết nhật ký Event 1102 và bộ quy tắc Sigma Rules.",
        files: [
          {
            id: "evtx-html",
            name: "CyberLab_EVTX_Hunter_Offline.html",
            type: "Web App Offline (HTML5 + CSS + JS)",
            mime: "text/html;charset=utf-8",
            badge: "HTML Standalone",
            desc: "Bộ phân tích sự kiện Windows Security/Sysmon chạy offline với bộ lọc Event ID.",
            tags: "evtx sysmon windows event 1102 4688 4104 forensics offline",
            getContent: generateEVTXOfflineHTML
          },
          {
            id: "evtx-py",
            name: "evtx_hunter.py",
            type: "Python 3 CLI",
            mime: "text/x-python;charset=utf-8",
            badge: "Python 3 CLI",
            desc: "Công cụ dòng lệnh quét sự kiện đáng ngờ và trích xuất cờ ẩn trong log.",
            tags: "evtx hunter python lsass mimikatz sigma forensics",
            getContent: generateEVTXPythonScript
          },
          {
            id: "evtx-json",
            name: "cyberlab_evtx_evidence.json",
            type: "Dataset JSON",
            mime: "application/json;charset=utf-8",
            badge: "Dataset JSON",
            desc: "Tập 14 sự kiện điều tra số mẫu kèm chi tiết XML, mã kỹ thuật MITRE và cờ xác thực.",
            tags: "evtx dataset json evidence mitre",
            getContent: generateEVTXDatasetJSON
          },
          {
            id: "evtx-yml",
            name: "sigma_rules_bundle.yml",
            type: "Sigma Rules YAML",
            mime: "text/yaml;charset=utf-8",
            badge: "Sigma YAML",
            desc: "Bộ quy tắc Sigma phát hiện xóa nhật ký (T1070.001) và trích xuất bộ nhớ LSASS (T1003.001).",
            tags: "sigma rules yaml siem detection t1070 t1003",
            getContent: generateSigmaRulesYAML
          }
        ]
      },
      {
        id: "cccd",
        name: "OSINT CCCD & Căn Cước Inspector Việt Nam",
        category: "cccd",
        version: "v4.5 PRO",
        icon: CreditCard,
        description:
          "Giải mã cấu trúc 12 số CCCD theo Nghị định 137/2015/NĐ-CP, tra cứu 63 tỉnh thành, ma trận thế kỷ & giới tính và dò suy luận ngược.",
        files: [
          {
            id: "cccd-html",
            name: "CyberLab_CCCD_Inspector_Offline.html",
            type: "Web App Offline (HTML5 + CSS + JS)",
            mime: "text/html;charset=utf-8",
            badge: "HTML Standalone",
            desc: "Giao diện trực quan bóc tách 4 trường thông tin CCCD chạy độc lập không cần mạng.",
            tags: "osint cccd vietnam inspector offline html",
            getContent: generateCCCDOfflineHTML
          },
          {
            id: "cccd-py",
            name: "cccd_recon_tool.py",
            type: "Python 3 CLI",
            mime: "text/x-python;charset=utf-8",
            badge: "Python 3 CLI",
            desc: "Script phân tích và suy luận số CCCD từ thông tin OSINT trên terminal.",
            tags: "osint cccd python cli recon",
            getContent: generateCCCDPythonScript
          },
          {
            id: "cccd-json",
            name: "vietnam_63_provinces_cccd.json",
            type: "Reference JSON",
            mime: "application/json;charset=utf-8",
            badge: "Reference JSON",
            desc: "Bảng chuẩn danh mục mã số 63 tỉnh/thành phố từ 001 (Hà Nội) đến 096 (Cà Mau).",
            tags: "vietnam provinces cccd json lookup",
            getContent: generateCCCDProvincesJSON
          }
        ]
      },
      {
        id: "terminal",
        name: "Kali & SANS SIFT Tactical Terminal Simulator",
        category: "terminal",
        version: "v4.5 PRO",
        icon: Terminal,
        description:
          "Mô phỏng 4 trạm làm việc (Kali, SANS SIFT, Zeek/TShark, SOC Triage) với Volatility, AESKeyfind, TShark, Olevba và Strings.",
        files: [
          {
            id: "term-html",
            name: "CyberLab_Terminal_Simulator_Offline.html",
            type: "Web Terminal Offline (HTML5 + JS)",
            mime: "text/html;charset=utf-8",
            badge: "HTML Standalone",
            desc: "Trình giả lập terminal dòng lệnh chạy trực tiếp trên trình duyệt không cần máy ảo.",
            tags: "terminal simulator kali sift volatility tshark offline",
            getContent: generateTerminalOfflineHTML
          },
          {
            id: "term-sh",
            name: "kali_sift_cyberlab_toolkit.sh",
            type: "Bash Tactical Script",
            mime: "application/x-sh;charset=utf-8",
            badge: "Bash Script",
            desc: "Kịch bản shell tự động phân tích RAM, PCAP, VBA Macro trên môi trường Kali/SIFT thật.",
            tags: "bash script kali sift memory pcap macro",
            getContent: generateTerminalBashScript
          },
          {
            id: "term-py",
            name: "tactical_terminal_triage.py",
            type: "Python 3 CLI",
            mime: "text/x-python;charset=utf-8",
            badge: "Python 3 CLI",
            desc: "Công cụ điều tra số đa nền tảng hỗ trợ phân tích RAM (lsass), PCAP và OLE Macro.",
            tags: "python triage memory network vba",
            getContent: generateTerminalPythonScript
          }
        ]
      },
      {
        id: "playbook",
        name: "MITRE ATT&CK Incident Response Playbook Builder",
        category: "playbook",
        version: "v2.5 PRO",
        icon: Layers,
        description:
          "Quy trình ứng phó sự cố chuẩn MITRE ATT&CK và NIST SP 800-61 Rev. 2 hỗ trợ diễn tập tự động và xuất SOP.",
        files: [
          {
            id: "playbook-html",
            name: "CyberLab_Playbook_Runner_Offline.html",
            type: "Web App Offline (HTML5 + JS)",
            mime: "text/html;charset=utf-8",
            badge: "HTML Standalone",
            desc: "Ứng dụng web offline duyệt quy trình tác chiến chống Ransomware, Credential Theft.",
            tags: "mitre attack playbook ransomware nist offline",
            getContent: generatePlaybookOfflineHTML
          },
          {
            id: "playbook-sop-md",
            name: "Incident_Response_SOP_Template.md",
            type: "Markdown SOP (.md)",
            mime: "text/markdown;charset=utf-8",
            badge: "Markdown SOP",
            desc: "Mẫu tài liệu chuẩn SOP xử lý sự cố theo NIST SP 800-61 Rev. 2 và ma trận RACI.",
            tags: "sop markdown nist raci incident response",
            getContent: generatePlaybookSOPMarkdown
          },
          {
            id: "playbook-py",
            name: "playbook_incident_runner.py",
            type: "Python 3 CLI",
            mime: "text/x-python;charset=utf-8",
            badge: "Python 3 CLI",
            desc: "Script tự động diễn tập phản ứng sự cố theo từng bước MITRE ATT&CK.",
            tags: "playbook runner python drill incident response",
            getContent: generatePlaybookPythonScript
          }
        ]
      }
    ],
    [decoderExportDepth]
  );

  // Precompute hardware Web Crypto SHA-256, CRC-32, Entropy & Static Audit when modal opens
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    const computeAll = async () => {
      const nextMeta: Record<string, ComputedFileMeta> = {};
      const encoder = new TextEncoder();
      for (const suite of toolsData) {
        for (const f of suite.files) {
          const content = f.getContent();
          const bytes = encoder.encode(content);
          const [sha256, sha512] = await Promise.all([computeSHA256(bytes), computeSHA512(bytes)]);
          const crc32 = formatCRC32Hex(computeCRC32(bytes));
          const audit = auditArtifactSecurity(content);
          if (cancelled) return;
          nextMeta[f.id] = {
            sha256,
            sha512Short: sha512.slice(0, 24),
            crc32,
            audit
          };
        }
      }
      if (!cancelled) {
        setFileMetaMap(nextMeta);
      }
    };
    computeAll();
    return () => {
      cancelled = true;
    };
  }, [isOpen, toolsData]);

  // Rank & filter tools via BM25 + Trigram Fuzzy Search
  const filteredTools = useMemo(() => {
    const byCat =
      activeCategory === "all" || activeCategory === "sandbox"
        ? toolsData
        : toolsData.filter(t => t.category === activeCategory);

    if (!searchQuery.trim()) return byCat;

    return byCat
      .map(suite => {
        const matchedFiles = suite.files
          .map(f => ({
            file: f,
            score: scoreFuzzyBM25(searchQuery, {
              title: `${suite.name} ${f.name}`,
              tags: `${f.tags} ${f.badge} ${f.type}`,
              body: `${suite.description} ${f.desc}`
            })
          }))
          .filter(x => x.score > 0)
          .sort((a, b) => b.score - a.score);

        const maxScore = matchedFiles.reduce((m, x) => Math.max(m, x.score), 0);
        return {
          suite: { ...suite, files: matchedFiles.map(x => x.file) },
          score: maxScore
        };
      })
      .filter(x => x.suite.files.length > 0)
      .sort((a, b) => b.score - a.score)
      .map(x => x.suite);
  }, [toolsData, activeCategory, searchQuery]);

  const allFileIds = useMemo(
    () => toolsData.flatMap(s => s.files.map(f => f.id)),
    [toolsData]
  );

  const gatherFilesForPackaging = (): PackagerInputFile[] => {
    const targetIds = selectedFileIds.size > 0 ? selectedFileIds : new Set(allFileIds);
    const items: PackagerInputFile[] = [];
    for (const suite of toolsData) {
      for (const f of suite.files) {
        if (targetIds.has(f.id)) {
          items.push({
            filename: f.name,
            content: f.getContent(),
            mime: f.mime,
            category: suite.category,
            description: f.desc
          });
        }
      }
    }
    return items;
  };

  const handleToggleFileSelect = (id: string) => {
    setSelectedFileIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleSelectAll = () => {
    if (selectedFileIds.size === allFileIds.length) {
      setSelectedFileIds(new Set());
    } else {
      setSelectedFileIds(new Set(allFileIds));
    }
  };

  const handleDownloadSingle = (file: ToolFileSpec) => {
    try {
      const content = file.getContent();
      triggerFileDownload(file.name, content, file.mime);
      const meta = fileMetaMap[file.id];
      toast.success(
        "Tải Xuống Thành Công!",
        `${file.name} (${meta ? `SHA-256: ${meta.sha256.slice(0, 12)}...` : "Air-Gap Safe"})`
      );
    } catch (err) {
      toast.error("Lỗi Tải Tệp", "Không thể tạo tệp tải xuống: " + (err as Error).message);
    }
  };

  const handleBuildSignedZip = async () => {
    setPackagingBusy("zip");
    try {
      const inputs = gatherFilesForPackaging();
      const bundleName =
        selectedFileIds.size > 0
          ? `CyberLab_Selected_${inputs.length}_Tools_${Date.now()}.zip`
          : `CyberLab_Full_Tactical_Suite_${Date.now()}.zip`;
      const result = await buildSignedZipBundle(inputs, bundleName);
      triggerBlobDownload(bundleName, result.zipBlob);
      setLastAttestation(result.attestation);
      const isValid = await verifyBundleAttestation(result.attestation);
      setAttestationVerified(isValid);
      setShowVerifierPanel(true);

      toast.success(
        "Đóng Gói .ZIP Kèm Chữ Ký Số Thành Công",
        `${result.attestation.totalFiles} tệp · Nén ${result.attestation.compressionRatioPct}% (${result.attestation.compressionMethod}) · ECDSA P-256.`
      );
    } catch (err) {
      toast.error("Lỗi Đóng Gói ZIP", (err as Error).message);
    } finally {
      setPackagingBusy(null);
    }
  };

  const handleBuildSelfExtractingShell = async () => {
    setPackagingBusy("sh");
    try {
      const inputs = gatherFilesForPackaging();
      const script = await generateSelfExtractingShellBundle(inputs);
      const filename = `cyberlab_airgap_installer_${inputs.length}tools.run.sh`;
      triggerFileDownload(filename, script, "application/x-sh;charset=utf-8");
      toast.success(
        "Đã Tạo Gói Tự Giải Nén Linux/macOS",
        `${filename} tích hợp kiểm tra SHA-256 tự động khi chạy.`
      );
    } catch (err) {
      toast.error("Lỗi Tạo Gói .run.sh", (err as Error).message);
    } finally {
      setPackagingBusy(null);
    }
  };

  const handleVerifyLocalFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      const sha256 = await computeSHA256(buf);
      const crc32 = formatCRC32Hex(computeCRC32(buf));

      let matchedTool: string | undefined;
      for (const suite of toolsData) {
        for (const f of suite.files) {
          if (fileMetaMap[f.id]?.sha256 === sha256) {
            matchedTool = `${f.name} (${suite.version})`;
          }
        }
      }
      setLocalVerifyResult({
        filename: file.name,
        size: file.size,
        sha256,
        crc32,
        matchedTool
      });
      if (matchedTool) {
        toast.success("Khớp Chữ Ký Toàn Vẹn SHA-256!", `Tệp trùng khớp 100% với ${matchedTool}.`);
      } else {
        toast.info("Đã Tính Digest Tệp", `SHA-256: ${sha256.slice(0, 16)}... (Không trùng mẫu gốc CyberLab)`);
      }
    } catch (err) {
      toast.error("Lỗi Kiểm Tra Tệp", (err as Error).message);
    } finally {
      e.target.value = "";
    }
  };

  const handleCopyText = (id: string, text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.info("Đã Sao Chép", `${label} đã được lưu vào bộ nhớ tạm.`);
    setTimeout(() => setCopiedId(null), 2200);
  };

  if (!isOpen) return null;

  const selectedCount = selectedFileIds.size;
  const totalFilesCount = allFileIds.length;

  return (
    <div
      className="fixed inset-0 z-50 flex bg-slate-950 w-full h-full animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-label="Trung tâm tải về công cụ tác chiến"
    >
      <div className="bg-slate-900 w-full h-full flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="px-5 py-4 border-b border-slate-800 bg-slate-950 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400 shrink-0">
              <HardDriveDownload className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-display font-bold text-white">
                  Trung Tâm Đóng Gói & Tải Công Cụ Tác Chiến
                </h2>
                <span className="text-[11px] font-mono text-cyan-300">
                  DEFLATE ZIP · ECDSA P-256 · SHA-256 · SPDX SBOM
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Đóng gói đa tệp chuẩn PKZIP (RFC 1951 DEFLATE + CRC-32), ký số toàn vẹn Web Crypto ECDSA, kiểm định mã tĩnh & tạo bộ cài Air-Gapped.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowVerifierPanel(v => !v)}
              className={`h-9 px-3 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                showVerifierPanel
                  ? "bg-emerald-950/60 border-emerald-500/50 text-emerald-300"
                  : "bg-slate-900 border-slate-700 text-slate-300 hover:text-white"
              }`}
            >
              <FileCheck2 className="w-4 h-4" />
              <span>Kiểm Định SHA-256 & SBOM</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="h-9 w-9 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer shrink-0"
              title="Đóng cửa sổ"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Distribution & Cryptographic Packaging Toolbar */}
        <div className="px-5 py-3 bg-slate-950/80 border-b border-slate-800 flex flex-col xl:flex-row xl:items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <button
              type="button"
              onClick={handleToggleSelectAll}
              className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              {selectedCount === totalFilesCount ? (
                <CheckSquare className="w-3.5 h-3.5 text-cyan-400" />
              ) : (
                <Square className="w-3.5 h-3.5 text-slate-400" />
              )}
              <span>
                {selectedCount > 0 ? `Đã chọn ${selectedCount}/${totalFilesCount} tệp` : `Chọn tất cả (${totalFilesCount} tệp)`}
              </span>
            </button>
            <span className="text-slate-500 hidden sm:inline">·</span>
            <span className="text-slate-400">
              {selectedCount > 0
                ? "Các nút đóng gói bên phải sẽ xuất đúng danh sách tệp bạn đã tick."
                : "Chưa tick riêng lẻ — mặc định đóng gói toàn bộ 6 bộ công cụ."}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleBuildSignedZip}
              disabled={packagingBusy !== null}
              className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              <FileArchive className="w-4 h-4" />
              <span>
                {packagingBusy === "zip"
                  ? "Đang nén DEFLATE & Ký ECDSA..."
                  : selectedCount > 0
                  ? `Tải Gói .ZIP (${selectedCount} tệp + SBOM)`
                  : "Tải Trọn Bộ .ZIP (DEFLATE + ECDSA)"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleBuildSelfExtractingShell}
              disabled={packagingBusy !== null}
              className="px-3 py-2 rounded-lg border border-emerald-500/40 bg-emerald-950/40 hover:bg-emerald-900/50 text-emerald-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
              title="Tạo 1 file bash tự giải nén & tự kiểm tra SHA-256 trên Kali/Ubuntu/macOS"
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>{packagingBusy === "sh" ? "Đang tạo .run.sh..." : "Tải Installer Linux (.run.sh)"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                triggerFileDownload(
                  "CyberLab_Tactical_Suite_v4.5_Offline.html",
                  generateAllInOneSuiteHTML(),
                  "text/html;charset=utf-8"
                );
                toast.success("Đã Tải Trọn Bộ All-in-One HTML", "Mở trực tiếp trên trình duyệt không cần mạng.");
              }}
              className="px-3 py-2 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <FolderArchive className="w-3.5 h-3.5 text-indigo-400" />
              <span>All-in-One (.html)</span>
            </button>
          </div>
        </div>

        {/* Supply-Chain Attestation & Local SHA-256 Verifier Drawer */}
        {showVerifierPanel && (
          <div className="px-5 py-4 bg-slate-950 border-b border-emerald-500/30 grid grid-cols-1 lg:grid-cols-2 gap-4 shrink-0">
            {/* Bundle ECDSA Attestation */}
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-cyan-400" />
                  <span>Chứng Thực Đóng Gói & SBOM (ECDSA P-256)</span>
                </div>
                {lastAttestation && attestationVerified !== null && (
                  <span
                    className={`text-[11px] font-mono font-bold ${
                      attestationVerified ? "text-emerald-400" : "text-red-400"
                    }`}
                  >
                    {attestationVerified ? "CHỮ KÝ HỢP LỆ (VERIFIED)" : "CHỮ KÝ KHÔNG HỢP LỆ"}
                  </span>
                )}
              </div>

              {!lastAttestation ? (
                <p className="text-xs text-slate-400">
                  Nhấn <strong>Tải Gói .ZIP</strong> ở thanh công cụ trên để nén luồng DEFLATE (RFC 1951), tạo chữ ký số ECDSA P-256 và xuất kèm chứng thư SPDX SBOM.
                </p>
              ) : (
                <div className="space-y-2 text-[11px] font-mono text-slate-300 tabular-nums">
                  <div className="flex flex-wrap gap-x-3 gap-y-1">
                    <span>Tệp: <strong className="text-white">{lastAttestation.bundleName}</strong></span>
                    <span>·</span>
                    <span>Phương thức: <strong className="text-cyan-300">{lastAttestation.compressionMethod}</strong></span>
                    <span>·</span>
                    <span>Tiết kiệm: <strong className="text-emerald-400">{lastAttestation.compressionRatioPct}%</strong> ({formatBytes(lastAttestation.originalBytes)} → {formatBytes(lastAttestation.compressedBytes)})</span>
                  </div>
                  <div className="truncate text-slate-400">
                    Manifest SHA-256: <span className="text-slate-200">{lastAttestation.manifestHashSha256}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1 font-sans">
                    <button
                      type="button"
                      onClick={() =>
                        triggerFileDownload(
                          "MANIFEST.spdx.json",
                          JSON.stringify(lastAttestation, null, 2),
                          "application/json;charset=utf-8"
                        )
                      }
                      className="px-2.5 py-1 rounded border border-slate-700 bg-slate-950 hover:bg-slate-800 text-xs text-slate-200 cursor-pointer"
                    >
                      Tải Chứng Thư SBOM (.json)
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const ok = await verifyBundleAttestation(lastAttestation);
                        setAttestationVerified(ok);
                        if (ok) toast.success("Xác Thực ECDSA Thành Công", "Chữ ký P-256 khớp hoàn toàn với Manifest SHA-256.");
                      }}
                      className="px-2.5 py-1 rounded bg-emerald-600/90 hover:bg-emerald-500 text-xs text-white font-semibold cursor-pointer"
                    >
                      Kiểm Chứng Lại Chữ Ký
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Local File Integrity Checker */}
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Kiểm Tra Toàn Vẹn Tệp Đã Tải (SHA-256 & CRC-32)</span>
                </div>
                <label className="px-2.5 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-slate-950 text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Chọn Tệp Kiểm Tra</span>
                  <input type="file" className="hidden" onChange={handleVerifyLocalFile} />
                </label>
              </div>

              {!localVerifyResult ? (
                <p className="text-xs text-slate-400">
                  Chọn bất kỳ script `.py`, `.sh`, `.html` hoặc `.json` nào trên máy để đối chiếu tức thì mã băm SHA-256 và CRC-32 bằng Web Crypto API.
                </p>
              ) : (
                <div className="space-y-1 text-[11px] font-mono text-slate-300 tabular-nums">
                  <div className="flex items-center justify-between">
                    <span className="text-white font-bold">{localVerifyResult.filename} ({formatBytes(localVerifyResult.size)})</span>
                    <span className="text-cyan-300">CRC-32: {localVerifyResult.crc32}</span>
                  </div>
                  <div className="truncate text-slate-400">
                    SHA-256: <span className="text-slate-200">{localVerifyResult.sha256}</span>
                  </div>
                  <div className="font-sans pt-0.5">
                    {localVerifyResult.matchedTool ? (
                      <span className="text-emerald-400 font-semibold">
                        Khớp 100% nguyên bản: {localVerifyResult.matchedTool}
                      </span>
                    ) : (
                      <span className="text-amber-300">
                        Không khớp tệp gốc nào (tệp đã sửa đổi hoặc là tệp ngoài).
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Filter & BM25 Fuzzy Search Bar */}
        <div className="px-5 py-3 border-b border-slate-800 bg-slate-950/40 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: "all", label: `Tất Cả (${toolsData.length} bộ, ${totalFilesCount} tệp)` },
              { id: "host", label: "Host Guardian & Shield" },
              { id: "decoder", label: "Decoder Studio" },
              { id: "evtx", label: "EVTX Hunter" },
              { id: "cccd", label: "OSINT CCCD" },
              { id: "terminal", label: "Terminal SIFT" },
              { id: "playbook", label: "Playbook MITRE" }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeCategory === tab.id
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Tìm mờ BM25 (vd: xor, lsass, nftables, pid)..."
              className="w-full pl-8 pr-8 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-cyan-500/60"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Main Scrollable Content: Tools Grid + Optional Code Preview Split */}
        <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
          <div className={`overflow-y-auto p-5 space-y-5 ${previewFile ? "lg:w-7/12 border-b lg:border-b-0 lg:border-r border-slate-800" : "w-full"}`}>
            {filteredTools.length === 0 ? (
              <div className="p-10 text-center rounded-xl border border-dashed border-slate-800 text-slate-400 text-xs space-y-2">
                <div>Không tìm thấy công cụ nào khớp với truy vấn "{searchQuery}".</div>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setActiveCategory("all");
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Đặt lại bộ lọc
                </button>
              </div>
            ) : (
              filteredTools.map(tool => {
                const Icon = tool.icon;
                return (
                  <div
                    key={tool.id}
                    className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4"
                  >
                    {/* Suite Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
                      <div className="flex items-start sm:items-center gap-3">
                        <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-cyan-400 shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm sm:text-base font-bold text-white">{tool.name}</h3>
                            <span className="text-[11px] font-mono text-cyan-300">{tool.version}</span>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">{tool.description}</p>
                        </div>
                      </div>

                      {tool.id === "decoder" && (
                        <div className="flex items-center gap-1.5 p-1 rounded-lg bg-slate-900 border border-slate-800 shrink-0 self-start sm:self-center">
                          <span className="text-[11px] text-slate-400 px-1.5 font-medium whitespace-nowrap">Chế độ tải:</span>
                          {([1, 2, 3] as const).map(depth => {
                            const active = decoderExportDepth === depth;
                            const activeCls =
                              depth === 1
                                ? "bg-emerald-600 text-white"
                                : depth === 2
                                ? "bg-cyan-600 text-slate-950 font-bold"
                                : "bg-amber-500 text-slate-950 font-bold";
                            return (
                              <button
                                key={depth}
                                type="button"
                                onClick={() => setDecoderExportDepth(depth)}
                                className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                                  active ? activeCls : "text-slate-400 hover:text-white"
                                }`}
                              >
                                {depth} Cấp
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Files List */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {tool.files.map(file => {
                        const meta = fileMetaMap[file.id];
                        const isChecked = selectedFileIds.has(file.id);
                        const isPreviewing = previewFile?.file.id === file.id;

                        return (
                          <div
                            key={file.id}
                            className={`rounded-lg p-3.5 flex flex-col justify-between space-y-3 border transition-colors ${
                              isPreviewing
                                ? "bg-slate-900 border-cyan-500/60"
                                : isChecked
                                ? "bg-slate-900/95 border-blue-500/50"
                                : "bg-slate-900/80 border-slate-800 hover:border-slate-700"
                            }`}
                          >
                            <div className="space-y-2">
                              <div className="flex items-start justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleToggleFileSelect(file.id)}
                                  className="flex items-center gap-2 min-w-0 text-left cursor-pointer"
                                  title="Chọn để đóng gói hàng loạt vào .ZIP / .run.sh"
                                >
                                  {isChecked ? (
                                    <CheckSquare className="w-4 h-4 text-blue-400 shrink-0" />
                                  ) : (
                                    <Square className="w-4 h-4 text-slate-500 hover:text-slate-300 shrink-0" />
                                  )}
                                  <FileCode className="w-4 h-4 text-slate-400 shrink-0" />
                                  <span className="font-mono text-xs font-bold text-slate-100 truncate" title={file.name}>
                                    {file.name}
                                  </span>
                                </button>
                                <span className="text-[11px] font-mono text-cyan-300 shrink-0">
                                  {file.badge}
                                </span>
                              </div>

                              <p className="text-xs text-slate-400 leading-relaxed">{file.desc}</p>

                              {/* Technical & Cryptographic Metadata */}
                              <div className="pt-1 text-[11px] font-mono text-slate-400 space-y-1 tabular-nums">
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                  <span>{file.type}</span>
                                  <span>·</span>
                                  <span className="text-slate-200">{meta ? formatBytes(meta.audit.bytes) : "..."}</span>
                                  <span>·</span>
                                  <span>Entropy: {meta ? `${meta.audit.shannonEntropy} H` : "..."}</span>
                                </div>
                                {meta && (
                                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                                    <button
                                      type="button"
                                      onClick={() => handleCopyText(`sha-${file.id}`, meta.sha256, `SHA-256 ${file.name}`)}
                                      className="text-slate-400 hover:text-cyan-300 truncate cursor-pointer flex items-center gap-1"
                                      title={`Sao chép SHA-256 đầy đủ: ${meta.sha256}`}
                                    >
                                      <span>SHA-256: {meta.sha256.slice(0, 14)}…</span>
                                      <Copy className="w-3 h-3 shrink-0" />
                                    </button>
                                    <span
                                      className={`flex items-center gap-1 font-semibold ${
                                        meta.audit.airGapSafe ? "text-emerald-400" : "text-amber-300"
                                      }`}
                                    >
                                      {meta.audit.airGapSafe ? (
                                        <>
                                          <CheckCircle2 className="w-3 h-3" />
                                          <span>Air-Gap Clean</span>
                                        </>
                                      ) : (
                                        <>
                                          <ShieldAlert className="w-3 h-3" />
                                          <span>{meta.audit.riskFlags[0]}</span>
                                        </>
                                      )}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Card Actions */}
                            <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                              <button
                                type="button"
                                onClick={() => handleDownloadSingle(file)}
                                className="flex-1 py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>Tải Về</span>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewFile(
                                    isPreviewing
                                      ? null
                                      : { suiteName: tool.name, file, content: file.getContent() }
                                  )
                                }
                                className={`py-1.5 px-2.5 rounded-lg border text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                                  isPreviewing
                                    ? "bg-cyan-950/60 border-cyan-500/50 text-cyan-300"
                                    : "bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300 hover:text-white"
                                }`}
                                title="Kiểm định mã nguồn & thông số băm trước khi tải"
                              >
                                <Code2 className="w-3.5 h-3.5" />
                                <span>{isPreviewing ? "Đang Xem" : "Xem Mã"}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleCopyText(file.id, file.getContent(), file.name)}
                                className="py-1.5 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                                title="Sao chép toàn bộ mã nguồn"
                              >
                                {copiedId === file.id ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                    <span className="text-emerald-400 font-bold">Đã chép</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Pre-Download Source & Static Audit Inspector Pane */}
          {previewFile && (
            <div className="lg:w-5/12 bg-slate-950 flex flex-col overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2 bg-slate-900/70 shrink-0">
                <div className="min-w-0">
                  <div className="font-mono text-xs font-bold text-cyan-300 truncate">
                    {previewFile.file.name}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {previewFile.suiteName} · {fileMetaMap[previewFile.file.id]?.audit.lines ?? 0} dòng
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleDownloadSingle(previewFile.file)}
                    className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Tải Tệp</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewFile(null)}
                    className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
                    title="Đóng trình xem mã"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {fileMetaMap[previewFile.file.id] && (
                <div className="px-4 py-2.5 border-b border-slate-800 bg-slate-900/40 text-[11px] font-mono text-slate-300 space-y-1 tabular-nums shrink-0">
                  <div>
                    SHA-256: <span className="text-emerald-300 break-all">{fileMetaMap[previewFile.file.id].sha256}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-400">
                    <span>CRC-32: <strong className="text-slate-200">{fileMetaMap[previewFile.file.id].crc32}</strong></span>
                    <span>·</span>
                    <span>Entropy: <strong className="text-cyan-300">{fileMetaMap[previewFile.file.id].audit.shannonEntropy} H</strong></span>
                    <span>·</span>
                    <span className={fileMetaMap[previewFile.file.id].audit.airGapSafe ? "text-emerald-400" : "text-amber-300"}>
                      {fileMetaMap[previewFile.file.id].audit.airGapSafe
                        ? "Kiểm định tĩnh: Sạch 100% (Air-Gap)"
                        : `Lưu ý: ${fileMetaMap[previewFile.file.id].audit.riskFlags.join(", ")}`}
                    </span>
                  </div>
                </div>
              )}

              <pre className="flex-1 overflow-auto p-4 text-[11px] font-mono text-slate-300 leading-relaxed whitespace-pre">
                {previewFile.content}
              </pre>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-800 bg-slate-950 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400 shrink-0">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-blue-400 shrink-0" />
            <span>
              Mọi công cụ đều được băm kiểm định SHA-256 & đóng gói trực tiếp trên trình duyệt qua Web Crypto & Compression Streams API.
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer shrink-0"
          >
            Đóng Cửa Sổ
          </button>
        </div>
      </div>
    </div>
  );
};
