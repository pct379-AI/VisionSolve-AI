import heroSocCommandCenter from "../assets/images/hero_soc_command_center_1795649438354.jpg";
import archPqcZeroTrust from "../assets/images/arch_pqc_zero_trust_1795649439385.jpg";
import guideDfirForensics from "../assets/images/guide_dfir_forensics_1795649439540.jpg";
import guideKillchainMitre from "../assets/images/guide_killchain_mitre_1795649439123.jpg";
import guideAiThreatEngine from "../assets/images/guide_ai_threat_engine_1795649439501.jpg";

export const VISUAL_ASSETS = {
  heroSocCommandCenter: {
    src: heroSocCommandCenter,
    alt: "Trung tâm điều hành an ninh mạng SOC CyberLab AI với màn hình giám sát toàn cảnh và sơ đồ mạng thời gian thực",
    title: "Trung Tâm Chỉ Huy An Ninh Mạng (Enterprise SOC Command)",
    aspect: "16/9" as const
  },
  archPqcZeroTrust: {
    src: archPqcZeroTrust,
    alt: "Sơ đồ kiến trúc lá chắn mật mã kháng lượng tử PQC ML-KEM-1024 và vi phân đoạn nhân eBPF Zero Trust",
    title: "Kiến Trúc Kháng Lượng Tử FIPS 203/204 & eBPF Kernel",
    aspect: "16/9" as const
  },
  guideDfirForensics: {
    src: guideDfirForensics,
    alt: "Hệ thống điều tra hiện trường số DFIR phân tích Memory Dump Hex, dòng thời gian EVTX và đối chiếu SHA-256",
    title: "Quy Trình Điều Tra Hiện Trường Số (DFIR & Memory Forensics)",
    aspect: "4/3" as const
  },
  guideKillchainMitre: {
    src: guideKillchainMitre,
    alt: "Ma trận phòng thủ Cyber Kill-Chain đánh chặn vector tấn công Red Team qua tường lửa WAF, EDR và Sandbox",
    title: "Ma Trận Tác Chiến MITRE ATT&CK & Cyber Kill-Chain",
    aspect: "4/3" as const
  },
  guideAiThreatEngine: {
    src: guideAiThreatEngine,
    alt: "Động cơ trí tuệ nhân tạo phân tích mã độc nhị phân đa tầng và trích xuất đặc trưng hành vi API",
    title: "Động Cơ Phân Tích Mã Độc AI & Gemini Vision",
    aspect: "4/3" as const
  }
};
