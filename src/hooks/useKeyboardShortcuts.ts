import { useEffect } from "react";

export interface ShortcutItem {
  id: string;
  keys: string[];
  label: string;
  description: string;
  category: "navigation" | "tactical" | "tools" | "hud";
  actionName: string;
}

export const SHORTCUTS_REGISTRY: ShortcutItem[] = [
  // Navigation
  {
    id: "nav-challenges",
    keys: ["1"],
    label: "Phím 1 / Alt + 1",
    description: "Chuyển đến màn hình 30+ Thử Thách CTF",
    category: "navigation",
    actionName: "Mở 30+ Thử Thách"
  },
  {
    id: "nav-radar",
    keys: ["2"],
    label: "Phím 2 / Alt + 2",
    description: "Chuyển đến Radar & Phân Tích Kỹ Năng",
    category: "navigation",
    actionName: "Mở Radar Năng Lực"
  },
  {
    id: "nav-killchain",
    keys: ["3"],
    label: "Phím 3 / Alt + 3",
    description: "Chuyển đến Ma Trận MITRE Kill-Chain (Red/Blue)",
    category: "navigation",
    actionName: "Mở Kill-Chain"
  },
  {
    id: "nav-ai",
    keys: ["4"],
    label: "Phím 4 / Alt + 4",
    description: "Chuyển đến Trung Tâm AI & Vision Trợ Lý",
    category: "navigation",
    actionName: "Mở AI & Vision"
  },
  {
    id: "nav-tools",
    keys: ["5"],
    label: "Phím 5 / Alt + 5",
    description: "Chuyển đến Phân Hệ Công Cụ Tác Chiến",
    category: "navigation",
    actionName: "Mở Công Cụ Tác Chiến"
  },
  {
    id: "nav-defense",
    keys: ["6"],
    label: "Phím 6 / Alt + 6",
    description: "Chuyển đến Trung Tâm Tác Chiến Phòng Thủ Tối Thượng (DEFCON 1 / PQC)",
    category: "navigation",
    actionName: "Mở Phòng Thủ Tối Thượng"
  },
  {
    id: "nav-guide",
    keys: ["7"],
    label: "Phím 7 / Alt + 7",
    description: "Chuyển đến Kiến Trúc Công Nghệ & Sổ Tay Hướng Dẫn Chi Tiết",
    category: "navigation",
    actionName: "Mở Hướng Dẫn & Kiến Trúc"
  },
  {
    id: "nav-prev-next",
    keys: ["[", "]"],
    label: "[ / ]",
    description: "Chuyển nhanh qua lại giữa các Tab chính",
    category: "navigation",
    actionName: "Duyệt Tab Liền Kề"
  },

  // Tactical & CTF Actions
  {
    id: "action-random",
    keys: ["R"],
    label: "R / Alt + R",
    description: "Bốc ngẫu nhiên mục tiêu thử thách để luyện tập",
    category: "tactical",
    actionName: "Bốc Bài Ngẫu Nhiên"
  },
  {
    id: "action-search",
    keys: ["/", "Ctrl", "K"],
    label: "/ hoặc Ctrl + K",
    description: "Tập trung con trỏ vào thanh tìm kiếm bài tập",
    category: "tactical",
    actionName: "Tìm Kiếm Nhanh"
  },
  {
    id: "action-next-challenge",
    keys: ["Space"],
    label: "Space / N",
    description: "Bốc bài ngẫu nhiên kế tiếp khi đang mở cửa sổ thử thách",
    category: "tactical",
    actionName: "Đổi Mục Tiêu Kế Tiếp"
  },
  {
    id: "action-copy-flag",
    keys: ["C"],
    label: "C / Alt + C",
    description: "Sao chép Flag nhanh trong cửa sổ chi tiết bài",
    category: "tactical",
    actionName: "Sao Chép Cờ Nhanh"
  },

  // Specialized Cyber Tools
  {
    id: "tool-decoder",
    keys: ["Alt", "B"],
    label: "Alt + B",
    description: "Kích hoạt nhanh công cụ Multi-Decoder Studio",
    category: "tools",
    actionName: "Mở Decoder Studio"
  },
  {
    id: "tool-evtx",
    keys: ["Alt", "E"],
    label: "Alt + E",
    description: "Kích hoạt nhanh EVTX & Sysmon Log Hunter",
    category: "tools",
    actionName: "Mở EVTX Hunter"
  },
  {
    id: "tool-cccd",
    keys: ["Alt", "C"],
    label: "Alt + C",
    description: "Kích hoạt nhanh OSINT CCCD & QR Inspector",
    category: "tools",
    actionName: "Mở CCCD Inspector"
  },
  {
    id: "tool-terminal",
    keys: ["Alt", "T"],
    label: "Alt + T",
    description: "Kích hoạt nhanh Terminal CLI Simulator",
    category: "tools",
    actionName: "Mở Terminal Simulator"
  },

  // HUD & System Controls
  {
    id: "hud-activity",
    keys: ["L"],
    label: "L / Alt + L",
    description: "Bật / Tắt thanh bên Nhật Ký Tác Chiến thời gian thực",
    category: "hud",
    actionName: "Nhật Ký Tác Chiến"
  },
  {
    id: "hud-dock",
    keys: ["D"],
    label: "D / Alt + D",
    description: "Bật / Tắt chế độ Neo Cố Định (Dock) cho thanh Nhật ký",
    category: "hud",
    actionName: "Neo Thanh Nhật Ký"
  },
  {
    id: "hud-sound",
    keys: ["M"],
    label: "M / Alt + M",
    description: "Bật / Tắt âm thanh hiệu ứng và âm báo toast",
    category: "hud",
    actionName: "Bật/Tắt Âm Thanh"
  },
  {
    id: "hud-fullscreen",
    keys: ["F"],
    label: "F / Alt + F",
    description: "Bật / Tắt chế độ Toàn màn hình cho không gian làm việc",
    category: "hud",
    actionName: "Chế Độ Toàn Màn Hình"
  },
  {
    id: "hud-help",
    keys: ["?"],
    label: "? / Shift + /",
    description: "Mở bảng tra cứu danh mục Phím Tắt Tác Chiến",
    category: "hud",
    actionName: "Trợ Giúp Phím Tắt"
  },
  {
    id: "hud-escape",
    keys: ["Esc"],
    label: "Escape",
    description: "Đóng hộp thoại, thoát tìm kiếm hoặc hủy trạng thái",
    category: "hud",
    actionName: "Đóng Modal / Hủy"
  }
];

