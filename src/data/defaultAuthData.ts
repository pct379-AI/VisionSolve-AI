import {
  UserRole,
  PermissionKey,
  PermissionDefinition,
  RoleDefinition,
  UserProfile,
  SystemConfig,
  AuditLogEntry
} from "../types/auth";

export const ROLE_DEFINITIONS: Record<UserRole, RoleDefinition> = {
  super_admin: {
    role: "super_admin",
    label: "Super Admin (Quản Trị Tối Cao)",
    description: "Toàn quyền kiểm soát hệ thống, phân quyền RBAC, quản lý người dùng và cấu hình tham số bảo mật.",
    badgeColor: "bg-red-500/20 text-red-300 border-red-500/40",
    priority: 100
  },
  admin: {
    role: "admin",
    label: "SOC Lead (Quản Trị SOC)",
    description: "Quản trị người dùng, duyệt tài khoản mới, xem nhật ký kiểm toán và giám sát toàn bộ hoạt động phòng thủ.",
    badgeColor: "bg-purple-500/20 text-purple-300 border-purple-500/40",
    priority: 80
  },
  operator: {
    role: "operator",
    label: "Senior Operator (Chuyên Gia Tác Chiến)",
    description: "Thành viên tác chiến Red/Blue Team, quyền giải đề, chạy công cụ nâng cao và sử dụng AI Copilot không giới hạn.",
    badgeColor: "bg-blue-500/20 text-blue-300 border-blue-500/40",
    priority: 60
  },
  analyst: {
    role: "analyst",
    label: "SOC Analyst (Điều Tra Viên)",
    description: "Học viên/Phân tích viên SOC Tier 1-2, thực hành giải bài tập, bóc tách bằng chứng số và học tập kỹ năng.",
    badgeColor: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
    priority: 40
  },
  guest: {
    role: "guest",
    label: "Guest (Khách Quan Sát)",
    description: "Tài khoản khách chỉ đọc, xem danh sách bài thi và bảng thống kê năng lực mà không được gửi điểm số.",
    badgeColor: "bg-slate-500/20 text-slate-300 border-slate-500/40",
    priority: 10
  }
};

