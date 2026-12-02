import React, { useState, useEffect, useRef } from "react";
import { safeStorage } from "./utils/safeStorage";
import {
  Shield,
  Swords,
  Bot,
  Terminal,
  Search,
  CheckCircle2,
  Trophy,
  Filter,
  Sparkles,
  Flame,
  Key,
  BookOpen,
  ArrowRight,
  Code,
  FileSearch,
  ExternalLink,
  Layers,
  Cpu,
  RefreshCw,
  Binary,
  Target,
  Bell,
  Volume2,
  VolumeX,
  X,
  AlertTriangle,
  FileText,
  CreditCard,
  Activity,
  Download,
  HardDriveDownload,
  Keyboard,
  ShieldCheck,
  Eye,
  Zap,
  Radio,
  Lock,
  Sliders,
  Medal,
  Code2,
  ShieldAlert,
  WifiOff,
  Database,
  Radar,
  Maximize2,
  Minimize2,
  Brain,
  GitCompareArrows
} from "lucide-react";
import { Challenge, ChallengeCategory, DifficultyLevel } from "./types/cyber";
import { allChallenges, getCategoriesList, getOverallStats } from "./data/challengesData";
import { ChallengeDetailModal } from "./components/ChallengeDetailModal";
import { KeyboardShortcutsModal } from "./components/KeyboardShortcutsModal";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { useFullscreen } from "./hooks/useFullscreen";
import { useOnlineStatus } from "./hooks/useOnlineStatus";
import { KillChainMatrixView } from "./components/KillChain/KillChainMatrixView";
import { AIChatAssistant } from "./components/AI/AIChatAssistant";
import { AIImageAnalyzer } from "./components/AI/AIImageAnalyzer";
import { AIMalwareAnalyzer } from "./components/AI/AIMalwareAnalyzer";
import { AILogTrainingStudio } from "./components/AI/AILogTrainingStudio";
import { ChallengeComparisonView } from "./components/ChallengeComparison/ChallengeComparisonView";
import { RealtimeThreatScanner } from "./components/CyberTools/RealtimeThreatScanner";
import { HostPortAccessMonitor } from "./components/CyberTools/HostPortAccessMonitor";
import { DecoderStudio } from "./components/CyberTools/DecoderStudio";
import { EVTXLogHunter } from "./components/CyberTools/EVTXLogHunter";
import { CCCDInspector } from "./components/CyberTools/CCCDInspector";
import { TerminalSimulator } from "./components/CyberTools/TerminalSimulator";
import { PlaybookBuilder } from "./components/CyberTools/PlaybookBuilder";
import { ExploitSandbox } from "./components/CyberTools/ExploitSandbox";
import { ToolDownloadModal } from "./components/CyberTools/ToolDownloadModal";
import { CyberRadarStats } from "./components/CyberRadarStats";
import { OverallProgressBar } from "./components/OverallProgressBar";
import { SessionTimeTracker } from "./components/SessionTimeTracker";
import { RandomChallengePicker } from "./components/RandomChallengePicker";
import { ChallengeFilterBar, FilterState } from "./components/ChallengeFilterBar";
import { ActivitySidebar } from "./components/ActivityLog/ActivitySidebar";
import { ToastProvider, useToast } from "./context/ToastContext";
import { ToastContainer } from "./components/Toast/ToastContainer";
import { ActivityLogProvider, useActivityLog } from "./context/ActivityLogContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { PreferencesProvider, usePreferences } from "./context/PreferencesContext";
import { PreferencesModal } from "./components/Preferences/PreferencesModal";
import { RealtimeLeaderboard } from "./components/Leaderboard/RealtimeLeaderboard";
import { ThreatRiskHeatmap } from "./components/Dashboard/ThreatRiskHeatmap";
import { ThreatTimeline } from "./components/Dashboard/ThreatTimeline";
import { DailyTacticalMissions } from "./components/Dashboard/DailyTacticalMissions";
import { UserProfileButton } from "./components/Auth/UserProfileButton";
import { AdminManagementModal } from "./components/Admin/AdminManagementModal";
import { AutonomousDefenseCenter } from "./components/Defense/AutonomousDefenseCenter";
import { AccessRestrictedCard } from "./components/Auth/AccessRestrictedCard";
import { OfflineToolGateCard } from "./components/Auth/OfflineToolGateCard";
import { PWAInstallButton } from "./components/PWA/PWAInstallButton";
import { OfflineIndicator } from "./components/PWA/OfflineIndicator";
import { SystemArchitectureAndGuideView } from "./components/Guide/SystemArchitectureAndGuideView";
import { QuickChapterGuideModal } from "./components/Guide/QuickChapterGuideModal";
import { ResilientImage } from "./components/Common/ResilientImage";
import { VISUAL_ASSETS } from "./utils/visualAssets";
import { GuideTargetView, GuideTargetTool } from "./data/systemGuideData";
import {
  CachedChallengeMap,
  cacheChallengeDescription,
  getCachedChallengeMap,
  seedInitialCachedChallenges
} from "./utils/offlineChallengeCache";

