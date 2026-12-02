import React, { createContext, useContext, useState, useEffect } from "react";
import { safeStorage } from "../utils/safeStorage";
import {
  UserProfile,
  UserRole,
  PermissionKey,
  SystemConfig,
  AuditLogEntry
} from "../types/auth";
import {
  INITIAL_USERS,
  DEFAULT_ROLE_PERMISSIONS,
  INITIAL_SYSTEM_CONFIG,
  INITIAL_AUDIT_LOGS
} from "../data/defaultAuthData";
import { useToast } from "./ToastContext";

interface AuthContextType {
  currentUser: UserProfile | null;
  users: UserProfile[];
  rolePermissions: Record<UserRole, Record<PermissionKey, boolean>>;
  systemConfig: SystemConfig;
  auditLogs: AuditLogEntry[];
  hasPermission: (permission: PermissionKey) => boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  login: (username: string, password?: string) => { success: boolean; message: string };
  logout: () => void;
  switchUser: (userId: string) => void;
  registerUser: (data: {
    username: string;
    fullName: string;
    email: string;
    unit: string;
    password?: string;
    requestedRole?: UserRole;
  }) => { success: boolean; message: string; user?: UserProfile };
  updateUser: (userId: string, updates: Partial<UserProfile>) => void;
  deleteUser: (userId: string) => { success: boolean; message: string };
  updateRolePermission: (role: UserRole, permission: PermissionKey, value: boolean) => void;
  updateUserCustomPermission: (userId: string, permission: PermissionKey, value: boolean | null) => void;
  updateSystemConfig: (updates: Partial<SystemConfig>) => void;
  resetUserPassword: (userId: string) => string;
  resetUserScore: (userId: string) => void;
  toggleUserStatus: (userId: string) => void;
  approveUser: (userId: string) => void;
  syncSolvedChallengesToUser: (solvedIds: number[], totalPoints: number) => void;
  clearAuditLogs: () => void;
  exportAuditLogs: (format: "json" | "csv") => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USERS_STORAGE_KEY = "cyberlab_auth_users_v2";
const CURRENT_USER_KEY = "cyberlab_current_user_id_v2";
const PERMISSIONS_STORAGE_KEY = "cyberlab_role_permissions_v2";
const CONFIG_STORAGE_KEY = "cyberlab_system_config_v2";
const AUDIT_STORAGE_KEY = "cyberlab_audit_logs_v2";

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { toast } = useToast();

  // 1. Users state
  const [users, setUsers] = useState<UserProfile[]>(() => {
    try {
      const saved = safeStorage.getItem(USERS_STORAGE_KEY);
      if (!saved) return INITIAL_USERS;
      const parsed: UserProfile[] = JSON.parse(saved);
      if (!Array.isArray(parsed)) return INITIAL_USERS;

      const seedById = new Map(INITIAL_USERS.map(u => [u.id, u]));
      const enriched: UserProfile[] = parsed.map(u => {
        const seed = seedById.get(u.id);
        return {
          ...u,
          country: u.country || seed?.country || "Việt Nam",
          regionState: u.regionState || seed?.regionState || "Hà Nội"
        };
      });

      const existingIds = new Set(enriched.map(u => u.id));
      for (const seed of INITIAL_USERS) {
        if (!existingIds.has(seed.id)) {
          enriched.push(seed);
        }
      }
      return enriched;
    } catch {
      return INITIAL_USERS;
    }
  });

  // 2. Current User state
  const [currentUserId, setCurrentUserId] = useState<string>(() => {
    try {
      const saved = safeStorage.getItem(CURRENT_USER_KEY);
      if (saved && users.some(u => u.id === saved)) {
        return saved;
      }
      return INITIAL_USERS[0].id; // Default to Super Admin
    } catch {
      return INITIAL_USERS[0].id;
    }
  });

