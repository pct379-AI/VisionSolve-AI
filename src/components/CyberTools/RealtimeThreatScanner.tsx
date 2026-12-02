import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  Play,
  Pause,
  RotateCcw,
  AlertTriangle,
  AlertOctagon,
  AlertCircle,
  FileCode,
  FileWarning,
  Bug,
  Terminal,
  Activity,
  Download,
  Search,
  Filter,
  CheckCircle2,
  Trash2,
  Archive,
  Eye,
  X,
  ExternalLink,
  ChevronRight,
  HardDrive,
  Cpu,
  Radio,
  Zap,
  Lock,
  Clock,
  Sparkles,
  Info,
  Server,
  Layers,
  ArrowRight,
  Radar,
  Brain
} from "lucide-react";
import { useToast } from "../../context/ToastContext";
import { useActivityLog } from "../../context/ActivityLogContext";
import { allChallenges } from "../../data/challengesData";
import { Challenge } from "../../types/cyber";
import { safeStorage } from "../../utils/safeStorage";
import { triggerFileDownload } from "./toolDownloadGenerator";
import { ThreatDetectionSummary, HistoricalScanRecord, ThreatIntelInputItem } from "./ThreatDetectionSummary";
import { HostPortAccessMonitor } from "./HostPortAccessMonitor";
import {
  useTrainedAIModel,
  evaluateLogsWithTrainedModel,
  LearnedDetectionRule
} from "../../utils/aiTrainingStore";

const SCAN_HISTORY_STORAGE_KEY = "cyberlab_threat_scanner_history_v1";
const DETECTED_INTEL_HISTORY_KEY = "cyberlab_threat_scanner_detected_history_v1";

function getSeverityRank(severity: string): number {
  const s = (severity || "").toLowerCase();
  if (s === "critical") return 4;
  if (s === "high") return 3;
  if (s === "medium") return 2;
  return 1;
}

function createInitialScanHistory(): HistoricalScanRecord[] {
  const now = Date.now();
  const day = 1000 * 60 * 60 * 24;
  return [
    {
      id: "hist-seed-1",
      timestamp: now - 1000 * 60 * 42,
      mode: "full",
      modeName: "Quét Toàn Diện Hệ Thống (Deep System Scan)",
      filesScanned: 148200,
      critical: 3,
      high: 3,
      medium: 2,
      low: 2,
      total: 10,
      status: "completed"
    },
    {
      id: "hist-seed-2",
      timestamp: now - 1000 * 60 * 135,
      mode: "network",
      modeName: "Quét Kết Nối Mạng & C2 Sockets",
      filesScanned: 12400,
      critical: 1,
      high: 2,
      medium: 2,
      low: 1,
      total: 6,
      status: "completed"
    },
    {
      id: "hist-seed-3",
      timestamp: now - 1000 * 60 * 290,
      mode: "quick",
      modeName: "Quét Nhanh (Quick Threat Sweep)",
      filesScanned: 24500,
      critical: 1,
      high: 1,
      medium: 1,
      low: 1,
      total: 4,
      status: "completed"
    },
    {
      id: "hist-seed-4",
      timestamp: now - 2 * day,
      mode: "memory",
      modeName: "Quét Bộ Nhớ RAM & Kernel (Memory Audit)",
      filesScanned: 8200,
      critical: 2,
      high: 2,
      medium: 1,
      low: 1,
      total: 6,
      status: "completed"
    },
    {
      id: "hist-seed-5",
      timestamp: now - 5 * day,
      mode: "full",
      modeName: "Quét Toàn Diện Hệ Thống (Deep System Scan)",
      filesScanned: 148200,
      critical: 2,
      high: 3,
      medium: 3,
      low: 1,
      total: 9,
      status: "completed"
    },
    {
      id: "hist-seed-6",
      timestamp: now - 9 * day,
      mode: "network",
      modeName: "Quét Kết Nối Mạng & C2 Sockets",
      filesScanned: 12400,
      critical: 1,
      high: 2,
      medium: 1,
      low: 1,
      total: 5,
      status: "completed"
    },
    {
      id: "hist-seed-7",
      timestamp: now - 14 * day,
      mode: "full",
      modeName: "Quét Toàn Diện Hệ Thống (Deep System Scan)",
      filesScanned: 148200,
      critical: 3,
      high: 2,
      medium: 2,
      low: 2,
      total: 9,
      status: "completed"
    },
    {
      id: "hist-seed-8",
      timestamp: now - 20 * day,
      mode: "quick",
      modeName: "Quét Nhanh (Quick Threat Sweep)",
      filesScanned: 24500,
      critical: 0,
      high: 2,
      medium: 1,
      low: 1,
      total: 4,
      status: "completed"
    },
    {
      id: "hist-seed-9",
      timestamp: now - 26 * day,
      mode: "memory",
      modeName: "Quét Bộ Nhớ RAM & Kernel (Memory Audit)",
      filesScanned: 8200,
      critical: 1,
      high: 1,
      medium: 2,
      low: 1,
      total: 5,
      status: "completed"
    }
  ];
}

export type ScanStatus = "idle" | "scanning" | "paused" | "completed" | "cancelled";
export type ScanMode = "quick" | "full" | "memory" | "network";
export type ThreatSeverity = "Low" | "Medium" | "High" | "Critical" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

/**
 * Returns color palettes and specific icons matching threat severity:
 * - Low: Xanh (Emerald / Green)
 * - Medium: Vàng (Yellow / Amber)
 * - High: Cam (Orange)
 * - Critical: Đỏ (Red / Rose)
 */
export const getSeverityConfig = (severity: ThreatSeverity | string) => {
  const s = (severity || "").toLowerCase();
  if (s === "critical") {
    return {
      label: "Critical",
      colorName: "đỏ",
      textColor: "text-red-400",
      bgColor: "bg-red-500/20",
      borderColor: "border-red-500/40",
      badgeColor: "bg-red-950/80 text-red-300 border-red-500/50",
      dotColor: "bg-red-500",
      shadowColor: "shadow-red-500/80",
      icon: <AlertOctagon className="w-4 h-4 text-red-500 shrink-0 animate-pulse" />
    };
  }
  if (s === "high") {
    return {
      label: "High",
      colorName: "cam",
      textColor: "text-orange-400",
      bgColor: "bg-orange-500/20",
      borderColor: "border-orange-500/40",
      badgeColor: "bg-orange-950/80 text-orange-300 border-orange-500/50",
      dotColor: "bg-orange-500",
      shadowColor: "shadow-orange-500/80",
      icon: <AlertTriangle className="w-4 h-4 text-orange-400 shrink-0" />
    };
  }
  if (s === "medium") {
    return {
      label: "Medium",
      colorName: "vàng",
      textColor: "text-yellow-400",
      bgColor: "bg-yellow-500/20",
      borderColor: "border-yellow-500/40",
      badgeColor: "bg-yellow-950/80 text-yellow-300 border-yellow-500/50",
      dotColor: "bg-yellow-400",
      shadowColor: "shadow-yellow-500/80",
      icon: <AlertCircle className="w-4 h-4 text-yellow-400 shrink-0" />
    };
  }
  // Low: Xanh
  return {
    label: "Low",
    colorName: "xanh",
    textColor: "text-emerald-400",
    bgColor: "bg-emerald-500/20",
    borderColor: "border-emerald-500/40",
    badgeColor: "bg-emerald-950/80 text-emerald-300 border-emerald-500/50",
    dotColor: "bg-emerald-400",
    shadowColor: "shadow-emerald-500/80",
    icon: <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
  };
};

export interface InfectedFileItem {
  id: string;
  fileName: string;
  filePath: string;
  threatName: string;
  severity: ThreatSeverity;
  category: "Mã độc" | "Red Team" | "Forensic" | "Web Exploit" | "ZeroTrust";
  relatedChallengeId?: number;
  relatedChallengeTitle?: string;
  mitreId: string;
  mitreName: string;
  sha256: string;
  fileSize: string;
  entropy: number;
  discoveryPercentage: number;
  detectedAt: string;
  status: "detected" | "quarantined" | "cleaned" | "ignored";
  behaviorSummary: string;
  suggestedRemediation: string[];
  hexPreview: string;
  aiTrainedRule?: boolean;
  aiConfidence?: number;
  aiMatchedPatterns?: string[];
}

export interface RealtimeThreatScannerProps {
  onSelectChallenge?: (challenge: Challenge) => void;
  onNavigateToTraining?: () => void;
}

function buildThreatFromLearnedRule(rule: LearnedDetectionRule, index: number, total: number): InfectedFileItem {
  const sevMap: Record<string, ThreatSeverity> = {
    Critical: "Critical",
    High: "High",
    Medium: "Medium",
    Low: "Low"
  };
  const sev = sevMap[rule.severity] || "High";
  const categoryMap: Record<string, InfectedFileItem["category"]> = {
    BRUTE_FORCE: "ZeroTrust",
    DATA_ENCRYPTION: "Mã độc",
    C2_BEACON: "Red Team",
    CREDENTIAL_DUMP: "Forensic",
    PORT_SCAN: "Red Team",
    EXFILTRATION: "Forensic",
    LATERAL_MOVEMENT: "Red Team"
  };
  const discoveryPct = Math.min(93, Math.round(18 + ((index + 1) / Math.max(1, total + 1)) * 72));
  const safeSlug = rule.category.toLowerCase().replace(/[^a-z0-9]+/g, "_");
  return {
    id: `ai-learned-${rule.id}`,
    fileName: `ai_telemetry_${safeSlug}.log`,
    filePath: `/var/log/cyberlab/ai_learned/${safeSlug}_stream.evtx`,
    threatName: `AI.Trained.${rule.name}`,
    severity: sev,
    category: categoryMap[rule.category] || "Mã độc",
    mitreId: rule.mitreId || "T1059",
    mitreName: rule.mitreName || "AI Behavioral Detection",
    sha256: `ai-${rule.id.replace(/[^a-z0-9]/gi, "").padEnd(16, "0").slice(0, 16)}...trained`,
    fileSize: `${128 + index * 64} KB`,
    entropy: sev === "Critical" ? 7.82 : 6.45,
    discoveryPercentage: discoveryPct,
    detectedAt: new Date().toLocaleTimeString(),
    status: "detected",
    behaviorSummary: `[Trợ lý AI đã huấn luyện · Tin cậy ${rule.confidence}%] ${rule.description} | Mẫu nhận diện: ${rule.patterns.slice(0, 4).join(", ")}`,
    suggestedRemediation:
      rule.remediation && rule.remediation.length > 0
        ? rule.remediation
        : ["Đối chiếu nhật ký nguồn với quy tắc AI đã huấn luyện và cô lập điểm cuối nghi vấn."],
    hexPreview: `AI-RULE-SIG | CAT=${rule.category} | PATTERNS=${rule.patterns.slice(0, 5).join(" | ")}`,
    aiTrainedRule: true,
    aiConfidence: rule.confidence,
    aiMatchedPatterns: rule.patterns
  };
}