export const PERMISSION_DEFINITIONS: PermissionDefinition[] = [
  // 1. Thử Thách & Nhiệm Vụ
  {
    key: "challenges:view",
    label: "Xem Danh Sách & Chi Tiết Thử Thách",
    category: "Thử Thách & Nhiệm Vụ",
    description: "Xem các kịch bản diễn tập, tải file forensic đính kèm và đọc mô tả thử thách."
  },
  {
    key: "challenges:solve",
    label: "Nộp Flag & Tính Điểm",
    category: "Thử Thách & Nhiệm Vụ",
    description: "Cho phép nộp cờ (flag), xác nhận đáp án đúng và ghi nhận điểm số trên bảng xếp hạng."
  },
  {
    key: "challenges:view_solution",
    label: "Xem Hướng Dẫn & Lời Giải Mẫu",
    category: "Thử Thách & Nhiệm Vụ",
    description: "Truy cập tài liệu hướng dẫn kỹ thuật chi tiết, cờ trích xuất và script giải tự động."
  },
  {
    key: "missions:daily_tactical",
    label: "Nhiệm Vụ Tác Chiến Hàng Ngày",
    category: "Thử Thách & Nhiệm Vụ",
    description: "Tham gia 3 nhiệm vụ tác chiến ngẫu nhiên mỗi ngày, tích lũy chuỗi streak và nhận thưởng điểm."
  },

  // 2. Phân Tích & Giám Sát
  {
    key: "heatmap:view",
    label: "Bản Đồ Nhiệt Rủi Ro & Timeline Tác Chiến",
    category: "Phân Tích & Giám Sát",
    description: "Xem ma trận nhiệt rủi ro 28 ngày, phân bố mật độ nguy cơ và tiến trình giải quyết thử thách."
  },
  {
    key: "radar:view",
    label: "Biểu Đồ Radar Năng Lực SOC",
    category: "Phân Tích & Giám Sát",
    description: "Xem đánh giá mức độ thuần thục theo 6 lĩnh vực: Network, DFIR, Web, Malware, Crypto, Infrastructure."
  },
  {
    key: "killchain:view",
    label: "Ma Trận Chiến Thuật Red/Blue Team",
    category: "Phân Tích & Giám Sát",
    description: "Xem ánh xạ thử thách theo khung MITRE ATT&CK và chuỗi 7 giai đoạn xâm nhập Cyber Kill Chain."
  },
  {
    key: "leaderboard:view",
    label: "Bảng Xếp Hạng & Lịch Sử Tác Chiến",
    category: "Phân Tích & Giám Sát",
    description: "Xem thứ hạng thi đua thời gian thực, bảng điểm cá nhân và tiến trình giải đề của các cán bộ."
  },

  // 3. Trí Tuệ Nhân Tạo
  {
    key: "ai:use_assistant",
    label: "Trợ Lý AI Tác Chiến & Gemini Vision",
    category: "Trí Tuệ Nhân Tạo",
    description: "Sử dụng AI phân tích mã độc, giải mã hình ảnh hiện trường và cố vấn đối phó sự cố an ninh mạng."
  },

  // 4. Công Cụ & Sandbox
  {
    key: "tools:access",
    label: "Bộ Công Cụ SOC Thực Chiến",
    category: "Công Cụ & Sandbox",
    description: "Truy cập Decoder Studio, EVTX Log Hunter, CCCD Inspector, Playbook Builder và Terminal SIFT/Kali."
  },
  {
    key: "tools:code_sandbox",
    label: "Sandbox Thực Thi Mã Exploit In-Browser",
    category: "Công Cụ & Sandbox",
    description: "Chạy trực tiếp mã Python (Pyodide WASM) và JavaScript để fuzzer, test exploit trực tiếp vào bài tập."
  },

  // 5. Phòng Thủ & Zero-Trust
  {
    key: "defense:access",
    label: "Trung Tâm Phòng Thủ Tối Thượng",
    category: "Phòng Thủ & Zero-Trust",
    description: "Truy cập buồng chỉ huy DEFCON 1, kích hoạt lá chắn Lượng Tử PQC Shield và quản trị IP Blocklist."
  },

  // 6. Quản Trị Hệ Thống
  {
    key: "admin:manage_users",
    label: "Quản Lý Người Dùng & Phê Duyệt",
    category: "Quản Trị Hệ Thống",
    description: "Tạo mới tài khoản, chỉnh sửa thông tin, khóa/mở tài khoản, duyệt thành viên và reset điểm/mật khẩu."
  },
  {
    key: "admin:manage_roles",
    label: "Quản Trị Ma Trận Quyền Hạn (RBAC)",
    category: "Quản Trị Hệ Thống",
    description: "Bật/tắt quyền tính năng cho từng vai trò và gán quyền tùy biến riêng (Custom Override) cho từng cán bộ."
  },
  {
    key: "admin:system_config",
    label: "Cấu Hình Tham Số Hệ Thống",
    category: "Quản Trị Hệ Thống",
    description: "Chuyển chế độ thi đấu/luyện tập, thiết lập chính sách đăng ký và thông báo toàn sàn."
  },
  {
    key: "admin:audit_logs",
    label: "Nhật Ký Kiểm Toán An Ninh",
    category: "Quản Trị Hệ Thống",
    description: "Truy xuất toàn bộ lịch sử can thiệp hệ thống, thay đổi quyền hạn và xuất báo cáo tuân thủ JSON/CSV."
  }
];