  // 3. Role-Permissions Matrix state
  const [rolePermissions, setRolePermissions] = useState<
    Record<UserRole, Record<PermissionKey, boolean>>
  >(() => {
    try {
      const saved = safeStorage.getItem(PERMISSIONS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const merged: any = {};
        for (const role of Object.keys(DEFAULT_ROLE_PERMISSIONS) as UserRole[]) {
          merged[role] = {
            ...DEFAULT_ROLE_PERMISSIONS[role],
            ...(parsed[role] || {})
          };
        }
        return merged;
      }
      return DEFAULT_ROLE_PERMISSIONS;
    } catch {
      return DEFAULT_ROLE_PERMISSIONS;
    }
  });

  // 4. System Configuration state
  const [systemConfig, setSystemConfig] = useState<SystemConfig>(() => {
    try {
      const saved = safeStorage.getItem(CONFIG_STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_SYSTEM_CONFIG;
    } catch {
      return INITIAL_SYSTEM_CONFIG;
    }
  });

  // 5. Audit logs state
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => {
    try {
      const saved = safeStorage.getItem(AUDIT_STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
    } catch {
      return INITIAL_AUDIT_LOGS;
    }
  });

  // Save changes to safeStorage
  useEffect(() => {
    safeStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    safeStorage.setItem(CURRENT_USER_KEY, currentUserId);
  }, [currentUserId]);

  useEffect(() => {
    safeStorage.setItem(PERMISSIONS_STORAGE_KEY, JSON.stringify(rolePermissions));
  }, [rolePermissions]);

  useEffect(() => {
    safeStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(systemConfig));
  }, [systemConfig]);

