export type ActivityCategory = "challenge" | "tool" | "download" | "ai" | "system";

export type ActivityActionType =
  | "solve_challenge"
  | "inspect_challenge"
  | "pick_random"
  | "use_decoder"
  | "filter_evtx"
  | "inspect_cccd"
  | "run_terminal"
  | "build_playbook"
  | "simulate_playbook"
  | "download_tool"
  | "ai_interaction"
  | "copy_flag"
  | "system_event";

export interface ActivityItem {
  id: string;
  timestamp: number; // Unix epoch ms
  type: ActivityActionType;
  category: ActivityCategory;
  title: string;
  description: string;
  metadata?: {
    challengeId?: number;
    challengeTitle?: string;
    toolName?: string;
    points?: number;
    badge?: string;
    command?: string;
    format?: string;
    fileName?: string;
    flagPreview?: string;
    solveTimeSeconds?: number;
    solveTimeFormatted?: string;
  };
}

export interface ActivityLogContextType {
  activities: ActivityItem[];
  addActivity: (
    activity: Omit<ActivityItem, "id" | "timestamp"> & { timestamp?: number }
  ) => void;
  clearActivities: () => void;
  isLive: boolean;
  toggleLive: () => void;
  filterCategory: ActivityCategory | "all";
  setFilterCategory: (cat: ActivityCategory | "all") => void;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  isDocked: boolean;
  setIsDocked: (docked: boolean) => void;
  unreadCount: number;
  resetUnreadCount: () => void;
}
