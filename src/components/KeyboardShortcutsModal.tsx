import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Keyboard,
  X,
  Search,
  Zap,
  Layers,
  Terminal,
  Activity,
  Sparkles,
  Command,
  HelpCircle,
  CheckCircle2
} from "lucide-react";
import { SHORTCUTS_REGISTRY, ShortcutItem } from "../hooks/useKeyboardShortcuts";

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({
  isOpen,
  onClose
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"all" | "navigation" | "tactical" | "tools" | "hud">("all");
  const [lastKeyPressed, setLastKeyPressed] = useState<string | null>(null);

  // Live keypress feedback indicator
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyEcho = (e: KeyboardEvent) => {
      let keyName = e.key;
      if (e.key === " ") keyName = "Space";
      if (e.key === "Escape") keyName = "Esc";
      if (e.key === "Control") keyName = "Ctrl";
      if (e.key === "Alt") keyName = "Alt";
      if (e.key === "Shift") keyName = "Shift";

      setLastKeyPressed(keyName);
      const timer = setTimeout(() => setLastKeyPressed(null), 1200);
      return () => clearTimeout(timer);
    };

    window.addEventListener("keydown", handleKeyEcho);
    return () => window.removeEventListener("keydown", handleKeyEcho);
  }, [isOpen]);

  const filteredShortcuts = SHORTCUTS_REGISTRY.filter(item => {
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    const matchesSearch =
      item.actionName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.keys.some(k => k.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const categories = [
    { id: "all", label: "Tất cả phím tắt", icon: Keyboard, count: SHORTCUTS_REGISTRY.length },
    { id: "navigation", label: "Điều hướng Tab", icon: Layers, count: SHORTCUTS_REGISTRY.filter(s => s.category === "navigation").length },
    { id: "tactical", label: "Tác chiến CTF", icon: Zap, count: SHORTCUTS_REGISTRY.filter(s => s.category === "tactical").length },
    { id: "tools", label: "Công cụ Tác chiến", icon: Terminal, count: SHORTCUTS_REGISTRY.filter(s => s.category === "tools").length },
    { id: "hud", label: "Hệ thống & HUD", icon: Activity, count: SHORTCUTS_REGISTRY.filter(s => s.category === "hud").length }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div key="keyboard-shortcuts-modal-container" className="fixed inset-0 z-50 flex overflow-hidden">
          {/* Backdrop */}
          <motion.div
            key="keyboard-shortcuts-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950 transition-opacity"
            onClick={onClose}
          />

          {/* Modal Card */}
          <motion.div
            key="keyboard-shortcuts-card"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="relative w-full h-full bg-slate-900 overflow-hidden z-10 flex flex-col"
          >
            {/* Header */}
            <div className="p-4 sm:p-5 bg-slate-950/90 border-b border-slate-800 flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  <Keyboard className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-white tracking-tight">Danh Mục Phím Tắt Tác Chiến</h2>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono font-bold">
                      PRO HUD 2026
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Thao tác nhanh không cần chuột để tối ưu tốc độ phân tích và giải đố CTF
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {lastKeyPressed && (
                  <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs font-mono animate-pulse">
                    <span className="text-[10px] text-slate-400">Phím vừa ấn:</span>
                    <span className="font-bold text-emerald-400">{lastKeyPressed}</span>
                  </div>
                )}

                <button
                  id="close-shortcuts-modal-btn"
                  onClick={onClose}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  title="Đóng bảng phím tắt (Esc)"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Search & Category Filter */}
            <div className="p-4 bg-slate-900/90 border-b border-slate-800/80 space-y-3 shrink-0">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="shortcut-search-input"
                  type="text"
                  placeholder="Tìm kiếm phím tắt (ví dụ: bốc bài, tìm kiếm, tab, alt, log, âm thanh)..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
                  >
                    Xóa
                  </button>
                )}
              </div>

              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
                {categories.map(cat => {
                  const Icon = cat.icon;
                  const isSelected = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id as typeof selectedCategory)}
                      className={`px-2.5 py-1 rounded-lg font-medium flex items-center gap-1.5 shrink-0 transition-all cursor-pointer ${
                        isSelected
                          ? "bg-emerald-600 text-white shadow-sm shadow-emerald-950 font-semibold"
                          : "bg-slate-800/70 hover:bg-slate-800 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{cat.label}</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? "bg-emerald-700/80 text-emerald-100" : "bg-slate-700 text-slate-400"}`}>
                        {cat.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Shortcuts List */}
            <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-2.5 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-900">
              {filteredShortcuts.length === 0 ? (
                <div className="text-center py-10 text-slate-500 space-y-2">
                  <HelpCircle className="w-8 h-8 mx-auto text-slate-600" />
                  <p className="text-sm font-medium">Không tìm thấy phím tắt phù hợp</p>
                  <p className="text-xs text-slate-500">Hãy thử tìm với từ khóa khác như "bốc bài", "tab", "1-5"</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {filteredShortcuts.map(item => {
                    const isNav = item.category === "navigation";
                    const isTactical = item.category === "tactical";
                    const isTools = item.category === "tools";

                    return (
                      <div
                        key={item.id}
                        className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 transition-all flex items-center justify-between gap-3 group"
                      >
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-xs text-white group-hover:text-emerald-300 transition-colors">
                              {item.actionName}
                            </span>
                            <span
                              className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-medium ${
                                isNav
                                  ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                                  : isTactical
                                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                  : isTools
                                  ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                                  : "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                              }`}
                            >
                              {isNav ? "Tab" : isTactical ? "CTF" : isTools ? "Tool" : "HUD"}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 truncate group-hover:text-slate-300">
                            {item.description}
                          </p>
                        </div>

                        {/* Key Combination Badges */}
                        <div className="flex items-center gap-1 shrink-0">
                          {item.keys.map((k, idx) => (
                            <span key={`${item.id}-key-${idx}`} className="inline-flex items-center gap-1">
                              {idx > 0 && <span className="text-[10px] text-slate-600 font-bold">+</span>}
                              <kbd className="min-w-[24px] px-2 py-1 bg-slate-800 border border-slate-700 rounded-md text-[11px] font-mono font-bold text-emerald-400 text-center shadow-sm shadow-slate-950 group-hover:border-emerald-500/40 group-hover:bg-slate-800/90 transition-colors">
                                {k}
                              </kbd>
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer info */}
            <div className="p-3.5 bg-slate-950/90 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400 shrink-0">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Phím tắt luôn khả dụng mọi lúc (trừ khi đang nhập văn bản)</span>
              </div>
              <div className="flex items-center gap-2">
                <span>Nhấn</span>
                <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-[10px] font-mono text-slate-300">
                  Esc
                </kbd>
                <span>hoặc</span>
                <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-[10px] font-mono text-slate-300">
                  ?
                </kbd>
                <span>để đóng/mở nhanh</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