// Simulated file system paths that cycle rapidly during the scanning animation
const SCAN_PATH_POOLS: Record<ScanMode, string[]> = {
  quick: [
    "C:\\Users\\Administrator\\AppData\\Local\\Temp\\",
    "C:\\Users\\Default\\Downloads\\",
    "C:\\ProgramData\\Microsoft\\Windows\\Start Menu\\Programs\\Startup\\",
    "C:\\Windows\\System32\\tasks\\",
    "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\\",
    "C:\\Users\\Administrator\\AppData\\Roaming\\Microsoft\\Protect\\",
    "Memory: PID 482 (explorer.exe) -> Hook Scan",
    "Memory: Active Network Sockets -> 0.0.0.0:*",
    "/tmp/.systemd-private-session/",
    "/var/run/utmp audit"
  ],
  full: [
    "C:\\Windows\\System32\\drivers\\etc\\hosts",
    "C:\\Windows\\System32\\ntoskrnl.exe [Signature Check]",
    "C:\\Windows\\SysWOW64\\kernel32.dll",
    "C:\\Windows\\System32\\lsass.exe [Handle Protection]",
    "C:\\Windows\\System32\\winevt\\Logs\\Security.evtx",
    "C:\\Windows\\System32\\winevt\\Logs\\Microsoft-Windows-Sysmon%4Operational.evtx",
    "C:\\Users\\Victim\\AppData\\Local\\Google\\Chrome\\User Data\\Default\\Login Data",
    "C:\\Program Files\\Common Files\\System\\ado\\",
    "C:\\Windows\\Microsoft.NET\\Framework64\\v4.0.30319\\",
    "HKLM\\SYSTEM\\CurrentControlSet\\Services\\",
    "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Image File Execution Options\\",
    "/var/www/html/wp-content/uploads/",
    "/etc/pam.d/common-auth",
    "/lib/modules/5.15.0-generic/kernel/drivers/",
    "VSS: Volume Shadow Copy (HarddiskVolumeShadowCopy1)",
    "Master File Table ($MFT) Record #481920"
  ],
  memory: [
    "RAM: Physical Address Range 0x00000000 -> 0x7FFFFFFF",
    "Process: PID 4 (System) Kernel Memory Descriptor",
    "Process: PID 628 (csrss.exe) Subsystem Integrity",
    "Process: PID 712 (services.exe) Service Control Dispatcher",
    "Process: PID 792 (lsass.exe) Authentication Package Vault",
    "Process: PID 1024 (svchost.exe -k netsvcs) Thread Injection Check",
    "Process: PID 1337 (beacon.exe) Anonymous Memory Allocation (RWX)",
    "Kernel Hook Check: SSDT (System Service Descriptor Table)",
    "Kernel Hook Check: IDT (Interrupt Descriptor Table)",
    "GDT / LDT Segment Descriptors Audit"
  ],
  network: [
    "Socket: TCP 0.0.0.0:445 (SMBv2/v3 Inspection)",
    "Socket: TCP 0.0.0.0:3389 (RDP Session Encryption)",
    "Socket: TCP 192.168.1.50:49281 -> 194.26.29.112:4444 [SYN_SENT]",
    "DNS Cache: Resolution query for *.dns-tunnel.cyberarena.lab",
    "ARP Cache: Inspection for ARP Poisoning / Spoofed Gateway",
    "eBPF L4/L7 Packet Inspection Filter #42",
    "Firewall Rule Table: Checking Outbound Whitelist",
    "TLS Handshake Probe: SNI Verification & Certificate Transparency"
  ]
};

