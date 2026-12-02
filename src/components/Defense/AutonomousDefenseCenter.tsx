import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { safeStorage } from "../../utils/safeStorage";
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  Zap,
  Lock,
  Cpu,
  Radio,
  Activity,
  AlertTriangle,
  Play,
  RefreshCw,
  Terminal,
  Sparkles,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Database,
  Globe,
  Server,
  Wifi,
  Flame,
  Key,
  Download,
  Search,
  Filter,
  Eye,
  Layers
} from "lucide-react";
import { useToast } from "../../context/ToastContext";
import { useActivityLog } from "../../context/ActivityLogContext";
import { ResilientImage } from "../Common/ResilientImage";
import { VISUAL_ASSETS } from "../../utils/visualAssets";

export type DefconLevel = 1 | 2 | 3 | 4 | 5;

export interface ThreatSimulation {
  id: string;
  title: string;
  threatActor: string;
  category: "PQC" | "ZeroTrust" | "Ransomware" | "Deception" | "SupplyChain";
  cveOrTtp: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM";
  attackVector: string;
  mitigationSteps: string[];
  autonomousResponseTimeMs: number;
  description: string;
}

export interface DefenseTelemetryLog {
  id: string;
  timestamp: number;
  level: "PQC" | "eBPF" | "DECOY" | "SOAR" | "ZTA";
  severity: "INFO" | "DEFENSE" | "INTERCEPT" | "LOCKDOWN";
  source: string;
  action: string;
  details: string;
}

// State-of-the-Art Attack Simulations
const ATTACK_SCENARIOS: ThreatSimulation[] = [
  {
    id: "sim-pqc-shor",
    title: "Mô Phỏng Phá Mã Lượng Tử (Quantum Shor's Algorithm Probe)",
    threatActor: "APT-Q26 (State-Sponsored Quantum Threat)",
    category: "PQC",
    cveOrTtp: "T1040 / T1557 (Quantum Sniffing)",
    severity: "CRITICAL",
    attackVector: "Thu thập lưu lượng TLS cũ và triển khai máy tính lượng tử mô phỏng phá vỡ hệ mật mã RSA-4096 / ECDSA-384.",
    mitigationSteps: [
      "Kích hoạt giao thức bắt tay lai PQC (Hybrid Post-Quantum Handshake) FIPS 203.",
      "Tạo cặp khóa mạng tinh thể ML-KEM-1024 (Kyber) với độ an toàn cấp 5 NIST.",
      "Ký số xác thực danh tính bằng chữ ký mạng tinh thể FIPS 204 ML-DSA-87 (Dilithium).",
      "Vô hiệu hóa 100% nguy cơ giải mã lượng tử trong tương lai (Harvest Now, Decrypt Later)."
    ],
    autonomousResponseTimeMs: 142,
    description: "Hệ thống tự động kích hoạt lá chắn kháng lượng tử PQC thế hệ mới nhất, hoán đổi khóa mạng tinh thể ngay lập tức."
  },
  {
    id: "sim-ransomware-entropy",
    title: "Mô Phỏng Tấn Công Mã Hóa Ransomware Siêu Tốc (Kernel Entropy Spike)",
    threatActor: "BlackCat / ALPHV Next-Gen Variant",
    category: "Ransomware",
    cveOrTtp: "T1486 (Data Encrypted for Impact)",
    severity: "CRITICAL",
    attackVector: "Tiến trình độc hại injection vào svchost.exe, cố gắng gọi API mã hóa hàng loạt file và xóa Volume Shadow Copies.",
    mitigationSteps: [
      "Bộ cảm biến EDR AI phát hiện chỉ số entropy biến thiên vượt ngưỡng 7.98 bit/byte.",
      "eBPF Kernel Watchdog lập tức đóng băng PID độc hại ở tầng nhân Linux/Windows.",
      "Tự động khóa đường truyền SMB/NFS và thu hồi phân quyền ghi tạm thời.",
      "Kích hoạt quy trình khôi phục ZFS Immutable Snapshots trong 0.08 giây, tỷ lệ mất dữ liệu: 0%."
    ],
    autonomousResponseTimeMs: 84,
    description: "Cơ chế phát hiện biến thiên Entropy tầng nhân dập tắt mã độc tống tiền trước khi khối dữ liệu đầu tiên bị ghi đè."
  },
  {
    id: "sim-lsass-deception",
    title: "Mô Phỏng Trích Xuất Bộ Nhớ LSASS & Di Chuyển Ngang (Honeytoken Trip)",
    threatActor: "Lazarus Group / FIN7",
    category: "Deception",
    cveOrTtp: "T1003.001 (OS Credential Dumping: LSASS)",
    severity: "HIGH",
    attackVector: "Kẻ tấn công thực thi tiến trình MiniDumpWriteDump nhắm vào tiến trình xác thực để lấy NTLM hash quản trị.",
    mitigationSteps: [
      "Bẫy Deception cấy sẵn phân đoạn bộ nhớ ảo Honeytoken với đặc quyền giả mạo Domain Admin.",
      "Kẻ tấn công chạm vào token bẫy lập tức kích nổ cảm biến tĩnh lặng (Silent Alarm).",
      "Hệ thống SOAR ngắt kết nối phiên mạng của kẻ tấn công, đưa vào Sandbox phân tích động.",
      "Đánh dấu địa chỉ IP nguồn vào danh sách đen Blackhole BGP toàn hệ sinh thái."
    ],
    autonomousResponseTimeMs: 115,
    description: "Công nghệ đánh lừa không gian mạng (Cyber Deception) biến kẻ tấn công thành mục tiêu bị cô lập trong mê cung ảo."
  },
  {
    id: "sim-supply-chain",
    title: "Mô Phỏng Đầu Độc Chuỗi Cung Ứng Mã Nguồn (NPM/PyPI Poisoning)",
    threatActor: "UNC3886 Modern Cyber Espionage",
    category: "SupplyChain",
    cveOrTtp: "T1195.002 (Supply Chain Compromise)",
    severity: "HIGH",
    attackVector: "Thư viện phụ thuộc bên thứ ba bị chèn mã độc thực thi ngầm lệnh trích xuất biến môi trường `process.env.AWS_SECRET`.",
    mitigationSteps: [
      "Chính sách Zero Trust kiểm toán liên tục chữ ký số phần mềm (SBOM Sigstore Verification).",
      "Bộ lọc eBPF Kernel chặn mọi syscall mở socket ra ngoài từ container chưa được whitelist.",
      "Hệ sinh thái tự động hủy bỏ phiên bản phụ thuộc lỗi và rollback về sha256 checksum đã ký duyệt."
    ],
    autonomousResponseTimeMs: 198,
    description: "Ngăn chặn đầu độc phụ thuộc bằng kiến trúc Zero Trust Kernel Sandbox và kiểm toán tự động SBOM thời gian thực."
  },
  {
    id: "sim-zero-trust-bypass",
    title: "Mô Phỏng Đánh Cắp Phiên Token & Vượt Rào Phân Vùng (Session Hijacking)",
    threatActor: "Scattered Spider / Storm-0875",
    category: "ZeroTrust",
    cveOrTtp: "T1539 (Steal Web Session Cookie)",
    severity: "CRITICAL",
    attackVector: "Kẻ tấn công sử dụng Cookie / JWT Token bị rò rỉ từ máy trạm nhân viên để truy cập trực tiếp vào hệ thống quản trị.",
    mitigationSteps: [
      "Cơ chế Continuous Adaptive Trust (CAEP/RISC) phát hiện sai lệch vân tay thiết bị (Hardware Binding).",
      "Lập tức hủy bỏ toàn bộ phiên làm việc (Instant Revocation) trên toàn mạng phân tán.",
      "Bật tường lửa eBPF micro-segmentation khóa cổng truy cập của địa chỉ IP khả nghi.",
      "Yêu cầu xác thực khóa phần cứng FIDO2/WebAuthn lượng tử mới cho người dùng hợp lệ."
    ],
    autonomousResponseTimeMs: 62,
    description: "Kiến trúc Zero Trust NIST SP 800-207 liên tục tái đánh giá rủi ro theo từng microsecond, ngăn chặn triệt để lạm dụng token."
  }
];

