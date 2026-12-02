import React, { useState } from "react";
import {
  X,
  Shield,
  Users,
  Key,
  Settings,
  FileText,
  UserCheck,
  UserPlus,
  Search,
  Filter,
  Check,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Unlock,
  Trash2,
  RotateCcw,
  Sliders,
  Download,
  Building,
  Mail,
  Award,
  ShieldAlert,
  Save,
  Globe,
  Radio,
  Eye,
  Activity,
  Layers,
  Sparkles,
  Info
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import {
  ROLE_DEFINITIONS,
  PERMISSION_DEFINITIONS
} from "../../data/defaultAuthData";
import {
  UserRole,
  PermissionKey,
  UserProfile,
  OperatingMode,
  SystemConfig
} from "../../types/auth";

interface AdminManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: "users" | "rbac" | "config" | "audit";
}

export const AdminManagementModal: React.FC<AdminManagementModalProps> = ({
  isOpen,
  onClose,
  initialTab = "users"
}) => {
  const {
    currentUser,
    users,
    rolePermissions,
    systemConfig,
    auditLogs,
    isSuperAdmin,
    isAdmin,
    updateUser,
    deleteUser,
    updateRolePermission,
    updateUserCustomPermission,
    updateSystemConfig,
    resetUserPassword,
    resetUserScore,
    toggleUserStatus,
    approveUser,
    registerUser,
    clearAuditLogs,
    exportAuditLogs
  } = useAuth();

  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<"users" | "rbac" | "config" | "audit">(initialTab);

  // Users Tab state
  const [searchUser, setSearchUser] = useState("");
  const [filterRole, setFilterRole] = useState<string>("ALL");
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);

  // New User Form State
  const [newUsername, setNewUsername] = useState("");
  const [newFullName, setNewFullName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newUnit, setNewUnit] = useState("");
  const [newRole, setNewRole] = useState<UserRole>("analyst");

  // Custom Permissions editing for a specific user
  const [editingUserId, setEditingUserId] = useState<string | null>(null);

  // System Config Form State
  const [configForm, setConfigForm] = useState<SystemConfig>(systemConfig);

  // Audit filter state
  const [auditSearch, setAuditSearch] = useState("");
  const [auditSeverity, setAuditSeverity] = useState<string>("ALL");

  if (!isOpen) return null;

  // Filtered users
  const filteredUsers = users.filter(u => {
    const matchSearch =
      searchUser.trim() === "" ||
      u.fullName.toLowerCase().includes(searchUser.toLowerCase()) ||
      u.username.toLowerCase().includes(searchUser.toLowerCase()) ||
      u.email.toLowerCase().includes(searchUser.toLowerCase()) ||
      u.unit.toLowerCase().includes(searchUser.toLowerCase());

    const matchRole = filterRole === "ALL" || u.role === filterRole;
    const matchStatus = filterStatus === "ALL" || u.status === filterStatus;

    return matchSearch && matchRole && matchStatus;
  });

  // Filtered audit logs
  const filteredAuditLogs = auditLogs.filter(log => {
    const matchSearch =
      auditSearch.trim() === "" ||
      log.action.toLowerCase().includes(auditSearch.toLowerCase()) ||
      log.operator.toLowerCase().includes(auditSearch.toLowerCase()) ||
      log.target.toLowerCase().includes(auditSearch.toLowerCase()) ||
      log.details.toLowerCase().includes(auditSearch.toLowerCase());

    const matchSeverity = auditSeverity === "ALL" || log.severity === auditSeverity;

    return matchSearch && matchSeverity;
  });

  const handleCreateUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = registerUser({
      username: newUsername,
      fullName: newFullName,
      email: newEmail,
      unit: newUnit,
      requestedRole: newRole
    });

    if (result.success) {
      toast.success("Tạo Người Dùng Thành Công", `Đã thêm tài khoản "${newUsername}" vào hệ thống.`);
      setNewUsername("");
      setNewFullName("");
      setNewEmail("");
      setNewUnit("");
      setIsAddUserOpen(false);
    } else {
      toast.error("Không Thể Tạo Tài Khoản", result.message);
    }
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    updateSystemConfig(configForm);
  };

  const editingUser = users.find(u => u.id === editingUserId);

  return (
    <div className="fixed inset-0 z-50 flex bg-slate-950 animate-in fade-in duration-200">
      <div
        className="relative w-full h-full bg-slate-950 flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 via-purple-600 to-blue-600 flex items-center justify-center text-white shadow-lg font-black">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-black text-white tracking-tight">
                  Trung Tâm Quản Trị Hệ Thống & Cấp Quyền RBAC
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-red-500/20 text-red-300 border border-red-500/30">
                  {isSuperAdmin ? "ROOT SUPER ADMIN" : "SOC LEAD ADMIN"}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Quản lý tài khoản cán bộ, thiết lập ma trận cấp quyền và cấu hình tham số vận hành toàn sàn
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 sm:px-5 bg-slate-950 border-b border-slate-800 flex items-center gap-2 overflow-x-auto scrollbar-none shrink-0">
          {[
            { id: "users", label: "1. Quản Lý Người Dùng & Tài Khoản", icon: Users, count: users.length },
            { id: "rbac", label: "2. Cấu Hình Cấp Quyền (Ma Trận RBAC)", icon: Key },
            { id: "config", label: "3. Cấu Hình Tham Số Hệ Thống", icon: Settings },
            { id: "audit", label: "4. Nhật Ký Kiểm Toán (Audit Logs)", icon: FileText, count: auditLogs.length }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-3 px-3 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? "border-red-500 text-red-400 bg-slate-900/40"
                    : "border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/20"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                    isActive ? "bg-red-500/20 text-red-300" : "bg-slate-800 text-slate-400"
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Contents */}
        <div className="p-4 sm:p-5 flex-1 overflow-y-auto space-y-4">
          {/* TAB 1: USERS MANAGEMENT */}
          {activeTab === "users" && (
            <div className="space-y-4">
              {/* Stats Overview */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
                  <div className="text-[11px] text-slate-400 font-medium">Tổng Tài Khoản</div>
                  <div className="text-xl sm:text-2xl font-black text-white mt-1 font-mono">
                    {users.length}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/20">
                  <div className="text-[11px] text-emerald-400 font-medium">Đang Hoạt Động</div>
                  <div className="text-xl sm:text-2xl font-black text-emerald-300 mt-1 font-mono">
                    {users.filter(u => u.status === "active").length}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-blue-950/20 border border-blue-500/20">
                  <div className="text-[11px] text-blue-400 font-medium">Chờ Phê Duyệt</div>
                  <div className="text-xl sm:text-2xl font-black text-blue-300 mt-1 font-mono">
                    {users.filter(u => u.status === "pending_approval").length}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-red-950/20 border border-red-500/20">
                  <div className="text-[11px] text-red-400 font-medium">Tạm Khóa</div>
                  <div className="text-xl sm:text-2xl font-black text-red-300 mt-1 font-mono">
                    {users.filter(u => u.status === "suspended").length}
                  </div>
                </div>
              </div>

              {/* Action Bar: Search & Filters & Add User */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-900/50 p-3 rounded-xl border border-slate-800">
                <div className="flex items-center gap-2 flex-1 flex-wrap">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchUser}
                      onChange={e => setSearchUser(e.target.value)}
                      placeholder="Tìm kiếm cán bộ (Tên, Username, Email, Đơn vị)..."
                      className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500"
                    />
                  </div>

                  <select
                    value={filterRole}
                    onChange={e => setFilterRole(e.target.value)}
                    className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-red-500 cursor-pointer"
                  >
                    <option value="ALL">Tất cả vai trò</option>
                    <option value="super_admin">Super Admin</option>
                    <option value="admin">SOC Lead (Admin)</option>
                    <option value="operator">Senior Operator</option>
                    <option value="analyst">SOC Analyst</option>
                    <option value="guest">Guest (Khách)</option>
                  </select>

                  <select
                    value={filterStatus}
                    onChange={e => setFilterStatus(e.target.value)}
                    className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-red-500 cursor-pointer"
                  >
                    <option value="ALL">Tất cả trạng thái</option>
                    <option value="active">Đang hoạt động</option>
                    <option value="pending_approval">Chờ duyệt</option>
                    <option value="suspended">Đã tạm khóa</option>
                  </select>
                </div>

                <button
                  onClick={() => setIsAddUserOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-red-600 to-purple-600 hover:from-red-500 hover:to-purple-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md shadow-red-950/40 cursor-pointer shrink-0"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>+ Đăng Ký Tài Khoản Mới</span>
                </button>
              </div>

              {/* Add User Modal / Box */}
              {isAddUserOpen && (
                <form
                  onSubmit={handleCreateUserSubmit}
                  className="p-4 rounded-xl bg-slate-900 border border-red-500/40 space-y-3 animate-in fade-in"
                >
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <UserPlus className="w-4 h-4 text-red-400" />
                      <span>Đăng Ký Tài Khoản Mới Trực Tiếp (Admin Provisioning)</span>
                    </h4>
                    <button
                      type="button"
                      onClick={() => setIsAddUserOpen(false)}
                      className="text-slate-400 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">Tên đăng nhập *</label>
                      <input
                        type="text"
                        value={newUsername}
                        onChange={e => setNewUsername(e.target.value.replace(/\s+/g, ""))}
                        placeholder="ví dụ: analyst_hoa"
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">Họ và Tên cán bộ *</label>
                      <input
                        type="text"
                        value={newFullName}
                        onChange={e => setNewFullName(e.target.value)}
                        placeholder="ví dụ: Đỗ Thị Hoa"
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">Email công vụ *</label>
                      <input
                        type="email"
                        value={newEmail}
                        onChange={e => setNewEmail(e.target.value)}
                        placeholder="hoa.do@cyberlab.gov.vn"
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">Đơn vị tác chiến</label>
                      <input
                        type="text"
                        value={newUnit}
                        onChange={e => setNewUnit(e.target.value)}
                        placeholder="ví dụ: Trung tâm Giám sát SOC Quốc gia"
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">Cấp vai trò ban đầu</label>
                      <select
                        value={newRole}
                        onChange={e => setNewRole(e.target.value as UserRole)}
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
                      >
                        {Object.entries(ROLE_DEFINITIONS).map(([rKey, rDef]) => (
                          <option key={rKey} value={rKey}>
                            {rDef.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsAddUserOpen(false)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs hover:bg-slate-700 cursor-pointer"
                    >
                      Hủy Bỏ
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-md cursor-pointer"
                    >
                      Xác Nhận Tạo Tài Khoản
                    </button>
                  </div>
                </form>
              )}

              {/* Users Table */}
              <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="p-3">Cán Bộ & Danh Tính</th>
                      <th className="p-3">Đơn Vị Tác Chiến</th>
                      <th className="p-3">Vai Trò & Cấp Quyền</th>
                      <th className="p-3">Điểm / Bài Giải</th>
                      <th className="p-3">Trạng Thái</th>
                      <th className="p-3 text-right">Thao Tác Quản Trị</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-slate-500">
                          Không tìm thấy tài khoản phù hợp với điều kiện tìm kiếm.
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map(user => {
                        const roleDef = ROLE_DEFINITIONS[user.role];
                        const isSelf = user.id === currentUser?.id;

                        return (
                          <tr key={user.id} className="hover:bg-slate-900/50 transition-colors">
                            <td className="p-3">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs text-white shrink-0 overflow-hidden">
                                  {user.avatar ? (
                                    <img src={user.avatar} alt={user.fullName} className="w-full h-full object-cover" />
                                  ) : (
                                    <span>{user.username.substring(0, 2).toUpperCase()}</span>
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <div className="font-bold text-white flex items-center gap-1.5">
                                    <span className="truncate">{user.fullName}</span>
                                    {isSelf && (
                                      <span className="text-[9px] px-1 rounded bg-blue-500/20 text-blue-300 font-mono">
                                        BẠN
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-slate-400 font-mono truncate">
                                    @{user.username} • {user.email}
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td className="p-3">
                              <span className="truncate block max-w-[180px] text-slate-300" title={user.unit}>
                                {user.unit}
                              </span>
                            </td>

                            <td className="p-3">
                              <div className="flex items-center gap-1.5">
                                {isSuperAdmin ? (
                                  <select
                                    value={user.role}
                                    onChange={e =>
                                      updateUser(user.id, { role: e.target.value as UserRole })
                                    }
                                    disabled={user.role === "super_admin" && users.filter(u => u.role === "super_admin").length <= 1}
                                    className={`px-2 py-1 rounded font-mono text-[11px] font-bold border ${roleDef.badgeColor} bg-slate-950 cursor-pointer focus:outline-none`}
                                  >
                                    {Object.entries(ROLE_DEFINITIONS).map(([rKey, rDef]) => (
                                      <option key={rKey} value={rKey}>
                                        {rDef.label.split("(")[0]}
                                      </option>
                                    ))}
                                  </select>
                                ) : (
                                  <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${roleDef.badgeColor}`}>
                                    {roleDef.label.split("(")[0]}
                                  </span>
                                )}

                                {user.customPermissions && Object.keys(user.customPermissions).length > 0 && (
                                  <span
                                    className="text-[9px] px-1 rounded bg-amber-500/20 text-amber-300 font-mono"
                                    title="Tài khoản này có quyền tùy chỉnh riêng"
                                  >
                                    +{Object.keys(user.customPermissions).length} Custom
                                  </span>
                                )}
                              </div>
                            </td>

                            <td className="p-3 font-mono">
                              <span className="text-emerald-400 font-bold">{user.points} PTS</span>
                              <span className="text-[11px] text-slate-500 ml-1.5">({user.solvedChallengeIds.length} bài)</span>
                            </td>

                            <td className="p-3">
                              {user.status === "active" ? (
                                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                                  Hoạt Động
                                </span>
                              ) : user.status === "pending_approval" ? (
                                <span className="inline-flex items-center gap-1 text-[11px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
                                  Chờ Duyệt
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[11px] text-red-400 bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20">
                                  <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span>
                                  Đã Khóa
                                </span>
                              )}
                            </td>

                            <td className="p-3 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {user.status === "pending_approval" && (
                                  <button
                                    onClick={() => approveUser(user.id)}
                                    className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                                    title="Phê duyệt kích hoạt tài khoản"
                                  >
                                    <Check className="w-3 h-3" />
                                    <span>Duyệt</span>
                                  </button>
                                )}

                                <button
                                  onClick={() => setEditingUserId(editingUserId === user.id ? null : user.id)}
                                  className={`p-1.5 rounded transition-colors cursor-pointer ${
                                    editingUserId === user.id
                                      ? "bg-purple-600 text-white"
                                      : "bg-slate-900 hover:bg-slate-800 text-slate-300"
                                  }`}
                                  title="Cấp quyền đặc biệt riêng (Custom Override)"
                                >
                                  <Sliders className="w-3.5 h-3.5" />
                                </button>

                                <button
                                  onClick={() => resetUserPassword(user.id)}
                                  className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 transition-colors cursor-pointer"
                                  title="Đặt lại mật khẩu ngẫu nhiên"
                                >
                                  <Key className="w-3.5 h-3.5 text-amber-400" />
                                </button>

                                <button
                                  onClick={() => resetUserScore(user.id)}
                                  className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 transition-colors cursor-pointer"
                                  title="Đặt lại điểm số về 0"
                                >
                                  <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
                                </button>

                                {user.role !== "super_admin" && (
                                  <button
                                    onClick={() => toggleUserStatus(user.id)}
                                    className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 transition-colors cursor-pointer"
                                    title={user.status === "active" ? "Khóa tài khoản" : "Mở khóa tài khoản"}
                                  >
                                    {user.status === "active" ? (
                                      <Lock className="w-3.5 h-3.5 text-red-400" />
                                    ) : (
                                      <Unlock className="w-3.5 h-3.5 text-emerald-400" />
                                    )}
                                  </button>
                                )}

                                {!isSelf && user.role !== "super_admin" && (
                                  <button
                                    onClick={() => deleteUser(user.id)}
                                    className="p-1.5 rounded bg-slate-900 hover:bg-red-950/60 text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
                                    title="Xóa tài khoản khỏi hệ thống"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* User Custom Permission Editor Popup */}
              {editingUser && (
                <div className="p-4 rounded-xl bg-slate-900 border border-purple-500/40 space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <div className="flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-purple-400" />
                      <h4 className="text-xs font-bold text-white">
                        Cấp Quyền Tùy Chỉnh Riêng Cho: <span className="text-purple-300">{editingUser.fullName}</span> (@{editingUser.username})
                      </h4>
                    </div>
                    <button
                      onClick={() => setEditingUserId(null)}
                      className="text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-400">
                    Bạn có thể cấp thêm quyền hoặc tước bỏ quyền riêng cho người này bất kể vai trò mặc định của họ là gì.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
                    {PERMISSION_DEFINITIONS.map(perm => {
                      const roleValue = rolePermissions[editingUser.role]?.[perm.key] ?? false;
                      const customValue = editingUser.customPermissions?.[perm.key];
                      const isOverridden = typeof customValue === "boolean";
                      const effectiveValue = isOverridden ? customValue : roleValue;

                      return (
                        <div
                          key={perm.key}
                          className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex flex-col justify-between gap-2"
                        >
                          <div>
                            <div className="text-xs font-bold text-white truncate">{perm.label}</div>
                            <div className="text-[10px] text-slate-500 font-mono mt-0.5">{perm.key}</div>
                          </div>

                          <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
                            <span className="text-[10px] text-slate-400 font-mono">
                              {effectiveValue ? (
                                <span className="text-emerald-400 font-bold">CHO PHÉP</span>
                              ) : (
                                <span className="text-slate-500">TỪ CHỐI</span>
                              )}
                            </span>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => updateUserCustomPermission(editingUser.id, perm.key, true)}
                                className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                                  customValue === true
                                    ? "bg-emerald-600 text-white"
                                    : "bg-slate-900 text-slate-400 hover:text-white"
                                }`}
                                title="Bắt buộc Cho Phép"
                              >
                                Bật
                              </button>
                              <button
                                type="button"
                                onClick={() => updateUserCustomPermission(editingUser.id, perm.key, false)}
                                className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                                  customValue === false
                                    ? "bg-red-600 text-white"
                                    : "bg-slate-900 text-slate-400 hover:text-white"
                                }`}
                                title="Bắt buộc Khóa quyền"
                              >
                                Khóa
                              </button>
                              {isOverridden && (
                                <button
                                  type="button"
                                  onClick={() => updateUserCustomPermission(editingUser.id, perm.key, null)}
                                  className="px-1.5 py-0.5 rounded text-[10px] bg-slate-800 text-slate-400 hover:text-amber-300 cursor-pointer"
                                  title="Đặt lại theo vai trò mặc định"
                                >
                                  Mặc định
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ROLE-BASED ACCESS CONTROL (RBAC MATRIX) */}
          {activeTab === "rbac" && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-blue-950/20 border border-blue-500/20 text-xs text-slate-300 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white">Ma Trận Phân Quyền Vai Trò (Role-Based Access Control):</strong>{" "}
                  Quản trị viên có thể trực tiếp nhấp vào các ô đánh dấu bên dưới để kích hoạt hoặc thu hồi quyền tương ứng của từng vai trò trong hệ thống. Các thay đổi sẽ có hiệu lực ngay lập tức đối với tất cả người dùng thuộc vai trò đó.
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950 shadow-lg">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 border-b border-slate-800 text-slate-300 font-bold">
                    <tr>
                      <th className="p-3.5 min-w-[220px]">Quyền Hạn / Tính Năng</th>
                      <th className="p-3.5 text-center min-w-[130px]">
                        <span className="text-red-400 font-bold">Super Admin</span>
                        <div className="text-[10px] text-slate-500 font-normal">Quản trị tối cao</div>
                      </th>
                      <th className="p-3.5 text-center min-w-[130px]">
                        <span className="text-purple-400 font-bold">SOC Lead</span>
                        <div className="text-[10px] text-slate-500 font-normal">Quản lý điều tra</div>
                      </th>
                      <th className="p-3.5 text-center min-w-[130px]">
                        <span className="text-blue-400 font-bold">Operator</span>
                        <div className="text-[10px] text-slate-500 font-normal">Chuyên gia tác chiến</div>
                      </th>
                      <th className="p-3.5 text-center min-w-[130px]">
                        <span className="text-emerald-400 font-bold">Analyst</span>
                        <div className="text-[10px] text-slate-500 font-normal">Học viên / SOC T1</div>
                      </th>
                      <th className="p-3.5 text-center min-w-[130px]">
                        <span className="text-slate-400 font-bold">Guest</span>
                        <div className="text-[10px] text-slate-500 font-normal">Khách tham quan</div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {PERMISSION_DEFINITIONS.map(perm => (
                      <tr key={perm.key} className="hover:bg-slate-900/40 transition-colors">
                        <td className="p-3.5">
                          <div className="font-bold text-white text-xs">{perm.label}</div>
                          <div className="text-[11px] text-slate-400 leading-relaxed mt-0.5">
                            {perm.description}
                          </div>
                          <span className="inline-block mt-1 text-[9px] font-mono px-1.5 py-0.2 rounded bg-slate-900 text-slate-400 border border-slate-800">
                            {perm.key}
                          </span>
                        </td>

                        {(["super_admin", "admin", "operator", "analyst", "guest"] as UserRole[]).map(role => {
                          const isEnabled = rolePermissions[role]?.[perm.key] ?? false;
                          const isLocked = role === "super_admin"; // Super admin has permanent powers

                          return (
                            <td key={role} className="p-3.5 text-center">
                              <button
                                type="button"
                                disabled={isLocked || !isSuperAdmin}
                                onClick={() => updateRolePermission(role, perm.key, !isEnabled)}
                                className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-all ${
                                  isLocked || !isSuperAdmin ? "cursor-not-allowed opacity-80" : "cursor-pointer"
                                } ${
                                  isEnabled
                                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/30"
                                    : "bg-slate-900 text-slate-600 border border-slate-800 hover:bg-slate-800"
                                }`}
                                title={
                                  isLocked
                                    ? "Super Admin mặc định có tất cả các quyền"
                                    : `Nhấn để ${isEnabled ? "tắt" : "bật"} quyền ${perm.label} cho ${role}`
                                }
                              >
                                {isEnabled ? <Check className="w-4 h-4 font-bold" /> : <X className="w-3.5 h-3.5" />}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: SYSTEM CONFIGURATION */}
          {activeTab === "config" && (
            <form onSubmit={handleSaveConfig} className="space-y-4 max-w-4xl">
              {/* Operating Mode Card */}
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <span>Chế Độ Vận Hành Hệ Thống (Platform Operating Mode)</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    {
                      id: "free_practice",
                      title: "Luyện Tập Tự Do",
                      desc: "Không giới hạn thời gian, mở đầy đủ công cụ phân tích và tài liệu hướng dẫn giải đề."
                    },
                    {
                      id: "ctf_competition",
                      title: "Thi Đấu CTF Tính Điểm",
                      desc: "Giới hạn thời gian, ẩn lời giải mẫu và cờ trích xuất, áp dụng tính điểm First Blood."
                    },
                    {
                      id: "maintenance",
                      title: "Bảo Trì Hệ Thống",
                      desc: "Tạm dừng mọi hoạt động nộp bài và phân tích để bảo dưỡng máy chủ và cập nhật dữ liệu."
                    }
                  ].map(m => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setConfigForm(prev => ({ ...prev, operatingMode: m.id as OperatingMode }))}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        configForm.operatingMode === m.id
                          ? "bg-red-950/40 border-red-500 text-white shadow-md shadow-red-950/50"
                          : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs">{m.title}</span>
                        {configForm.operatingMode === m.id && (
                          <CheckCircle2 className="w-4 h-4 text-red-400 shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{m.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Registration & Security Policy */}
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-blue-400" />
                  <span>Chính Sách Đăng Ký & An Toàn Người Dùng</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Allow Registration Toggle */}
                  <div className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800">
                    <div>
                      <div className="text-xs font-bold text-white">Mở Cổng Đăng Ký Trực Tuyến</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Cho phép người dùng tự do gửi biểu mẫu đăng ký tài khoản mới.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setConfigForm(prev => ({ ...prev, allowRegistration: !prev.allowRegistration }))}
                      className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                        configForm.allowRegistration ? "bg-emerald-600" : "bg-slate-800"
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                          configForm.allowRegistration ? "right-1" : "left-1"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Require Admin Approval Toggle */}
                  <div className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800">
                    <div>
                      <div className="text-xs font-bold text-white">Yêu Cầu Quản Trị Viên Phê Duyệt</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Tài khoản mới tạo sẽ ở trạng thái chờ duyệt trước khi được đăng nhập.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setConfigForm(prev => ({ ...prev, requireAdminApproval: !prev.requireAdminApproval }))}
                      className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                        configForm.requireAdminApproval ? "bg-emerald-600" : "bg-slate-800"
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                          configForm.requireAdminApproval ? "right-1" : "left-1"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Default Role for New Users */}
                  <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                    <label className="text-xs font-bold text-white">Vai Trò Mặc Định Cho Thành Viên Mới</label>
                    <select
                      value={configForm.defaultRoleForNewUser}
                      onChange={e => setConfigForm(prev => ({ ...prev, defaultRoleForNewUser: e.target.value as UserRole }))}
                      className="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-xs text-white"
                    >
                      <option value="analyst">SOC Analyst (Học viên giải bài tập)</option>
                      <option value="operator">Senior Operator (Tác chiến)</option>
                      <option value="guest">Guest (Khách quan sát - Chỉ đọc)</option>
                    </select>
                  </div>

                  {/* Max Flag Attempts */}
                  <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                    <label className="text-xs font-bold text-white">Giới Hạn Lần Thử Flag / Giờ (Anti-Brute Force)</label>
                    <input
                      type="number"
                      min={5}
                      max={100}
                      value={configForm.maxFlagAttemptsPerHour}
                      onChange={e => setConfigForm(prev => ({ ...prev, maxFlagAttemptsPerHour: parseInt(e.target.value) || 20 }))}
                      className="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-xs text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Announcement Banner Configuration */}
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Globe className="w-4 h-4 text-amber-400" />
                    <span>Thông Báo Khẩn Cấp Toàn Sàn (Announcement Banner)</span>
                  </h4>

                  <button
                    type="button"
                    onClick={() => setConfigForm(prev => ({ ...prev, announcementActive: !prev.announcementActive }))}
                    className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                      configForm.announcementActive
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        : "bg-slate-800 text-slate-500 border border-slate-700"
                    }`}
                  >
                    {configForm.announcementActive ? "Đang Bật Banner" : "Đang Tắt Banner"}
                  </button>
                </div>

                <textarea
                  rows={2}
                  value={configForm.announcementBanner}
                  onChange={e => setConfigForm(prev => ({ ...prev, announcementBanner: e.target.value }))}
                  placeholder="Nhập nội dung thông báo phát lệnh cho toàn bộ thí sinh và cán bộ..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-purple-600 hover:from-red-500 hover:to-purple-500 text-white text-xs font-bold shadow-lg shadow-red-950/60 flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Lưu & Áp Dụng Cấu Hình Hệ Thống</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 4: AUDIT LOGS */}
          {activeTab === "audit" && (
            <div className="space-y-4">
              {/* Audit Action Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/50 p-3 rounded-xl border border-slate-800">
                <div className="flex items-center gap-2 flex-1 flex-wrap">
                  <div className="relative flex-1 min-w-[220px]">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={auditSearch}
                      onChange={e => setAuditSearch(e.target.value)}
                      placeholder="Tìm kiếm nhật ký kiểm toán (Thao tác, Người thực hiện, Đối tượng)..."
                      className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500"
                    />
                  </div>

                  <select
                    value={auditSeverity}
                    onChange={e => setAuditSeverity(e.target.value)}
                    className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300"
                  >
                    <option value="ALL">Tất cả mức độ</option>
                    <option value="info">Thông tin (Info)</option>
                    <option value="success">Thành công (Success)</option>
                    <option value="warning">Cảnh báo (Warning)</option>
                    <option value="danger">Nghiêm trọng (Danger)</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => exportAuditLogs("json")}
                    className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-850 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-800 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-blue-400" />
                    <span>Xuất JSON</span>
                  </button>

                  <button
                    onClick={() => exportAuditLogs("csv")}
                    className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-850 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-800 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Xuất CSV</span>
                  </button>

                  {isSuperAdmin && (
                    <button
                      onClick={clearAuditLogs}
                      className="px-3 py-2 rounded-lg bg-red-950/40 hover:bg-red-950/70 border border-red-500/30 text-red-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Xóa Logs</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Audit Log List */}
              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                {filteredAuditLogs.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 border border-slate-800 rounded-xl bg-slate-950 text-xs">
                    Chưa có nhật ký kiểm toán phù hợp.
                  </div>
                ) : (
                  filteredAuditLogs.map(log => {
                    const sevColors = {
                      info: "border-blue-500/30 bg-blue-950/10 text-blue-400",
                      success: "border-emerald-500/30 bg-emerald-950/10 text-emerald-400",
                      warning: "border-amber-500/30 bg-amber-950/10 text-amber-400",
                      danger: "border-red-500/30 bg-red-950/10 text-red-400"
                    };

                    return (
                      <div
                        key={log.id}
                        className={`p-3 rounded-xl border ${sevColors[log.severity]} flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 text-xs transition-colors`}
                      >
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono font-bold uppercase tracking-wide">
                              [{log.action}]
                            </span>
                            <span className="text-white font-semibold">{log.target}</span>
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-900 border border-slate-800 text-slate-300 font-mono">
                              By: @{log.operator} ({log.operatorRole})
                            </span>
                          </div>
                          <p className="text-slate-300 text-[11px] leading-relaxed">{log.details}</p>
                        </div>

                        <div className="text-[10px] font-mono text-slate-500 shrink-0 whitespace-nowrap">
                          {new Date(log.timestamp).toLocaleString("vi-VN")}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
