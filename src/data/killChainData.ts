import { KillChainStep } from "../types/cyber";

export const killChainMatrix: KillChainStep[] = [
  {
    stepNumber: 1,
    name: "Initial Access & Brute-Force",
    phase: "Giai đoạn 1: Xâm nhập ban đầu",
    redChallengeId: 28,
    redTitle: "Red - Brute-force",
    redDescription: "Vét cạn mật khẩu tài khoản johndoe, bypass giới hạn rate limit để chiếm quyền truy cập ban đầu.",
    redTechnique: "T1110.001 - Password Guessing",
    blueChallengeId: 35,
    blueTitle: "Blue Flag 1 - IP ke tan cong",
    blueDescription: "Phân tích auth.log để phát hiện IP nguồn 185.220.101.55 thực hiện brute force.",
    blueDetection: "Auth Log Analysis & Fail2Ban Rules"
  },
  {
    stepNumber: 2,
    name: "Privilege Escalation & IDOR",
    phase: "Giai đoạn 2: Leo quyền & Thu thập",
    redChallengeId: 29,
    redTitle: "Red Flag 2 - Cookie Tampering & IDOR",
    redDescription: "Thao túng tham số owner_id=1 để truy cập trái phép hồ sơ tài chính bảo mật của Ban Giám đốc.",
    redTechnique: "T1078.004 - Cloud/Web Accounts IDOR",
    blueChallengeId: 36,
    blueTitle: "Blue Flag 2 - Ten file bi tai",
    blueDescription: "Điều tra web access log xác định tên file bị đánh cắp: Financial_Report_Q3_Confidential.pdf.",
    blueDetection: "File Access Audit & Blast Radius Analysis"
  },
  {
    stepNumber: 3,
    name: "Credential Access & SQL Injection",
    phase: "Giai đoạn 3: Khai thác Cơ sở dữ liệu",
    redChallengeId: 30,
    redTitle: "Red Flag 3 - SQL Injection",
    redDescription: "Khai thác UNION SQL Injection trên tham số tìm kiếm để dump toàn bộ dữ liệu bảng secret_vault.",
    redTechnique: "T1190 - Exploit Public-Facing Application (SQLi)",
    blueChallengeId: 37,
    blueTitle: "Blue Flag 3 - SQL Injection Parameter",
    blueDescription: "Phân tích nhật ký WAF / ModSecurity để chỉ ra tham số search_keyword bị chèn payload độc hại.",
    blueDetection: "WAF Alerts & Virtual Patching Rules"
  },
  {
    stepNumber: 4,
    name: "Command & Control & Webhook Exfiltration",
    phase: "Giai đoạn 4: Kênh C2 & Tuồn dữ liệu",
    redChallengeId: 31,
    redTitle: "Red Flag 4 - Webhook Exfiltration",
    redDescription: "Lợi dụng webhook nội bộ để bí mật gửi dữ liệu ra máy chủ C2 ngoài Internet.",
    redTechnique: "T1048.003 - Exfiltration Over Webhook",
    blueChallengeId: 38,
    blueTitle: "Blue Flag 4 - Webhook Correlation",
    blueDescription: "Tương quan lưu lượng DNS/HTTP Egress phát hiện tên miền đích webhook-collector-evil.cyberarena.vn.",
    blueDetection: "Zeek DNS Correlation & Egress Firewall Filters"
  },
  {
    stepNumber: 5,
    name: "Defense Evasion & Session Replay",
    phase: "Giai đoạn 5: Né tránh phòng thủ & Chiếm phiên",
    redChallengeId: 32,
    redTitle: "Red Flag 5 - Session Replay",
    redDescription: "Đánh cắp và phát lại cookie ADMIN_SESSION_ID từ một địa chỉ IP lạ mà không bị vô hiệu hóa.",
    redTechnique: "T1550.004 - Web Session Cookie Replay",
    blueChallengeId: 39,
    blueTitle: "Blue Flag 5 - Session Replay Detection",
    blueDescription: "Phát hiện sự bất thường về IP & User-Agent (Impossible Travel) cho cùng một phiên làm việc.",
    blueDetection: "SIEM Session Anomaly & Fingerprint Mismatch"
  },
  {
    stepNumber: 6,
    name: "Exfiltration & Admin Export Abuse",
    phase: "Giai đoạn 6: Rút cạn dữ liệu hàng loạt",
    redChallengeId: 33,
    redTitle: "Red Flag 6 - Admin Export Abuse",
    redDescription: "Lạm dụng endpoint xuất báo cáo quản trị để tải về 100,000 bản ghi dữ liệu nhạy cảm dạng CSV.",
    redTechnique: "T1567 - Exfiltration via Mass Web Export",
    blueChallengeId: 40,
    blueTitle: "Blue Flag 6 - Admin Export Detection",
    blueDescription: "Hệ thống DLP và DB Audit phát hiện đột biến lưu lượng tải 48MB và 100,000 bản ghi rò rỉ.",
    blueDetection: "DLP Anomaly Rules & Database Query Volume Alerts"
  },
  {
    stepNumber: 7,
    name: "Kill-Chain Complete & Incident Root Cause",
    phase: "Giai đoạn 7: Tổng kết & Khắc phục",
    redChallengeId: 34,
    redTitle: "Red Flag 7 - Kill-chain Complete",
    redDescription: "Tổng hợp toàn bộ 6 cờ Red Team thành công và chứng minh mức độ chiếm quyền toàn bộ mục tiêu.",
    redTechnique: "T1485 - Full Cyber Kill-Chain Dominance",
    blueChallengeId: 41,
    blueTitle: "Blue Flag 7 - Final Timeline",
    blueDescription: "Xây dựng toàn bộ dòng thời gian sự cố (Incident Timeline), xác định Root Cause và hoàn tất khắc phục.",
    blueDetection: "SANS / NIST SP 800-61 Incident Timeline Report"
  }
];