export const DEFAULT_ROLE_PERMISSIONS: Record<UserRole, Record<PermissionKey, boolean>> = {
  super_admin: {
    "challenges:view": true,
    "challenges:solve": true,
    "challenges:view_solution": true,
    "missions:daily_tactical": true,
    "heatmap:view": true,
    "radar:view": true,
    "killchain:view": true,
    "ai:use_assistant": true,
    "tools:access": true,
    "tools:code_sandbox": true,
    "defense:access": true,
    "leaderboard:view": true,
    "admin:manage_users": true,
    "admin:manage_roles": true,
    "admin:system_config": true,
    "admin:audit_logs": true
  },
  admin: {
    "challenges:view": true,
    "challenges:solve": true,
    "challenges:view_solution": true,
    "missions:daily_tactical": true,
    "heatmap:view": true,
    "radar:view": true,
    "killchain:view": true,
    "ai:use_assistant": true,
    "tools:access": true,
    "tools:code_sandbox": true,
    "defense:access": true,
    "leaderboard:view": true,
    "admin:manage_users": true,
    "admin:manage_roles": true,
    "admin:system_config": true,
    "admin:audit_logs": true
  },
  operator: {
    "challenges:view": true,
    "challenges:solve": true,
    "challenges:view_solution": true,
    "missions:daily_tactical": true,
    "heatmap:view": true,
    "radar:view": true,
    "killchain:view": true,
    "ai:use_assistant": true,
    "tools:access": true,
    "tools:code_sandbox": true,
    "defense:access": true,
    "leaderboard:view": true,
    "admin:manage_users": false,
    "admin:manage_roles": false,
    "admin:system_config": false,
    "admin:audit_logs": false
  },
  analyst: {
    "challenges:view": true,
    "challenges:solve": true,
    "challenges:view_solution": false,
    "missions:daily_tactical": true,
    "heatmap:view": true,
    "radar:view": true,
    "killchain:view": true,
    "ai:use_assistant": true,
    "tools:access": true,
    "tools:code_sandbox": true,
    "defense:access": false,
    "leaderboard:view": true,
    "admin:manage_users": false,
    "admin:manage_roles": false,
    "admin:system_config": false,
    "admin:audit_logs": false
  },
  guest: {
    "challenges:view": true,
    "challenges:solve": false,
    "challenges:view_solution": false,
    "missions:daily_tactical": false,
    "heatmap:view": true,
    "radar:view": true,
    "killchain:view": false,
    "ai:use_assistant": false,
    "tools:access": true,
    "tools:code_sandbox": false,
    "defense:access": false,
    "leaderboard:view": true,
    "admin:manage_users": false,
    "admin:manage_roles": false,
    "admin:system_config": false,
    "admin:audit_logs": false
  }
};