// Initial realistic live telemetry logs
const INITIAL_TELEMETRY: DefenseTelemetryLog[] = [
  {
    id: "tel-1",
    timestamp: Date.now() - 1000 * 5,
    level: "PQC",
    severity: "DEFENSE",
    source: "ML-KEM-1024-Engine",
    action: "LATTICE_REKEY_EPOCH",
    details: "Đã xoay vòng cặp khóa lượng tử định kỳ. Entrophy nguồn: 1024-bit TRNG. Lattice Dimension n=1024, q=3329."
  },
  {
    id: "tel-2",
    timestamp: Date.now() - 1000 * 18,
    level: "eBPF",
    severity: "INTERCEPT",
    source: "Kernel-L4-Enforcer",
    action: "LATERAL_PROBE_DROPPED",
    details: "Chặn 42 gói tin TCP SYN thăm dò cổng nội bộ 445/SMB từ subnet lạ. Micro-segmentation duy trì 0-hop."
  },
  {
    id: "tel-3",
    timestamp: Date.now() - 1000 * 35,
    level: "DECOY",
    severity: "INFO",
    source: "Deception-Mesh-Agent",
    action: "HONEYTOKEN_HEARTBEAT",
    details: "24 bẫy Honeytokens (AWS key, fake Kerberos ticket, decoy SQL table) ở trạng thái vũ trang hoàn hảo."
  },
  {
    id: "tel-4",
    timestamp: Date.now() - 1000 * 55,
    level: "ZTA",
    severity: "DEFENSE",
    source: "Zero-Trust-PDP-PEP",
    action: "CONTINUOUS_AUTH_VERIFIED",
    details: "Xác minh độ tin cậy liên tục 18 phiên làm việc. Mức độ rủi ro r=0.001. mTLS 1.3 PQC Hybrid Enforced."
  },
  {
    id: "tel-5",
    timestamp: Date.now() - 1000 * 80,
    level: "SOAR",
    severity: "INFO",
    source: "Autonomous-Playbook-Engine",
    action: "SELF_HEAL_READY",
    details: "Tất cả 12 kịch bản phản ứng sự cố tự động (Incident Response Playbooks) sẵn sàng kích hoạt trong <200ms."
  }
];

// Audio feedback synthesizer for defense actions
const playDefenseSound = (type: "lockdown" | "intercept" | "pqc" | "click") => {
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();

    if (type === "lockdown") {
      // Powerful futuristic defense shield deployment hum
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(110, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.3);
      osc.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.6);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.65);
    } else if (type === "intercept") {
      // Laser-like pulse when intercepting threats
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.22);
    } else if (type === "pqc") {
      // Crystalline quantum resonance tone
      [523.25, 659.25, 1046.5, 1318.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.04);
        gain.gain.setValueAtTime(0.03, ctx.currentTime + idx * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.04 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.04);
        osc.stop(ctx.currentTime + idx * 0.04 + 0.26);
      });
    } else {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      gain.gain.setValueAtTime(0.02, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    }
  } catch {
    // Ignore audio failures if browser blocks autoplay
  }
};

