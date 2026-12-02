import React from "react";
import { Lock, ShieldAlert, KeyRound, ArrowLeft, Sliders, CheckCircle2, UserCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { PermissionKey } from "../../types/auth";
import { PERMISSION_DEFINITIONS, ROLE_DEFINITIONS } from "../../data/defaultAuthData";

interface AccessRestrictedCardProps {
  requiredPermission: PermissionKey;
  featureTitle: string;
  featureDescription?: string;
  onGoBack?: () => void;
  onOpenAdminRBAC?: () => void;
}

export const AccessRestrictedCard: React.FC<AccessRestrictedCardProps> = ({
  requiredPermission,
  featureTitle,
  featureDescription,
  onGoBack,
  onOpenAdminRBAC
}) => {
  const { currentUser, isSuperAdmin, isAdmin, switchUser, users } = useAuth();

  const permDef = PERMISSION_DEFINITIONS.find(p => p.key === requiredPermission);
  const roleDef = currentUser ? ROLE_DEFINITIONS[currentUser.role] : null;

  // Find admin user for quick switch in demo/testing
  const adminUser = users.find(u => u.role === "super_admin" || u.role === "admin");

  return (
    <div className="w-full max-w-3xl mx-auto my-8 p-6 sm:p-8 rounded-2xl bg-[#0b101b] border border-amber-500/30 shadow-2xl relative overflow-hidden">
      {/* Background Accent Grid */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-red-500/5 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" />

      <div className="relative z-10 flex flex-col items-center text-center space-y-5">
        {/* Lock Icon Shield */}
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-inner">
            <Lock className="w-8 h-8" />
          </div>
          <div className="absolute -bottom-1 -right-1 p-1 rounded-full bg-red-500/20 border border-red-500/40 text-red-400">
            <ShieldAlert className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Heading & Notice */}
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono font-bold tracking-wide uppercase">
            <span>Truy Cập Bị Hạn Chế Bởi Quản Trị Viên</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Chức Năng "{featureTitle}" Chưa Được Cấp Quyền
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            {featureDescription ||
              "Tất cả các chức năng trong hệ thống đều được quản lý tập trung và phân quyền bởi Quản trị viên (Admin) thông qua Ma Trận Quyền Hạn (RBAC)."}
          </p>
        </div>

        {/* Security Audit Badge Detail */}
        <div className="w-full max-w-lg p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-left space-y-3">
          <div className="flex items-center justify-between text-xs border-b border-slate-800/80 pb-2.5">
            <span className="text-slate-400 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-amber-400" />
              Quyền hạn yêu cầu:
            </span>
            <span className="font-mono text-amber-300 font-semibold bg-amber-950/40 px-2 py-0.5 rounded border border-amber-500/30 text-[11px]">
              {requiredPermission}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs border-b border-slate-800/80 pb-2.5">
            <span className="text-slate-400">Tài khoản hiện tại:</span>
            <span className="text-white font-medium">
              {currentUser?.fullName} (@{currentUser?.username})
            </span>
          </div>

          <div className="flex items-center justify-between text-xs border-b border-slate-800/80 pb-2.5">
            <span className="text-slate-400">Vai trò trong hệ thống:</span>
            <span className={`px-2 py-0.5 rounded text-[11px] font-bold border ${roleDef?.badgeColor || "bg-slate-800 text-slate-300"}`}>
              {roleDef?.label || currentUser?.role}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs pt-0.5">
            <span className="text-slate-400">Trạng thái trong Ma Trận:</span>
            <span className="text-red-400 font-bold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              Chưa Được Kích Hoạt (Disabled)
            </span>
          </div>

          {permDef && (
            <div className="text-[11px] text-slate-400 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/60 mt-1">
              <span className="text-slate-300 font-semibold">{permDef.label}: </span>
              {permDef.description}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {onGoBack && (
            <button
              onClick={onGoBack}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-md"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Quay Lại Thử Thách</span>
            </button>
          )}

          {(isAdmin || isSuperAdmin) && onOpenAdminRBAC && (
            <button
              onClick={onOpenAdminRBAC}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-purple-600 hover:from-red-500 hover:to-purple-500 text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-red-950/50"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Mở Ma Trận Quyền Hạn Để Bật Quyền</span>
            </button>
          )}

          {!isAdmin && !isSuperAdmin && adminUser && (
            <button
              onClick={() => switchUser(adminUser.id)}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-purple-950/40"
              title="Chuyển nhanh sang tài khoản Quản trị viên để thử nghiệm phân quyền"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Chuyển Sang Admin ({adminUser.username}) Để Kiểm Thử</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