export const INITIAL_USERS: UserProfile[] = [
  {
    id: "user-root-01",
    username: "admin",
    fullName: "Đại tá Nguyễn Văn An",
    email: "admin@cyberlab.gov.vn",
    role: "super_admin",
    unit: "Trung Tâm Giám Sát An Ninh Mạng Quốc Gia",
    country: "Việt Nam",
    regionState: "Hà Nội",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
    points: 3850,
    solvedChallengeIds: [1, 2, 3, 8, 16, 20, 23, 28, 35],
    status: "active",
    createdAt: "2026-01-10T08:00:00.000Z",
    lastLoginAt: "2026-09-03T18:00:00.000Z",
    phone: "0912.345.678",
    notes: "Quản trị viên trưởng hệ thống CyberLab SOC."
  },
  {
    id: "user-soc-02",
    username: "soc_lead",
    fullName: "Trần Thị Mai",
    email: "mai.tran@cyberlab.gov.vn",
    role: "admin",
    unit: "Đội Phản Ứng Sự Cố (DFIR / Blue Team)",
    country: "Việt Nam",
    regionState: "TP. Hồ Chí Minh",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&auto=format&fit=crop&q=80",
    points: 2900,
    solvedChallengeIds: [1, 2, 8, 16, 20, 23],
    status: "active",
    createdAt: "2026-02-15T09:30:00.000Z",
    lastLoginAt: "2026-09-03T16:20:00.000Z",
    phone: "0988.765.432",
    notes: "Trưởng nhóm phân tích mã độc và hiện trường số."
  },
  {
    id: "user-red-03",
    username: "red_operator",
    fullName: "Lê Hoàng Long",
    email: "long.le@cyberlab.gov.vn",
    role: "operator",
    unit: "Biệt Đội Diễn Tập Tấn Công (Red Team)",
    country: "Việt Nam",
    regionState: "Đà Nẵng",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80",
    points: 2450,
    solvedChallengeIds: [1, 2, 3, 8, 28, 35],
    status: "active",
    createdAt: "2026-03-01T10:00:00.000Z",
    lastLoginAt: "2026-09-03T14:45:00.000Z",
    phone: "0903.112.233",
    notes: "Chuyên gia khai thác lỗ hổng Web Exploit & Active Directory."
  },
  {
    id: "user-analyst-04",
    username: "analyst_duc",
    fullName: "Phạm Minh Đức",
    email: "duc.pham@cyberlab.gov.vn",
    role: "analyst",
    unit: "Trung Tâm Giám Sát SOC Tier 2",
    country: "Việt Nam",
    regionState: "Hà Nội",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80",
    points: 1200,
    solvedChallengeIds: [1, 2, 8],
    status: "active",
    createdAt: "2026-04-12T14:15:00.000Z",
    lastLoginAt: "2026-09-03T17:10:00.000Z",
    phone: "0934.556.789",
    notes: "Chuyên viên giám sát cảnh báo SIEM & phân tích Sysmon."
  },
  {
    id: "user-guest-05",
    username: "guest_observer",
    fullName: "Khách Tham Quan & Dự Thính",
    email: "guest@cyberlab.vn",
    role: "guest",
    unit: "Đoàn Thanh Tra Khảo Sát Năng Lực",
    country: "Việt Nam",
    regionState: "Hà Nội",
    points: 0,
    solvedChallengeIds: [],
    status: "active",
    createdAt: "2026-08-20T11:00:00.000Z",
    lastLoginAt: "2026-09-02T10:00:00.000Z",
    notes: "Tài khoản khách tham quan giao diện không có quyền gửi điểm."
  },
  {
    id: "user-vn-hcm-06",
    username: "khanh_dfir",
    fullName: "Vũ Quốc Khánh",
    email: "khanh.vu@cyberlab.gov.vn",
    role: "operator",
    unit: "SOC Southern Threat Hunt",
    country: "Việt Nam",
    regionState: "TP. Hồ Chí Minh",
    points: 3150,
    solvedChallengeIds: [1, 2, 4, 6, 10, 12, 14],
    status: "active",
    createdAt: "2026-03-18T08:00:00.000Z",
    lastLoginAt: "2026-11-24T10:15:00.000Z",
    notes: "Chuyên gia săn tìm mối đe dọa khu vực phía Nam."
  },
  {
    id: "user-us-ca-07",
    username: "elena_ca",
    fullName: "Elena Vance",
    email: "elena.vance@pacific-sec.io",
    role: "operator",
    unit: "Silicon Valley Threat Intel Lab",
    country: "Hoa Kỳ",
    regionState: "California",
    points: 3620,
    solvedChallengeIds: [1, 2, 3, 6, 10, 13, 14, 15],
    status: "active",
    createdAt: "2026-02-10T12:00:00.000Z",
    lastLoginAt: "2026-11-25T09:00:00.000Z",
    notes: "Reverse engineering & ransomware response specialist."
  },
  {
    id: "user-us-va-08",
    username: "marcus_va",
    fullName: "Marcus Thorne",
    email: "m.thorne@nova-cyber.io",
    role: "admin",
    unit: "Eastern Defense Operations",
    country: "Hoa Kỳ",
    regionState: "Virginia",
    points: 3340,
    solvedChallengeIds: [1, 3, 8, 12, 16, 20, 28],
    status: "active",
    createdAt: "2026-03-04T15:00:00.000Z",
    lastLoginAt: "2026-11-24T21:10:00.000Z",
    notes: "Zero Trust architecture & cloud SOC lead."
  },
  {
    id: "user-us-tx-09",
    username: "david_tx",
    fullName: "David Chen",
    email: "d.chen@lonestar-ir.io",
    role: "analyst",
    unit: "Austin Incident Response",
    country: "Hoa Kỳ",
    regionState: "Texas",
    points: 2180,
    solvedChallengeIds: [1, 4, 8, 13, 17],
    status: "active",
    createdAt: "2026-05-02T11:20:00.000Z",
    lastLoginAt: "2026-11-25T05:40:00.000Z",
    notes: "Network forensics & DNS tunneling hunter."
  },
  {
    id: "user-sg-10",
    username: "wei_sg",
    fullName: "Tan Wei Ming",
    email: "weiming@asean-cert.sg",
    role: "operator",
    unit: "ASEAN Cyber Threat Fusion Center",
    country: "Singapore",
    regionState: "Central Region",
    points: 3480,
    solvedChallengeIds: [1, 2, 6, 10, 14, 15, 20, 23],
    status: "active",
    createdAt: "2026-02-22T07:30:00.000Z",
    lastLoginAt: "2026-11-25T13:15:00.000Z",
    notes: "APT tracking & cross-border financial CERT."
  },
  {
    id: "user-jp-11",
    username: "kenji_jp",
    fullName: "Kenji Takahashi",
    email: "k.takahashi@tokyo-csirt.jp",
    role: "operator",
    unit: "Tokyo Malware Analysis Lab",
    country: "Nhật Bản",
    regionState: "Tokyo",
    points: 2790,
    solvedChallengeIds: [2, 6, 10, 13, 14, 28],
    status: "active",
    createdAt: "2026-04-01T06:00:00.000Z",
    lastLoginAt: "2026-11-25T11:30:00.000Z",
    notes: "Kernel driver forensics & malware reverse engineer."
  },
  {
    id: "user-de-12",
    username: "lukas_de",
    fullName: "Lukas Weber",
    email: "l.weber@berlin-cert.de",
    role: "analyst",
    unit: "Berlin Critical Infra SOC",
    country: "Đức",
    regionState: "Berlin",
    points: 2310,
    solvedChallengeIds: [1, 3, 12, 16, 20],
    status: "active",
    createdAt: "2026-05-14T09:45:00.000Z",
    lastLoginAt: "2026-11-24T19:00:00.000Z",
    notes: "OT/ICS security & post-quantum cryptography."
  }
];