export const AutonomousDefenseCenter: React.FC<{ onOpenGuide?: () => void }> = ({ onOpenGuide }) => {
  const { toast } = useToast();
  const { addActivity } = useActivityLog();

  // Defense Configuration state
  const [defconLevel, setDefconLevel] = useState<DefconLevel>(() => {
    const saved = safeStorage.getItem("cyberlab_defcon_level");
    return saved ? (Number(saved) as DefconLevel) : 1; // Default to highest defense DEFCON 1
  });

  const [pqcEnforced, setPqcEnforced] = useState<boolean>(true);
  const [zeroTrustKernel, setZeroTrustKernel] = useState<boolean>(true);
  const [autonomousSoar, setAutonomousSoar] = useState<boolean>(true);
  const [deceptionMesh, setDeceptionMesh] = useState<boolean>(true);
  const [activeSimulationId, setActiveSimulationId] = useState<string | null>(null);
  const [simulating, setSimulating] = useState<boolean>(false);
  const [simulationResult, setSimulationResult] = useState<ThreatSimulation | null>(null);

  // Live telemetry stream
  const [telemetryLogs, setTelemetryLogs] = useState<DefenseTelemetryLog[]>(INITIAL_TELEMETRY);
  const [logFilter, setLogFilter] = useState<string>("ALL");
  const [isLiveTelemetryRunning, setIsLiveTelemetryRunning] = useState<boolean>(true);
  const [quantumKeyRotations, setQuantumKeyRotations] = useState<number>(142);
  const [lastLatticeHash, setLastLatticeHash] = useState<string>("0x9F4C...B82A_KYBER1024");
  const [telemetrySearch, setTelemetrySearch] = useState<string>("");

  const telemetryEndRef = useRef<HTMLDivElement | null>(null);

  // DEFCON state change handler
  const handleSetDefcon = (level: DefconLevel) => {
    setDefconLevel(level);
    safeStorage.setItem("cyberlab_defcon_level", level.toString());
    window.dispatchEvent(new CustomEvent("cyberlab_defcon_changed", { detail: { level } }));

    if (level === 1) {
      playDefenseSound("lockdown");
      toast.warning(
        "KÍCH HOẠT DEFCON 1 - PHÒNG THỦ TỐI THƯỢNG",
        "Hệ thống đã chuyển sang chế độ bảo vệ tối cao: Kháng Lượng Tử PQC FIPS 203/204, eBPF Micro-segmentation & Auto-Containment."
      );
      addActivity({
        type: "system_event",
        category: "system",
        title: "Kích Hoạt Phòng Thủ Cấp Cao Nhất: DEFCON 1",
        description: "Thiết lập trạng thái Zero Trust toàn diện & Kháng Lượng Tử đa lớp ML-KEM-1024.",
        metadata: { badge: "DEFCON-1", points: 0 }
      });

      // Synchronize backend lockdown
      fetch("/api/defense/lockdown", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "User Activated DEFCON 1 Maximum Defense" })
      }).catch(err => console.warn("Backend lockdown sync notice:", err));
    } else {
      playDefenseSound("click");
      toast.info("Điều Chỉnh Cấp Độ DEFCON", `Cấp độ phòng thủ hiện tại đã chuyển sang: DEFCON ${level}`);
    }
  };

  // Sync defense status with server on mount
  useEffect(() => {
    fetch("/api/defense/status")
      .then(res => res.json())
      .then(res => {
        if (res.success && res.data) {
          if (res.data.defconLevel === 1) {
            setDefconLevel(1);
            safeStorage.setItem("cyberlab_defcon_level", "1");
            window.dispatchEvent(new CustomEvent("cyberlab_defcon_changed", { detail: { level: 1 } }));
          }
        }
      })
      .catch(() => {
        // Fallback to DEFCON 1 locally
        setDefconLevel(1);
        safeStorage.setItem("cyberlab_defcon_level", "1");
      });
  }, []);

  // Simulate periodic defense telemetry events
  useEffect(() => {
    if (!isLiveTelemetryRunning) return;

    const interval = setInterval(() => {
      const randomSources = [
        {
          level: "PQC" as const,
          severity: "DEFENSE" as const,
          source: "PQC-ML-KEM-1024",
          action: "QUANTUM_HANDSHAKE_OK",
          details: `Xác thực cặp khóa tinh thể thành công. Độ an toàn: 256-bit Quantum Equivalent. Shannons Entropy: 7.9998.`
        },
        {
          level: "eBPF" as const,
          severity: "DEFENSE" as const,
          source: "eBPF-Kernel-Probe",
          action: "CONTAINER_MICROSEGMENT_VERIFIED",
          details: "Kiểm tra chính sách mạng tầng nhân eBPF. 0 gói tin trái phép lọt qua vi phân đoạn."
        },
        {
          level: "DECOY" as const,
          severity: "INFO" as const,
          source: "Honeytoken-Telemetry",
          action: "DECEPTION_TRAP_MONITOR",
          details: "24 bẫy Deception giám sát liên tục. Bộ đệm LSASS giả lập không có dấu hiệu truy cập bất thường."
        },
        {
          level: "SOAR" as const,
          severity: "DEFENSE" as const,
          source: "Autonomous-Defense-Core",
          action: "ZERO_DAY_HEURISTIC_PASS",
          details: "AI Heuristics quét 1,280 tiến trình nền. Tỷ lệ bất thường tổng thể: 0.00% (Green Health)."
        },
        {
          level: "ZTA" as const,
          severity: "DEFENSE" as const,
          source: "Zero-Trust-Enforcer",
          action: "SESSION_REVALIDATED",
          details: "Xác minh liên tục độ tin cậy phiên điều hành với chứng chỉ mTLS v1.3 & WebAuthn."
        }
      ];

      const chosen = randomSources[Math.floor(Math.random() * randomSources.length)];
      const newLog: DefenseTelemetryLog = {
        id: `tel-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        timestamp: Date.now(),
        level: chosen.level,
        severity: chosen.severity,
        source: chosen.source,
        action: chosen.action,
        details: chosen.details
      };

      setTelemetryLogs(prev => [newLog, ...prev.slice(0, 49)]);
    }, 4500);

    return () => clearInterval(interval);
  }, [isLiveTelemetryRunning]);

  // Periodic Quantum Key Rotation simulation
  useEffect(() => {
    const keyInterval = setInterval(() => {
      setQuantumKeyRotations(prev => prev + 1);
      const randomHex = Math.random().toString(16).substring(2, 10).toUpperCase();
      setLastLatticeHash(`0x${randomHex}...${Math.random().toString(16).substring(2, 6).toUpperCase()}_MLKEM1024`);
    }, 15000);
    return () => clearInterval(keyInterval);
  }, []);

  // Run cyber attack simulation and autonomous defense reaction
  const handleRunSimulation = (sim: ThreatSimulation) => {
    setSimulating(true);
    setActiveSimulationId(sim.id);
    setSimulationResult(null);
    playDefenseSound("click");

    toast.info("Đang Kích Hoạt Tấn Công Thử Nghiệm", `Mô phỏng: ${sim.title} (${sim.threatActor})`);

    setTimeout(() => {
      playDefenseSound("intercept");
      setSimulating(false);
      setSimulationResult(sim);

      const simLog: DefenseTelemetryLog = {
        id: `sim-log-${Date.now()}`,
        timestamp: Date.now(),
        level: sim.category === "PQC" ? "PQC" : sim.category === "Deception" ? "DECOY" : "SOAR",
        severity: "INTERCEPT",
        source: `Autonomous-SOAR-${sim.threatActor.split(" ")[0]}`,
        action: "THREAT_NEUTRALIZED",
        details: `Chặn đứng ${sim.cveOrTtp} trong ${sim.autonomousResponseTimeMs}ms! Thực thi 4 biện pháp phòng thủ tự động.`
      };

      setTelemetryLogs(prev => [simLog, ...prev]);

      addActivity({
        type: "system_event",
        category: "system",
        title: `Đã Chặn Đứng Tấn Công: ${sim.title}`,
        description: `Hệ thống SOAR phản ứng tự động trong ${sim.autonomousResponseTimeMs}ms. Không có rủi ro xâm nhập.`,
        metadata: { badge: "DEFENSE-OK", points: 25 }
      });

      toast.success(
        "TẤN CÔNG ĐÃ BỊ CHẶN ĐỨNG TỰ ĐỘNG!",
        `Phản ứng thành công trong ${sim.autonomousResponseTimeMs}ms bởi Lá Chắn Phòng Thủ Tối Thượng.`
      );
    }, 1200);
  };

  // Emergency Quantum Lockdown One-Click Action
  const handleEmergencyLockdown = () => {
    playDefenseSound("lockdown");
    setDefconLevel(1);
    setPqcEnforced(true);
    setZeroTrustKernel(true);
    setAutonomousSoar(true);
    setDeceptionMesh(true);
    safeStorage.setItem("cyberlab_defcon_level", "1");
    window.dispatchEvent(new CustomEvent("cyberlab_defcon_changed", { detail: { level: 1 } }));

    // Synchronize backend lockdown
    fetch("/api/defense/lockdown", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: "Emergency Quantum Lockdown Triggered by Administrator" })
    }).catch(err => console.warn("Backend lockdown notice:", err));

    const lockdownLog: DefenseTelemetryLog = {
      id: `lockdown-${Date.now()}`,
      timestamp: Date.now(),
      level: "SOAR",
      severity: "LOCKDOWN",
      source: "MAXIMUM_DEFENSE_ORCHESTRATOR",
      action: "EMERGENCY_LOCKDOWN_TRIGGERED",
      details: "Kích hoạt Chế độ Phòng thủ Tối thượng DEFCON 1: Cách ly vi phân đoạn, xoay khóa lượng tử, kích hoạt 24 honeytokens."
    };

    setTelemetryLogs(prev => [lockdownLog, ...prev]);

    toast.warning(
      "KÍCH HOẠT LÁ CHẮN TỐI CAO THÀNH CÔNG",
      "Toàn bộ hạ tầng đã thiết lập rào chắn Kháng Lượng Tử FIPS 203/204 & Vi Phân Đoạn eBPF trong mọi tình huống."
    );

    addActivity({
      type: "system_event",
      category: "system",
      title: "Kích Hoạt Lá Chắn Phòng Thủ Khẩn Cấp DEFCON 1",
      description: "Toàn bộ hệ sinh thái chuyển sang trạng thái phong tỏa an toàn kháng lượng tử và vi phân đoạn L4/L7.",
      metadata: { badge: "DEFCON-1-MAX" }
    });
  };

  // Filter telemetry logs
  const filteredTelemetry = telemetryLogs.filter(log => {
    const matchCategory = logFilter === "ALL" || log.level === logFilter;
    const matchSearch =
      telemetrySearch.trim() === "" ||
      log.source.toLowerCase().includes(telemetrySearch.toLowerCase()) ||
      log.action.toLowerCase().includes(telemetrySearch.toLowerCase()) ||
      log.details.toLowerCase().includes(telemetrySearch.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Architecture Visual Blueprint Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden">
        <div className="lg:col-span-5 min-h-[220px]">
          <ResilientImage
            src={VISUAL_ASSETS.archPqcZeroTrust.src}
            alt={VISUAL_ASSETS.archPqcZeroTrust.alt}
            caption={VISUAL_ASSETS.archPqcZeroTrust.title}
            aspectClassName="h-full w-full aspect-video lg:aspect-auto"
            className="border-0 lg:h-full"
            scrim
          >
            <div className="absolute bottom-3 left-4 right-4 text-xs font-mono text-emerald-300">
              {VISUAL_ASSETS.archPqcZeroTrust.title}
            </div>
          </ResilientImage>
        </div>
        <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-center space-y-3">
          <div className="text-xs font-mono text-cyan-400">
            NIST FIPS 203 (ML-KEM-1024) · FIPS 204 (ML-DSA-87) · eBPF Kernel Enforcer
          </div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-white">
            Sơ Đồ Tầng Bảo Vệ Kháng Lượng Tử & Vi Phân Đoạn Nhân
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Mọi kết nối đều phải vượt qua 4 lớp kiểm soát độc lập: Bắt tay khóa mạng tinh thể ML-KEM-1024, xác thực chữ ký ML-DSA-87, lọc gói tin tầng nhân eBPF L4/L7 và bẫy cảm biến Honeytoken không gian mạng.
          </p>
          {onOpenGuide && (
            <div className="pt-1">
              <button
                onClick={onOpenGuide}
                className="px-3.5 py-2 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/40 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Xem Hướng Dẫn Vận Hành DEFCON 1 & PQC</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 1. Header Banner: Maximum Defense Posture & DEFCON Status */}
      <div className="relative overflow-hidden rounded-2xl border border-emerald-500/40 bg-gradient-to-br from-slate-950 via-[#07111c] to-emerald-950/40 p-6 sm:p-8 shadow-2xl">
        {/* Background Cyber Grid Lines & Ambient Glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.15),transparent_60%)] pointer-events-none" />
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none hidden lg:block">
          <ShieldCheck className="w-80 h-80 text-emerald-400" />
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1.5 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>CẤP ĐỘ PHÒNG THỦ CAO NHẤT 2026</span>
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-cyan-950/70 text-cyan-300 border border-cyan-500/30 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>NIST FIPS 203/204 Post-Quantum Ready</span>
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-purple-950/70 text-purple-300 border border-purple-500/30 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-purple-400" />
                <span>Zero Trust Architecture (NIST SP 800-207)</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-white tracking-tight leading-tight">
              Trung Tâm Tác Chiến Phòng Thủ Tối Thượng
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Ứng dụng các công nghệ phòng thủ mạng tiên tiến nhất thế giới hiện nay: Mã hóa kháng lượng tử đa tinh thể
              (ML-KEM / ML-DSA), vi phân đoạn thích ứng tầng nhân Linux eBPF, bẫy đánh lừa Cyber Deception và phản ứng tự động SOAR siêu tốc trong tích tắc.
            </p>

            {/* Live Security Metrics Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
                <div className="text-[11px] text-slate-400 font-medium">Chỉ Số Phòng Thủ ZTA</div>
                <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-400">99.98%</div>
                <div className="text-[10px] text-slate-500">Continuous Evaluation</div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
                <div className="text-[11px] text-slate-400 font-medium">Kháng Lượng Tử PQC</div>
                <div className="text-xl sm:text-2xl font-bold font-mono text-cyan-400">ML-KEM-1024</div>
                <div className="text-[10px] text-slate-500">Epoch: {quantumKeyRotations} đã xoay</div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
                <div className="text-[11px] text-slate-400 font-medium">Tốc Độ Phản Ứng SOAR</div>
                <div className="text-xl sm:text-2xl font-bold font-mono text-amber-400">114 ms</div>
                <div className="text-[10px] text-slate-500">Autonomous Containment</div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
                <div className="text-[11px] text-slate-400 font-medium">Bẫy Honeytokens</div>
                <div className="text-xl sm:text-2xl font-bold font-mono text-purple-400">24 / 24 Vũ Trang</div>
                <div className="text-[10px] text-slate-500">Deception Fabric Active</div>
              </div>
            </div>
          </div>

          {/* Quick Emergency Action Box */}
          <div className="bg-slate-900/90 border border-emerald-500/40 rounded-2xl p-5 shadow-xl flex flex-col justify-between gap-4 lg:w-80 shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
                  DEFCON CONTROLLER
                </span>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded font-mono font-bold ${
                defconLevel === 1
                  ? "bg-rose-500 text-white animate-pulse"
                  : defconLevel === 2
                  ? "bg-amber-500 text-slate-950"
                  : "bg-emerald-500 text-slate-950"
              }`}>
                DEFCON {defconLevel}
              </span>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs text-slate-400 block">Trạng thái phòng ngự hiện tại:</span>
              <p className="text-sm font-bold text-white leading-snug">
                {defconLevel === 1 && "DEFCON 1: Tối Thượng Toàn Diện (Full Quantum Lockdown)"}
                {defconLevel === 2 && "DEFCON 2: Tăng Cường Ngăn Chặn XDR & Honeytokens"}
                {defconLevel === 3 && "DEFCON 3: Báo Động Chu Vi Vùng Mạng"}
                {defconLevel === 4 && "DEFCON 4: Nâng Cao Giám Sát Cận Cảnh"}
                {defconLevel === 5 && "DEFCON 5: Chế Độ Tiêu Chuẩn Thường Nhật"}
              </p>
            </div>

            <button
              id="emergency-quantum-lockdown-btn"
              onClick={handleEmergencyLockdown}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-950 transition-all cursor-pointer active:scale-98"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Khóa Phòng Thủ Tối Thượng (DEFCON 1)</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. DEFCON Posture Selector Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-amber-400" />
            <h3 className="font-bold text-sm text-white uppercase tracking-wider font-mono">
              Bảng Chọn Cấp Độ Báo Động Tác Chiến (DEFCON Threat Levels)
            </h3>
          </div>
          <span className="text-xs text-slate-400">
            Nhấp chọn cấp độ để điều chỉnh rào chắn phòng thủ toàn hệ sinh thái
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
          {[
            {
              level: 1 as DefconLevel,
              title: "DEFCON 1",
              name: "Tối Thượng (Max Shield)",
              desc: "Kháng lượng tử FIPS 203/204, eBPF cô lập 0-hop, AI SOAR auto-contain",
              activeClass: "bg-rose-950/80 border-rose-500 text-rose-200 shadow-lg shadow-rose-950/60 ring-1 ring-rose-500",
              badge: "bg-rose-500 text-slate-950 font-bold"
            },
            {
              level: 2 as DefconLevel,
              title: "DEFCON 2",
              name: "Tăng Cường (Active Intercept)",
              desc: "Vũ trang 24 Honeytokens, cô lập luồng nghi vấn, sandbox tức thì",
              activeClass: "bg-amber-950/80 border-amber-500 text-amber-200 shadow-lg shadow-amber-950/60 ring-1 ring-amber-500",
              badge: "bg-amber-500 text-slate-950 font-bold"
            },
            {
              level: 3 as DefconLevel,
              title: "DEFCON 3",
              name: "Báo Động (Perimeter Alert)",
              desc: "Giám sát chu vi mạng, EDR quét sâu tiến trình nhạy cảm",
              activeClass: "bg-yellow-950/80 border-yellow-500 text-yellow-200 shadow-lg shadow-yellow-950/60 ring-1 ring-yellow-500",
              badge: "bg-yellow-500 text-slate-950 font-bold"
            },
            {
              level: 4 as DefconLevel,
              title: "DEFCON 4",
              name: "Giám Sát (Elevated Watch)",
              desc: "Tăng tần suất kiểm toán phiên làm việc, thu thập telemetry liên tục",
              activeClass: "bg-cyan-950/80 border-cyan-500 text-cyan-200 shadow-lg shadow-cyan-950/60 ring-1 ring-cyan-500",
              badge: "bg-cyan-500 text-slate-950 font-bold"
            },
            {
              level: 5 as DefconLevel,
              title: "DEFCON 5",
              name: "Tiêu Chuẩn (Baseline)",
              desc: "Phòng vệ thông thường theo chính sách an ninh tiêu chuẩn",
              activeClass: "bg-slate-800 border-slate-600 text-slate-200 shadow-md",
              badge: "bg-slate-600 text-white font-bold"
            }
          ].map(tier => {
            const isSelected = defconLevel === tier.level;
            return (
              <button
                key={tier.level}
                onClick={() => handleSetDefcon(tier.level)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 group ${
                  isSelected
                    ? tier.activeClass
                    : "bg-slate-950/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900 text-slate-400"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-xs text-white group-hover:text-emerald-300">
                    {tier.title}
                  </span>
                  <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${tier.badge}`}>
                    {isSelected ? "ĐANG BẬT" : `CẤP ${tier.level}`}
                  </span>
                </div>
                <div>
                  <div className="font-semibold text-xs text-slate-200 leading-snug">{tier.name}</div>
                  <div className="text-[11px] text-slate-400 line-clamp-2 mt-0.5 leading-relaxed">
                    {tier.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. 4 Core Modern Defense Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Pillar 1: Post-Quantum Cryptography */}
        <div className="bg-[#090f1a] border border-cyan-500/30 rounded-2xl p-5 shadow-xl space-y-3 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                <Key className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/40 font-bold">
                NIST FIPS 203/204
              </span>
            </div>

            <div>
              <h3 className="font-bold text-white text-base flex items-center gap-1.5">
                <span>Kháng Lượng Tử PQC</span>
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              </h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Mã hóa mạng tinh thể Lattice-based (ML-KEM-1024) kết hợp chữ ký số ML-DSA-87, chống lại thuật toán lượng tử Shor bẻ khóa.
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1 font-mono text-[11px]">
              <div className="flex items-center justify-between text-slate-400">
                <span>Trạng thái:</span>
                <span className="text-cyan-400 font-bold">Enforced (Active)</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Khóa Epoch hiện tại:</span>
                <span className="text-slate-300 truncate max-w-[120px]">{lastLatticeHash}</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Độ an toàn lượng tử:</span>
                <span className="text-emerald-400 font-bold">256-bit Post-Quantum</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              playDefenseSound("pqc");
              const randomHex = Math.random().toString(16).substring(2, 10).toUpperCase();
              setLastLatticeHash(`0x${randomHex}...${Math.random().toString(16).substring(2, 6).toUpperCase()}_MLKEM1024`);
              setQuantumKeyRotations(prev => prev + 1);
              toast.success("Xoay Vòng Cặp Khóa Lượng Tử", "Cặp khóa ML-KEM-1024 mới đã được kích hoạt trên toàn mạng.");
            }}
            className="w-full py-2 rounded-xl bg-cyan-600/20 hover:bg-cyan-600 border border-cyan-500/40 text-cyan-200 hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Xoay Khóa Mạng Tinh Thể Ngay</span>
          </button>
        </div>

        {/* Pillar 2: eBPF Zero Trust Micro-segmentation */}
        <div className="bg-[#090f1a] border border-emerald-500/30 rounded-2xl p-5 shadow-xl space-y-3 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                <Cpu className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/40 font-bold">
                eBPF Kernel Security
              </span>
            </div>

            <div>
              <h3 className="font-bold text-white text-base flex items-center gap-1.5">
                <span>Vi Phân Đoạn eBPF</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Thực thi chính sách Zero Trust sâu trong nhân Linux, cô lập từng tiến trình và container với bán kính tổn thương 0-hop.
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1 font-mono text-[11px]">
              <div className="flex items-center justify-between text-slate-400">
                <span>Tường lửa tầng nhân:</span>
                <span className="text-emerald-400 font-bold">Zero-Hop Isolation</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Syscall Whitelist:</span>
                <span className="text-slate-300">100% Strict Filtering</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Độ trễ xử lý gói:</span>
                <span className="text-emerald-400 font-bold">&lt; 0.04 ms (eBPF)</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              playDefenseSound("click");
              toast.info("Tái Quét Vi Phân Đoạn Mạng", "Đã kiểm tra 128 chính sách vi phân đoạn eBPF. 0 lỗ hổng chuyển hướng ngang.");
            }}
            className="w-full py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 border border-emerald-500/40 text-emerald-200 hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Kiểm Tra Vi Phân Đoạn</span>
          </button>
        </div>

        {/* Pillar 3: Cyber Deception & Honeytokens */}
        <div className="bg-[#090f1a] border border-purple-500/30 rounded-2xl p-5 shadow-xl space-y-3 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
                <Flame className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-500/40 font-bold">
                MITRE D3FEND / Shield
              </span>
            </div>

            <div>
              <h3 className="font-bold text-white text-base flex items-center gap-1.5">
                <span>Bẫy Cyber Deception</span>
                <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
              </h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Mạng lưới 24 bẫy đánh lừa Honeytokens và tài khoản mồi nhử ảo. Kẻ tấn công chạm vào lập tức bị bẫy và cô lập tự động.
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1 font-mono text-[11px]">
              <div className="flex items-center justify-between text-slate-400">
                <span>Mồi nhử LSASS RAM:</span>
                <span className="text-purple-300 font-bold">Active Canary</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Token Cloud Decoy:</span>
                <span className="text-purple-300">12 Fake AWS/Azure Keys</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Bẫy CSDL ảo (Decoy DB):</span>
                <span className="text-emerald-400 font-bold">Armored & Watched</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              playDefenseSound("intercept");
              toast.info("Tái Triển Khai Bẫy Deception", "Đã nạp lại 24 Honeytokens ngẫu nhiên trên toàn bộ cấu trúc hệ thống.");
            }}
            className="w-full py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600 border border-purple-500/40 text-purple-200 hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Làm Mới Mạng Lưới Bẫy</span>
          </button>
        </div>

        {/* Pillar 4: Autonomous SOAR Playbook Engine */}
        <div className="bg-[#090f1a] border border-amber-500/30 rounded-2xl p-5 shadow-xl space-y-3 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                <Zap className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-500/40 font-bold">
                Auto-Remediation &lt; 200ms
              </span>
            </div>

            <div>
              <h3 className="font-bold text-white text-base flex items-center gap-1.5">
                <span>Tự Động Phản Ứng SOAR</span>
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              </h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Quy trình ứng phó sự cố không cần can thiệp con người: tự động cô lập host, đóng băng PID, hủy token và rollback snapshot trong mili-giây.
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1 font-mono text-[11px]">
              <div className="flex items-center justify-between text-slate-400">
                <span>Thời gian phát hiện (MTTD):</span>
                <span className="text-amber-400 font-bold">~ 42 ms</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Thời gian ngăn chặn (MTTR):</span>
                <span className="text-emerald-400 font-bold">~ 114 ms</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Khôi phục ZFS bất biến:</span>
                <span className="text-cyan-400 font-bold">Zero-Loss RPO</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              playDefenseSound("click");
              toast.info("Tình Trạng SOAR Playbooks", "12/12 kịch bản tự động hóa an ninh đã được xác thực toàn vẹn.");
            }}
            className="w-full py-2 rounded-xl bg-amber-600/20 hover:bg-amber-600 border border-amber-500/40 text-amber-200 hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Kiểm Tra Playbook Tự Động</span>
          </button>
        </div>
      </div>

      {/* 4. Interactive Live Cyber Attack & Defense Simulation Engine */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400">
              <Play className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display font-bold text-white text-base sm:text-lg">
                Mô Phỏng Tấn Công Thực Chiến & Thử Nghiệm Phản Ứng Tự Động
              </h2>
              <p className="text-xs text-slate-400">
                Kích hoạt các kịch bản xâm nhập tối tân nhất (Quantum Cracking, Ransomware, LSASS Dump, Supply Chain) để quan sát hệ thống phản ứng tự động.
              </p>
            </div>
          </div>
          <span className="text-xs font-mono text-slate-400 bg-slate-950 px-3 py-1 rounded-lg border border-slate-800 self-start sm:self-auto">
            {ATTACK_SCENARIOS.length} Kịch Bản Sẵn Sàng
          </span>
        </div>

        {/* Simulation Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {ATTACK_SCENARIOS.map(scenario => {
            const isRunningThis = simulating && activeSimulationId === scenario.id;
            const isFinishedThis = simulationResult?.id === scenario.id;

            return (
              <div
                key={scenario.id}
                className={`p-4 rounded-xl border transition-all flex flex-col justify-between gap-3 ${
                  isFinishedThis
                    ? "bg-emerald-950/40 border-emerald-500/80 shadow-lg shadow-emerald-950/50"
                    : isRunningThis
                    ? "bg-amber-950/40 border-amber-500/80 shadow-lg shadow-amber-950/50 animate-pulse"
                    : "bg-slate-950/80 border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-950 text-rose-300 border border-rose-800">
                      {scenario.cveOrTtp}
                    </span>
                    <span className="text-xs font-mono text-slate-400 truncate max-w-[200px]">
                      {scenario.threatActor}
                    </span>
                  </div>

                  <h4 className="font-bold text-white text-sm leading-snug">
                    {scenario.title}
                  </h4>

                  <p className="text-xs text-slate-400 leading-relaxed">
                    {scenario.attackVector}
                  </p>

                  {/* Mitigation steps display if finished */}
                  {isFinishedThis && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="mt-3 p-3 rounded-lg bg-emerald-950/50 border border-emerald-500/40 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs font-mono font-bold text-emerald-300 pb-1 border-b border-emerald-500/20">
                        <span className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>ĐÃ CHẶN ĐỨNG THÀNH CÔNG</span>
                        </span>
                        <span>Phản ứng trong {scenario.autonomousResponseTimeMs} ms</span>
                      </div>
                      <div className="space-y-1 pt-1">
                        {scenario.mitigationSteps.map((step, idx) => (
                          <div key={idx} className="flex items-start gap-1.5 text-[11px] text-slate-300">
                            <ArrowRight className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{step}</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[11px] font-mono text-slate-400">
                    Phản ứng dự kiến: <strong className="text-emerald-400 font-mono">&lt; {scenario.autonomousResponseTimeMs + 50}ms</strong>
                  </span>

                  <button
                    disabled={simulating}
                    onClick={() => handleRunSimulation(scenario)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                      isRunningThis
                        ? "bg-amber-500 text-slate-950 font-bold"
                        : isFinishedThis
                        ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950"
                        : "bg-slate-800 hover:bg-rose-600 text-slate-200 hover:text-white border border-slate-700 hover:border-rose-500"
                    }`}
                  >
                    {isRunningThis ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Đang Ngăn Chặn...</span>
                      </>
                    ) : isFinishedThis ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Thử Nghiệm Lại</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 text-rose-400 group-hover:text-white" />
                        <span>Kích Hoạt Thử Nghiệm</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Live SOC Defense Telemetry Stream & Audit Console */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-white text-base">
                  Dòng Telemetry Tác Chiến Phòng Thủ Thời Gian Thực
                </h3>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              </div>
              <p className="text-xs text-slate-400">
                Ghi vết tự động các sự kiện xoay khóa lượng tử, chặn thăm dò eBPF, kích hoạt bẫy Honeytokens và quy trình SOAR.
              </p>
            </div>
          </div>

          {/* Controls: Search, Filter, Live Stream Toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={telemetrySearch}
                onChange={e => setTelemetrySearch(e.target.value)}
                placeholder="Tìm log phòng thủ..."
                className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 w-44"
              />
            </div>

            <select
              value={logFilter}
              onChange={e => setLogFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              <option value="ALL">Tất Cả Phân Hệ</option>
              <option value="PQC">PQC Lượng Tử</option>
              <option value="eBPF">eBPF Nhân Linux</option>
              <option value="DECOY">Bẫy Deception</option>
              <option value="SOAR">Phản Ứng SOAR</option>
              <option value="ZTA">Zero Trust (ZTA)</option>
            </select>

            <button
              onClick={() => setIsLiveTelemetryRunning(prev => !prev)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                isLiveTelemetryRunning
                  ? "bg-emerald-600/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-slate-800 text-slate-400 border border-slate-700"
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>{isLiveTelemetryRunning ? "Live: Đang Cập Nhật" : "Tạm Dừng Stream"}</span>
            </button>
          </div>
        </div>

        {/* Telemetry Console Output */}
        <div className="bg-slate-950 rounded-xl border border-slate-800 p-3.5 max-h-[380px] overflow-y-auto font-mono text-xs space-y-2 custom-scrollbar">
          {filteredTelemetry.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              Không có sự kiện telemetry phù hợp với bộ lọc hiện tại.
            </div>
          ) : (
            filteredTelemetry.map(log => {
              const categoryBadge = {
                PQC: "bg-cyan-950/80 text-cyan-300 border-cyan-500/40",
                eBPF: "bg-emerald-950/80 text-emerald-300 border-emerald-500/40",
                DECOY: "bg-purple-950/80 text-purple-300 border-purple-500/40",
                SOAR: "bg-amber-950/80 text-amber-300 border-amber-500/40",
                ZTA: "bg-blue-950/80 text-blue-300 border-blue-500/40"
              }[log.level];

              const severityColor = {
                INFO: "text-slate-400",
                DEFENSE: "text-emerald-400",
                INTERCEPT: "text-rose-400 font-bold",
                LOCKDOWN: "text-amber-400 font-bold"
              }[log.severity];

              return (
                <div
                  key={log.id}
                  className="p-2.5 rounded-lg bg-slate-900/60 hover:bg-slate-900 border border-slate-800/80 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 transition-colors"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="text-[10px] text-slate-500 shrink-0 select-none">
                      {new Date(log.timestamp).toLocaleTimeString("vi-VN", {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit"
                      })}
                    </span>

                    <span className={`text-[10px] px-1.5 py-0.2 rounded border font-bold shrink-0 ${categoryBadge}`}>
                      {log.level}
                    </span>

                    <span className={`text-xs ${severityColor} font-bold shrink-0`}>
                      [{log.action}]
                    </span>

                    <span className="text-xs text-slate-300 break-all">
                      {log.details}
                    </span>
                  </div>

                  <span className="text-[10px] text-slate-500 shrink-0 font-mono self-end sm:self-auto">
                    {log.source}
                  </span>
                </div>
              );
            })
          )}
          <div ref={telemetryEndRef} />
        </div>
      </div>
    </div>
  );
};
export default AutonomousDefenseCenter;
