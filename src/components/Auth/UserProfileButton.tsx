import React, { useState, useRef, useEffect } from "react";
import {
  User,
  Shield,
  LogOut,
  Settings,
  ChevronDown,
  UserCheck,
  Building,
  Mail,
  Award,
  Key,
  Users,
  CheckCircle,
  ExternalLink,
  ShieldAlert
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { ROLE_DEFINITIONS, PERMISSION_DEFINITIONS } from "../../data/defaultAuthData";
import { AuthModal } from "./AuthModal";

interface UserProfileButtonProps {
  onOpenAdminModal: () => void;
}

export const UserProfileButton: React.FC<UserProfileButtonProps> = ({ onOpenAdminModal }) => {
  const { currentUser, logout, users, switchUser, isAdmin, hasPermission } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"login" | "register">("login");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!currentUser) {
    return (
      <>
        <button
          onClick={() => {
            setAuthModalMode("login");
            setIsAuthModalOpen(true);
          }}
          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-emerald-950/60 cursor-pointer"
        >
          <Key className="w-3.5 h-3.5" />
          <span>Đăng Nhập / Đăng Ký</span>
        </button>
        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          initialMode={authModalMode}
        />
      </>
    );
  }

  const roleInfo = ROLE_DEFINITIONS[currentUser.role];

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Profile Button */}
      <button
        id="user-profile-button"
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        className="h-8 px-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800/80 flex items-center gap-1.5 transition-all cursor-pointer shadow-sm group whitespace-nowrap shrink-0"
        title={`Đang đăng nhập: ${currentUser.fullName} (${roleInfo.label}) · ${currentUser.points} PTS`}
        aria-label="Hồ sơ người dùng"
      >
        <div className="relative shrink-0">
          {currentUser.avatar ? (
            <img
              src={currentUser.avatar}
              alt={currentUser.fullName}
              className="w-6 h-6 rounded-md object-cover border border-slate-700"
            />
          ) : (
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-emerald-500 to-teal-600 text-slate-950 flex items-center justify-center text-[10px] font-black">
              {currentUser.username.substring(0, 2).toUpperCase()}
            </div>
          )}
          <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 border border-slate-950"></span>
        </div>

        <div className="text-left hidden min-[1440px]:flex items-center gap-1.5">
          <span className="text-xs font-semibold text-white truncate max-w-[92px]">
            {currentUser.fullName.split(" ").slice(-2).join(" ")}
          </span>
          <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold ${roleInfo.badgeColor}`}>
            {currentUser.role.toUpperCase()}
          </span>
        </div>

        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 group-hover:text-slate-200 shrink-0 transition-transform ${
            isDropdownOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {isDropdownOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-88 bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl shadow-black/80 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
          {/* User Info Header */}
          <div className="p-4 bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border-b border-slate-800">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-sm text-emerald-400 shrink-0 overflow-hidden">
                  {currentUser.avatar ? (
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.fullName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{currentUser.username.substring(0, 2).toUpperCase()}</span>
                  )}
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                    <span>{currentUser.fullName}</span>
                  </h4>
                  <p className="text-[11px] text-slate-400 font-mono mt-0.5">{currentUser.email}</p>
                  <span className={`inline-block mt-1 text-[9px] px-2 py-0.5 rounded font-mono font-bold ${roleInfo.badgeColor}`}>
                    {roleInfo.label}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-400 flex items-center gap-1">
                <Building className="w-3.5 h-3.5 text-slate-500" />
                <span className="truncate max-w-[150px]">{currentUser.unit}</span>
              </span>
              <span className="text-emerald-400 font-mono font-bold flex items-center gap-1">
                <Award className="w-3.5 h-3.5" />
                <span>{currentUser.points} PTS</span>
              </span>
            </div>
          </div>

          {/* Quick Admin Access Button */}
          {isAdmin && (
            <div className="p-2.5 bg-slate-900/60 border-b border-slate-800">
              <button
                onClick={() => {
                  setIsDropdownOpen(false);
                  onOpenAdminModal();
                }}
                className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-red-600/90 to-purple-600/90 hover:from-red-500 hover:to-purple-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md shadow-red-950/40 cursor-pointer"
              >
                <Settings className="w-4 h-4" />
                <span>Mở Trung Tâm Quản Trị & Cấp Quyền RBAC</span>
              </button>
            </div>
          )}

          {/* Granted Permissions Preview */}
          <div className="p-3 border-b border-slate-800 space-y-1.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Quyền Hạn Hiện Có ({PERMISSION_DEFINITIONS.filter(p => hasPermission(p.key)).length}/{PERMISSION_DEFINITIONS.length})
            </span>
            <div className="flex flex-wrap gap-1">
              {PERMISSION_DEFINITIONS.map(p => {
                const granted = hasPermission(p.key);
                return (
                  <span
                    key={p.key}
                    className={`text-[9px] px-1.5 py-0.5 rounded font-mono flex items-center gap-1 ${
                      granted
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : "bg-slate-900 text-slate-500 border border-slate-800 line-through opacity-50"
                    }`}
                    title={p.description}
                  >
                    <span>{p.label}</span>
                  </span>
                );
              })}
            </div>
          </div>

          {/* Switch Users Quick Strip */}
          <div className="p-3 border-b border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Users className="w-3 h-3 text-cyan-400" />
                <span>Chuyển Đổi Nhanh Tài Khoản:</span>
              </span>
            </div>
            <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
              {users.map(u => {
                const isCurrent = u.id === currentUser.id;
                return (
                  <button
                    key={u.id}
                    onClick={() => {
                      switchUser(u.id);
                      setIsDropdownOpen(false);
                    }}
                    className={`w-full p-1.5 rounded-lg text-left text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      isCurrent
                        ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                        : "hover:bg-slate-900 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2 h-2 rounded-full shrink-0 bg-slate-600" />
                      <span className="truncate font-semibold text-white">{u.fullName}</span>
                      <span className="text-[9px] font-mono text-slate-400">({u.role})</span>
                    </div>
                    {isCurrent && <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions Footer */}
          <div className="p-2.5 bg-slate-950 flex items-center justify-between gap-2">
            <button
              onClick={() => {
                setIsDropdownOpen(false);
                setAuthModalMode("register");
                setIsAuthModalOpen(true);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span>Đăng Ký Mới</span>
            </button>

            <button
              onClick={() => {
                setIsDropdownOpen(false);
                logout();
              }}
              className="px-2.5 py-1.5 rounded-lg bg-red-950/40 hover:bg-red-950/70 border border-red-500/30 text-red-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Đăng Xuất</span>
            </button>
          </div>
        </div>
      )}

      {/* Auth Modal for Sign in / Register */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
      />
    </div>
  );
};