  useEffect(() => {
    safeStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(auditLogs));
  }, [auditLogs]);

  const currentUser = users.find(u => u.id === currentUserId) || users[0] || null;
  const isSuperAdmin = currentUser?.role === "super_admin";
  const isAdmin = currentUser?.role === "super_admin" || currentUser?.role === "admin";

  const addAuditLog = (
    action: string,
    target: string,
    details: string,
    severity: "info" | "warning" | "danger" | "success" = "info"
  ) => {
    const entry: AuditLogEntry = {
      id: `audit-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      operator: currentUser ? currentUser.username : "system",
      operatorRole: currentUser ? currentUser.role : "guest",
      action,
      target,
      details,
      severity
    };
    setAuditLogs(prev => [entry, ...prev.slice(0, 199)]); // Giữ tối đa 200 bản ghi
  };

  // Permission Checker: checks custom user override first, then role default
  const hasPermission = (permission: PermissionKey): boolean => {
    if (!currentUser) return false;
    if (currentUser.status === "suspended") return false;

    // 1. Kiểm tra custom override riêng của user (cho phép tùy biến riêng cho từng tài khoản)
    if (
      currentUser.customPermissions &&
      typeof currentUser.customPermissions[permission] === "boolean"
    ) {
      return currentUser.customPermissions[permission]!;
    }

    // 2. Super Admin có tất cả quyền mặc định nếu không có custom override
    if (currentUser.role === "super_admin") return true;

    // 3. Kiểm tra quyền của vai trò hiện tại
    const rolePerms = rolePermissions[currentUser.role];
    if (rolePerms && typeof rolePerms[permission] === "boolean") {
      return rolePerms[permission];
    }

    return false;
  };

  // Login
  const login = (username: string, _password?: string) => {
    const cleanUser = username.trim().toLowerCase();
    const user = users.find(
      u => u.username.toLowerCase() === cleanUser || u.email.toLowerCase() === cleanUser
    );

    if (!user) {
      return {
        success: false,
        message: `Tài khoản hoặc Email "${username}" không tồn tại trong hệ thống.`
      };
    }

    if (user.status === "suspended") {
      return {
        success: false,
        message: "Tài khoản của bạn đã bị khóa bởi Quản trị viên. Vui lòng liên hệ SOC Lead."
      };
    }

    if (user.status === "pending_approval") {
      return {
        success: false,
        message: "Tài khoản đang chờ Quản trị viên phê duyệt. Vui lòng thử lại sau."
      };
    }

    // Update lastLoginAt
    const updatedUsers = users.map(u =>
      u.id === user.id ? { ...u, lastLoginAt: new Date().toISOString() } : u
    );
    setUsers(updatedUsers);
    setCurrentUserId(user.id);

    addAuditLog(
      "USER_LOGIN",
      user.username,
      `Đăng nhập thành công với vai trò ${user.role} (${user.unit}).`,
      "info"
    );

    toast.success("Đăng Nhập Thành Công", `Chào mừng đồng chí ${user.fullName} (${user.role})!`);
    return { success: true, message: "Đăng nhập thành công." };
  };

  // Logout
  const logout = () => {
    const guestUser = users.find(u => u.role === "guest") || users[users.length - 1];
    if (currentUser) {
      addAuditLog("USER_LOGOUT", currentUser.username, "Đăng xuất khỏi hệ thống.", "info");
    }
    if (guestUser) {
      setCurrentUserId(guestUser.id);
    }
    toast.info("Đã Đăng Xuất", "Bạn hiện đang ở chế độ tài khoản Khách Quan Sát.");
  };

  // Quick Switch User
  const switchUser = (userId: string) => {
    const target = users.find(u => u.id === userId);
    if (!target) return;

    setCurrentUserId(target.id);
    addAuditLog(
      "SWITCH_USER",
      target.username,
      `Chuyển đổi phiên làm việc sang tài khoản ${target.fullName} [${target.role}].`,
      "info"
    );
    toast.info(
      "Chuyển Đổi Tài Khoản",
      `Đang hoạt động dưới quyền: ${target.fullName} (${target.role.toUpperCase()})`
    );
  };

  // Register New User
  const registerUser = (data: {
    username: string;
    fullName: string;
    email: string;
    unit: string;
    password?: string;
    requestedRole?: UserRole;
  }) => {
    if (!systemConfig.allowRegistration && !isAdmin) {
      return {
        success: false,
        message: "Cổng đăng ký tài khoản hiện đang tạm khóa bởi Quản trị viên."
      };
    }

    const cleanUsername = data.username.trim().toLowerCase();
    const cleanEmail = data.email.trim().toLowerCase();

    if (!cleanUsername || !data.fullName.trim() || !cleanEmail) {
      return {
        success: false,
        message: "Vui lòng điền đầy đủ Tên đăng nhập, Họ tên và Địa chỉ Email."
      };
    }

    if (users.some(u => u.username.toLowerCase() === cleanUsername)) {
      return {
        success: false,
        message: `Tên đăng nhập "${data.username}" đã tồn tại. Vui lòng chọn tên khác.`
      };
    }

    if (users.some(u => u.email.toLowerCase() === cleanEmail)) {
      return {
        success: false,
        message: `Email "${data.email}" đã được đăng ký cho tài khoản khác.`
      };
    }

    const role: UserRole =
      isAdmin && data.requestedRole
        ? data.requestedRole
        : systemConfig.defaultRoleForNewUser;

    const status: "active" | "pending_approval" =
      systemConfig.requireAdminApproval && !isAdmin ? "pending_approval" : "active";

    const newUser: UserProfile = {
      id: `user-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      username: cleanUsername,
      fullName: data.fullName.trim(),
      email: cleanEmail,
      unit: data.unit.trim() || "Cán Bộ Tác Chiến Độc Lập",
      role,
      points: 0,
      solvedChallengeIds: [],
      status,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
      notes: "Tài khoản đăng ký trực tuyến trên cổng CyberLab."
    };

    setUsers(prev => [newUser, ...prev]);

    addAuditLog(
      "REGISTER_USER",
      newUser.username,
      `Tạo mới tài khoản ${newUser.fullName} (${newUser.email}), vai trò ${newUser.role}, trạng thái: ${newUser.status}.`,
      status === "pending_approval" ? "warning" : "success"
    );

    if (status === "active" && !isAdmin) {
      // Auto login newly registered user if not an admin creating for someone else
      setCurrentUserId(newUser.id);
    }

    return {
      success: true,
      message:
        status === "pending_approval"
          ? "Đăng ký thành công! Tài khoản đang chờ Quản trị viên phê duyệt trước khi kích hoạt."
          : "Đăng ký tài khoản thành công! Bạn đã được cấp quyền truy cập hệ thống.",
      user: newUser
    };
  };

  // Update User
  const updateUser = (userId: string, updates: Partial<UserProfile>) => {
    setUsers(prev =>
      prev.map(u => {
        if (u.id === userId) {
          return { ...u, ...updates };
        }
        return u;
      })
    );
    addAuditLog(
      "UPDATE_USER",
      userId,
      `Cập nhật thông tin: ${Object.keys(updates).join(", ")}`,
      "info"
    );
  };

  // Delete User
  const deleteUser = (userId: string) => {
    const target = users.find(u => u.id === userId);
    if (!target) return { success: false, message: "Không tìm thấy người dùng." };

    if (target.role === "super_admin" && users.filter(u => u.role === "super_admin").length <= 1) {
      return {
        success: false,
        message: "Không thể xóa Quản trị viên tối cao (Super Admin) duy nhất của hệ thống."
      };
    }

    if (userId === currentUserId) {
      return {
        success: false,
        message: "Bạn không thể tự xóa tài khoản đang đăng nhập hiện tại."
      };
    }

    setUsers(prev => prev.filter(u => u.id !== userId));
    addAuditLog("DELETE_USER", target.username, `Đã xóa tài khoản ${target.fullName}.`, "danger");
    toast.success("Đã Xóa Tài Khoản", `Đã loại bỏ tài khoản "${target.username}" khỏi hệ thống.`);
    return { success: true, message: "Xóa thành công." };
  };

  // Update Role Permissions
  const updateRolePermission = (role: UserRole, permission: PermissionKey, value: boolean) => {
    setRolePermissions(prev => ({
      ...prev,
      [role]: {
        ...prev[role],
        [permission]: value
      }
    }));

    addAuditLog(
      "MODIFY_ROLE_PERMISSION",
      `${role} -> ${permission}`,
      `Thay đổi quyền ${permission} cho vai trò ${role} thành ${value ? "BẬT" : "TẮT"}.`,
      "warning"
    );
    toast.info(
      "Cập Nhật Ma Trận Quyền",
      `Đã ${value ? "cấp" : "thu hồi"} quyền [${permission}] đối với vai trò ${role}.`
    );
  };

  // Update User Custom Permission Override
  const updateUserCustomPermission = (
    userId: string,
    permission: PermissionKey,
    value: boolean | null
  ) => {
    setUsers(prev =>
      prev.map(u => {
        if (u.id === userId) {
          const currentCustom = { ...(u.customPermissions || {}) };
          if (value === null) {
            delete currentCustom[permission];
          } else {
            currentCustom[permission] = value;
          }
          return {
            ...u,
            customPermissions: currentCustom
          };
        }
        return u;
      })
    );

    addAuditLog(
      "CUSTOM_PERMISSION_OVERRIDE",
      userId,
      `Gán quyền đặc biệt ${permission} = ${value === null ? "Mặc định theo vai trò" : value ? "Bật" : "Tắt"}`,
      "warning"
    );
  };

  // Update System Config
  const updateSystemConfig = (updates: Partial<SystemConfig>) => {
    setSystemConfig(prev => ({ ...prev, ...updates }));
    addAuditLog(
      "CONFIG_CHANGE",
      "Tham Số Hệ Thống",
      `Cập nhật cấu hình: ${Object.keys(updates).join(", ")}`,
      "warning"
    );
    toast.success("Đã Lưu Cấu Hình", "Các tham số vận hành hệ thống đã được cập nhật.");
  };

  // Reset User Password
  const resetUserPassword = (userId: string) => {
    const tempPass = `Cyber@${Math.floor(100000 + Math.random() * 900000)}`;
    const target = users.find(u => u.id === userId);
    addAuditLog(
      "RESET_PASSWORD",
      target?.username || userId,
      `Khởi tạo mật khẩu tạm thời mới: ${tempPass}`,
      "warning"
    );
    toast.info("Đã Đặt Lại Mật Khẩu", `Mật khẩu tạm thời mới: ${tempPass}`);
    return tempPass;
  };

  // Reset User Score
  const resetUserScore = (userId: string) => {
    setUsers(prev =>
      prev.map(u => (u.id === userId ? { ...u, points: 0, solvedChallengeIds: [] } : u))
    );
    const target = users.find(u => u.id === userId);
    addAuditLog(
      "RESET_SCORE",
      target?.username || userId,
      "Đặt lại điểm số và danh sách bài tập đã giải về 0.",
      "danger"
    );
    toast.info("Đặt Lại Điểm", `Đã reset tiến độ của ${target?.fullName || userId}.`);
  };

  // Toggle User Status
  const toggleUserStatus = (userId: string) => {
    const target = users.find(u => u.id === userId);
    if (!target) return;
    if (target.role === "super_admin") {
      toast.error("Thao Tác Bị Chặn", "Không thể khóa tài khoản Quản trị viên tối cao.");
      return;
    }

    const newStatus = target.status === "active" ? "suspended" : "active";
    setUsers(prev =>
      prev.map(u => (u.id === userId ? { ...u, status: newStatus } : u))
    );

    addAuditLog(
      "TOGGLE_USER_STATUS",
      target.username,
      `Chuyển trạng thái hoạt động thành: ${newStatus === "active" ? "Kích Hoạt (Active)" : "Tạm Khóa (Suspended)"}`,
      newStatus === "active" ? "success" : "danger"
    );

    toast.info(
      newStatus === "active" ? "Đã Kích Hoạt Tài Khoản" : "Đã Khóa Tài Khoản",
      `Tài khoản ${target.fullName} hiện ở trạng thái ${newStatus === "active" ? "Đang hoạt động" : "Đã bị tạm khóa"}.`
    );
  };

  // Approve User
  const approveUser = (userId: string) => {
    const target = users.find(u => u.id === userId);
    if (!target) return;

    setUsers(prev =>
      prev.map(u => (u.id === userId ? { ...u, status: "active" } : u))
    );

    addAuditLog(
      "APPROVE_USER",
      target.username,
      `Quản trị viên đã phê duyệt kích hoạt tài khoản ${target.fullName}.`,
      "success"
    );

    toast.success("Đã Phê Duyệt", `Đã kích hoạt tài khoản của ${target.fullName}.`);
  };

  // Sync current user's solved challenges
  const syncSolvedChallengesToUser = (solvedIds: number[], totalPoints: number) => {
    if (!currentUser) return;
    setUsers(prev =>
      prev.map(u => {
        if (u.id === currentUser.id) {
          return {
            ...u,
            solvedChallengeIds: solvedIds,
            points: totalPoints
          };
        }
        return u;
      })
    );
  };

  // Clear Audit Logs
  const clearAuditLogs = () => {
    setAuditLogs([]);
    toast.info("Kiểm Toán", "Đã xóa toàn bộ nhật ký kiểm toán hệ thống.");
  };

  // Export Audit Logs
  const exportAuditLogs = (format: "json" | "csv") => {
    try {
      let content = "";
      let filename = `cyberlab_audit_logs_${new Date().toISOString().slice(0, 10)}`;
      let mime = "text/plain";

      if (format === "json") {
        content = JSON.stringify(auditLogs, null, 2);
        filename += ".json";
        mime = "application/json";
      } else {
        const headers = ["ID", "Timestamp", "Operator", "Role", "Action", "Target", "Severity", "Details"];
        const rows = auditLogs.map(log => [
          log.id,
          log.timestamp,
          log.operator,
          log.operatorRole,
          log.action,
          `"${log.target.replace(/"/g, '""')}"`,
          log.severity,
          `"${log.details.replace(/"/g, '""')}"`
        ]);
        content = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
        filename += ".csv";
        mime = "text/csv;charset=utf-8;";
      }

      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success("Xuất Nhật Ký Thành Công", `Đã lưu tệp ${filename}.`);
    } catch (err) {
      toast.error("Lỗi Xuất File", "Không thể xuất file nhật ký kiểm toán.");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        users,
        rolePermissions,
        systemConfig,
        auditLogs,
        hasPermission,
        isAdmin,
        isSuperAdmin,
        login,
        logout,
        switchUser,
        registerUser,
        updateUser,
        deleteUser,
        updateRolePermission,
        updateUserCustomPermission,
        updateSystemConfig,
        resetUserPassword,
        resetUserScore,
        toggleUserStatus,
        approveUser,
        syncSolvedChallengesToUser,
        clearAuditLogs,
        exportAuditLogs
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