interface KeyboardShortcutsOptions {
  onTabChange?: (tab: "challenges" | "radar" | "killchain" | "ai_center" | "tools" | "defense" | "guide") => void;
  onPrevTab?: () => void;
  onNextTab?: () => void;
  onPickRandom?: () => void;
  onFocusSearch?: () => void;
  onToggleActivityLog?: () => void;
  onToggleDock?: () => void;
  onToggleSound?: () => void;
  onToggleShortcutsModal?: () => void;
  onToggleFullscreen?: () => void;
  onCloseAllModals?: () => void;
  onToggleToastMenu?: () => void;
  onSelectToolTab?: (tab: "all" | "decoder" | "evtx" | "cccd" | "terminal") => void;
  disabled?: boolean;
}

export function useKeyboardShortcuts(options: KeyboardShortcutsOptions) {
  const {
    onTabChange,
    onPrevTab,
    onNextTab,
    onPickRandom,
    onFocusSearch,
    onToggleActivityLog,
    onToggleDock,
    onToggleSound,
    onToggleShortcutsModal,
    onToggleFullscreen,
    onCloseAllModals,
    onToggleToastMenu,
    onSelectToolTab,
    disabled = false
  } = options;

  useEffect(() => {
    if (disabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Check if user is typing in an input, textarea, or contentEditable element
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      // Allow ESCAPE even when typing in input
      if (e.key === "Escape") {
        if (isInput) {
          (target as HTMLInputElement).blur();
        }
        onCloseAllModals?.();
        return;
      }

      // Handle Ctrl+K or Cmd+K (Search) even when in inputs
      if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        onFocusSearch?.();
        return;
      }

      // Handle Alt + combinations (available anywhere)
      if (e.altKey) {
        if (e.key === "1") {
          e.preventDefault();
          onTabChange?.("challenges");
          return;
        }
        if (e.key === "2") {
          e.preventDefault();
          onTabChange?.("radar");
          return;
        }
        if (e.key === "3") {
          e.preventDefault();
          onTabChange?.("killchain");
          return;
        }
        if (e.key === "4") {
          e.preventDefault();
          onTabChange?.("ai_center");
          return;
        }
        if (e.key === "5") {
          e.preventDefault();
          onTabChange?.("tools");
          return;
        }
        if (e.key === "6") {
          e.preventDefault();
          onTabChange?.("defense");
          return;
        }
        if (e.key === "7") {
          e.preventDefault();
          onTabChange?.("guide");
          return;
        }
        if (e.key.toLowerCase() === "r") {
          e.preventDefault();
          onPickRandom?.();
          return;
        }
        if (e.key.toLowerCase() === "l") {
          e.preventDefault();
          onToggleActivityLog?.();
          return;
        }
        if (e.key.toLowerCase() === "d") {
          e.preventDefault();
          onToggleDock?.();
          return;
        }
        if (e.key.toLowerCase() === "m") {
          e.preventDefault();
          onToggleSound?.();
          return;
        }
        if (e.key.toLowerCase() === "f") {
          e.preventDefault();
          onToggleFullscreen?.();
          return;
        }
        if (e.key.toLowerCase() === "b") {
          e.preventDefault();
          onTabChange?.("tools");
          onSelectToolTab?.("decoder");
          return;
        }
        if (e.key.toLowerCase() === "e") {
          e.preventDefault();
          onTabChange?.("tools");
          onSelectToolTab?.("evtx");
          return;
        }
        if (e.key.toLowerCase() === "c") {
          e.preventDefault();
          onTabChange?.("tools");
          onSelectToolTab?.("cccd");
          return;
        }
        if (e.key.toLowerCase() === "t") {
          e.preventDefault();
          onTabChange?.("tools");
          onSelectToolTab?.("terminal");
          return;
        }
        if (e.key.toLowerCase() === "a") {
          e.preventDefault();
          onTabChange?.("tools");
          onSelectToolTab?.("all");
          return;
        }
      }

      // If user is currently typing inside an input/textarea, do not capture single-letter shortcuts
      if (isInput) return;

      // Handle standalone single-key shortcuts when NOT typing
      switch (e.key) {
        case "1":
          e.preventDefault();
          onTabChange?.("challenges");
          break;
        case "2":
          e.preventDefault();
          onTabChange?.("radar");
          break;
        case "3":
          e.preventDefault();
          onTabChange?.("killchain");
          break;
        case "4":
          e.preventDefault();
          onTabChange?.("ai_center");
          break;
        case "5":
          e.preventDefault();
          onTabChange?.("tools");
          break;
        case "6":
          e.preventDefault();
          onTabChange?.("defense");
          break;
        case "7":
          e.preventDefault();
          onTabChange?.("guide");
          break;
        case "[":
          e.preventDefault();
          onPrevTab?.();
          break;
        case "]":
          e.preventDefault();
          onNextTab?.();
          break;
        case "r":
        case "R":
          e.preventDefault();
          onPickRandom?.();
          break;
        case "/":
          e.preventDefault();
          onFocusSearch?.();
          break;
        case "l":
        case "L":
          e.preventDefault();
          onToggleActivityLog?.();
          break;
        case "d":
        case "D":
          e.preventDefault();
          onToggleDock?.();
          break;
        case "m":
        case "M":
          e.preventDefault();
          onToggleSound?.();
          break;
        case "f":
        case "F":
          e.preventDefault();
          onToggleFullscreen?.();
          break;
        case "t":
        case "T":
          e.preventDefault();
          onToggleToastMenu?.();
          break;
        case "?":
          e.preventDefault();
          onToggleShortcutsModal?.();
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    disabled,
    onTabChange,
    onPrevTab,
    onNextTab,
    onPickRandom,
    onFocusSearch,
    onToggleActivityLog,
    onToggleDock,
    onToggleSound,
    onToggleShortcutsModal,
    onToggleFullscreen,
    onCloseAllModals,
    onToggleToastMenu,
    onSelectToolTab
  ]);
}