export const INITIAL_SYSTEM_CONFIG: SystemConfig = {
  platformName: "CyberLab AI Security SOC Platform",
  operatingMode: "free_practice",
  allowRegistration: true,
  requireAdminApproval: false,
  defaultRoleForNewUser: "analyst",
  maxFlagAttemptsPerHour: 20,
  hintPenaltyPercent: 10,
  enableAIForGuests: false,
  announcementBanner: "Hệ thống CyberLab đã mở cổng đăng ký tài khoản tự động & quản trị phân quyền đa cấp RBAC.",
  announcementActive: true,
  maintenanceMessage: "Hệ thống đang được nâng cấp bảo trì theo kế hoạch. Vui lòng quay lại sau.",
  sessionTimeoutMinutes: 120
};

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: "audit-1",
    timestamp: "2026-09-03T17:45:00.000Z",
    operator: "admin",
    operatorRole: "super_admin",
    action: "UPDATE_SYSTEM_CONFIG",
    target: "Bật Cổng Đăng Ký Tài Khoản Tự Do",
    details: "Thay đổi trạng thái allowRegistration = true, vai trò mặc định: analyst.",
    severity: "info"
  },
  {
    id: "audit-2",
    timestamp: "2026-09-03T16:30:00.000Z",
    operator: "admin",
    operatorRole: "super_admin",
    action: "GRANT_ROLE",
    target: "Trần Thị Mai (soc_lead)",
    details: "Gán vai trò Quản Trị SOC (admin) với toàn quyền quản lý người dùng.",
    severity: "success"
  },
  {
    id: "audit-3",
    timestamp: "2026-09-03T15:10:00.000Z",
    operator: "soc_lead",
    operatorRole: "admin",
    action: "APPROVE_USER",
    target: "Phạm Minh Đức (analyst_duc)",
    details: "Duyệt tài khoản mới và xếp vào Đơn vị Giám Sát SOC Tier 2.",
    severity: "info"
  },
  {
    id: "audit-4",
    timestamp: "2026-09-02T19:00:00.000Z",
    operator: "admin",
    operatorRole: "super_admin",
    action: "POLICY_UPDATE",
    target: "Ma Trận Phân Quyền RBAC",
    details: "Cập nhật quyền sử dụng AI & Vision Copilot cho vai trò Operator và Analyst.",
    severity: "warning"
  }
];