// Base catalog of simulated infected files, mapped to actual CTF challenges & MITRE tactics
// Includes distinct severity levels: Low (xanh), Medium (vàng), High (cam), Critical (đỏ)
const MOCK_INFECTED_CATALOG: Omit<InfectedFileItem, "status" | "detectedAt">[] = [
  {
    id: "inf-eicar-test",
    fileName: "eicar_test_sample.com",
    filePath: "C:\\Users\\User\\Downloads\\eicar_test_sample.com",
    threatName: "TestSignature.EICAR.StandardAntivirusTest",
    severity: "Low",
    category: "ZeroTrust",
    mitreId: "T1204",
    mitreName: "User Execution: Malicious File Test Pattern",
    sha256: "275a021bbfb6489e54d471899f7db9d1663fc695ec2fe2a2c4538aabf651fd0f",
    fileSize: "68 Bytes",
    entropy: 3.12,
    discoveryPercentage: 12,
    behaviorSummary: "Chuỗi ký hiệu mẫu chuẩn EICAR (European Institute for Computer Antivirus Research) dùng để kiểm thử độ nhạy của bộ máy quét chống virus. Hoàn toàn vô hại đối với hệ điều hành và phần cứng.",
    suggestedRemediation: [
      "Xác nhận cơ chế bắt mẫu EICAR của Antivirus hoạt động chuẩn xác.",
      "Xóa tệp thử nghiệm sau khi hoàn tất kiểm tra quy trình phòng thủ SOC.",
      "Không yêu cầu cách ly máy trạm hoặc thay đổi mật khẩu."
    ],
    hexPreview: "58 35 4F 21 50 25 40 41 50 5B 34 5C 50 5A 58 35 | X5O!P%@AP[4\\PZX5\n34 28 50 5E 29 37 43 43 29 37 7D 24 45 49 43 41 | 4(P^)7CC)7}$EICA\n52 2D 53 54 41 4E 44 41 52 44 2D 41 4E 54 49 56 | R-STANDARD-ANTIV"
  },
  {
    id: "inf-lsass-dump",
    fileName: "lsass_minidump.dmp",
    filePath: "C:\\Windows\\Temp\\lsass_minidump.dmp",
    threatName: "HackTool.Win64.CredentialDumper.LSASS",
    severity: "High",
    category: "Forensic",
    relatedChallengeId: 13,
    relatedChallengeTitle: "Trích xuất NTLM Hash & Vé Kerberos từ bộ nhớ LSASS",
    mitreId: "T1003.001",
    mitreName: "OS Credential Dumping: LSASS Memory",
    sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    fileSize: "48.2 MB",
    entropy: 7.62,
    discoveryPercentage: 24,
    behaviorSummary: "Tệp dump nhị phân chứa không gian nhớ của Local Security Authority Subsystem Service (lsass.exe). Kẻ tấn công cố gắng thu thập mật khẩu bản rõ, hash NTLM và Kerberos TGT tickets.",
    suggestedRemediation: [
      "Xóa an toàn (Secure Wipe) tệp dump khỏi thư mục tạm C:\\Windows\\Temp.",
      "Kích hoạt Windows Defender Credential Guard (LSA Protection RunAsPPL).",
      "Reset khẩn cấp mật khẩu của tất cả tài khoản Domain Admin và Service Accounts nghi vấn.",
      "Kiểm tra Event ID 4688 và Sysmon Event 10 để xác định tiến trình đã gọi MiniDumpWriteDump."
    ],
    hexPreview: "4D 44 4D 50 93 A7 00 00 06 00 00 00 20 00 00 00 | MDMP............\n5C 6C 73 61 73 73 2E 65 78 65 00 00 00 00 00 00 | \\lsass.exe......\n73 65 6B 75 72 6C 73 61 3A 3A 6C 6F 67 6F 6E 70 | sekurlsa::logonp"
  },
  {
    id: "inf-dns-tunnel",
    fileName: "dns_tunnel_agent.py",
    filePath: "C:\\Users\\Administrator\\AppData\\Local\\Temp\\dns_tunnel_agent.py",
    threatName: "Suspicious.Python.DNSTunnel.DataExfil",
    severity: "Medium",
    category: "Red Team",
    relatedChallengeId: 17,
    relatedChallengeTitle: "Phát hiện Lưu lượng Exfiltration qua DNS & ICMP Tunneling",
    mitreId: "T1071.004",
    mitreName: "Application Layer Protocol: DNS",
    sha256: "5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8",
    fileSize: "24.5 KB",
    entropy: 5.82,
    discoveryPercentage: 38,
    behaviorSummary: "Kịch bản Python thiết lập đường hầm DNS qua Base32 encoded subdomains để tuồn dữ liệu mật ra máy chủ ns1.tunnel-c2.org mà không kích hoạt cảnh báo tường lửa HTTP thông thường.",
    suggestedRemediation: [
      "Áp dụng chính sách DNS sinkhole và giám sát dung lượng query TXT/A bất thường.",
      "Cấu hình DNS firewall để chặn phân giải đối với tên miền không thuộc whitelist.",
      "Kiểm tra lịch sử thực thi lệnh python trong console và ghi nhận PID."
    ],
    hexPreview: "23 21 2F 75 73 72 2F 62 69 6E 2F 65 6E 76 20 70 | #!/usr/bin/env p\n79 74 68 6F 6E 33 0A 69 6D 70 6F 72 74 20 64 6E | ython3.import dn\n73 2E 72 65 73 6F 6C 76 65 72 0A 69 6D 70 6F 72 | s.resolver.impor"
  },
  {
    id: "inf-cobalt-beacon",
    fileName: "beacon_x64.dll",
    filePath: "C:\\Users\\Victim\\AppData\\Roaming\\Microsoft\\Windows\\beacon_x64.dll",
    threatName: "Backdoor.Win64.CobaltStrike.StagedBeacon",
    severity: "Critical",
    category: "Red Team",
    relatedChallengeId: 14,
    relatedChallengeTitle: "Phát hiện C2 Beaconing & Tấn công Injection DLL",
    mitreId: "T1071.001",
    mitreName: "Application Layer Protocol: Web Protocols",
    sha256: "8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4",
    fileSize: "284 KB",
    entropy: 7.89,
    discoveryPercentage: 48,
    behaviorSummary: "Payload nạp mã độc dạng DLL phản xạ (Reflective DLL Loader), duy trì kết nối Heartbeat định kỳ 30s về máy chủ C2 tại IP 194.26.29.112:4444 qua giao thức HTTPS.",
    suggestedRemediation: [
      "Chặn dải IP 194.26.29.112 tại tường lửa biên và bộ lọc eBPF Kernel.",
      "Đóng tiến trình PID liên quan (rundll32.exe / svchost.exe mạo danh).",
      "Xóa DLL và kiểm tra registry persistence key tại HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run.",
      "Thu thập network PCAP để trích xuất cấu hình C2 Malleable Profile."
    ],
    hexPreview: "4D 5A 90 00 03 00 00 00 04 00 00 00 FF FF 00 00 | MZ..............\n54 68 69 73 20 70 72 6F 67 72 61 6D 20 63 61 6E | This program can\n6E 6F 74 20 62 65 20 72 75 6E 20 69 6E 20 44 4F | not be run in DO"
  },
  {
    id: "inf-ransom-encrypter",
    fileName: "blackcat_ransom.exe",
    filePath: "C:\\Windows\\Temp\\blackcat_ransom.exe",
    threatName: "Ransomware.Win32.BlackCat.Encrypter",
    severity: "Critical",
    category: "Mã độc",
    relatedChallengeId: 10,
    relatedChallengeTitle: "Phân tích Mã độc Tống tiền Ransomware AES & Shadow Copy",
    mitreId: "T1486",
    mitreName: "Data Encrypted for Impact",
    sha256: "3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855a",
    fileSize: "1.42 MB",
    entropy: 7.94,
    discoveryPercentage: 58,
    behaviorSummary: "Tiến trình độc hại chuẩn bị mã hóa toàn bộ tệp tài liệu bằng thuật toán AES-256 kết hợp RSA-2048, đồng thời gọi lệnh 'vssadmin delete shadows /all /quiet' nhằm triệt hạ bản sao lưu.",
    suggestedRemediation: [
      "Kích hoạt cách ly mạng tức thì để ngăn chặn mã hóa lan truyền qua giao thức chia sẻ SMB.",
      "Bảo vệ bản snapshot ZFS / Volume Shadow Copy ở trạng thái Read-Only.",
      "Trích xuất khóa giải mã trong bộ nhớ RAM trước khi khởi động lại máy.",
      "Áp dụng quy tắc YARA phát hiện phần mở rộng tệp bị đổi tên."
    ],
    hexPreview: "4D 5A 50 00 02 00 00 00 04 00 0F 00 FF FF 00 00 | MZP.............\n76 73 73 61 64 6D 69 6E 2E 65 78 65 20 64 65 6C | vssadmin.exe del\n65 74 65 20 73 68 61 64 6F 77 73 20 2F 61 6C 6C | ete shadows /all"
  },
  {
    id: "inf-debug-env",
    fileName: "debug_credentials.env",
    filePath: "C:\\inetpub\\wwwroot\\staging\\.env.backup",
    threatName: "InformationDisclosure.Cleartext.Credentials.Config",
    severity: "Low",
    category: "Forensic",
    relatedChallengeId: 4,
    relatedChallengeTitle: "Điều tra Rò rỉ Thông tin Căn cước CCCD & Lộ dữ liệu cá nhân",
    mitreId: "T1552.001",
    mitreName: "Unsecured Credentials: Credentials in Files",
    sha256: "4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a",
    fileSize: "3.4 KB",
    entropy: 4.15,
    discoveryPercentage: 66,
    behaviorSummary: "Tệp sao lưu cấu hình môi trường staging chứa chuỗi kết nối MySQL nội bộ, API keys dev và biến debug=true, có nguy cơ lộ dữ liệu mật nếu web server bị khai thác dò quét thư mục công khai.",
    suggestedRemediation: [
      "Di chuyển tệp .env ra khỏi thư mục webroot công khai C:\\inetpub\\wwwroot\\.",
      "Thu hồi và tạo mới toàn bộ credentials CSDL và token API bị lưu trữ dạng văn bản thô.",
      "Cấu hình Web Server (IIS/Nginx) chặn truy cập trực tiếp vào các tệp ẩn định dạng .env."
    ],
    hexPreview: "44 42 5F 48 4F 53 54 3D 6C 6F 63 61 6C 68 6F 73 | DB_HOST=localhos\n74 0A 44 42 5F 55 53 45 52 3D 72 6F 6F 74 0A 44 | t.DB_USER=root.D\n42 5F 50 41 53 53 3D 53 74 61 67 69 6E 67 32 30 | B_PASS=Staging20"
  },
  {
    id: "inf-webshell-php",
    fileName: "c99_backdoor.php",
    filePath: "/var/www/html/wp-content/uploads/2026/08/c99_backdoor.php",
    threatName: "Webshell.PHP.ChinaChopper.Backdoor",
    severity: "High",
    category: "Web Exploit",
    relatedChallengeId: 12,
    relatedChallengeTitle: "Điều tra Webshell Backdoor & Khai thác Tải tệp độc hại",
    mitreId: "T1505.003",
    mitreName: "Server Software Component: Web Shell",
    sha256: "612f02fa4e5620260907032023426z123456789abcdef0123456789abcdef01",
    fileSize: "14.8 KB",
    entropy: 6.78,
    discoveryPercentage: 74,
    behaviorSummary: "Webshell PHP cho phép kẻ tấn công thực thi lệnh hệ điều hành từ xa qua biến HTTP POST param 'pass', hỗ trợ duyệt tệp tin, trích xuất cấu hình CSDL wp-config.php và leo thang đặc quyền.",
    suggestedRemediation: [
      "Xóa tệp webshell và khóa quyền ghi (chmod 555) đối với thư mục uploads.",
      "Vô hiệu hóa hàm thực thi nhạy cảm trong php.ini: system, exec, shell_exec, passthru, eval.",
      "Kiểm tra access.log của Web Server để truy vết IP đã upload tệp qua lỗ hổng Unrestricted File Upload.",
      "Cài đặt ModSecurity WAF rules phát hiện từ khóa backdoor PHP phổ biến."
    ],
    hexPreview: "3C 3F 70 68 70 20 40 65 76 61 6C 28 24 5F 50 4F | <?php @eval($_PO\n53 54 5B 27 70 61 73 73 27 5D 29 3B 20 64 69 65 | ST['pass']); die\n28 22 41 63 63 65 73 73 20 47 72 61 6E 74 65 64 | (\"Access Granted"
  },
  {
    id: "inf-unquoted-svc",
    fileName: "unquoted_service_path.bat",
    filePath: "C:\\Program Files\\Legacy Service\\service_launcher.bat",
    threatName: "Vulnerability.Windows.UnquotedServicePath.Misconfig",
    severity: "Medium",
    category: "Forensic",
    relatedChallengeId: 1,
    relatedChallengeTitle: "Truy vết Tấn công RDP & Brute Force Event ID 4625",
    mitreId: "T1574.009",
    mitreName: "Hijack Execution Flow: Path Interception by Unquoted Path",
    sha256: "b10a8db164e0754105b7a99be72e3fe5dae16e04d415f33f00938ff5d56b00b7",
    fileSize: "8.2 KB",
    entropy: 4.95,
    discoveryPercentage: 82,
    behaviorSummary: "Đường dẫn thực thi dịch vụ không đặt trong dấu ngoặc kép (Unquoted Service Path), cho phép người dùng quyền hạn thấp đặt file thực thi độc hại chặn đầu để leo thang đặc quyền Local System.",
    suggestedRemediation: [
      "Đóng dấu ngoặc kép đường dẫn dịch vụ nhị phân trong khóa HKLM\\SYSTEM\\CurrentControlSet\\Services.",
      "Thu hồi quyền ghi của nhóm Users đối với thư mục gốc C:\\Program Files\\.",
      "Rà soát tất cả các dịch vụ tùy chỉnh với script Audit-ServicePaths.ps1."
    ],
    hexPreview: "40 65 63 68 6F 20 6F 66 66 0D 0A 73 74 61 72 74 | @echo off..start\n20 43 3A 5C 50 72 6F 67 72 61 6D 20 46 69 6C 65 |  C:\\Program File\n73 5C 4C 65 67 61 63 79 5C 61 67 65 6E 74 2E 65 | s\\Legacy\\agent.e"
  },
  {
    id: "inf-stealer-sample",
    fileName: "telegram_stealer.exe",
    filePath: "C:\\Users\\Accountant\\AppData\\Local\\Temp\\telegram_stealer.exe",
    threatName: "Spyware.Win64.InfoStealer.RedLine",
    severity: "High",
    category: "Mã độc",
    relatedChallengeId: 6,
    relatedChallengeTitle: "Phân tích InfoStealer Chrome DPAPI & Trích xuất Bot C2",
    mitreId: "T1555.003",
    mitreName: "Credentials from Password Stores: Web Browsers",
    sha256: "a94a8fe5ccb19ba61c4c0873d391e987982fbbd34208a9f6ef9f123456789abc",
    fileSize: "890 KB",
    entropy: 7.21,
    discoveryPercentage: 90,
    behaviorSummary: "Mã độc trích xuất file 'Login Data' và 'Local State' của trình duyệt Chromium, giải mã DPAPI Master Key để lấy cắp mật khẩu đăng nhập, sau đó phát tán về Telegram Bot Channel.",
    suggestedRemediation: [
      "Cách ly máy trạm và yêu cầu đổi mật khẩu các tài khoản trực tuyến của người dùng.",
      "Chặn tên miền api.telegram.org trên tường lửa máy trạm nếu không phục vụ nghiệp vụ.",
      "Bật mã hóa MFA/FIDO2 trên tất cả tài khoản người dùng nội bộ.",
      "Sử dụng EDR giám sát các tiến trình lạ truy cập thư mục Chrome User Data."
    ],
    hexPreview: "4D 5A 90 00 03 00 00 00 04 00 00 00 FF FF 00 00 | MZ..............\n61 70 69 2E 74 65 6C 65 67 72 61 6D 2E 6F 72 67 | api.telegram.org\n2F 62 6F 74 37 34 38 33 39 32 30 31 39 34 3A 41 | /bot7483920194:A"
  },
  {
    id: "inf-kernel-rootkit",
    fileName: "sys_hook_driver.sys",
    filePath: "C:\\Windows\\System32\\drivers\\sys_hook_driver.sys",
    threatName: "Rootkit.Kernel.Hook.PrivilegeEscalation",
    severity: "Critical",
    category: "Red Team",
    relatedChallengeId: 15,
    relatedChallengeTitle: "Khai thác Driver Lỗ hổng (BYOVD) & Leo thang Đặc quyền Kernel",
    mitreId: "T1068",
    mitreName: "Exploitation for Privilege Escalation: Kernel",
    sha256: "f2ca1bb6c7e907d06dafe4687e579fce76b37e4e93b7605022da52e6ccc26fd2",
    fileSize: "76 KB",
    entropy: 6.91,
    discoveryPercentage: 96,
    behaviorSummary: "Driver kernel bên thứ ba bị ký giả mạo hoặc sử dụng kỹ thuật BYOVD (Bring Your Own Vulnerable Driver) để vô hiệu hóa EDR Callbacks và ẩn giấu tiến trình độc hại.",
    suggestedRemediation: [
      "Bật tính năng Driver Blocklist của Windows Defender Application Control (WDAC).",
      "Kích hoạt Hypervisor-Protected Code Integrity (HVCI) để chặn nạp driver không tin cậy.",
      "Gỡ bỏ chứng chỉ số bị thu hồi trong máy chủ CA cục bộ.",
      "Kiểm toán lại các dịch vụ kernel tại khóa Registry HKLM\\System\\CurrentControlSet\\Services."
    ],
    hexPreview: "4D 5A 00 00 00 00 00 00 40 00 00 00 00 00 00 00 | MZ......@.......\n50 45 00 00 64 86 06 00 00 00 00 00 00 00 00 00 | PE..d...........\n44 72 69 76 65 72 45 6E 74 72 79 00 00 00 00 00 | DriverEntry....."
  }
];

