export type UserRole = "super_admin" | "admin" | "operator" | "analyst" | "guest";

export type PermissionKey =
  | "challenges:view"
  | "challenges:solve"
  | "challenges:view_solution"
  | "missions:daily_tactical"
  | "heatmap:view"
  | "radar:view"
  | "killchain:view"
  | "ai:use_assistant"
  | "tools:access"
  | "tools:code_sandbox"
  | "defense:access"
  | "leaderboard:view"
  | "admin:manage_users"
  | "admin:manage_roles"
  | "admin:system_config"
  | "admin:audit_logs";

export interface PermissionDefinition {
  key: PermissionKey;
  label: string;
  category:
    | "Thử Thách & Nhiệm Vụ"
    | "Phân Tích & Giám Sát"
    | "Trí Tuệ Nhân Tạo"
    | "Công Cụ & Sandbox"
    | "Phòng Thủ & Zero-Trust"
    | "Quản Trị Hệ Thống";
  description: string;
}

export interface RoleDefinition {
  role: UserRole;
  label: string;
  description: string;
  badgeColor: string;
  priority: number;
}

export interface UserProfile {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: UserRole;
  unit: string;
  avatar?: string;
  points: number;
  solvedChallengeIds: number[];
  status: "active" | "suspended" | "pending_approval";
  customPermissions?: Partial<Record<PermissionKey, boolean>>;
  createdAt: string;
  lastLoginAt: string;
  phone?: string;
  notes?: string;
  country?: string;
  regionState?: string;
}

export type OperatingMode = "free_practice" | "ctf_competition" | "maintenance";

export interface SystemConfig {
  platformName: string;
  operatingMode: OperatingMode;
  allowRegistration: boolean;
  requireAdminApproval: boolean;
  defaultRoleForNewUser: UserRole;
  maxFlagAttemptsPerHour: number;
  hintPenaltyPercent: number;
  enableAIForGuests: boolean;
  announcementBanner: string;
  announcementActive: boolean;
  maintenanceMessage: string;
  sessionTimeoutMinutes: number;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  operator: string;
  operatorRole: UserRole;
  action: string;
  target: string;
  details: string;
  severity: "info" | "warning" | "danger" | "success";
}