function CyberArenaDashboard() {
  const { toast, soundEnabled, toggleSound, toasts, clearToasts } = useToast();
  const {
    currentUser,
    systemConfig,
    isAdmin,
    hasPermission,
    syncSolvedChallengesToUser
  } = useAuth();
  const {
    isSidebarOpen,
    setIsSidebarOpen,
    toggleSidebar,
    isDocked,
    isLive,
    unreadCount,
    addActivity
  } = useActivityLog();
  const {
    preferences,
    updatePreferences,
    setActiveViewPref,
    setActiveToolTabPref,
    setIsDockedPref,
    isSavedSynced
  } = usePreferences();

  const isOnline = useOnlineStatus();
  const { isFullscreen, toggleFullscreen } = useFullscreen();
  const [cachedChallengesMap, setCachedChallengesMap] = useState<CachedChallengeMap>(() => getCachedChallengeMap());
  const cachedChallengeIds = Object.keys(cachedChallengesMap).map(Number);

  const [showToastMenu, setShowToastMenu] = useState<boolean>(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState<boolean>(false);
  const [isPreferencesModalOpen, setIsPreferencesModalOpen] = useState<boolean>(false);
  const [activeView, setActiveView] = useState<"challenges" | "comparison" | "radar" | "killchain" | "ai_center" | "tools" | "defense" | "guide">(() => {
    const validTabs = ["challenges", "comparison", "radar", "killchain", "ai_center", "tools", "defense", "guide"];
    return validTabs.includes(preferences.activeView)
      ? (preferences.activeView as any)
      : "challenges";
  });
  const [guideInitialSection, setGuideInitialSection] = useState<"overview" | "architecture" | "manual" | "reference" | "checklist">("overview");
  const [guideInitialChapterId, setGuideInitialChapterId] = useState<string | undefined>(undefined);
  const [quickGuideChapterId, setQuickGuideChapterId] = useState<string | null>(null);
  const [activeToolTab, setActiveToolTab] = useState<"all" | "scanner" | "hostmonitor" | "playbook" | "decoder" | "evtx" | "cccd" | "terminal" | "sandbox">(() => {
    const validTools = ["all", "scanner", "hostmonitor", "playbook", "decoder", "evtx", "cccd", "terminal", "sandbox"];
    return validTools.includes(preferences.activeToolTab)
      ? (preferences.activeToolTab as any)
      : "all";
  });

  const handleSetActiveView = (view: "challenges" | "comparison" | "radar" | "killchain" | "ai_center" | "tools" | "defense" | "guide") => {
    setActiveView(view);
    setActiveViewPref(view);
  };

  const openGuideSection = (section: "overview" | "architecture" | "manual" | "reference" | "checklist", chapterId?: string) => {
    setGuideInitialSection(section);
    setGuideInitialChapterId(chapterId);
    handleSetActiveView("guide");
  };

  const getToolChapterId = (tab: typeof activeToolTab): string => {
    switch (tab) {
      case "scanner":
      case "hostmonitor":
        return "chapter-scanner";
      case "sandbox":
        return "chapter-sandbox";
      case "decoder":
        return "chapter-decoder";
      case "evtx":
        return "chapter-evtx";
      case "cccd":
        return "chapter-cccd";
      case "playbook":
      case "terminal":
        return "chapter-playbook-terminal";
      default:
        return "chapter-scanner";
    }
  };

  const handleSetActiveToolTab = (tab: "all" | "scanner" | "hostmonitor" | "playbook" | "decoder" | "evtx" | "cccd" | "terminal" | "sandbox") => {
    setActiveToolTab(tab);
    setActiveToolTabPref(tab);
  };
  const [showEmbeddedRadar, setShowEmbeddedRadar] = useState<boolean>(true);

  // Multi-criteria filter state
  const [filters, setFilters] = useState<FilterState>({
    searchTerm: "",
    category: "Tất cả",
    difficulty: "ALL",
    mitreTactic: "ALL",
    status: "all",
    pointsRange: "ALL"
  });

  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isRandomSelected, setIsRandomSelected] = useState<boolean>(false);
  const [shakingChallengeId, setShakingChallengeId] = useState<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
    };
  }, []);

  const triggerLockedCardShake = (challengeId: number) => {
    if (shakeTimerRef.current !== null) {
      window.clearTimeout(shakeTimerRef.current);
    }
    setShakingChallengeId(null);
    window.requestAnimationFrame(() => {
      setShakingChallengeId(challengeId);
    });
    shakeTimerRef.current = window.setTimeout(() => {
      setShakingChallengeId(null);
      shakeTimerRef.current = null;
    }, 950);
  };
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState<boolean>(false);
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState<boolean>(false);
  const [downloadModalTool, setDownloadModalTool] = useState<"all" | "playbook" | "decoder" | "evtx" | "cccd" | "terminal" | "sandbox">("all");
  const [activeAITab, setActiveAITab] = useState<"malware" | "vision" | "chat" | "training">("malware");

  const VIEW_TABS = ["challenges", "comparison", "radar", "killchain", "ai_center", "tools", "defense", "guide"] as const;

  const handlePrevTab = () => {
    const currentIndex = VIEW_TABS.indexOf(activeView);
    const prevIndex = (currentIndex - 1 + VIEW_TABS.length) % VIEW_TABS.length;
    const nextTab = VIEW_TABS[prevIndex];
    setActiveView(nextTab);
    const tabNames: Record<string, string> = {
      challenges: "30+ Thử Thách",
      comparison: "So Sánh Thử Thách",
      radar: "Radar Thành Thạo",
      killchain: "Kill-Chain",
      ai_center: "AI & Vision",
      tools: "Công Cụ Tác Chiến",
      defense: "Phòng Thủ Tối Thượng (DEFCON 1 / PQC)",
      guide: "Kiến Trúc & Hướng Dẫn Chi Tiết"
    };
    toast.info("Chuyển Tab", `Đang xem phân hệ: ${tabNames[nextTab]}`);
  };

  const handleNextTab = () => {
    const currentIndex = VIEW_TABS.indexOf(activeView);
    const nextIndex = (currentIndex + 1) % VIEW_TABS.length;
    const nextTab = VIEW_TABS[nextIndex];
    setActiveView(nextTab);
    const tabNames: Record<string, string> = {
      challenges: "30+ Thử Thách",
      comparison: "So Sánh Thử Thách",
      radar: "Radar Thành Thạo",
      killchain: "Kill-Chain",
      ai_center: "AI & Vision",
      tools: "Công Cụ Tác Chiến",
      defense: "Phòng Thủ Tối Thượng (DEFCON 1 / PQC)",
      guide: "Kiến Trúc & Hướng Dẫn Chi Tiết"
    };
    toast.info("Chuyển Tab", `Đang xem phân hệ: ${tabNames[nextTab]}`);
  };

  const handleFocusSearch = () => {
    if (activeView !== "challenges") {
      setActiveView("challenges");
    }
    setTimeout(() => {
      const searchInput = document.getElementById("challenge-search-input") as HTMLInputElement;
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      }
    }, 80);
    toast.info("Tìm Kiếm Nhanh", "Con trỏ đã đặt vào ô tìm kiếm bài tập (Ctrl+K / /)");
  };

  const handleTriggerRandomPractice = () => {
    if (isModalOpen && selectedChallenge) {
      handleNextRandomChallenge();
    } else {
      const unsolved = allChallenges.filter(c => !solvedIds.includes(c.id));
      const pool = unsolved.length > 0 ? unsolved : allChallenges;
      if (pool.length > 0) {
        const randomChallenge = pool[Math.floor(Math.random() * pool.length)];
        handlePickRandomChallenge(randomChallenge);
      }
    }
  };

  // Global Keyboard Shortcuts Integration
  useKeyboardShortcuts({
    onTabChange: (tab) => {
      setActiveView(tab);
      const tabNames: Record<string, string> = {
        challenges: "30+ Thử Thách",
        radar: "Radar Thành Thạo",
        killchain: "Kill-Chain (Red/Blue)",
        ai_center: "AI & Vision",
        tools: "Công Cụ Tác Chiến",
        defense: "Phòng Thủ Tối Thượng (DEFCON 1 / PQC)",
        guide: "Kiến Trúc & Hướng Dẫn Chi Tiết"
      };
      toast.info("Phím Tắt Kích Hoạt", `Đã chuyển sang tab: ${tabNames[tab]}`);
    },
    onPrevTab: handlePrevTab,
    onNextTab: handleNextTab,
    onPickRandom: handleTriggerRandomPractice,
    onFocusSearch: handleFocusSearch,
    onToggleActivityLog: toggleSidebar,
    onToggleDock: () => {
      // Toggle Dock mode via ActivityLog
      const dockBtn = document.getElementById("dock-activity-log-btn");
      if (dockBtn) {
        dockBtn.click();
      } else {
        toggleSidebar();
      }
    },
    onToggleSound: () => {
      toggleSound();
      toast.info("Âm Thanh Thông Báo", !soundEnabled ? "Đã BẬT âm thanh thông báo" : "Đã TẮT âm thanh thông báo");
    },
    onToggleShortcutsModal: () => {
      setIsShortcutsModalOpen(prev => !prev);
    },
    onToggleFullscreen: () => {
      toggleFullscreen();
    },
    onCloseAllModals: () => {
      if (isShortcutsModalOpen) {
        setIsShortcutsModalOpen(false);
      } else if (isModalOpen) {
        setIsModalOpen(false);
        setIsRandomSelected(false);
      } else if (isSidebarOpen && !isDocked) {
        setIsSidebarOpen(false);
      } else if (showToastMenu) {
        setShowToastMenu(false);
      } else if (isDownloadModalOpen) {
        setIsDownloadModalOpen(false);
      }
    },
    onToggleToastMenu: () => {
      setShowToastMenu(prev => !prev);
    },
    onSelectToolTab: (tab) => {
      setActiveView("tools");
      setActiveToolTab(tab);
      const toolNames: Record<string, string> = {
        all: "Tất Cả Công Cụ",
        decoder: "Multi-Decoder Studio",
        evtx: "EVTX & Sysmon Hunter",
        cccd: "OSINT CCCD Inspector",
        terminal: "Terminal Simulator"
      };
      toast.info("Công Cụ Tác Chiến", `Đã kích hoạt: ${toolNames[tab]}`);
    }
  });

  // Solved state with initial predefined solved challenges for demonstration
  const [solvedIds, setSolvedIds] = useState<number[]>(() => {
    try {
      const saved = safeStorage.getItem("cyberlab_solved_ids");
      return saved ? JSON.parse(saved) : [1, 2, 8, 16, 20, 23, 28, 35];
    } catch {
      return [1, 2, 8, 16, 20, 23, 28, 35];
    }
  });

  // Per-challenge solve timestamps for chronological Threat Timeline mapping
  const [solveTimestamps, setSolveTimestamps] = useState<Record<number, number>>(() => {
    try {
      const saved = safeStorage.getItem("cyberlab_solve_timestamps_v1");
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback to seeded chronological sequence
    }
    const now = Date.now();
    return {
      16: now - 1000 * 60 * 95,
      23: now - 1000 * 60 * 78,
      28: now - 1000 * 60 * 64,
      35: now - 1000 * 60 * 50,
      20: now - 1000 * 60 * 38,
      2: now - 1000 * 60 * 24,
      1: now - 1000 * 60 * 14,
      8: now - 1000 * 60 * 10
    };
  });

  useEffect(() => {
    safeStorage.setItem("cyberlab_solve_timestamps_v1", JSON.stringify(solveTimestamps));
  }, [solveTimestamps]);

  // Pre-seed offline cache with descriptions for previously solved challenges when online
  useEffect(() => {
    if (!isOnline) return;
    seedInitialCachedChallenges(allChallenges, solvedIds).then(setCachedChallengesMap);
  }, [isOnline]);

  // Sync solvedIds when active user changes
  useEffect(() => {
    if (currentUser?.solvedChallengeIds && currentUser.solvedChallengeIds.length > 0) {
      setSolvedIds(currentUser.solvedChallengeIds);
    }
  }, [currentUser?.id]);

  useEffect(() => {
    safeStorage.setItem("cyberlab_solved_ids", JSON.stringify(solvedIds));
  }, [solvedIds]);

  // Global DEFCON 1 Maximum Defense Status State
  const [defconLevel, setDefconLevel] = useState<number>(() => {
    const saved = safeStorage.getItem("cyberlab_defcon_level");
    return saved ? Number(saved) : 1; // Default to highest defense DEFCON 1
  });

  // Listen to cross-component defcon updates
  useEffect(() => {
    const handleDefconChange = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.level) {
        setDefconLevel(detail.level);
      }
    };
    window.addEventListener("cyberlab_defcon_changed", handleDefconChange);
    return () => window.removeEventListener("cyberlab_defcon_changed", handleDefconChange);
  }, []);

  // System-wide Maximum Defense Enforcer
  const handleEnforceMaxDefense = async () => {
    if (!isOnline) {
      toast.warning(
        "Tạm Khóa Khi Ngoại Tuyến",
        "Đồng bộ DEFCON 1 với máy chủ yêu cầu kết nối mạng trực tuyến."
      );
      return;
    }
    setDefconLevel(1);
    safeStorage.setItem("cyberlab_defcon_level", "1");
    window.dispatchEvent(new CustomEvent("cyberlab_defcon_changed", { detail: { level: 1 } }));
    try {
      await fetch("/api/defense/lockdown", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "System-wide Global Defense Upgrade Enforced in All Situations" })
      });
    } catch (e) {
      console.warn("Defense sync notice:", e);
    }
    toast.warning(
      "PHÒNG THỦ TỐI CAO ĐÃ ĐƯỢC THIẾT LẬP",
      "Toàn bộ hệ sinh thái duy trì ở Cấp độ DEFCON 1 trong mọi tình huống (Kháng Lượng Tử PQC FIPS 203/204 & eBPF Zero-Trust)."
    );
  };

  const handleSolveChallenge = (id: number) => {
    if (!solvedIds.includes(id)) {
      const newSolved = [...solvedIds, id];
      setSolvedIds(newSolved);
      setSolveTimestamps(prev => ({ ...prev, [id]: Date.now() }));
      const chal = allChallenges.find(c => c.id === id);
      const addedPoints = chal ? chal.points : 0;
      const newTotalPoints = (currentUser?.points || 0) + addedPoints;
      syncSolvedChallengesToUser(newSolved, newTotalPoints);

      if (chal) {
        if (isOnline) {
          cacheChallengeDescription(chal).then(setCachedChallengesMap);
        }
        addActivity({
          type: "solve_challenge",
          category: "challenge",
          title: `Hoàn Thành Bài #${chal.id}: ${chal.title}`,
          description: `Giải quyết thành công thử thách "${chal.title}" (+${chal.points} PTS)`,
          metadata: {
            challengeId: chal.id,
            challengeTitle: chal.title,
            points: chal.points,
            flagPreview: chal.extractedFlag
          }
        });
      }
    }
  };

  const stats = getOverallStats(solvedIds);
  const categories = getCategoriesList();

  const handleFilterChange = (newFilters: Partial<FilterState>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const handleResetFilters = () => {
    setFilters({
      searchTerm: "",
      category: "Tất cả",
      difficulty: "ALL",
      mitreTactic: "ALL",
      status: "all",
      pointsRange: "ALL"
    });
    toast.info("Đặt Lại Bộ Lọc", "Đã xóa toàn bộ bộ lọc và hiển thị tất cả thử thách.");
  };

  // Filter challenges based on multi-dimensional criteria
  const filteredChallenges = allChallenges.filter(c => {
    // 1. Phân hệ (Category)
    const matchCategory = filters.category === "Tất cả" || c.category === filters.category;

    // 2. Độ khó (Difficulty)
    const matchDifficulty = filters.difficulty === "ALL" || c.difficulty === filters.difficulty;

    // 3. Nhóm kỹ thuật MITRE ATT&CK Tactic
    const matchMitreTactic =
      filters.mitreTactic === "ALL" ||
      (c.mitreTechnique?.tactic &&
        c.mitreTechnique.tactic.toLowerCase().trim() === filters.mitreTactic.toLowerCase().trim());

    // 4. Khoảng điểm (Points Range)
    let matchPointsRange = true;
    if (filters.pointsRange === "0-150") matchPointsRange = c.points <= 150;
    else if (filters.pointsRange === "151-250") matchPointsRange = c.points >= 151 && c.points <= 250;
    else if (filters.pointsRange === "251-350") matchPointsRange = c.points >= 251 && c.points <= 350;
    else if (filters.pointsRange === "351+") matchPointsRange = c.points >= 351;

    // 5. Trạng thái hoàn thành (Status)
    const matchStatus =
      filters.status === "all" ||
      (filters.status === "solved" && solvedIds.includes(c.id)) ||
      (filters.status === "unsolved" && !solvedIds.includes(c.id));

    // 6. Tìm kiếm văn bản (Search Term: ID, Title, MITRE, Tags, Scenario)
    const searchLower = filters.searchTerm.toLowerCase().trim();
    const matchSearch =
      searchLower === "" ||
      c.title.toLowerCase().includes(searchLower) ||
      c.description.toLowerCase().includes(searchLower) ||
      c.id.toString() === searchLower ||
      `#${c.id}` === searchLower ||
      c.category.toLowerCase().includes(searchLower) ||
      c.mitreTechnique?.name.toLowerCase().includes(searchLower) ||
      c.mitreTechnique?.id.toLowerCase().includes(searchLower) ||
      c.mitreTechnique?.tactic.toLowerCase().includes(searchLower) ||
      c.tags.some(t => t.toLowerCase().includes(searchLower));

    return (
      matchCategory &&
      matchDifficulty &&
      matchMitreTactic &&
      matchPointsRange &&
      matchStatus &&
      matchSearch
    );
  });

  const handleOpenChallenge = (challenge: Challenge) => {
    if (!isOnline && !cachedChallengesMap[challenge.id]) {
      triggerLockedCardShake(challenge.id);
      toast.warning(
        "Chưa Lưu Bộ Nhớ Đệm Ngoại Tuyến",
        `Mô tả bài #${challenge.id} chưa được xem hoặc lưu đệm khi có mạng. Hãy chọn các bài đã có nhãn "Đã lưu offline".`
      );
      return;
    }
    if (isOnline) {
      cacheChallengeDescription(challenge).then(setCachedChallengesMap);
    }
    setSelectedChallenge(challenge);
    setIsRandomSelected(false);
    setIsModalOpen(true);
    addActivity({
      type: "inspect_challenge",
      category: "challenge",
      title: `Xem Chi Tiết #${challenge.id}: ${challenge.title}`,
      description: `Mở xem bài "${challenge.title}" - Phân hệ ${challenge.category}`,
      metadata: {
        challengeId: challenge.id,
        challengeTitle: challenge.title,
        points: challenge.points
      }
    });
  };

  const handlePickRandomChallenge = (challenge: Challenge) => {
    if (!isOnline && !cachedChallengesMap[challenge.id]) {
      const cachedPool = allChallenges.filter(c => Boolean(cachedChallengesMap[c.id]));
      if (cachedPool.length === 0) {
        toast.warning("Ngoại Tuyến", "Chưa có mô tả thử thách nào được lưu trong bộ nhớ đệm.");
        return;
      }
      const fallback = cachedPool[Math.floor(Math.random() * cachedPool.length)];
      setSelectedChallenge(fallback);
      setIsRandomSelected(true);
      setIsModalOpen(true);
      toast.info("Chế Độ Ngoại Tuyến", `Đang mở mô tả đã lưu cho bài #${fallback.id}: ${fallback.title}`);
      return;
    }
    if (isOnline) {
      cacheChallengeDescription(challenge).then(setCachedChallengesMap);
    }
    setSelectedChallenge(challenge);
    setIsRandomSelected(true);
    setIsModalOpen(true);
    toast.info("Mục Tiêu Đã Khóa", `Hệ thống chọn ngẫu nhiên bài #${challenge.id}: ${challenge.title}`);
    addActivity({
      type: "pick_random",
      category: "challenge",
      title: `Bốc Ngẫu Nhiên #${challenge.id}`,
      description: `Khóa mục tiêu luyện tập: "${challenge.title}"`,
      metadata: {
        challengeId: challenge.id,
        challengeTitle: challenge.title,
        points: challenge.points
      }
    });
  };

  const handleNextRandomChallenge = () => {
    const sourcePool = isOnline
      ? allChallenges
      : allChallenges.filter(c => Boolean(cachedChallengesMap[c.id]));
    const unsolved = sourcePool.filter(
      c => !solvedIds.includes(c.id) && (!selectedChallenge || c.id !== selectedChallenge.id)
    );
    const pool = unsolved.length > 0
      ? unsolved
      : sourcePool.filter(c => !selectedChallenge || c.id !== selectedChallenge.id);

    if (pool.length > 0) {
      const next = pool[Math.floor(Math.random() * pool.length)];
      if (isOnline) {
        cacheChallengeDescription(next).then(setCachedChallengesMap);
      }
      setSelectedChallenge(next);
      setIsRandomSelected(true);
      toast.info("Chuyển Đổi Mục Tiêu", `Đã chọn ngẫu nhiên bài #${next.id}: ${next.title}`);
      addActivity({
        type: "pick_random",
        category: "challenge",
        title: `Đổi Mục Tiêu #${next.id}`,
        description: `Bốc ngẫu nhiên bài kế tiếp: "${next.title}"`,
        metadata: { challengeId: next.id, challengeTitle: next.title }
      });
    }
  };

  const handleOpenAIChatForChallenge = (challenge: Challenge) => {
    setSelectedChallenge(challenge);
    setActiveView("ai_center");
    setActiveAITab("chat");
  };

  return (
    <div className="min-h-screen cyber-grid-bg text-slate-100 font-sans selection:bg-emerald-500/30 selection:text-emerald-200 relative overflow-x-hidden">
      {/* Dynamic Ambient Background Glow */}
      <div className="fixed inset-0 cyber-radial-overlay pointer-events-none z-0"></div>

      {/* System Announcement Banner if active */}
      {systemConfig.announcementActive && systemConfig.announcementBanner && (
        <div className="bg-gradient-to-r from-red-950/90 via-slate-900 to-amber-950/90 border-b border-amber-500/40 px-4 py-1.5 text-xs text-amber-300 flex items-center justify-between gap-3 font-medium relative z-50 shadow-lg">
          <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
            <span className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-mono font-bold text-[10px] uppercase tracking-wider shrink-0 shadow-sm">
              Thông Báo Điều Hành
            </span>
            <span className="truncate text-slate-200">{systemConfig.announcementBanner}</span>
          </div>
        </div>
      )}

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#070c18]/90 backdrop-blur-xl border-b border-slate-800/80 shadow-xl relative">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-5 lg:px-6 h-14 flex items-center justify-between gap-2 sm:gap-3">
          {/* Zone 1: Compact Single-Line Brand */}
          <button
            type="button"
            onClick={() => handleSetActiveView("challenges")}
            className="flex items-center gap-2.5 group cursor-pointer shrink-0 focus:outline-none"
            title="CyberLab AI — Hệ Thống Phân Tích Hiện Trường & Tác Chiến An Toàn Thông Tin"
          >
            <div className="relative">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-lg blur opacity-25 group-hover:opacity-65 transition duration-300"></div>
              <div className="relative w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 flex items-center justify-center text-slate-950 shadow-md">
                <Shield className="w-4 h-4 text-slate-950 stroke-[2.4]" />
              </div>
            </div>
            <span className="hidden sm:inline font-display font-bold text-white text-base tracking-tight whitespace-nowrap">
              CyberLab AI
            </span>
          </button>

          {/* Zone 2: Primary Navigation (Full concise labels >=1360px, crisp Icon mode <1360px) */}
          <nav
            aria-label="Điều hướng chính"
            className="flex items-center gap-0.5 p-1 bg-slate-950/75 rounded-xl border border-slate-800/80 min-w-0 overflow-x-auto no-scrollbar"
          >
            <button
              id="nav-challenges"
              onClick={() => handleSetActiveView("challenges")}
              className={`h-8 px-2 min-[1360px]:px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                activeView === "challenges"
                  ? "bg-emerald-600 text-white shadow-sm shadow-emerald-950/60"
                  : "text-slate-400 hover:text-white hover:bg-slate-900"
              }`}
              title="30+ Thử Thách CTF (Phím tắt: 1)"
            >
              <Layers className="w-4 h-4 shrink-0" />
              <span className="hidden min-[1360px]:inline">Thử Thách</span>
              {!hasPermission("challenges:view") && <Lock className="w-3 h-3 text-amber-400 shrink-0" />}
            </button>

            <button
              id="nav-comparison"
              onClick={() => handleSetActiveView("comparison")}
              className={`h-8 px-2 min-[1360px]:px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                activeView === "comparison"
                  ? "bg-indigo-600 text-white shadow-sm shadow-indigo-950/60"
                  : "text-slate-400 hover:text-white hover:bg-slate-900"
              }`}
              title="So Sánh Thử Thách (Challenge Comparison)"
            >
              <GitCompareArrows className="w-4 h-4 shrink-0" />
              <span className="hidden min-[1360px]:inline">So Sánh</span>
            </button>

            <button
              id="nav-radar"
              onClick={() => handleSetActiveView("radar")}
              className={`h-8 px-2 min-[1360px]:px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                activeView === "radar"
                  ? "bg-cyan-600 text-white shadow-sm shadow-cyan-950/60"
                  : "text-slate-400 hover:text-white hover:bg-slate-900"
              }`}
              title="Radar Năng Lực Kỹ Năng (Phím tắt: 2)"
            >
              <Target className="w-4 h-4 shrink-0" />
              <span className="hidden min-[1360px]:inline">Radar</span>
              {!hasPermission("radar:view") && <Lock className="w-3 h-3 text-amber-400 shrink-0" />}
            </button>

            <button
              id="nav-killchain"
              onClick={() => handleSetActiveView("killchain")}
              className={`h-8 px-2 min-[1360px]:px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                activeView === "killchain"
                  ? "bg-rose-600 text-white shadow-sm shadow-rose-900/60"
                  : "text-slate-400 hover:text-white hover:bg-slate-900"
              }`}
              title="Kill-Chain Red/Blue (Phím tắt: 3)"
            >
              <Swords className="w-4 h-4 shrink-0" />
              <span className="hidden min-[1360px]:inline">Kill-Chain</span>
              {!hasPermission("killchain:view") && <Lock className="w-3 h-3 text-amber-400 shrink-0" />}
            </button>

            <button
              id="nav-ai"
              onClick={() => handleSetActiveView("ai_center")}
              className={`h-8 px-2 min-[1360px]:px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                activeView === "ai_center"
                  ? "bg-purple-600 text-white shadow-sm shadow-purple-900/60"
                  : "text-slate-400 hover:text-white hover:bg-slate-900"
              }`}
              title="Trung Tâm Trợ Lý AI & Vision (Phím tắt: 4)"
            >
              <Bot className="w-4 h-4 shrink-0" />
              <span className="hidden min-[1360px]:inline">AI & Vision</span>
              {(!hasPermission("ai:use_assistant") || !isOnline) && <Lock className="w-3 h-3 text-amber-400 shrink-0" />}
            </button>

            <button
              id="nav-tools"
              onClick={() => handleSetActiveView("tools")}
              className={`h-8 px-2 min-[1360px]:px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                activeView === "tools"
                  ? "bg-blue-600 text-white shadow-sm shadow-blue-900/60"
                  : "text-slate-400 hover:text-white hover:bg-slate-900"
              }`}
              title="Công Cụ Tác Chiến SOC (Phím tắt: 5)"
            >
              <Terminal className="w-4 h-4 shrink-0" />
              <span className="hidden min-[1360px]:inline">Công Cụ</span>
              {(!hasPermission("tools:access") || !isOnline) && <Lock className="w-3 h-3 text-amber-400 shrink-0" />}
            </button>

            <button
              id="nav-defense"
              onClick={() => handleSetActiveView("defense")}
              className={`h-8 px-2 min-[1360px]:px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                activeView === "defense"
                  ? "bg-emerald-600 text-white shadow-sm shadow-emerald-950/60"
                  : "text-emerald-400 hover:text-white hover:bg-emerald-950/50"
              }`}
              title="Phòng Thủ Tối Cao — DEFCON 1 / PQC (Phím tắt: 6)"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span className="hidden min-[1360px]:inline">Phòng Thủ</span>
              {(!hasPermission("defense:access") || !isOnline) && <Lock className="w-3 h-3 text-amber-400 shrink-0" />}
            </button>

            <button
              id="nav-guide"
              onClick={() => openGuideSection("overview")}
              className={`h-8 px-2 min-[1360px]:px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                activeView === "guide"
                  ? "bg-teal-600 text-white shadow-sm shadow-teal-950/60"
                  : "text-slate-300 hover:text-white hover:bg-slate-900"
              }`}
              title="Kiến Trúc Công Nghệ & Sổ Tay Hướng Dẫn Chi Tiết (Phím tắt: 7)"
            >
              <BookOpen className="w-4 h-4 shrink-0 text-teal-400" />
              <span className="hidden min-[1360px]:inline">Hướng Dẫn</span>
            </button>

            {(isAdmin || hasPermission("admin:manage_users")) && (
              <button
                id="nav-admin"
                onClick={() => setIsAdminModalOpen(true)}
                className="h-8 px-2 min-[1360px]:px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 bg-red-950/40 text-red-300 hover:bg-red-900/60 hover:text-white border border-red-500/30"
                title="Quản Trị Hệ Thống & Cấp Quyền RBAC"
              >
                <Shield className="w-4 h-4 text-red-400 shrink-0" />
                <span className="hidden min-[1360px]:inline">RBAC</span>
              </button>
            )}
          </nav>

          {/* Zone 3: Compact Utility Icon Cluster & Account */}
          <div className="relative flex items-center gap-1.5 shrink-0">
            <div className="hidden md:block">
              <SessionTimeTracker solvedIds={solvedIds} allChallenges={allChallenges} />
            </div>

            {/* Unified Icon Toolbar */}
            <div className="flex items-center gap-0.5 p-1 rounded-xl bg-slate-950/75 border border-slate-800/80">
              <button
                id="header-scanner-quick-btn"
                onClick={() => {
                  handleSetActiveView("tools");
                  handleSetActiveToolTab("scanner");
                }}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                  activeView === "tools" && activeToolTab === "scanner"
                    ? "bg-rose-600 text-white shadow-sm"
                    : "text-rose-400 hover:text-white hover:bg-slate-800/90"
                }`}
                title="Real-time Threat Scanner (Quét mã độc thời gian thực)"
                aria-label="Real-time Threat Scanner"
              >
                <ShieldAlert className="w-4 h-4" />
              </button>

              <PWAInstallButton />

              <button
                id="toggle-fullscreen-btn"
                onClick={toggleFullscreen}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                  isFullscreen
                    ? "bg-cyan-600 text-white shadow-sm"
                    : "text-cyan-400 hover:text-white hover:bg-slate-800/90"
                }`}
                title={isFullscreen ? "Thoát chế độ Toàn màn hình (Phím F)" : "Bật chế độ Toàn màn hình (Phím F)"}
                aria-label={isFullscreen ? "Thoát Toàn màn hình" : "Toàn màn hình"}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>

              <button
                id="open-shortcuts-help-btn"
                onClick={() => setIsShortcutsModalOpen(true)}
                className="hidden sm:flex w-8 h-8 rounded-lg text-emerald-400 hover:text-white hover:bg-slate-800/90 items-center justify-center transition-colors cursor-pointer shrink-0"
                title="Bảng tra cứu phím tắt tác chiến (Phím ?)"
                aria-label="Phím tắt"
              >
                <Keyboard className="w-4 h-4" />
              </button>

              <button
                id="toggle-activity-sidebar-btn"
                onClick={toggleSidebar}
                className={`relative w-8 h-8 rounded-lg flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                  isSidebarOpen || isDocked
                    ? "bg-emerald-600/20 text-emerald-300 border border-emerald-500/40"
                    : "text-slate-300 hover:text-white hover:bg-slate-800/90"
                }`}
                title={isDocked ? "Nhật ký tác chiến (Đang neo) — Phím L" : "Mở Nhật Ký Tác Chiến — Phím L"}
                aria-label="Nhật ký tác chiến"
              >
                <Activity className="w-4 h-4 text-emerald-400" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-emerald-500 text-slate-950 text-[9px] font-bold tabular-nums flex items-center justify-center">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              <button
                id="toggle-toast-sound-btn"
                onClick={toggleSound}
                className={`hidden sm:flex w-8 h-8 rounded-lg items-center justify-center transition-colors cursor-pointer shrink-0 ${
                  soundEnabled
                    ? "text-emerald-400 hover:text-emerald-300 hover:bg-slate-800/90"
                    : "text-slate-500 hover:text-slate-300 hover:bg-slate-800/90"
                }`}
                title={soundEnabled ? "Âm thanh thông báo: Bật (Phím M)" : "Âm thanh thông báo: Tắt (Phím M)"}
                aria-label="Bật/tắt âm thanh thông báo"
              >
                {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>

              <button
                id="open-preferences-btn"
                onClick={() => setIsPreferencesModalOpen(true)}
                className="w-8 h-8 rounded-lg text-cyan-400 hover:text-white hover:bg-slate-800/90 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                title="Cấu hình cá nhân (Theme, Âm thanh, Bố cục)"
                aria-label="Cấu hình cá nhân"
              >
                <Sliders className="w-4 h-4" />
              </button>

              <button
                id="toast-test-menu-btn"
                onClick={() => setShowToastMenu(!showToastMenu)}
                className="relative w-8 h-8 rounded-lg text-amber-400 hover:text-white hover:bg-slate-800/90 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                title="Thử nghiệm Thông Báo Toast"
                aria-label="Thông báo Toast Demo"
              >
                <Bell className="w-4 h-4" />
                {toasts.length > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-slate-950 text-[9px] font-bold tabular-nums flex items-center justify-center">
                    {toasts.length}
                  </span>
                )}
              </button>
            </div>

            {/* Toast Demo Dropdown Menu */}
            {showToastMenu && (
              <div className="absolute right-0 top-full mt-2 w-72 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-3 z-50 text-xs space-y-2.5">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <Bell className="w-3.5 h-3.5 text-amber-400" />
                    Hệ Thống Toast CyberLab
                  </span>
                  <button
                    onClick={() => setShowToastMenu(false)}
                    className="text-slate-400 hover:text-white p-0.5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <p className="text-[11px] text-slate-400">
                  Kiểm tra trực tiếp 3 kịch bản thông báo toast:
                </p>

                <div className="space-y-1.5">
                  <button
                    id="test-toast-success-btn"
                    onClick={() => {
                      toast.success(
                        "Hoàn Thành Thử Thách!",
                        "Chúc mừng! Bạn đã giải thành công 'Nối lại tình xưa (VLAN ICMP)' (+100 PTS)"
                      );
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/20 flex items-center gap-2 transition-colors font-medium text-xs cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div>
                      <div className="font-bold text-white">Thành công: Hoàn thành bài</div>
                      <div className="text-[10px] text-slate-400">Âm thanh cao trào & celebration</div>
                    </div>
                  </button>

                  <button
                    id="test-toast-flag-btn"
                    onClick={() => {
                      toast.info(
                        "Đã Sao Chép Flag",
                        "CyberArena{VLAN_99_ICMP_Tunnel_Exfiltration_2026}"
                      );
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/20 flex items-center gap-2 transition-colors font-medium text-xs cursor-pointer"
                  >
                    <Key className="w-4 h-4 text-cyan-400 shrink-0" />
                    <div>
                      <div className="font-bold text-white">Thông tin: Sao chép Flag</div>
                      <div className="text-[10px] text-slate-400">Định dạng badge Flag cyan</div>
                    </div>
                  </button>

                  <button
                    id="test-toast-error-btn"
                    onClick={() => {
                      toast.error(
                        "Lỗi Hệ Thống (Socket Error)",
                        "Mất kết nối tới máy chủ phân tích C2. Mã lỗi: ERR_SOCKET_TIMEOUT"
                      );
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 flex items-center gap-2 transition-colors font-medium text-xs cursor-pointer"
                  >
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                    <div>
                      <div className="font-bold text-white">Lỗi: Lỗi hệ thống</div>
                      <div className="text-[10px] text-slate-400">Cảnh báo đỏ & âm tần số thấp</div>
                    </div>
                  </button>
                </div>

                {toasts.length > 0 && (
                  <div className="pt-2 border-t border-slate-800 flex justify-end">
                    <button
                      onClick={clearToasts}
                      className="text-[11px] text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                    >
                      Đóng tất cả ({toasts.length}) thông báo
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* User Profile & Authentication/Registration Button */}
            <UserProfileButton onOpenAdminModal={() => setIsAdminModalOpen(true)} />
          </div>
        </div>
      </header>

      {/* Main Content Area with Adaptive Sidebar Layout */}
      <main className={`${isFullscreen ? "max-w-none px-4 sm:px-6" : isDocked ? "max-w-[1680px] px-4 sm:px-6 lg:px-8" : "max-w-7xl px-4 sm:px-6 lg:px-8"} mx-auto py-6 transition-all duration-300`}>
        <div className={`grid grid-cols-1 ${isDocked ? "xl:grid-cols-12" : ""} gap-6 items-start`}>
          {/* Primary Operations Workspace */}
          <div className={`${isDocked ? "xl:col-span-8 2xl:col-span-9" : "w-full"} space-y-6 min-w-0`}>
            {/* Offline / PWA Status Indicator */}
            <OfflineIndicator
              isOnline={isOnline}
              cachedChallengeCount={cachedChallengeIds.length}
              onJumpToCachedChallenges={() => handleSetActiveView("challenges")}
            />

            {/* OMNIPRESENT MAXIMUM DEFENSE BANNER (DEFCON 1 IN ALL SITUATIONS) */}
            <div
              id="global-maximum-defense-bar"
              className="relative overflow-hidden rounded-xl border border-emerald-500/40 bg-gradient-to-r from-slate-950 via-[#06141d] to-[#041d18] p-3.5 sm:p-4 shadow-xl backdrop-blur-md"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 relative z-10">
                <div className="flex items-start sm:items-center gap-3">
                  <div className="relative p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 shrink-0 shadow-sm shadow-emerald-950">
                    <ShieldCheck className="w-5 h-5 text-emerald-400 animate-pulse" />
                    <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                    </span>
                  </div>

                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs sm:text-sm font-bold text-white tracking-wide flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-emerald-400" />
                        CẤP ĐỘ PHÒNG THỦ CAO NHẤT: DEFCON 1 ĐƯỢC THIẾT LẬP TRONG MỌI TÌNH HUỐNG
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        MAX SHIELD ENFORCED
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="flex items-center gap-1 text-cyan-300">
                        <Sparkles className="w-3 h-3" /> PQC Kháng Lượng Tử FIPS 203/204 (ML-KEM-1024)
                      </span>
                      <span className="text-slate-600 hidden sm:inline">•</span>
                      <span className="flex items-center gap-1 text-emerald-300">
                        <Zap className="w-3 h-3" /> eBPF Vi Phân Đoạn Kernel L4/L7
                      </span>
                      <span className="text-slate-600 hidden sm:inline">•</span>
                      <span className="flex items-center gap-1 text-purple-300">
                        <Shield className="w-3 h-3" /> Zero Trust NIST SP 800-207 (0-ms Gap)
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end md:self-auto">
                  <button
                    id="btn-re-arm-max-defense"
                    onClick={handleEnforceMaxDefense}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 border border-emerald-500/40 hover:border-emerald-400 flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
                    title="Xác thực & Tái Khởi Động Lá Chắn Phòng Thủ Tối Thượng"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Tái Lập Phòng Thủ</span>
                  </button>

                  <button
                    id="btn-open-defense-center"
                    onClick={() => setActiveView("defense")}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-emerald-950/60 active:scale-95"
                    title="Truy cập Trung Tâm Tác Chiến Phòng Thủ Tối Thượng"
                  >
                    <span>Trung Tâm Phòng Thủ</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Top Tactical Stat Banner */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="bg-[#0b111e]/90 backdrop-blur-md border border-slate-800/90 hover:border-emerald-500/40 rounded-xl p-4 flex items-center gap-3.5 shadow-xl transition-all group">
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0 group-hover:scale-105 transition-transform">
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 font-medium block">Điểm Tích Lũy</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-xl sm:text-2xl font-bold font-mono text-emerald-300 tracking-tight">{stats.earnedPoints}</span>
                    <span className="text-xs text-slate-500 font-mono">/ {stats.totalPoints} pts</span>
                  </div>
                </div>
              </div>

              <div
                onClick={() => setActiveView("radar")}
                className="bg-[#0b111e]/90 backdrop-blur-md border border-slate-800/90 hover:border-cyan-500/50 cursor-pointer transition-all rounded-xl p-4 flex items-center gap-3.5 shadow-xl group"
                title="Nhấn để xem biểu đồ Radar mức độ thành thạo"
              >
                <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 group-hover:text-cyan-300 group-hover:scale-105 shrink-0 transition-all">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 font-medium block">Tiến Độ & Năng Lực</span>
                    <Target className="w-3.5 h-3.5 text-cyan-400 opacity-70 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-xl sm:text-2xl font-bold font-mono text-blue-300 group-hover:text-cyan-300 transition-colors tracking-tight">{stats.solved}</span>
                    <span className="text-xs text-slate-500 font-mono">/ {stats.total} ({stats.percentage}%)</span>
                  </div>
                </div>
              </div>

              <div className="bg-[#0b111e]/90 backdrop-blur-md border border-slate-800/90 hover:border-rose-500/40 rounded-xl p-4 flex items-center gap-3.5 shadow-xl transition-all group">
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 shrink-0 group-hover:scale-105 transition-transform">
                  <Swords className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 font-medium block">Red Team Flags</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-xl sm:text-2xl font-bold font-mono text-rose-300 tracking-tight">{stats.redTeamSolved}</span>
                    <span className="text-xs text-slate-500 font-mono">/ {stats.redTeamCount} Cờ Tấn Công</span>
                  </div>
                </div>
              </div>

              <div className="bg-[#0b111e]/90 backdrop-blur-md border border-slate-800/90 hover:border-purple-500/40 rounded-xl p-4 flex items-center gap-3.5 shadow-xl transition-all group">
                <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 shrink-0 group-hover:scale-105 transition-transform">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 font-medium block">Blue Team Defenses</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-xl sm:text-2xl font-bold font-mono text-purple-300 tracking-tight">{stats.blueTeamSolved}</span>
                    <span className="text-xs text-slate-500 font-mono">/ {stats.blueTeamCount} Cờ Phòng Thủ</span>
                  </div>
                </div>
              </div>
            </section>

        {/* View 1: 30+ Challenge Hub */}
        {activeView === "challenges" && !hasPermission("challenges:view") && (
          <AccessRestrictedCard
            requiredPermission="challenges:view"
            featureTitle="30+ Thử Thách An Ninh Mạng CTF"
            onOpenAdminRBAC={() => setIsAdminModalOpen(true)}
          />
        )}
        {activeView === "challenges" && hasPermission("challenges:view") && (
          <div className="space-y-5">
            {/* High-Tech Command & Operations Guide Showcase Strip */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch rounded-2xl border border-slate-800/90 bg-slate-900/75 overflow-hidden">
              <div className="lg:col-span-4 min-h-[170px]">
                <ResilientImage
                  src={VISUAL_ASSETS.heroSocCommandCenter.src}
                  alt={VISUAL_ASSETS.heroSocCommandCenter.alt}
                  caption={VISUAL_ASSETS.heroSocCommandCenter.title}
                  aspectClassName="h-full w-full aspect-video lg:aspect-auto"
                  className="border-0 lg:h-full"
                  scrim
                >
                  <div className="absolute bottom-2.5 left-3 right-3 text-[11px] font-mono text-emerald-300">
                    CyberLab SOC · 7 Phân Hệ Tác Chiến
                  </div>
                </ResilientImage>
              </div>
              <div className="lg:col-span-8 p-4 sm:p-5 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-400 font-medium">
                    <span>Kiến Trúc Công Nghệ Cao Cấp</span>
                    <span aria-hidden="true">·</span>
                    <span>PQC ML-KEM-1024</span>
                    <span aria-hidden="true">·</span>
                    <span>Pyodide WASM Sandbox</span>
                    <span aria-hidden="true">·</span>
                    <span>Gemini Threat Engine</span>
                  </div>
                  <h2 className="font-display text-base sm:text-lg font-bold text-white leading-snug">
                    Hệ Thống Điều Tra Số, Quét Mã Độc & Tác Chiến An Toàn Thông Tin Toàn Diện
                  </h2>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Khám phá đầy đủ thông số kỹ thuật, kiểm tra kết nối hạ tầng thời gian thực, xem hình ảnh sơ đồ kiến trúc và tra cứu quy trình vận hành chuẩn (SOP) chi tiết cho từng công cụ.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={() => openGuideSection("manual", "chapter-challenges")}
                    className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Hướng Dẫn Sử Dụng Chi Tiết</span>
                  </button>
                  <button
                    onClick={() => openGuideSection("architecture")}
                    className="px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Kiến Trúc & Kiểm Định Crypto</span>
                  </button>
                  <button
                    onClick={() => openGuideSection("reference")}
                    className="px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Layers className="w-3.5 h-3.5 text-purple-400" />
                    <span>Bảng Tham Số & RBAC</span>
                  </button>
                  <button
                    onClick={() => openGuideSection("checklist")}
                    className="px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Lộ Trình Thực Hành</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Real-time Threat & Risk Heatmap over time based on solved challenges */}
            <ThreatRiskHeatmap
              solvedIds={solvedIds}
              onSelectChallengeById={(id) => {
                const chal = allChallenges.find(c => c.id === id);
                if (chal) handleOpenChallenge(chal);
              }}
              defaultCollapsed={preferences.heatmapCollapsed}
            />

            {/* Visual Threat Timeline mapping solved challenges across the 7-stage Cyber Kill Chain */}
            <ThreatTimeline
              solvedIds={solvedIds}
              solveTimestamps={solveTimestamps}
              onSelectChallenge={handleOpenChallenge}
              isOnline={isOnline}
              cachedChallengeIds={cachedChallengeIds}
            />

            {/* Daily Tactical Missions (Randomized, Time-sensitive challenges, Daily Streaks, Reward Multipliers) */}
            <DailyTacticalMissions
              solvedIds={solvedIds}
              onSelectChallenge={handleOpenChallenge}
            />

            {/* Overall Challenge Progress Bar */}
            <OverallProgressBar
              solvedIds={solvedIds}
              allChallenges={allChallenges}
              onSelectUnsolvedOnly={() =>
                handleFilterChange({ status: filters.status === "unsolved" ? "all" : "unsolved" })
              }
              isUnsolvedOnlyActive={filters.status === "unsolved"}
              activeDifficultyFilter={filters.difficulty}
              onSelectDifficulty={(difficulty) => handleFilterChange({ difficulty })}
            />

            {/* Embedded Radar Quick Bar */}
            <div className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 shadow-md">
              <div className="flex items-center gap-2 text-xs">
                <Target className="w-4 h-4 text-cyan-400" />
                <span className="font-semibold text-white">Biểu Đồ Radar Năng Lực CTF:</span>
                <span className="text-slate-400 hidden sm:inline">Phân tích mức độ thành thạo theo 8 phân hệ chuyên môn</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  id="toggle-embedded-radar-btn"
                  onClick={() => setShowEmbeddedRadar(!showEmbeddedRadar)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors cursor-pointer"
                >
                  {showEmbeddedRadar ? "Thu Gọn Radar" : "Mở Rộng Radar"}
                </button>
                <button
                  id="view-full-radar-btn"
                  onClick={() => setActiveView("radar")}
                  className="px-3 py-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600 border border-cyan-500/30 hover:border-cyan-500 text-cyan-300 hover:text-white text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer"
                >
                  <span>Xem Chi Tiết</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Embedded Radar Chart */}
            {showEmbeddedRadar && (
              <CyberRadarStats
                solvedIds={solvedIds}
                onSelectCategoryFilter={(cat) => {
                  handleFilterChange({ category: cat });
                }}
              />
            )}

            {/* Advanced Multi-Criteria Filter Bar */}
            <ChallengeFilterBar
              filters={filters}
              onFilterChange={handleFilterChange}
              onResetFilters={handleResetFilters}
              allChallenges={allChallenges}
              solvedIds={solvedIds}
              categories={categories}
              onPickRandomChallenge={handlePickRandomChallenge}
            />

            {/* Filter Results Summary Header */}
            <div className="flex items-center justify-between text-xs text-slate-400 px-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-200">
                  Hiển thị <span className="text-emerald-400 font-mono font-bold">{filteredChallenges.length}</span> / {allChallenges.length} thử thách
                </span>
                {filteredChallenges.length < allChallenges.length && (
                  <span className="text-slate-500">
                    ({allChallenges.length - filteredChallenges.length} bài bị ẩn bởi bộ lọc)
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center gap-3">
                  <span className="text-slate-500">
                    Đã giải trong bộ lọc:{" "}
                    <span className="text-emerald-400 font-mono font-semibold">
                      {filteredChallenges.filter(c => solvedIds.includes(c.id)).length}
                    </span>
                  </span>
                  <span className="text-slate-700">|</span>
                  <span className="text-slate-500">
                    Tổng điểm trong bộ lọc:{" "}
                    <span className="text-amber-400 font-mono font-semibold">
                      {filteredChallenges.reduce((acc, c) => acc + c.points, 0)} pts
                    </span>
                  </span>
                </div>
                <button
                  id="quick-open-comparison-btn"
                  onClick={() => handleSetActiveView("comparison")}
                  className="px-2.5 py-1 rounded-lg bg-indigo-500/15 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Mở bảng đối chiếu 2 thử thách song song"
                >
                  <GitCompareArrows className="w-3.5 h-3.5" />
                  <span>So Sánh Thử Thách</span>
                </button>
              </div>
            </div>

            {/* Challenge Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredChallenges.map(challenge => {
                const isSolved = solvedIds.includes(challenge.id);
                const isCachedOffline = Boolean(cachedChallengesMap[challenge.id]);
                const isOfflineLocked = !isOnline && !isCachedOffline;
                const isShaking = shakingChallengeId === challenge.id;

                // Difficulty color coding
                const difficultyColors: Record<DifficultyLevel, { text: string; bg: string; border: string }> = {
                  "Cơ bản": { text: "text-emerald-400", bg: "bg-emerald-950/40", border: "border-emerald-500/30" },
                  "Trung bình": { text: "text-cyan-400", bg: "bg-cyan-950/40", border: "border-cyan-500/30" },
                  "Nâng cao": { text: "text-amber-400", bg: "bg-amber-950/40", border: "border-amber-500/30" },
                  "Chuyên gia": { text: "text-rose-400", bg: "bg-rose-950/40", border: "border-rose-500/30" }
                };
                const diffStyle = difficultyColors[challenge.difficulty] || difficultyColors["Trung bình"];

                return (
                  <div
                    key={challenge.id}
                    id={`challenge-card-${challenge.id}`}
                    onClick={e => {
                      if (isOfflineLocked && !(e.target as HTMLElement).closest("button")) {
                        handleOpenChallenge(challenge);
                      }
                    }}
                    className={`tactical-card rounded-xl p-5 flex flex-col justify-between relative group ${
                      isShaking
                        ? "animate-card-shake bg-[#11121c] border border-amber-500/80 ring-2 ring-amber-500/35 shadow-lg shadow-amber-950/30 opacity-100 cursor-not-allowed"
                        : isOfflineLocked
                        ? "bg-[#090d16]/75 border border-slate-800/70 opacity-75 cursor-not-allowed"
                        : isSolved
                        ? "bg-[#09131f]/90 border border-emerald-500/40 ring-1 ring-emerald-500/20 shadow-lg shadow-emerald-950/30"
                        : "bg-[#0c1220]/85 backdrop-blur-md border border-slate-800 hover:border-slate-700 shadow-xl"
                    }`}
                  >
                    <div>
                      {/* Card Top Metadata */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center flex-wrap gap-1.5">
                          <span className="font-mono text-xs font-bold text-slate-300 bg-slate-950/90 px-2 py-0.5 rounded border border-slate-800">
                            #{challenge.id}
                          </span>
                          <button
                            onClick={() => handleFilterChange({ category: challenge.category })}
                            className="text-[11px] px-2 py-0.5 rounded bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 border border-blue-500/25 font-medium transition-colors cursor-pointer"
                            title={`Lọc theo danh mục: ${challenge.category}`}
                          >
                            {challenge.category}
                          </button>
                          <button
                            onClick={() => handleFilterChange({ difficulty: challenge.difficulty })}
                            className={`text-[10px] px-1.5 py-0.5 rounded ${diffStyle.bg} ${diffStyle.text} border ${diffStyle.border} font-medium transition-colors cursor-pointer`}
                            title={`Lọc theo độ khó: ${challenge.difficulty}`}
                          >
                            {challenge.difficulty}
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-xs font-mono font-bold text-amber-400 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-500/25 shadow-sm tabular-nums">
                            {challenge.points} pts
                          </span>
                          {isSolved && (
                            <span
                              className="text-emerald-400 bg-emerald-950/60 p-1 rounded-full border border-emerald-500/40 shadow-sm"
                              title="Đã giải thành công"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Card Title & Description */}
                      <h3 className="font-display font-bold text-white text-base group-hover:text-emerald-300 transition-colors mb-2 leading-snug">
                        {challenge.title}
                      </h3>
                      <p
                        className={`text-xs line-clamp-3 mb-3.5 leading-relaxed transition-colors ${
                          isShaking && isOfflineLocked ? "text-amber-200 font-medium" : "text-slate-400"
                        }`}
                      >
                        {isOfflineLocked
                          ? "Mô tả chi tiết chưa được lưu trong bộ nhớ đệm ngoại tuyến. Hãy mở thử thách này khi có mạng để lưu đọc ngoại tuyến."
                          : challenge.description}
                      </p>

                      {!isOnline && (
                        <div className="mb-3 flex items-center gap-1.5 text-[11px] font-mono">
                          {isCachedOffline ? (
                            <span className="text-emerald-400 flex items-center gap-1">
                              <Database className="w-3 h-3" /> Đã lưu mô tả offline
                            </span>
                          ) : (
                            <span
                              className={`flex items-center gap-1.5 transition-all rounded-md ${
                                isShaking
                                  ? "px-2 py-1 bg-amber-500/20 border border-amber-500/60 text-amber-300 font-bold"
                                  : "text-amber-400"
                              }`}
                            >
                              <WifiOff className="w-3 h-3 shrink-0" />
                              <span>Chưa lưu đệm offline · Cần kết nối mạng</span>
                            </span>
                          )}
                        </div>
                      )}

                      {/* MITRE ATT&CK Tactic & Technique */}
                      {challenge.mitreTechnique && (
                        <div className="mb-3.5 space-y-1">
                          <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                            <span>MITRE ATT&CK:</span>
                            {challenge.mitreTechnique.tactic && (
                              <button
                                onClick={() => handleFilterChange({ mitreTactic: challenge.mitreTechnique!.tactic })}
                                className="text-purple-400 hover:text-purple-300 hover:underline transition-colors cursor-pointer font-medium"
                                title={`Lọc theo nhóm chiến thuật: ${challenge.mitreTechnique.tactic}`}
                              >
                                {challenge.mitreTechnique.tactic}
                              </button>
                            )}
                          </div>
                          <div
                            onClick={() => {
                              if (challenge.mitreTechnique?.tactic) {
                                handleFilterChange({ mitreTactic: challenge.mitreTechnique.tactic });
                              }
                            }}
                            className="text-[11px] font-mono text-purple-300 bg-purple-950/30 hover:bg-purple-950/60 p-2 rounded-lg border border-purple-500/25 truncate cursor-pointer transition-colors"
                            title={`Nhóm chiến thuật: ${challenge.mitreTechnique.tactic || "MITRE"} - Bấm để lọc`}
                          >
                            <span className="font-bold text-purple-400">{challenge.mitreTechnique.id}: </span>
                            <span>{challenge.mitreTechnique.name}</span>
                          </div>
                        </div>
                      )}

                      {/* Tags */}
                      {challenge.tags && challenge.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {challenge.tags.slice(0, 3).map((tag, idx) => (
                            <button
                              key={idx}
                              onClick={() => handleFilterChange({ searchTerm: tag })}
                              className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800/80 transition-colors cursor-pointer font-mono"
                              title={`Tìm kiếm tag: ${tag}`}
                            >
                              #{tag}
                            </button>
                          ))}
                          {challenge.tags.length > 3 && (
                            <span className="text-[10px] text-slate-600 self-center font-mono">
                              +{challenge.tags.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-3.5 border-t border-slate-800/80 flex items-center gap-2">
                      <button
                        id={`open-challenge-${challenge.id}`}
                        onClick={() => handleOpenChallenge(challenge)}
                        className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer ${
                          isShaking && isOfflineLocked
                            ? "bg-amber-950/60 border border-amber-500/70 text-amber-300"
                            : isOfflineLocked
                            ? "bg-slate-900 border border-slate-800 text-slate-400"
                            : "bg-emerald-600/20 hover:bg-emerald-600 border border-emerald-500/30 hover:border-emerald-500 text-emerald-300 hover:text-white"
                        }`}
                      >
                        {isOfflineLocked ? <Lock className="w-3.5 h-3.5 text-amber-400" /> : <BookOpen className="w-3.5 h-3.5" />}
                        <span>{isOfflineLocked ? "Cần Kết Nối Mạng" : isOnline ? "Phân Tích & Lời Giải" : "Xem Mô Tả Đã Lưu"}</span>
                      </button>

                      <button
                        onClick={() => handleOpenAIChatForChallenge(challenge)}
                        disabled={!isOnline}
                        className="p-2 rounded-lg bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-purple-400 hover:text-purple-300 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        title={isOnline ? "Hỏi AI phân tích bài này" : "AI Copilot tạm khóa khi ngoại tuyến"}
                      >
                        <Sparkles className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredChallenges.length === 0 && (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center text-slate-400 space-y-4">
                <FileSearch className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-base font-semibold text-white">Không tìm thấy thử thách phù hợp với bộ lọc hiện tại</p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Bạn đang áp dụng bộ lọc nâng cao. Hãy thử điều chỉnh độ khó, nhóm chiến thuật MITRE, khoảng điểm hoặc bấm nút bên dưới để xóa toàn bộ bộ lọc.
                </p>
                <div className="pt-2 flex items-center justify-center gap-3">
                  <button
                    onClick={handleResetFilters}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    Đặt Lại Toàn Bộ Bộ Lọc
                  </button>
                  <RandomChallengePicker
                    allChallenges={allChallenges}
                    solvedIds={solvedIds}
                    selectedCategory={filters.category}
                    onPickChallenge={handlePickRandomChallenge}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* View 2: Dedicated Radar Analytics */}
        {activeView === "radar" && !hasPermission("radar:view") && (
          <AccessRestrictedCard
            requiredPermission="radar:view"
            featureTitle="Radar Năng Lực & Thành Thạo Kỹ Năng SOC"
            onGoBack={() => handleSetActiveView("challenges")}
            onOpenAdminRBAC={() => setIsAdminModalOpen(true)}
          />
        )}
        {activeView === "radar" && hasPermission("radar:view") && (
          <div className="space-y-6">
            <CyberRadarStats
              solvedIds={solvedIds}
              onSelectCategoryFilter={(cat) => {
                handleFilterChange({ category: cat });
                setActiveView("challenges");
              }}
            />

            {/* Quick Drilldown to Challenges by Category */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-cyan-400" />
                  <h3 className="font-bold text-white text-base">Luyện Tập Nâng Cao Theo Phân Hệ</h3>
                </div>
                <span className="text-xs text-slate-400">Chọn danh mục để chuyển thẳng tới danh sách bài tập</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {categories.filter(c => c.name !== "Tất cả").map(cat => {
                  const catChallenges = allChallenges.filter(c => c.category === cat.name);
                  const solvedInCat = catChallenges.filter(c => solvedIds.includes(c.id)).length;
                  const catPercent = catChallenges.length > 0 ? Math.round((solvedInCat / catChallenges.length) * 100) : 0;
                  return (
                    <button
                      key={cat.name}
                      onClick={() => {
                        handleFilterChange({ category: cat.name });
                        setActiveView("challenges");
                      }}
                      className="bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-cyan-500/50 p-3.5 rounded-xl text-left transition-all group space-y-2 flex flex-col justify-between"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-200 group-hover:text-white text-sm">{cat.name}</span>
                        <span className="text-xs font-mono font-bold text-cyan-400">{catPercent}%</span>
                      </div>
                      <div className="text-xs text-slate-400 flex items-center justify-between">
                        <span>{solvedInCat} / {cat.count} thử thách</span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all" />
                      </div>
                      <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-cyan-400 rounded-full transition-all"
                          style={{ width: `${catPercent}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* View 2: Kill-Chain Matrix */}
        {activeView === "killchain" && !hasPermission("killchain:view") && (
          <AccessRestrictedCard
            requiredPermission="killchain:view"
            featureTitle="Ma Trận Chiến Thuật Kill-Chain Red/Blue Team"
            onGoBack={() => handleSetActiveView("challenges")}
            onOpenAdminRBAC={() => setIsAdminModalOpen(true)}
          />
        )}
        {activeView === "killchain" && hasPermission("killchain:view") && (
          <KillChainMatrixView
            onSelectChallenge={handleOpenChallenge}
            solvedIds={solvedIds}
          />
        )}

        {/* View 3: AI Center & Threat Intelligence Hub */}
        {activeView === "ai_center" && !isOnline && (
          <OfflineToolGateCard
            featureTitle="Trung Tâm Trợ Lý AI & Gemini Vision"
            cachedCount={cachedChallengeIds.length}
            onGoToChallenges={() => handleSetActiveView("challenges")}
            onGoToKillChain={() => handleSetActiveView("killchain")}
            onGoToGuide={() => openGuideSection("overview")}
          />
        )}
        {activeView === "ai_center" && isOnline && !hasPermission("ai:use_assistant") && (
          <AccessRestrictedCard
            requiredPermission="ai:use_assistant"
            featureTitle="Trung Tâm Trợ Lý AI & Gemini Vision"
            onGoBack={() => handleSetActiveView("challenges")}
            onOpenAdminRBAC={() => setIsAdminModalOpen(true)}
          />
        )}
        {activeView === "ai_center" && isOnline && hasPermission("ai:use_assistant") && (
          <div className="space-y-6">
            {/* AI Center Sub-tabs Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-2 bg-slate-900/90 border border-slate-800 rounded-xl shadow-lg">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  id="ai-subtab-malware"
                  onClick={() => setActiveAITab("malware")}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                    activeAITab === "malware"
                      ? "bg-rose-600 text-white shadow-lg shadow-rose-900/50 border border-rose-400/30"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`}
                >
                  <Flame className="w-4 h-4 text-amber-300" />
                  <span>AI Malware Analysis</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 uppercase font-mono">
                    Mới
                  </span>
                </button>

                <button
                  id="ai-subtab-vision"
                  onClick={() => setActiveAITab("vision")}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                    activeAITab === "vision"
                      ? "bg-purple-600 text-white shadow-lg shadow-purple-900/50 border border-purple-400/30"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`}
                >
                  <Eye className="w-4 h-4 text-purple-300" />
                  <span>AI Vision & Bóc Tách Bảng Đề</span>
                </button>

                <button
                  id="ai-subtab-chat"
                  onClick={() => setActiveAITab("chat")}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                    activeAITab === "chat"
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-900/50 border border-blue-400/30"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`}
                >
                  <Bot className="w-4 h-4 text-cyan-300" />
                  <span>AI Cyber Copilot Chat</span>
                  {selectedChallenge && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-300 font-mono">
                      Bài #{selectedChallenge.id}
                    </span>
                  )}
                </button>

                <button
                  id="ai-subtab-training"
                  onClick={() => setActiveAITab("training")}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                    activeAITab === "training"
                      ? "bg-emerald-600 text-white shadow-lg shadow-emerald-900/50 border border-emerald-400/30"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`}
                >
                  <Brain className="w-4 h-4 text-emerald-300" />
                  <span>Huấn Luyện Trợ Lý AI</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase font-mono">
                    Log ML
                  </span>
                </button>
              </div>

              <div className="hidden md:flex items-center gap-3 text-xs text-slate-400 pr-2 font-mono">
                <button
                  onClick={() => setQuickGuideChapterId("chapter-ai")}
                  className="text-emerald-300 hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Hướng Dẫn Chuyên Sâu AI</span>
                </button>
                <span className="text-slate-700">|</span>
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Gemini Threat Engine</span>
                </span>
              </div>
            </div>

            {/* AI Engine Visual Architecture Brief */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch rounded-xl border border-slate-800 bg-slate-900/70 overflow-hidden">
              <div className="lg:col-span-4 min-h-[160px]">
                <ResilientImage
                  src={VISUAL_ASSETS.guideAiThreatEngine.src}
                  alt={VISUAL_ASSETS.guideAiThreatEngine.alt}
                  caption={VISUAL_ASSETS.guideAiThreatEngine.title}
                  aspectClassName="h-full w-full aspect-[4/3] lg:aspect-auto"
                  className="border-0 lg:h-full"
                />
              </div>
              <div className="lg:col-span-8 p-4 sm:p-5 flex flex-col justify-center space-y-2">
                <div className="text-xs font-mono text-purple-300">
                  Phân Tích Mã Độc Đa Tầng · Bóc Tách Hình Ảnh OCR · Cyber Copilot · Huấn Luyện Log Bất Thường
                </div>
                <h3 className="font-display text-base font-bold text-white">
                  Kiến Trúc Phân Tích Mối Đe Dọa Đa Phương Thức
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Tự động giải mã các lớp obfuscation trong PowerShell/Python/Hex, nhận diện văn bản từ ảnh chụp Wireshark hoặc màn hình terminal, huấn luyện AI phân loại log giả lập cho Real-time Threat Scanner, đồng thời sinh quy tắc phát hiện chuẩn Sigma, YARA và truy vấn SIEM.
                </p>
              </div>
            </div>

            {/* Sub-view Content */}
            {activeAITab === "malware" && <AIMalwareAnalyzer />}

            {activeAITab === "vision" && (
              <AIImageAnalyzer onSelectChallenge={handleOpenChallenge} />
            )}

            {activeAITab === "chat" && (
              <AIChatAssistant currentChallenge={selectedChallenge} />
            )}

            {activeAITab === "training" && (
              <AILogTrainingStudio
                onNavigateToScanner={() => {
                  handleSetActiveView("tools");
                  handleSetActiveToolTab("scanner");
                }}
              />
            )}
          </div>
        )}

        {/* View 4: Cyber Tools Studio */}
        {activeView === "tools" && !isOnline && (
          <OfflineToolGateCard
            featureTitle="Bộ Công Cụ Tác Chiến Thực Chiến SOC (Scanner, Sandbox, EVTX, Decoder)"
            cachedCount={cachedChallengeIds.length}
            onGoToChallenges={() => handleSetActiveView("challenges")}
            onGoToKillChain={() => handleSetActiveView("killchain")}
            onGoToGuide={() => openGuideSection("overview")}
          />
        )}
        {activeView === "tools" && isOnline && !hasPermission("tools:access") && (
          <AccessRestrictedCard
            requiredPermission="tools:access"
            featureTitle="Bộ Công Cụ Tác Chiến Thực Chiến SOC"
            onGoBack={() => handleSetActiveView("challenges")}
            onOpenAdminRBAC={() => setIsAdminModalOpen(true)}
          />
        )}
        {activeView === "tools" && isOnline && hasPermission("tools:access") && (
          <div className="space-y-6">
            {/* Tool Tabs Selector — Single-line fit with icon fallback on narrower screens */}
            <div className="flex items-center justify-between gap-2 p-1.5 bg-slate-900/90 border border-slate-800 rounded-xl overflow-x-auto no-scrollbar">
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => handleSetActiveToolTab("all")}
                  className={`h-8 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeToolTab === "all"
                      ? "bg-blue-600 text-white shadow-sm shadow-blue-900/30"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`}
                  title="Hiển thị Tất Cả 7 Công Cụ Tác Chiến SOC"
                >
                  <Cpu className="w-4 h-4 shrink-0" />
                  <span className="hidden xl:inline">Tất Cả</span>
                </button>

                <button
                  id="tool-tab-scanner"
                  onClick={() => handleSetActiveToolTab("scanner")}
                  className={`h-8 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeToolTab === "scanner"
                      ? "bg-rose-600 text-white shadow-sm shadow-rose-900/30"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`}
                  title="Real-time Threat Scanner (Quét mã độc thời gian thực)"
                >
                  <ShieldAlert className={`w-4 h-4 shrink-0 ${activeToolTab === "scanner" ? "text-white" : "text-rose-400"}`} />
                  <span className="hidden xl:inline">Scanner</span>
                </button>

                <button
                  id="tool-tab-hostmonitor"
                  onClick={() => handleSetActiveToolTab("hostmonitor")}
                  className={`h-8 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeToolTab === "hostmonitor"
                      ? "bg-cyan-600 text-white shadow-sm shadow-cyan-900/30"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`}
                  title="Giám Sát Cổng Máy Tính & Truy Cập Bất Thường (Kernel Ports, Dò Mật Mã, Mã Hóa Dữ Liệu)"
                >
                  <Radar className={`w-4 h-4 shrink-0 ${activeToolTab === "hostmonitor" ? "text-white" : "text-cyan-400"}`} />
                  <span className="hidden xl:inline">Cổng & Host</span>
                </button>

                <button
                  onClick={() => handleSetActiveToolTab("sandbox")}
                  className={`h-8 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeToolTab === "sandbox"
                      ? "bg-purple-600 text-white shadow-sm shadow-purple-900/30"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`}
                  title="Exploit Sandbox (Pyodide & JS)"
                >
                  <Code2 className={`w-4 h-4 shrink-0 ${activeToolTab === "sandbox" ? "text-white" : "text-purple-400"}`} />
                  <span className="hidden xl:inline">Sandbox</span>
                </button>

                <button
                  onClick={() => handleSetActiveToolTab("playbook")}
                  className={`h-8 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeToolTab === "playbook"
                      ? "bg-indigo-600 text-white shadow-sm shadow-indigo-900/30"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`}
                  title="Playbook Builder (MITRE IR)"
                >
                  <Layers className={`w-4 h-4 shrink-0 ${activeToolTab === "playbook" ? "text-white" : "text-indigo-400"}`} />
                  <span className="hidden xl:inline">Playbook</span>
                </button>

                <button
                  onClick={() => handleSetActiveToolTab("decoder")}
                  className={`h-8 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeToolTab === "decoder"
                      ? "bg-emerald-600 text-white shadow-sm shadow-emerald-900/30"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`}
                  title="Decoder Studio (Giải mã đa cấp Crypto & Flag)"
                >
                  <Terminal className="w-4 h-4 shrink-0" />
                  <span className="hidden xl:inline">Decoder</span>
                </button>

                <button
                  onClick={() => handleSetActiveToolTab("evtx")}
                  className={`h-8 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeToolTab === "evtx"
                      ? "bg-blue-600 text-white shadow-sm shadow-blue-900/30"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`}
                  title="EVTX & Sysmon Hunter"
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  <span className="hidden xl:inline">EVTX</span>
                </button>

                <button
                  onClick={() => handleSetActiveToolTab("cccd")}
                  className={`h-8 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeToolTab === "cccd"
                      ? "bg-amber-600 text-white shadow-sm shadow-amber-900/30"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`}
                  title="OSINT CCCD & Căn Cước"
                >
                  <CreditCard className="w-4 h-4 shrink-0" />
                  <span className="hidden xl:inline">CCCD</span>
                </button>

                <button
                  onClick={() => handleSetActiveToolTab("terminal")}
                  className={`h-8 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeToolTab === "terminal"
                      ? "bg-emerald-600 text-white shadow-sm shadow-emerald-900/30"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`}
                  title="Terminal SIFT & Kali"
                >
                  <Activity className="w-4 h-4 shrink-0" />
                  <span className="hidden xl:inline">Terminal</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => setQuickGuideChapterId(getToolChapterId(activeToolTab))}
                  className="h-8 px-2.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/40 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0"
                  title="Xem hướng dẫn sử dụng chi tiết cho công cụ đang mở"
                  aria-label="Hướng dẫn công cụ"
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span className="hidden 2xl:inline">Hướng Dẫn</span>
                </button>
                <button
                  onClick={() => {
                    setDownloadModalTool(activeToolTab === "scanner" || activeToolTab === "hostmonitor" ? "all" : activeToolTab);
                    setIsDownloadModalOpen(true);
                  }}
                  className="h-8 px-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer whitespace-nowrap shrink-0"
                  title="Mở Trung Tâm Tải Về Trọn Bộ Công Cụ & Script Offline"
                  aria-label="Tải bộ công cụ offline"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span className="hidden 2xl:inline">Tải Offline</span>
                </button>
              </div>
            </div>

            {/* Render selected tools or all */}
            {(activeToolTab === "all" || activeToolTab === "scanner") && (
              <RealtimeThreatScanner
                onSelectChallenge={handleOpenChallenge}
                onNavigateToTraining={() => {
                  handleSetActiveView("ai_center");
                  setActiveAITab("training");
                }}
              />
            )}
            {(activeToolTab === "all" || activeToolTab === "hostmonitor") && (
              <HostPortAccessMonitor />
            )}
            {(activeToolTab === "all" || activeToolTab === "sandbox") && (
              <ExploitSandbox
                initialChallengeId={selectedChallenge?.id}
                onSelectChallenge={handleOpenChallenge}
              />
            )}
            {(activeToolTab === "all" || activeToolTab === "playbook") && <PlaybookBuilder />}
            {(activeToolTab === "all" || activeToolTab === "decoder") && <DecoderStudio />}
            {(activeToolTab === "all" || activeToolTab === "evtx") && <EVTXLogHunter />}
            {(activeToolTab === "all" || activeToolTab === "cccd") && <CCCDInspector />}
            {(activeToolTab === "all" || activeToolTab === "terminal") && <TerminalSimulator />}
          </div>
        )}

        {/* View 5: Autonomous Defense Center & Quantum Zero Trust */}
        {activeView === "defense" && !isOnline && (
          <OfflineToolGateCard
            featureTitle="Trung Tâm Phòng Thủ Tối Thượng (DEFCON 1 / PQC)"
            cachedCount={cachedChallengeIds.length}
            onGoToChallenges={() => handleSetActiveView("challenges")}
            onGoToKillChain={() => handleSetActiveView("killchain")}
            onGoToGuide={() => openGuideSection("overview")}
          />
        )}
        {activeView === "defense" && isOnline && !hasPermission("defense:access") && (
          <AccessRestrictedCard
            requiredPermission="defense:access"
            featureTitle="Trung Tâm Phòng Thủ Tối Thượng (DEFCON 1 / PQC)"
            onGoBack={() => handleSetActiveView("challenges")}
            onOpenAdminRBAC={() => setIsAdminModalOpen(true)}
          />
        )}
        {activeView === "defense" && isOnline && hasPermission("defense:access") && (
          <AutonomousDefenseCenter onOpenGuide={() => setQuickGuideChapterId("chapter-defense")} />
        )}

        {/* View 6: High-Tech System Architecture & Comprehensive User Guide */}
        {activeView === "guide" && (
          <SystemArchitectureAndGuideView
            initialSection={guideInitialSection}
            initialChapterId={guideInitialChapterId}
            onNavigate={(view: GuideTargetView, tool?: GuideTargetTool) => {
              handleSetActiveView(view);
              if (tool) {
                handleSetActiveToolTab(tool);
              }
            }}
          />
        )}

        {/* View 7: Side-by-Side Challenge Comparison */}
        {activeView === "comparison" && (
          <ChallengeComparisonView
            allChallenges={allChallenges}
            solvedIds={solvedIds}
            onOpenChallenge={handleOpenChallenge}
          />
        )}
      </div>

      {/* Docked Sidebar (Persistent Real-Time Stream on XL screens) */}
      {isDocked && (
        <aside className="hidden xl:block xl:col-span-4 2xl:col-span-3 sticky top-20 space-y-4">
          {/* Real-time Top 5 Leaderboard right adjacent to sidebar */}
          <RealtimeLeaderboard
            onSelectChallenge={(id) => {
              const chal = allChallenges.find(c => c.id === id);
              if (chal) handleOpenChallenge(chal);
            }}
          />

          <ActivitySidebar
            isDockedView={true}
            solvedIds={solvedIds}
            solveTimestamps={solveTimestamps}
            onSelectChallengeById={(id) => {
              const chal = allChallenges.find(c => c.id === id);
              if (chal) handleOpenChallenge(chal);
            }}
            onOpenToolTab={(tab) => {
              handleSetActiveView("tools");
              handleSetActiveToolTab(tab);
            }}
          />
        </aside>
      )}
        </div>
      </main>

      {/* Fullscreen Activity Drawer (When not docked, or mobile/tablet) */}
      {isSidebarOpen && !isDocked && (
        <div className="fixed inset-0 z-50 flex">
          {/* Drawer Panel (Fullscreen) */}
          <aside className="relative z-50 w-full h-full shadow-2xl animate-in fade-in duration-200 overflow-y-auto p-3 sm:p-5 space-y-4 bg-[#080d19]">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Activity className="w-4 h-4 text-emerald-400" />
                <span>Bảng Xếp Hạng & Nhật Ký Tác Chiến (Toàn Màn Hình)</span>
              </div>
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                aria-label="Đóng Nhật ký tác chiến"
              >
                <X className="w-4 h-4" />
                <span>Đóng</span>
              </button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-5">
                <RealtimeLeaderboard
                  onSelectChallenge={(id) => {
                    const chal = allChallenges.find(c => c.id === id);
                    if (chal) {
                      handleOpenChallenge(chal);
                      setIsSidebarOpen(false);
                    }
                  }}
                />
              </div>
              <div className="lg:col-span-7">
                <ActivitySidebar
                  isDockedView={false}
                  solvedIds={solvedIds}
                  solveTimestamps={solveTimestamps}
                  onSelectChallengeById={(id) => {
                    const chal = allChallenges.find(c => c.id === id);
                    if (chal) {
                      handleOpenChallenge(chal);
                      setIsSidebarOpen(false);
                    }
                  }}
                  onOpenToolTab={(tab) => {
                    handleSetActiveView("tools");
                    handleSetActiveToolTab(tab);
                    setIsSidebarOpen(false);
                  }}
                />
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Floating Quick Tab when closed and not docked */}
      {!isDocked && !isSidebarOpen && (
        <button
          id="floating-activity-log-btn"
          onClick={toggleSidebar}
          className="fixed right-0 top-1/2 -translate-y-1/2 z-30 bg-slate-900/95 hover:bg-slate-800 border-l border-t border-b border-emerald-500/40 text-emerald-400 px-2 py-3 rounded-l-xl shadow-2xl flex flex-col items-center gap-2 transition-all hover:-translate-x-1 cursor-pointer group backdrop-blur"
          title="Mở nhanh Nhật Ký Tác Chiến (Activity Log)"
        >
          <div className="relative">
            <Activity className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
            {isLive && (
              <span className="absolute -top-1 -right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            )}
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider [writing-mode:vertical-rl] rotate-180 text-slate-300 group-hover:text-emerald-300">
            Activity Log
          </span>
          {unreadCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-bold flex items-center justify-center">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>
      )}

      {/* Challenge Detail Modal */}
      <ChallengeDetailModal
        challenge={selectedChallenge}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setIsRandomSelected(false);
        }}
        isSolved={selectedChallenge ? solvedIds.includes(selectedChallenge.id) : false}
        onSolve={handleSolveChallenge}
        onOpenAIChat={handleOpenAIChatForChallenge}
        isRandomlySelected={isRandomSelected}
        onNextRandom={handleNextRandomChallenge}
        isOnline={isOnline}
      />

      {/* Cyber Tools Download Hub Modal */}
      <ToolDownloadModal
        isOpen={isDownloadModalOpen}
        onClose={() => setIsDownloadModalOpen(false)}
        initialTool={downloadModalTool}
      />

      {/* Global Keyboard Shortcuts Help Modal */}
      <KeyboardShortcutsModal
        isOpen={isShortcutsModalOpen}
        onClose={() => setIsShortcutsModalOpen(false)}
      />

      {/* Admin System Configuration & RBAC Management Modal */}
      <AdminManagementModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
      />

      {/* User Preferences & Theme Customizer Modal */}
      <PreferencesModal
        isOpen={isPreferencesModalOpen}
        onClose={() => setIsPreferencesModalOpen(false)}
      />

      {/* Contextual Deep SOP Quick-Guide Modal */}
      <QuickChapterGuideModal
        isOpen={quickGuideChapterId !== null}
        chapterId={quickGuideChapterId}
        onClose={() => setQuickGuideChapterId(null)}
        onOpenFullManual={(chapterId) => openGuideSection("manual", chapterId)}
      />
    </div>
  );
}

export function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <PreferencesProvider>
          <ActivityLogProvider>
            <CyberArenaDashboard />
            <ToastContainer />
          </ActivityLogProvider>
        </PreferencesProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