export const RealtimeThreatScanner: React.FC<RealtimeThreatScannerProps> = ({
  onSelectChallenge,
  onNavigateToTraining
}) => {
  const { toast } = useToast();
  const { addActivity } = useActivityLog();
  const aiModelState = useTrainedAIModel();

  // Scan state
  const [scanStatus, setScanStatus] = useState<ScanStatus>("idle");
  const [scanMode, setScanMode] = useState<ScanMode>("full");
  const [progress, setProgress] = useState<number>(0);
  const [filesScanned, setFilesScanned] = useState<number>(0);
  const [currentScanningPath, setCurrentScanningPath] = useState<string>("");
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [scanSpeed, setScanSpeed] = useState<number>(0);
  const [detectedThreats, setDetectedThreats] = useState<InfectedFileItem[]>([]);
  const [activeTab, setActiveTab] = useState<"findings" | "quarantine" | "logs">("findings");
  const [filterSeverity, setFilterSeverity] = useState<string>("all");
  const [searchKeyword, setSearchKeyword] = useState<string>("");
  const [selectedThreatDetail, setSelectedThreatDetail] = useState<InfectedFileItem | null>(null);
  const [scannerModuleView, setScannerModuleView] = useState<"file_edr" | "host_ports">("file_edr");

  // AI Trained Log Deep-Scan panel state
  const [showAiLogScanner, setShowAiLogScanner] = useState<boolean>(false);
  const [aiLogInput, setAiLogInput] = useState<string>(
    `2026-11-25T18:01:12Z host-ws09 sshd[8192]: Failed password for invalid user admin from 185.220.101.47 port 52441 ssh2 (Hydra/9.5)\n2026-11-25T18:01:19Z host-ws09 sysmon[4]: Process Create powershell.exe -enc SQBFAFgAIAAoAE4AZQB3AC0ATwBiAGoAZQBjAHQAIABOAGUAdAAuAFcAZQBiAEMAbABpAGUAbgB0ACkA -> beacon 198.51.100.77:4444\n2026-11-25T18:01:24Z host-ws09 edr-fs[1]: vssadmin.exe delete shadows /all /quiet -> rename_mass *.locked (entropy=7.94)`
  );
  const [isRunningAiLogScan, setIsRunningAiLogScan] = useState<boolean>(false);

  // Settings toggles
  const [enableHeuristics, setEnableHeuristics] = useState<boolean>(true);
  const [enableYara, setEnableYara] = useState<boolean>(true);
  const [enableSoundAlert, setEnableSoundAlert] = useState<boolean>(true);
  const [autoQuarantineCritical, setAutoQuarantineCritical] = useState<boolean>(false);

  // Audit activity logs generated during scan
  const [scanAuditLogs, setScanAuditLogs] = useState<
    { time: string; level: "INFO" | "ALERT" | "CLEAN" | "WARN"; message: string }[]
  >([]);

  // Historical scans persisted across sessions for Threat Detection Summary
  const [scanHistory, setScanHistory] = useState<HistoricalScanRecord[]>(() => {
    try {
      const saved = safeStorage.getItem(SCAN_HISTORY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // fallback to initial baseline history
    }
    return createInitialScanHistory();
  });

  useEffect(() => {
    safeStorage.setItem(SCAN_HISTORY_STORAGE_KEY, JSON.stringify(scanHistory));
  }, [scanHistory]);

  // Historical detected threats persisted so Threat Intelligence Insights always reflects top 3 highest-severity findings
  const [historicalDetectedThreats, setHistoricalDetectedThreats] = useState<ThreatIntelInputItem[]>(() => {
    try {
      const saved = safeStorage.getItem(DETECTED_INTEL_HISTORY_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // fallback
    }
    return [...MOCK_INFECTED_CATALOG]
      .sort((a, b) => getSeverityRank(b.severity) - getSeverityRank(a.severity) || b.entropy - a.entropy)
      .slice(0, 6)
      .map(t => ({
        id: t.id,
        fileName: t.fileName,
        threatName: t.threatName,
        severity: t.severity,
        mitreId: t.mitreId,
        mitreName: t.mitreName,
        sha256: t.sha256,
        category: t.category,
        entropy: t.entropy
      }));
  });

  useEffect(() => {
    safeStorage.setItem(DETECTED_INTEL_HISTORY_KEY, JSON.stringify(historicalDetectedThreats));
  }, [historicalDetectedThreats]);

  // Sound synthesis utility using Web Audio API for threat detection alerts
  const playAlertSound = (type: "threat" | "complete" | "clean") => {
    if (!enableSoundAlert) return;
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();

      if (type === "threat") {
        // High alert double-beep
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = "sawtooth";
        osc1.frequency.setValueAtTime(880, ctx.currentTime);
        osc1.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.15);
        gain1.gain.setValueAtTime(0.12, ctx.currentTime);
        gain1.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.start();
        osc1.stop(ctx.currentTime + 0.2);
      } else if (type === "complete") {
        // Soft success chime
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.15);
        osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      }
    } catch {
      // Audio autoplay policy fallback
    }
  };

  // Target metrics based on selected mode
  const modeConfig = useMemo(() => {
    switch (scanMode) {
      case "quick":
        return {
          name: "Quét Nhanh (Quick Threat Sweep)",
          targetFiles: 24500,
          durationSec: 12,
          threatsLimit: 4,
          badgeColor: "text-amber-400 bg-amber-500/10 border-amber-500/30",
          icon: Zap
        };
      case "memory":
        return {
          name: "Quét Bộ Nhớ RAM & Kernel (Memory Audit)",
          targetFiles: 8200,
          durationSec: 15,
          threatsLimit: 6,
          badgeColor: "text-purple-400 bg-purple-500/10 border-purple-500/30",
          icon: Cpu
        };
      case "network":
        return {
          name: "Quét Kết Nối Mạng & C2 Sockets",
          targetFiles: 12400,
          durationSec: 14,
          threatsLimit: 6,
          badgeColor: "text-cyan-400 bg-cyan-500/10 border-cyan-500/30",
          icon: Radio
        };
      case "full":
      default:
        return {
          name: "Quét Toàn Diện Hệ Thống (Deep System Scan)",
          targetFiles: 148200,
          durationSec: 24,
          threatsLimit: MOCK_INFECTED_CATALOG.length,
          badgeColor: "text-rose-400 bg-rose-500/10 border-rose-500/30",
          icon: HardDrive
        };
    }
  }, [scanMode]);

  // Keep track of discovered threats during scan using ref to avoid closure issues
  const discoveredThreatIdsRef = useRef<Set<string>>(new Set());
  const scanIntervalRef = useRef<any>(null);
  const activeScanIdRef = useRef<string | null>(null);
  const committedScanIdsRef = useRef<Set<string>>(new Set());

  // Start a new scan
  const handleStartScan = () => {
    activeScanIdRef.current = `scan-${Date.now()}`;
    setScanStatus("scanning");
    setProgress(0);
    setFilesScanned(0);
    setElapsedSeconds(0);
    setDetectedThreats([]);
    discoveredThreatIdsRef.current.clear();
    const startTimeStr = new Date().toLocaleTimeString();

    setScanAuditLogs([
      {
        time: startTimeStr,
        level: "INFO",
        message: `Khởi tạo phiên ${modeConfig.name}. Mục tiêu kiểm toán: ${modeConfig.targetFiles.toLocaleString()} đối tượng.`
      },
      {
        time: startTimeStr,
        level: "INFO",
        message: `Nạp mô đun Heuristic AI (${aiModelState.version} · ${aiModelState.currentAccuracy}% ACC · ${aiModelState.rules.length} quy tắc đã huấn luyện), bảng chữ ký YARA và kiểm toán toàn vẹn.`
      }
    ]);

    addActivity({
      type: "system_event",
      category: "tool",
      title: "Bắt đầu Quét Nguy Cơ Thời Gian Thực",
      description: `Kích hoạt chế độ: ${modeConfig.name} cùng mô hình AI ${aiModelState.version} (${aiModelState.rules.length} quy tắc đã học).`,
      metadata: { toolName: "Real-time Threat Scanner", badge: modeConfig.name }
    });

    toast.info("Đang Quét Hệ Thống", `Bắt đầu quét thời gian thực theo cấu hình: ${modeConfig.name}`);
  };

  // Pause the current scan
  const handlePauseScan = () => {
    setScanStatus("paused");
    toast.warning("Tạm Dừng Quét", "Tiến trình quét đang tạm dừng.");
  };

  // Resume the scan
  const handleResumeScan = () => {
    setScanStatus("scanning");
    toast.info("Tiếp Tục Quét", "Đang khôi phục phiên quét.");
  };

  // Cancel / Reset scan
  const handleResetScan = () => {
    setScanStatus("idle");
    setProgress(0);
    setFilesScanned(0);
    setCurrentScanningPath("");
    setElapsedSeconds(0);
    setScanSpeed(0);
    setDetectedThreats([]);
    discoveredThreatIdsRef.current.clear();
    toast.info("Đã Đặt Lại Máy Quét", "Trạng thái quét đã được khôi phục về ban đầu.");
  };

  // Main scanning loop
  useEffect(() => {
    if (scanStatus !== "scanning") {
      if (scanIntervalRef.current) clearInterval(scanIntervalRef.current);
      return;
    }

    const stepIntervalMs = 120;
    const totalSteps = (modeConfig.durationSec * 1000) / stepIntervalMs;
    const progressPerStep = 100 / totalSteps;
    const filesPerStep = modeConfig.targetFiles / totalSteps;
    const pathsPool = SCAN_PATH_POOLS[scanMode];

    scanIntervalRef.current = setInterval(() => {
      setProgress(prevProgress => {
        const nextProgress = Math.min(100, prevProgress + progressPerStep);
        const currentFiles = Math.floor((nextProgress / 100) * modeConfig.targetFiles);
        setFilesScanned(currentFiles);

        // Fluctuate scan speed
        const speed = Math.floor(filesPerStep * (1000 / stepIntervalMs) * (0.85 + Math.random() * 0.3));
        setScanSpeed(speed);

        // Update realistic scanning path
        const randomPath = pathsPool[Math.floor(Math.random() * pathsPool.length)];
        const subId = Math.floor(Math.random() * 9999).toString(16);
        setCurrentScanningPath(`${randomPath}sys_obj_${subId}.dat`);

        // Check if any mock or AI-learned threat should be discovered at this progress threshold
        const activeLearnedRules = aiModelState.rules.filter(r => r.category !== "BENIGN");
        const aiCandidateThreats = activeLearnedRules
          .slice(0, 4)
          .map((rule, idx, arr) => buildThreatFromLearnedRule(rule, idx, arr.length));

        const boostedCatalog = MOCK_INFECTED_CATALOG.slice(0, modeConfig.threatsLimit).map(threat => {
          const matchedRule = activeLearnedRules.find(rule => {
            const mitreMatch = rule.mitreId && threat.mitreId && threat.mitreId.startsWith(rule.mitreId.split(".")[0]);
            const blob = `${threat.threatName} ${threat.behaviorSummary} ${threat.fileName}`.toLowerCase();
            const patternHit = rule.patterns.some(p => p.length >= 3 && blob.includes(p.toLowerCase()));
            return mitreMatch || patternHit;
          });
          if (!matchedRule) return threat;
          return {
            ...threat,
            aiTrainedRule: true,
            aiConfidence: Math.min(99, Math.max(matchedRule.confidence, 92)),
            aiMatchedPatterns: matchedRule.patterns.slice(0, 4)
          };
        });

        const candidateThreats = [...boostedCatalog, ...aiCandidateThreats];

        candidateThreats.forEach(threat => {
          if (
            nextProgress >= threat.discoveryPercentage &&
            !discoveredThreatIdsRef.current.has(threat.id)
          ) {
            discoveredThreatIdsRef.current.add(threat.id);
            const discoveredTime = new Date().toLocaleTimeString();
            const isCritical = (threat.severity || "").toLowerCase() === "critical";

            const newInfectedItem: InfectedFileItem = {
              ...threat,
              status: autoQuarantineCritical && isCritical ? "quarantined" : "detected",
              detectedAt: discoveredTime
            };

            setDetectedThreats(prev => [newInfectedItem, ...prev]);

            // Add audit log
            setScanAuditLogs(prev => [
              {
                time: discoveredTime,
                level: "ALERT",
                message: `[PHÁT HIỆN${threat.aiTrainedRule ? " · AI TRAINED" : ""}] ${threat.severity}: ${threat.threatName} tại '${threat.filePath}' (MITRE ${threat.mitreId})`
              },
              ...prev
            ]);

            // Audio & Toast Alert
            playAlertSound("threat");
            toast.error(
              `Cảnh Báo Mối Đe Dọa: ${threat.fileName}`,
              `Phát hiện: ${threat.threatName} (Mức độ: ${threat.severity})`
            );

            addActivity({
              type: "system_event",
              category: "tool",
              title: `Phát hiện tệp độc hại: ${threat.fileName}`,
              description: `${threat.threatName} [${threat.mitreId} - ${threat.severity}] tại ${threat.filePath}`,
              metadata: { toolName: "Real-time Threat Scanner", badge: threat.severity, challengeId: threat.relatedChallengeId }
            });
          }
        });

        // Scan completion check
        if (nextProgress >= 100) {
          clearInterval(scanIntervalRef.current);
          setScanStatus("completed");
          setCurrentScanningPath("Hoàn tất quét toàn bộ không gian đích.");
          playAlertSound("complete");

          setScanAuditLogs(prev => [
            {
              time: new Date().toLocaleTimeString(),
              level: "CLEAN",
              message: `Phiên quét hoàn tất thành công. Tổng cộng ${modeConfig.targetFiles.toLocaleString()} đối tượng đã kiểm tra. Tìm thấy ${discoveredThreatIdsRef.current.size} mối đe dọa cần xử lý.`
            },
            ...prev
          ]);

          toast.success(
            "Hoàn Tất Quét Hệ Thống!",
            `Đã kiểm tra ${modeConfig.targetFiles.toLocaleString()} đối tượng. Phát hiện ${discoveredThreatIdsRef.current.size} mối đe dọa.`
          );

          return 100;
        }

        return nextProgress;
      });

      setElapsedSeconds(prev => prev + stepIntervalMs / 1000);
    }, stepIntervalMs);

    return () => {
      if (scanIntervalRef.current) clearInterval(scanIntervalRef.current);
    };
  }, [scanStatus, modeConfig, scanMode, autoQuarantineCritical, aiModelState.rules]);

  // Run Deep AI Log Scan using trained rules from AI Center
  const handleRunAiLogDeepScan = async () => {
    if (!aiLogInput.trim()) {
      toast.error("Thiếu Dữ Liệu Log", "Vui lòng nhập hoặc dán nhật ký cần phân tích.");
      return;
    }
    if (aiModelState.rules.length === 0) {
      toast.warning(
        "Mô Hình AI Chưa Được Huấn Luyện",
        "Hãy mở tab 'Huấn Luyện Trợ Lý AI' trong AI Center để nạp tập log mẫu trước khi phân tích."
      );
      return;
    }

    setIsRunningAiLogScan(true);
    try {
      let findings = evaluateLogsWithTrainedModel(aiLogInput, aiModelState.rules);
      try {
        const res = await fetch("/api/ai/classify-logs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            logsText: aiLogInput,
            trainedRules: aiModelState.rules
          })
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.findings) && data.findings.length > 0) {
            findings = data.findings;
          }
        }
      } catch {
        // local trained evaluation already ran
      }

      if (findings.length === 0) {
        toast.info("Không Phát Hiện Bất Thường", "Chuỗi log không khớp với các quy tắc bất thường mà AI đã học.");
        setScanAuditLogs(prev => [
          {
            time: new Date().toLocaleTimeString(),
            level: "CLEAN",
            message: `[AI LOG SCAN ${aiModelState.version}] Đã kiểm tra log theo ${aiModelState.rules.length} quy tắc đã học: Không có cảnh báo khớp mẫu.`
          },
          ...prev
        ]);
        return;
      }

      const nowTime = new Date().toLocaleTimeString();
      const injectedThreats: InfectedFileItem[] = findings.map((f, idx) => ({
        id: `ai-log-hit-${Date.now()}-${idx}`,
        fileName: `log_stream_${String(f.category || "anomaly").toLowerCase()}.evtx`,
        filePath: `/var/log/stream/ai_classifier_${idx + 1}.log`,
        threatName: `AI.Classified.${f.ruleName}`,
        severity: (["Critical", "High", "Medium", "Low"].includes(f.severity) ? f.severity : "High") as ThreatSeverity,
        category: f.category === "DATA_ENCRYPTION" ? "Mã độc" : f.category === "BRUTE_FORCE" ? "ZeroTrust" : "Red Team",
        mitreId: f.mitreId || "T1059",
        mitreName: f.mitreName || "AI Behavioral Match",
        sha256: `ai-classify-${Date.now().toString(16)}`,
        fileSize: `${Math.max(12, f.matchedLines.length * 16)} KB`,
        entropy: f.severity === "Critical" ? 7.89 : 6.62,
        discoveryPercentage: 100,
        detectedAt: nowTime,
        status: autoQuarantineCritical && f.severity === "Critical" ? "quarantined" : "detected",
        behaviorSummary: `[Phân loại bởi AI ${aiModelState.version} · Tin cậy ${f.confidence}%] ${f.description} | Khớp từ khóa: ${f.matchedPatterns.join(", ")}`,
        suggestedRemediation: f.remediation.length > 0 ? f.remediation : ["Cách ly IP/tiến trình liên quan theo SOP ứng cứu."],
        hexPreview: f.matchedLines.join("\n"),
        aiTrainedRule: true,
        aiConfidence: f.confidence,
        aiMatchedPatterns: f.matchedPatterns
      }));

      setDetectedThreats(prev => [...injectedThreats, ...prev]);
      setActiveTab("findings");
      setScanAuditLogs(prev => [
        ...injectedThreats.map(t => ({
          time: nowTime,
          level: "ALERT" as const,
          message: `[AI LOG SCAN ${aiModelState.version}] Phát hiện ${t.severity}: ${t.threatName} (${t.mitreId}) · Khớp: ${t.aiMatchedPatterns?.join(", ")}`
        })),
        ...prev
      ]);
      playAlertSound("threat");
      toast.success(
        `AI Đã Phân Loại ${injectedThreats.length} Hành Vi Bất Thường`,
        `Kết quả đã được đưa vào danh sách phát hiện của Real-time Threat Scanner.`
      );
      addActivity({
        type: "system_event",
        category: "tool",
        title: `Quét Log Bằng AI (${aiModelState.version})`,
        description: `Phát hiện ${injectedThreats.length} hành vi bất thường dựa trên tập quy tắc đã huấn luyện.`,
        metadata: { toolName: "Real-time Threat Scanner", badge: `${injectedThreats.length} AI HITS` }
      });
    } finally {
      setIsRunningAiLogScan(false);
    }
  };

  // Persist completed or cancelled scan into historical summary
  useEffect(() => {
    if (scanStatus !== "completed" && scanStatus !== "cancelled") return;
    const scanId = activeScanIdRef.current;
    if (!scanId || committedScanIdsRef.current.has(scanId)) return;
    if (scanStatus === "cancelled" && detectedThreats.length === 0 && filesScanned === 0) return;

    committedScanIdsRef.current.add(scanId);

    const crit = detectedThreats.filter(t => t.severity.toLowerCase() === "critical").length;
    const high = detectedThreats.filter(t => t.severity.toLowerCase() === "high").length;
    const med = detectedThreats.filter(t => t.severity.toLowerCase() === "medium").length;
    const low = detectedThreats.filter(t => t.severity.toLowerCase() === "low").length;

    const record: HistoricalScanRecord = {
      id: scanId,
      timestamp: Date.now(),
      mode: scanMode,
      modeName: modeConfig.name,
      filesScanned,
      critical: crit,
      high,
      medium: med,
      low,
      total: crit + high + med + low,
      status: scanStatus
    };

    setScanHistory(prev => [record, ...prev].slice(0, 50));

    if (detectedThreats.length > 0) {
      setHistoricalDetectedThreats(prev => {
        const merged = new Map<string, ThreatIntelInputItem>();
        for (const t of detectedThreats) {
          merged.set(t.id, {
            id: t.id,
            fileName: t.fileName,
            threatName: t.threatName,
            severity: t.severity,
            mitreId: t.mitreId,
            mitreName: t.mitreName,
            sha256: t.sha256,
            category: t.category,
            entropy: t.entropy,
            detectedAt: t.detectedAt
          });
        }
        for (const h of prev) {
          if (!merged.has(h.id)) merged.set(h.id, h);
        }
        return Array.from(merged.values()).slice(0, 20);
      });
    }
  }, [scanStatus, detectedThreats, filesScanned, scanMode, modeConfig.name]);

  const handleClearScanHistory = () => {
    setScanHistory([]);
    setHistoricalDetectedThreats([]);
    toast.info("Đã Xóa Lịch Sử Quét", "Thống kê Threat Detection Summary đã được đặt lại về 0.");
  };

  // Quarantine single threat
  const handleQuarantineThreat = (threatId: string) => {
    setDetectedThreats(prev =>
      prev.map(t => (t.id === threatId ? { ...t, status: "quarantined" } : t))
    );
    const threat = detectedThreats.find(t => t.id === threatId);
    toast.success(
      "Đã Cách Ly Thành Công",
      `Tệp ${threat?.fileName || "mã độc"} đã được chuyển vào Kho Cách Ly An Toàn.`
    );
    setScanAuditLogs(prev => [
      {
        time: new Date().toLocaleTimeString(),
        level: "INFO",
        message: `Đã cách ly tệp độc hại '${threat?.filePath}' vào Vault bảo mật.`
      },
      ...prev
    ]);
  };

  // Clean / Remediate threat
  const handleCleanThreat = (threatId: string) => {
    setDetectedThreats(prev =>
      prev.map(t => (t.id === threatId ? { ...t, status: "cleaned" } : t))
    );
    const threat = detectedThreats.find(t => t.id === threatId);
    toast.success(
      "Đã Diệt Mã Độc",
      `Tệp ${threat?.fileName || "mã độc"} đã được làm sạch khỏi hệ điều hành.`
    );
    setScanAuditLogs(prev => [
      {
        time: new Date().toLocaleTimeString(),
        level: "CLEAN",
        message: `Đã xóa bỏ và trung hòa mối nguy '${threat?.filePath}'.`
      },
      ...prev
    ]);
  };

  // Ignore threat
  const handleIgnoreThreat = (threatId: string) => {
    setDetectedThreats(prev =>
      prev.map(t => (t.id === threatId ? { ...t, status: "ignored" } : t))
    );
    toast.info("Đã Đánh Dấu Tin Cậy", "Tệp đã được đưa vào danh sách ngoại lệ tạm thời.");
  };

  // Batch action: Quarantine all
  const handleQuarantineAll = () => {
    const unquarantined = detectedThreats.filter(t => t.status === "detected");
    if (unquarantined.length === 0) {
      toast.info("Thông Báo", "Không có mối đe dọa nào đang chờ cách ly.");
      return;
    }
    setDetectedThreats(prev =>
      prev.map(t => (t.status === "detected" ? { ...t, status: "quarantined" } : t))
    );
    toast.success("Cách Ly Toàn Bộ", `Đã cách ly ${unquarantined.length} tệp độc hại vào Vault.`);
    setScanAuditLogs(prev => [
      {
        time: new Date().toLocaleTimeString(),
        level: "CLEAN",
        message: `Kích hoạt phản ứng tự động: Đã cách ly toàn bộ ${unquarantined.length} tệp độc hại.`
      },
      ...prev
    ]);
  };

  // Batch action: Clean all
  const handleCleanAll = () => {
    const activeThreats = detectedThreats.filter(t => t.status !== "cleaned");
    if (activeThreats.length === 0) {
      toast.info("Hệ Thống Sạch", "Không còn mối nguy hại nào cần dọn dẹp.");
      return;
    }
    setDetectedThreats(prev => prev.map(t => ({ ...t, status: "cleaned" })));
    toast.success("Khôi Phục Hệ Thống", `Đã trung hòa toàn bộ ${activeThreats.length} mối đe dọa.`);
  };

  // Export report
  const handleExportScanReport = () => {
    const reportData = {
      reportTitle: "BÁO CÁO KẾT QUẢ QUÉT AN NINH HỆ THỐNG THỜI GIAN THỰC (SOC SCANNER REPORT)",
      timestamp: new Date().toISOString(),
      scanProfile: {
        mode: modeConfig.name,
        totalFilesScanned: filesScanned,
        elapsedSeconds: Math.round(elapsedSeconds),
        averageSpeed: `${scanSpeed} objects/sec`,
        engineVersion: "CyberLab Heuristic Threat Engine v3.8.0",
        heuristicsEnabled: enableHeuristics,
        yaraMatchingEnabled: enableYara
      },
      summary: {
        totalThreatsDetected: detectedThreats.length,
        criticalThreats: detectedThreats.filter(t => t.severity.toLowerCase() === "critical").length,
        highThreats: detectedThreats.filter(t => t.severity.toLowerCase() === "high").length,
        mediumThreats: detectedThreats.filter(t => t.severity.toLowerCase() === "medium").length,
        lowThreats: detectedThreats.filter(t => t.severity.toLowerCase() === "low").length,
        quarantinedCount: detectedThreats.filter(t => t.status === "quarantined").length,
        cleanedCount: detectedThreats.filter(t => t.status === "cleaned").length
      },
      discoveredThreats: detectedThreats.map(t => ({
        id: t.id,
        fileName: t.fileName,
        filePath: t.filePath,
        threatFamily: t.threatName,
        severity: t.severity,
        mitreTactic: t.mitreName,
        mitreTechniqueId: t.mitreId,
        sha256: t.sha256,
        entropy: t.entropy,
        status: t.status,
        remediationGuidance: t.suggestedRemediation
      })),
      auditLogs: scanAuditLogs
    };

    triggerFileDownload(
      `CyberLab_Threat_Scan_Report_${Date.now()}.json`,
      JSON.stringify(reportData, null, 2),
      "application/json"
    );

    toast.success("Đã Xuất Báo Cáo", "Báo cáo kiểm toán JSON đã được tải về máy của bạn.");
  };

  // Filtered threats
  const filteredThreats = useMemo(() => {
    return detectedThreats.filter(t => {
      if (activeTab === "quarantine") {
        if (t.status !== "quarantined") return false;
      }
      if (filterSeverity !== "all" && t.severity.toLowerCase() !== filterSeverity.toLowerCase()) return false;
      if (searchKeyword.trim()) {
        const q = searchKeyword.toLowerCase();
        return (
          t.fileName.toLowerCase().includes(q) ||
          t.threatName.toLowerCase().includes(q) ||
          t.filePath.toLowerCase().includes(q) ||
          t.mitreId.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [detectedThreats, activeTab, filterSeverity, searchKeyword]);

  const activeThreatsCount = detectedThreats.filter(t => t.status === "detected").length;
  const quarantinedCount = detectedThreats.filter(t => t.status === "quarantined").length;
  const cleanedCount = detectedThreats.filter(t => t.status === "cleaned").length;
  const criticalCount = detectedThreats.filter(t => t.severity.toLowerCase() === "critical").length;
  const highCount = detectedThreats.filter(t => t.severity.toLowerCase() === "high").length;
  const mediumCount = detectedThreats.filter(t => t.severity.toLowerCase() === "medium").length;
  const lowCount = detectedThreats.filter(t => t.severity.toLowerCase() === "low").length;

  const topThreeThreats = useMemo<ThreatIntelInputItem[]>(() => {
    const merged = new Map<string, ThreatIntelInputItem>();
    for (const t of detectedThreats) {
      merged.set(t.id, {
        id: t.id,
        fileName: t.fileName,
        threatName: t.threatName,
        severity: t.severity,
        mitreId: t.mitreId,
        mitreName: t.mitreName,
        sha256: t.sha256,
        category: t.category,
        entropy: t.entropy,
        detectedAt: t.detectedAt
      });
    }
    for (const h of historicalDetectedThreats) {
      if (!merged.has(h.id)) merged.set(h.id, h);
    }
    return Array.from(merged.values())
      .sort((a, b) => getSeverityRank(b.severity) - getSeverityRank(a.severity) || (b.entropy || 0) - (a.entropy || 0))
      .slice(0, 3);
  }, [detectedThreats, historicalDetectedThreats]);

  return (
    <div className="space-y-6">
      {/* Sub-module Switcher: EDR File Scanner vs Live Kernel Host Port & Access Monitor */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 rounded-xl p-2">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setScannerModuleView("file_edr")}
            className={`h-9 px-3.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              scannerModuleView === "file_edr"
                ? "bg-rose-600 text-white shadow-sm shadow-rose-950/40"
                : "text-slate-400 hover:text-white hover:bg-slate-800"
            }`}
          >
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>Quét Tệp & Mã Độc EDR</span>
          </button>
          <button
            onClick={() => setScannerModuleView("host_ports")}
            className={`h-9 px-3.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              scannerModuleView === "host_ports"
                ? "bg-cyan-600 text-white shadow-sm shadow-cyan-950/40"
                : "text-slate-400 hover:text-white hover:bg-slate-800"
            }`}
          >
            <Radar className="w-4 h-4 shrink-0" />
            <span>Quét Cổng Máy Tính & Giám Sát Truy Cập Host (Live)</span>
          </button>
        </div>
        <span className="text-[11px] font-mono text-slate-400 px-2 hidden sm:inline">
          {scannerModuleView === "host_ports"
            ? "Kernel /proc/net/* & Behavioral Entropy Engine"
            : "Heuristic AI & YARA Signature Inspection"}
        </span>
      </div>

      {scannerModuleView === "host_ports" ? (
        <HostPortAccessMonitor />
      ) : (
        <>
      {/* Threat Detection Summary Widget (Top of Threat Scanner Dashboard) */}
      <ThreatDetectionSummary
        history={scanHistory}
        topThreats={topThreeThreats}
        activeScanCounts={{
          critical: criticalCount,
          high: highCount,
          medium: mediumCount,
          low: lowCount
        }}
        isScanning={scanStatus === "scanning" || scanStatus === "paused"}
        activeFilterSeverity={filterSeverity}
        onFilterBySeverity={setFilterSeverity}
        onClearHistory={handleClearScanHistory}
      />

      {/* Trained AI Assistant Model Integration Bar & Deep Log Scanner */}
      <div className="bg-slate-900/90 border border-emerald-500/30 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 shrink-0">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-bold text-white">
                  Trí Tuệ Nhân Tạo Tự Học (Trained AI Threat Engine)
                </h3>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {aiModelState.version} · {aiModelState.currentAccuracy}% ACCURACY
                </span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  {aiModelState.rules.length} Quy Tắc Đã Học
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {aiModelState.rules.length > 0
                  ? `Đang áp dụng ${aiModelState.rules.length} quy tắc phân loại hành vi bất thường được huấn luyện từ AI Center vào động cơ quét thời gian thực.`
                  : "Chưa nạp tập log huấn luyện bổ sung. Bạn có thể huấn luyện trợ lý AI ở AI Center để nâng cấp độ nhạy phát hiện."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              id="toggle-ai-log-deepscan-btn"
              onClick={() => setShowAiLogScanner(prev => !prev)}
              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all cursor-pointer ${
                showAiLogScanner
                  ? "bg-emerald-600 text-white border-emerald-400 shadow-md"
                  : "bg-emerald-600/15 hover:bg-emerald-600/30 text-emerald-300 border-emerald-500/40"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Phân Tích Log Bằng AI Đã Học</span>
            </button>

            {onNavigateToTraining && (
              <button
                id="navigate-to-ai-training-btn"
                onClick={onNavigateToTraining}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Brain className="w-3.5 h-3.5 text-cyan-400" />
                <span>Huấn Luyện Thêm (AI Center)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {showAiLogScanner && (
          <div className="pt-3 border-t border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Dán dòng log hệ thống / Sysmon / SSH / Firewall để bộ phân loại AI đã huấn luyện rà soát và đẩy cảnh báo trực tiếp xuống Threat Scanner:</span>
              <span className="font-mono text-[11px] text-emerald-400">
                Active Rules: {aiModelState.rules.length}
              </span>
            </div>
            <textarea
              value={aiLogInput}
              onChange={e => setAiLogInput(e.target.value)}
              rows={4}
              className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-emerald-200 focus:outline-none focus:border-emerald-500"
              placeholder="Dán nhật ký cần phân tích..."
            />
            <div className="flex items-center justify-end gap-2">
              <button
                id="run-ai-log-deepscan-btn"
                onClick={handleRunAiLogDeepScan}
                disabled={isRunningAiLogScan}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>{isRunningAiLogScan ? "Đang Phân Tích..." : "Quét Log & Đưa Vào Cảnh Báo"}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-32 -bottom-20 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-rose-500/20 to-red-600/20 border border-rose-500/30 text-rose-400">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">
                    Real-time Threat Scanner
                  </h1>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 font-mono uppercase tracking-wider font-bold">
                    EDR / Heuristic AI
                  </span>
                </div>
                <p className="text-xs md:text-sm text-slate-400">
                  Bộ máy quét mã độc & kiểm toán an ninh hệ thống thời gian thực, liên tục bóc tách tiến trình, bộ nhớ RAM và dấu vết tệp độc hại.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Stats Pill Group */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="px-3.5 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-center min-w-[100px]">
              <div className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Đã Quét</div>
              <div className="text-sm md:text-base font-bold font-mono text-cyan-400">
                {filesScanned.toLocaleString()}
              </div>
            </div>

            <div className="px-3.5 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-center min-w-[100px]">
              <div className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Nguy Cơ</div>
              <div className={`text-sm md:text-base font-bold font-mono ${detectedThreats.length > 0 ? "text-rose-400" : "text-emerald-400"}`}>
                {detectedThreats.length}
              </div>
            </div>

            {/* Severity Distribution Pills (Đỏ, Cam, Vàng, Xanh) */}
            {detectedThreats.length > 0 && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-mono">
                <span className="inline-flex items-center gap-1 text-red-400 font-bold" title="Critical: Đỏ (Nguy cấp)">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  {criticalCount}
                </span>
                <span className="text-slate-600">/</span>
                <span className="inline-flex items-center gap-1 text-orange-400 font-bold" title="High: Cam (Cao)">
                  <span className="w-2 h-2 rounded-full bg-orange-500" />
                  {highCount}
                </span>
                <span className="text-slate-600">/</span>
                <span className="inline-flex items-center gap-1 text-yellow-400 font-bold" title="Medium: Vàng (Trung bình)">
                  <span className="w-2 h-2 rounded-full bg-yellow-400" />
                  {mediumCount}
                </span>
                <span className="text-slate-600">/</span>
                <span className="inline-flex items-center gap-1 text-emerald-400 font-bold" title="Low: Xanh (Thấp)">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  {lowCount}
                </span>
              </div>
            )}

            <div className="px-3.5 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-center min-w-[100px]">
              <div className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Cách Ly</div>
              <div className="text-sm md:text-base font-bold font-mono text-amber-400">
                {quarantinedCount}
              </div>
            </div>

            {detectedThreats.length > 0 && (
              <button
                onClick={handleExportScanReport}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white flex items-center gap-2 transition-all cursor-pointer shadow-md"
                title="Xuất báo cáo kết quả quét (JSON)"
              >
                <Download className="w-4 h-4 text-cyan-400" />
                <span className="hidden sm:inline">Xuất Báo Cáo</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Interactive Stage: Radar, Controls & Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Col: Radar Animation & Live Metric Display (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-xl relative overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Radio className={`w-4 h-4 ${scanStatus === "scanning" ? "text-rose-400 animate-pulse" : "text-slate-500"}`} />
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Trực Quan Hóa Quét Hệ Thống
              </span>
            </div>
            <span className={`text-[11px] font-mono px-2 py-0.5 rounded-full border font-semibold ${
              scanStatus === "scanning"
                ? "bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse"
                : scanStatus === "completed"
                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                : scanStatus === "paused"
                ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                : "bg-slate-800 text-slate-400 border-slate-700"
            }`}>
              {scanStatus === "scanning" && "ĐANG QUÉT..."}
              {scanStatus === "completed" && "QUÉT HOÀN TẤT"}
              {scanStatus === "paused" && "TẠM DỪNG"}
              {scanStatus === "idle" && "SẴN SÀNG"}
              {scanStatus === "cancelled" && "ĐÃ HỦY"}
            </span>
          </div>

          {/* Radar Sweep Visual Canvas */}
          <div className="relative aspect-square max-w-[280px] sm:max-w-[320px] mx-auto my-2 flex items-center justify-center">
            {/* Concentric Radar Circles */}
            <div className="absolute inset-0 rounded-full border border-slate-800/80" />
            <div className="absolute inset-8 rounded-full border border-slate-800/60" />
            <div className="absolute inset-16 rounded-full border border-slate-800/40" />
            <div className="absolute inset-24 rounded-full border border-slate-800/20" />
            <div className="absolute w-full h-[1px] bg-slate-800/60 top-1/2 -translate-y-1/2" />
            <div className="absolute h-full w-[1px] bg-slate-800/60 left-1/2 -translate-x-1/2" />

            {/* Rotating Radar Sweep Beam */}
            {scanStatus === "scanning" && (
              <motion.div
                className="absolute inset-0 rounded-full origin-center pointer-events-none"
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 2.8, ease: "linear" }}
                style={{
                  background: "conic-gradient(from 0deg, transparent 0deg, transparent 270deg, rgba(244, 63, 94, 0.35) 360deg)"
                }}
              />
            )}

            {/* Pulsing Center Node */}
            <div className="relative z-10 w-28 h-28 rounded-full bg-slate-950 border-2 border-slate-700 flex flex-col items-center justify-center shadow-2xl">
              <span className="text-2xl font-black font-mono text-white">
                {Math.round(progress)}%
              </span>
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider mt-0.5">
                {scanStatus === "scanning" ? "Tiến Độ" : scanStatus === "completed" ? "Xong" : "Chờ Lệnh"}
              </span>
            </div>

            {/* Threat Blips inside Radar */}
            {detectedThreats.map((threat, idx) => {
              const angle = (idx * 65 + 40) * (Math.PI / 180);
              const distance = 60 + (idx % 3) * 35;
              const x = Math.cos(angle) * distance;
              const y = Math.sin(angle) * distance;
              const sevConfig = getSeverityConfig(threat.severity);
              return (
                <motion.div
                  key={threat.id}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: [1, 1.3, 1], opacity: 1 }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  style={{ transform: `translate(${x}px, ${y}px)` }}
                  className={`absolute z-20 w-3.5 h-3.5 rounded-full ${sevConfig.dotColor} shadow-lg ${sevConfig.shadowColor} border-2 border-white cursor-pointer`}
                  title={`${threat.fileName} [${threat.severity} - Màu ${sevConfig.colorName}] (${threat.threatName})`}
                  onClick={() => setSelectedThreatDetail(threat)}
                />
              );
            })}
          </div>

          {/* Current Scanning Path Stream */}
          <div className="mt-4 p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
              <span className="flex items-center gap-1.5">
                <Terminal className="w-3 h-3 text-cyan-400" />
                Mục Tiêu Quét Hiện Tại:
              </span>
              <span>{scanSpeed > 0 ? `${scanSpeed.toLocaleString()} obj/s` : "0 obj/s"}</span>
            </div>
            <div className="text-xs font-mono text-slate-300 truncate" title={currentScanningPath}>
              {currentScanningPath || "Chờ kích hoạt tiến trình..."}
            </div>
          </div>

          {/* Progress Bar with Glow */}
          <div className="mt-4 space-y-1.5">
            <div className="flex justify-between text-xs font-mono text-slate-400">
              <span>Thời gian chạy: {Math.round(elapsedSeconds)}s</span>
              <span>
                {filesScanned.toLocaleString()} / {modeConfig.targetFiles.toLocaleString()} files
              </span>
            </div>
            <div className="h-2.5 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5">
              <motion.div
                className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-rose-500 rounded-full shadow-lg shadow-rose-500/50"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Right Col: Scan Mode Selector, Controls & Parameters (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-xl space-y-6">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-400" />
                Chọn Chế Độ Quét Mục Tiêu
              </h2>
              <span className="text-xs text-slate-400 font-mono">
                {scanStatus === "scanning" ? "Đang khóa chế độ" : "Chọn cấu hình"}
              </span>
            </div>

            {/* Scan Mode Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  id: "quick" as ScanMode,
                  title: "Quét Nhanh (Quick Scan)",
                  desc: "Quét bộ nhớ, mục khởi động, Temp, Downloads & Sockets đang mở.",
                  time: "~12 giây",
                  icon: Zap,
                  accent: "hover:border-amber-500/50"
                },
                {
                  id: "full" as ScanMode,
                  title: "Toàn Diện (Deep System Scan)",
                  desc: "Duyệt đệ quy ổ đĩa, Registry Hive, Event Logs, Driver & Volume Shadow.",
                  time: "~24 giây",
                  icon: HardDrive,
                  accent: "hover:border-rose-500/50"
                },
                {
                  id: "memory" as ScanMode,
                  title: "Bộ Nhớ RAM & Kernel",
                  desc: "Kiểm toán PID, phát hiện DLL Injection, LSASS Hook & RWX Allocations.",
                  time: "~15 giây",
                  icon: Cpu,
                  accent: "hover:border-purple-500/50"
                },
                {
                  id: "network" as ScanMode,
                  title: "Mạng Ngoại Vi & C2",
                  desc: "Rà soát cổng mở, DNS Tunneling, lưu lượng Beaconing & eBPF filters.",
                  time: "~14 giây",
                  icon: Radio,
                  accent: "hover:border-cyan-500/50"
                }
              ].map(item => {
                const IconComponent = item.icon;
                const isSelected = scanMode === item.id;
                return (
                  <button
                    key={item.id}
                    disabled={scanStatus === "scanning"}
                    onClick={() => setScanMode(item.id)}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? "bg-slate-800/90 border-blue-500 shadow-md shadow-blue-900/20"
                        : `bg-slate-950/60 border-slate-800 ${item.accent} text-slate-300`
                    } ${scanStatus === "scanning" ? "opacity-60 cursor-not-allowed" : ""}`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <div className={`p-1.5 rounded-lg ${isSelected ? "bg-blue-500/20 text-blue-400" : "bg-slate-900 text-slate-400"}`}>
                          <IconComponent className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-bold text-white">{item.title}</span>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                        {item.time}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-2">{item.desc}</p>
                  </button>
                );
              })}
            </div>

            {/* Scan Engine Feature Toggles */}
            <div className="mt-5 pt-4 border-t border-slate-800">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                Cấu Hình Động Cơ Phân Tích (Engine Flags)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 cursor-pointer text-xs">
                  <span className="flex items-center gap-2 text-slate-300">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    Heuristic AI & Entropy Check
                  </span>
                  <input
                    type="checkbox"
                    checked={enableHeuristics}
                    onChange={e => setEnableHeuristics(e.target.checked)}
                    className="accent-blue-500 rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 cursor-pointer text-xs">
                  <span className="flex items-center gap-2 text-slate-300">
                    <FileCode className="w-3.5 h-3.5 text-purple-400" />
                    So Khớp Luật YARA Cục Bộ
                  </span>
                  <input
                    type="checkbox"
                    checked={enableYara}
                    onChange={e => setEnableYara(e.target.checked)}
                    className="accent-blue-500 rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 cursor-pointer text-xs">
                  <span className="flex items-center gap-2 text-slate-300">
                    <Lock className="w-3.5 h-3.5 text-rose-400" />
                    Tự Động Cách Ly Mức CRITICAL
                  </span>
                  <input
                    type="checkbox"
                    checked={autoQuarantineCritical}
                    onChange={e => setAutoQuarantineCritical(e.target.checked)}
                    className="accent-rose-500 rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 cursor-pointer text-xs">
                  <span className="flex items-center gap-2 text-slate-300">
                    <Activity className="w-3.5 h-3.5 text-cyan-400" />
                    Âm Thanh Cảnh Báo Real-time
                  </span>
                  <input
                    type="checkbox"
                    checked={enableSoundAlert}
                    onChange={e => setEnableSoundAlert(e.target.checked)}
                    className="accent-blue-500 rounded cursor-pointer"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {scanStatus === "idle" || scanStatus === "completed" || scanStatus === "cancelled" ? (
                <button
                  id="btn-start-threat-scan"
                  onClick={handleStartScan}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-rose-600 via-red-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-rose-900/40 transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>BẮT ĐẦU QUÉT HỆ THỐNG</span>
                </button>
              ) : scanStatus === "scanning" ? (
                <button
                  onClick={handlePauseScan}
                  className="px-5 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm flex items-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  <Pause className="w-4 h-4 fill-white" />
                  <span>TẠM DỪNG</span>
                </button>
              ) : (
                <button
                  onClick={handleResumeScan}
                  className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>TIẾP TỤC QUÉT</span>
                </button>
              )}

              {(scanStatus === "scanning" || scanStatus === "paused") && (
                <button
                  onClick={() => {
                    setScanStatus("cancelled");
                    toast.info("Đã Hủy Quét", "Tiến trình quét đã dừng lại.");
                  }}
                  className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>Hủy</span>
                </button>
              )}

              {scanStatus !== "idle" && scanStatus !== "scanning" && (
                <button
                  onClick={handleResetScan}
                  className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Đặt Lại</span>
                </button>
              )}
            </div>

            {/* Quick Batch Actions when threats are present */}
            {detectedThreats.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleQuarantineAll}
                  className="px-3.5 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                  title="Cách ly toàn bộ các tệp nguy cơ chưa xử lý"
                >
                  <Archive className="w-3.5 h-3.5" />
                  <span>Cách Ly Tất Cả ({activeThreatsCount})</span>
                </button>

                <button
                  onClick={handleCleanAll}
                  className="px-3.5 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                  title="Làm sạch toàn bộ mối đe dọa"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Dọn Dẹp Toàn Bộ</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Threat Findings & Quarantine Section */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl space-y-4">
        {/* Tab Navigation & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveTab("findings")}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === "findings"
                  ? "bg-rose-600 text-white shadow-md shadow-rose-900/40"
                  : "bg-slate-950 text-slate-400 hover:text-white border border-slate-800"
              }`}
            >
              <Bug className="w-4 h-4" />
              <span>Phát Hiện ({detectedThreats.length})</span>
              {activeThreatsCount > 0 && (
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white text-rose-700 font-mono font-black">
                  {activeThreatsCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("quarantine")}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === "quarantine"
                  ? "bg-amber-600 text-white shadow-md shadow-amber-900/40"
                  : "bg-slate-950 text-slate-400 hover:text-white border border-slate-800"
              }`}
            >
              <Archive className="w-4 h-4" />
              <span>Kho Cách Ly ({quarantinedCount})</span>
            </button>

            <button
              onClick={() => setActiveTab("logs")}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === "logs"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-900/40"
                  : "bg-slate-950 text-slate-400 hover:text-white border border-slate-800"
              }`}
            >
              <Terminal className="w-4 h-4" />
              <span>Nhật Ký Quét ({scanAuditLogs.length})</span>
            </button>
          </div>

          {/* Search & Severity Filter */}
          {activeTab !== "logs" && (
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Lọc tệp, hash, MITRE..."
                  value={searchKeyword}
                  onChange={e => setSearchKeyword(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <select
                value={filterSeverity}
                onChange={e => setFilterSeverity(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none cursor-pointer"
              >
                <option value="all">Tất cả mức độ ({detectedThreats.length})</option>
                <option value="Critical">🔴 Critical (Nguy cấp - Đỏ)</option>
                <option value="High">🟠 High (Cao - Cam)</option>
                <option value="Medium">🟡 Medium (Trung bình - Vàng)</option>
                <option value="Low">🟢 Low (Thấp - Xanh)</option>
              </select>
            </div>
          )}
        </div>

        {/* Tab 1 & 2: Findings & Quarantine Cards */}
        {activeTab !== "logs" && (
          <div className="space-y-3">
            {filteredThreats.length === 0 ? (
              <div className="py-12 text-center text-slate-500 space-y-2">
                <ShieldCheck className="w-12 h-12 text-emerald-500/40 mx-auto" />
                <p className="text-sm font-medium text-slate-300">
                  {scanStatus === "idle"
                    ? "Chưa có phát hiện nào. Nhấn 'BẮT ĐẦU QUÉT HỆ THỐNG' để tiến hành rà soát."
                    : scanStatus === "scanning"
                    ? "Đang phân tích hệ thống... Các tệp khả nghi sẽ hiển thị tại đây khi được phát hiện."
                    : activeTab === "quarantine"
                    ? "Kho cách ly trống. Chưa có tệp nào bị cô lập."
                    : "Hệ thống sạch! Không tìm thấy mối đe dọa nào phù hợp với bộ lọc."}
                </p>
                <p className="text-xs text-slate-500">
                  Dữ liệu được bóc tách trực tiếp từ bộ dữ liệu mô phỏng an ninh của CyberLab.
                </p>
              </div>
            ) : (
              filteredThreats.map(threat => {
                const isQuarantined = threat.status === "quarantined";
                const isCleaned = threat.status === "cleaned";
                const isIgnored = threat.status === "ignored";
                const sevConfig = getSeverityConfig(threat.severity);

                return (
                  <motion.div
                    key={threat.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-4 rounded-xl border transition-all ${
                      isCleaned
                        ? "bg-slate-950/40 border-slate-800/60 opacity-60"
                        : isQuarantined
                        ? "bg-amber-950/20 border-amber-900/40"
                        : "bg-slate-950 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {/* Severity Badge */}
                          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border uppercase flex items-center gap-1.5 ${sevConfig.bgColor} ${sevConfig.textColor} ${sevConfig.borderColor}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${sevConfig.dotColor}`} />
                            {threat.severity}
                          </span>

                          {/* Tên file kèm icon màu tương ứng (xanh, vàng, cam, đỏ) cạnh tên file */}
                          <span className="text-xs font-bold text-white font-mono flex items-center gap-1.5">
                            <span
                              className="inline-flex items-center shrink-0"
                              title={`Mức độ: ${threat.severity} (Màu ${sevConfig.colorName})`}
                            >
                              {sevConfig.icon}
                            </span>
                            <span className="hover:underline text-slate-100">{threat.fileName}</span>
                          </span>

                          <span className="text-[11px] font-mono text-slate-400">
                            ({threat.threatName})
                          </span>

                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 text-cyan-300 border border-slate-800">
                            MITRE {threat.mitreId}
                          </span>

                          {threat.aiTrainedRule && (
                            <span
                              className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 inline-flex items-center gap-1"
                              title="Phát hiện được tăng cường bởi quy tắc AI đã huấn luyện trong AI Center"
                            >
                              <Brain className="w-3 h-3" />
                              AI TRAINED · {threat.aiConfidence || 92}%
                            </span>
                          )}

                          {isQuarantined && (
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                              Đã Cách Ly
                            </span>
                          )}

                          {isCleaned && (
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                              Đã Xử Lý Sạch
                            </span>
                          )}
                        </div>

                        <div className="text-xs text-slate-400 font-mono truncate">
                          Đường dẫn: <span className="text-slate-300">{threat.filePath}</span>
                        </div>

                        <p className="text-xs text-slate-400 line-clamp-2">
                          {threat.behaviorSummary}
                        </p>
                      </div>

                      {/* Action Buttons for Each Threat Card */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          onClick={() => setSelectedThreatDetail(threat)}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 flex items-center gap-1 transition-all cursor-pointer"
                          title="Xem chi tiết phân tích mã độc & hex"
                        >
                          <Eye className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Chi Tiết</span>
                        </button>

                        {!isQuarantined && !isCleaned && (
                          <button
                            onClick={() => handleQuarantineThreat(threat.id)}
                            className="px-3 py-1.5 rounded-lg bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-600/40 text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                            title="Chuyển vào kho cách ly an toàn"
                          >
                            <Archive className="w-3.5 h-3.5" />
                            <span>Cách Ly</span>
                          </button>
                        )}

                        {!isCleaned && (
                          <button
                            onClick={() => handleCleanThreat(threat.id)}
                            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer shadow-md"
                            title="Xóa bỏ vĩnh viễn tệp mã độc"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Diệt</span>
                          </button>
                        )}

                        {threat.relatedChallengeId && onSelectChallenge && (
                          <button
                            onClick={() => {
                              const chal = allChallenges.find(c => c.id === threat.relatedChallengeId);
                              if (chal) onSelectChallenge(chal);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/40 text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                            title="Mở bài tập CTF tương ứng để điều tra thực hành"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Bài #{threat.relatedChallengeId}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        )}

        {/* Tab 3: Detailed Scan Audit Logs */}
        {activeTab === "logs" && (
          <div className="bg-slate-950 rounded-xl border border-slate-800 p-4 font-mono text-xs max-h-[360px] overflow-y-auto space-y-2">
            {scanAuditLogs.length === 0 ? (
              <div className="text-slate-500 text-center py-6">
                Chưa có nhật ký ghi nhận. Nhấn 'BẮT ĐẦU QUÉT HỆ THỐNG' để xem telemetry thời gian thực.
              </div>
            ) : (
              scanAuditLogs.map((log, idx) => (
                <div key={idx} className="flex items-start gap-2.5 leading-relaxed">
                  <span className="text-slate-500 shrink-0">[{log.time}]</span>
                  <span className={`shrink-0 font-bold ${
                    log.level === "ALERT"
                      ? "text-rose-400"
                      : log.level === "CLEAN"
                      ? "text-emerald-400"
                      : log.level === "WARN"
                      ? "text-amber-400"
                      : "text-blue-400"
                  }`}>
                    [{log.level}]
                  </span>
                  <span className="text-slate-300 break-all">{log.message}</span>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Modal: Deep Threat Inspection Dialog */}
      <AnimatePresence>
        {selectedThreatDetail && (() => {
          const modalSevConfig = getSeverityConfig(selectedThreatDetail.severity);
          return (
            <div className="fixed inset-0 z-50 flex bg-slate-900">
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="bg-slate-900 w-full h-full overflow-hidden flex flex-col"
              >
                {/* Modal Header */}
                <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/95 backdrop-blur-md z-10 shrink-0">
                  <div className="flex items-center gap-2.5">
                    <div className={`p-2 rounded-xl border ${modalSevConfig.bgColor} ${modalSevConfig.borderColor}`}>
                      {modalSevConfig.icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        {/* Icon màu tương ứng cạnh tên file */}
                        <span
                          className="inline-flex items-center shrink-0"
                          title={`Mức độ: ${selectedThreatDetail.severity} (Màu ${modalSevConfig.colorName})`}
                        >
                          {modalSevConfig.icon}
                        </span>
                        <h3 className="text-base font-bold text-white">
                          {selectedThreatDetail.fileName}
                        </h3>
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border uppercase flex items-center gap-1 ${modalSevConfig.bgColor} ${modalSevConfig.textColor} ${modalSevConfig.borderColor}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${modalSevConfig.dotColor}`} />
                          {selectedThreatDetail.severity} ({modalSevConfig.colorName})
                        </span>
                        {selectedThreatDetail.aiTrainedRule && (
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 inline-flex items-center gap-1">
                            <Brain className="w-3 h-3" />
                            AI TRAINED · {selectedThreatDetail.aiConfidence || 92}%
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400 font-mono">
                        Phân loại: {selectedThreatDetail.threatName}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedThreatDetail(null)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Modal Body */}
                <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 text-xs">
                  {/* Meta Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                      <span className="text-slate-500 block text-[10px] uppercase font-mono">Mức Độ</span>
                      <span className={`font-bold font-mono text-sm flex items-center gap-1.5 ${modalSevConfig.textColor}`}>
                        {modalSevConfig.icon}
                        <span>{selectedThreatDetail.severity}</span>
                      </span>
                    </div>
                  <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-slate-500 block text-[10px] uppercase font-mono">Kích Thước</span>
                    <span className="font-bold text-slate-200 font-mono text-sm">{selectedThreatDetail.fileSize}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-slate-500 block text-[10px] uppercase font-mono">Chỉ Số Entropy</span>
                    <span className="font-bold text-amber-400 font-mono text-sm">{selectedThreatDetail.entropy} / 8.0</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-slate-500 block text-[10px] uppercase font-mono">MITRE ATT&CK</span>
                    <span className="font-bold text-cyan-400 font-mono text-sm">{selectedThreatDetail.mitreId}</span>
                  </div>
                </div>

                {/* Path & Hash */}
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2 font-mono">
                  <div>
                    <span className="text-slate-500 text-[10px] block">VỊ TRÍ HỆ THỐNG:</span>
                    <span className="text-slate-300 break-all">{selectedThreatDetail.filePath}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">SHA-256 CHECKSUM:</span>
                    <span className="text-cyan-300 break-all">{selectedThreatDetail.sha256}</span>
                  </div>
                </div>

                {/* Behavioral Details */}
                <div className="space-y-1.5">
                  <span className="font-bold text-white uppercase tracking-wider text-[11px] block">
                    Phân Tích Hành Vi & Nguy Cơ:
                  </span>
                  <p className="text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                    {selectedThreatDetail.behaviorSummary}
                  </p>
                </div>

                {/* Hex Header Snippet */}
                <div className="space-y-1.5">
                  <span className="font-bold text-white uppercase tracking-wider text-[11px] block font-mono">
                    Trích Đoạn Header Nhị Phân (Hex Dump):
                  </span>
                  <pre className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-300 font-mono text-[11px] overflow-x-auto">
                    {selectedThreatDetail.hexPreview}
                  </pre>
                </div>

                {/* Remediation Checklist */}
                <div className="space-y-2">
                  <span className="font-bold text-emerald-400 uppercase tracking-wider text-[11px] block">
                    Khuyến Nghị Khắc Phục (SOP Incident Response):
                  </span>
                  <ul className="space-y-1.5">
                    {selectedThreatDetail.suggestedRemediation.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-slate-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Modal Footer Actions */}
              <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex flex-wrap items-center justify-between gap-3 shrink-0">
                {selectedThreatDetail.relatedChallengeId && onSelectChallenge && (
                  <button
                    onClick={() => {
                      const chal = allChallenges.find(c => c.id === selectedThreatDetail.relatedChallengeId);
                      if (chal) {
                        setSelectedThreatDetail(null);
                        onSelectChallenge(chal);
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold flex items-center gap-2 cursor-pointer shadow-md"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Mở Thử Thách CTF #{selectedThreatDetail.relatedChallengeId}</span>
                  </button>
                )}

                <div className="flex items-center gap-2 ml-auto">
                  {selectedThreatDetail.status !== "quarantined" && (
                    <button
                      onClick={() => {
                        handleQuarantineThreat(selectedThreatDetail.id);
                        setSelectedThreatDetail(prev => prev ? { ...prev, status: "quarantined" } : null);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Archive className="w-4 h-4" />
                      <span>Cách Ly Tệp Này</span>
                    </button>
                  )}

                  {selectedThreatDetail.status !== "cleaned" && (
                    <button
                      onClick={() => {
                        handleCleanThreat(selectedThreatDetail.id);
                        setSelectedThreatDetail(prev => prev ? { ...prev, status: "cleaned" } : null);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Xóa Sạch Mã Độc</span>
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
            </div>
          );
        })()}
      </AnimatePresence>
        </>
      )}
    </div>
  );
};
