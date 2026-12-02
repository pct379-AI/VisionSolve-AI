import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { ActivityCategory, ActivityItem, ActivityLogContextType } from "../types/activity";

const ActivityLogContext = createContext<ActivityLogContextType | null>(null);

const STORAGE_KEY = "cyberlab_activity_logs_v1";
const DOCKED_KEY = "cyberlab_sidebar_docked_v1";

// Initial seeded activities reflecting realistic CTF operations
const INITIAL_ACTIVITIES: ActivityItem[] = [
  {
    id: "act-init-1",
    timestamp: Date.now() - 1000 * 60 * 18, // 18m ago
    type: "system_event",
    category: "system",
    title: "Khởi Động Trạm Tác Chiến CyberLab",
    description: "Nạp thành công cơ sở dữ liệu 35+ thử thách CTF và 4 công cụ forensic đa nhiệm.",
    metadata: { badge: "READY", points: 0 }
  },
  {
    id: "act-init-2",
    timestamp: Date.now() - 1000 * 60 * 14, // 14m ago
    type: "solve_challenge",
    category: "challenge",
    title: "Hoàn thành Thử thách #1",
    description: "Giải mã thành công đường hầm ICMP lén lút qua VLAN 99.",
    metadata: {
      challengeId: 1,
      challengeTitle: "Nối lại tình xưa (VLAN ICMP)",
      points: 100,
      flagPreview: "CyberArena{VLAN_99_ICMP_Tunnel_Exfiltration_2026}"
    }
  },
  {
    id: "act-init-3",
    timestamp: Date.now() - 1000 * 60 * 10, // 10m ago
    type: "solve_challenge",
    category: "challenge",
    title: "Hoàn thành Thử thách #8",
    description: "Trích xuất NTLM hash tài khoản quản trị từ dump bộ nhớ LSASS.",
    metadata: {
      challengeId: 8,
      challengeTitle: "Dấu vết ẩn trong bộ nhớ (LSASS)",
      points: 150,
      flagPreview: "CyberArena{LSASS_Dump_Procdump_NTLM_Hash_Secured}"
    }
  },
  {
    id: "act-init-4",
    timestamp: Date.now() - 1000 * 60 * 6, // 6m ago
    type: "use_decoder",
    category: "tool",
    title: "Sử dụng Decoder Studio",
    description: "Thực thi giải mã chuỗi lồng nhau Base64 -> Hex -> ROT13.",
    metadata: { toolName: "Decoder Studio", badge: "PIPELINE" }
  },
  {
    id: "act-init-5",
    timestamp: Date.now() - 1000 * 60 * 2, // 2m ago
    type: "filter_evtx",
    category: "tool",
    title: "Săn Vết EVTX Event 1102",
    description: "Phát hiện hành vi xóa sạch Security Log từ tài khoản Hacker_svc.",
    metadata: { toolName: "EVTX Log Hunter", badge: "CRITICAL" }
  }
];

export const ActivityLogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activities, setActivities] = useState<ActivityItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore parse error
    }
    return INITIAL_ACTIVITIES;
  });

  const [isLive, setIsLive] = useState<boolean>(true);
  const [filterCategory, setFilterCategory] = useState<ActivityCategory | "all">("all");
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [unreadCount, setUnreadCount] = useState<number>(0);

  const [isDocked, setIsDockedState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(DOCKED_KEY);
      return saved === "true";
    } catch {
      return false;
    }
  });

  const setIsDocked = useCallback((docked: boolean) => {
    setIsDockedState(docked);
    try {
      localStorage.setItem(DOCKED_KEY, String(docked));
    } catch {
      // ignore
    }
  }, []);

  // Persist activities on change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(activities.slice(0, 60)));
    } catch {
      // ignore storage quota error
    }
  }, [activities]);

  const addActivity = useCallback(
    (item: Omit<ActivityItem, "id" | "timestamp"> & { timestamp?: number }) => {
      const newActivity: ActivityItem = {
        ...item,
        id: `act-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        timestamp: item.timestamp || Date.now()
      };

      setActivities(prev => {
        // Cap max length at 60 items
        const updated = [newActivity, ...prev].slice(0, 60);
        return updated;
      });

      // Increment unread count if sidebar is closed
      setIsSidebarOpen(currentOpen => {
        if (!currentOpen) {
          setUnreadCount(c => c + 1);
        }
        return currentOpen;
      });
    },
    []
  );

  const clearActivities = useCallback(() => {
    setActivities([]);
    setUnreadCount(0);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const toggleLive = useCallback(() => {
    setIsLive(prev => !prev);
  }, []);

  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen(prev => {
      const next = !prev;
      if (next) {
        setUnreadCount(0);
      }
      return next;
    });
  }, []);

  const resetUnreadCount = useCallback(() => {
    setUnreadCount(0);
  }, []);

  const value = useMemo<ActivityLogContextType>(
    () => ({
      activities,
      addActivity,
      clearActivities,
      isLive,
      toggleLive,
      filterCategory,
      setFilterCategory,
      isSidebarOpen,
      setIsSidebarOpen: (open: boolean) => {
        setIsSidebarOpen(open);
        if (open) setUnreadCount(0);
      },
      toggleSidebar,
      isDocked,
      setIsDocked,
      unreadCount,
      resetUnreadCount
    }),
    [
      activities,
      addActivity,
      clearActivities,
      isLive,
      toggleLive,
      filterCategory,
      isSidebarOpen,
      toggleSidebar,
      isDocked,
      setIsDocked,
      unreadCount,
      resetUnreadCount
    ]
  );

  return <ActivityLogContext.Provider value={value}>{children}</ActivityLogContext.Provider>;
};

export const useActivityLog = (): ActivityLogContextType => {
  const ctx = useContext(ActivityLogContext);
  if (!ctx) {
    throw new Error("useActivityLog must be used within an ActivityLogProvider");
  }
  return ctx;
};
