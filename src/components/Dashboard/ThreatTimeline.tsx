import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  GitCommitHorizontal,
  Clock,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  CheckCircle2,
  ArrowRight,
  Compass,
  Shield,
  Swords,
  Lock,
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  X
} from "lucide-react";
import { Challenge } from "../../types/cyber";
import { allChallenges } from "../../data/challengesData";
import { killChainMatrix } from "../../data/killChainData";

export type KillChainStageKey =
  | "reconnaissance"
  | "weaponization"
  | "delivery"
  | "exploitation"
  | "installation"
  | "command_control"
  | "actions_objectives";

interface KillChainStageMeta {
  order: number;
  key: KillChainStageKey;
  shortName: string;
  vietnameseName: string;
  mitreRange: string;
  accentText: string;
  accentDot: string;
  accentBorder: string;
  description: string;
}

export const CYBER_KILL_CHAIN_STAGES: KillChainStageMeta[] = [
  {
    order: 1,
    key: "reconnaissance",
    shortName: "Reconnaissance",
    vietnameseName: "Trinh sát",
    mitreRange: "TA0043 / TA0007",
    accentText: "text-sky-400",
    accentDot: "bg-sky-400",
    accentBorder: "border-sky-500/40",
    description: "Thu thập OSINT, danh tính mục tiêu và lập bản đồ bề mặt tấn công."
  },
  {
    order: 2,
    key: "weaponization",
    shortName: "Weaponization",
    vietnameseName: "Vũ khí hóa",
    mitreRange: "TA0042 / TA0002",
    accentText: "text-indigo-400",
    accentDot: "bg-indigo-400",
    accentBorder: "border-indigo-500/40",
    description: "Chuẩn bị payload, macro độc hại, kỹ thuật che giấu và hạ tầng bẫy."
  },
  {
    order: 3,
    key: "delivery",
    shortName: "Delivery",
    vietnameseName: "Phát tán",
    mitreRange: "TA0001",
    accentText: "text-amber-400",
    accentDot: "bg-amber-400",
    accentBorder: "border-amber-500/40",
    description: "Phát tán vector xâm nhập ban đầu qua Phishing, USB hoặc Brute-force."
  },
  {
    order: 4,
    key: "exploitation",
    shortName: "Exploitation",
    vietnameseName: "Khai thác",
    mitreRange: "TA0004 / TA0006",
    accentText: "text-orange-400",
    accentDot: "bg-orange-400",
    accentBorder: "border-orange-500/40",
    description: "Khai thác lỗ hổng Web/RCE, leo thang đặc quyền và đánh cắp thông tin xác thực."
  },
  {
    order: 5,
    key: "installation",
    shortName: "Installation",
    vietnameseName: "Cài đặt & Duy trì",
    mitreRange: "TA0003 / TA0005",
    accentText: "text-rose-400",
    accentDot: "bg-rose-400",
    accentBorder: "border-rose-500/40",
    description: "Thiết lập bền vững (Persistence), tiêm tiến trình và xóa dấu vết phòng thủ."
  },
  {
    order: 6,
    key: "command_control",
    shortName: "Command & Control",
    vietnameseName: "Điều khiển C2",
    mitreRange: "TA0011",
    accentText: "text-purple-400",
    accentDot: "bg-purple-400",
    accentBorder: "border-purple-500/40",
    description: "Duy trì kênh C2 bí mật qua DNS/ICMP/HTTPS hoặc Webhook ra ngoài."
  },
  {
    order: 7,
    key: "actions_objectives",
    shortName: "Actions on Objectives",
    vietnameseName: "Mục tiêu cuối",
    mitreRange: "TA0009 / TA0010 / TA0040",
    accentText: "text-emerald-400",
    accentDot: "bg-emerald-400",
    accentBorder: "border-emerald-500/40",
    description: "Thu thập, rút cạn dữ liệu (Exfiltration), mã hóa Ransomware & phân tích Root Cause."
  }
];

/**
 * Maps any challenge into one of the 7 Lockheed Martin Cyber Kill Chain stages
 * using KillChainMatrix step links, MITRE ATT&CK tactic, and challenge category.
 */
export function mapChallengeToKillChainStage(challenge: Challenge): KillChainStageMeta {
  // Check explicit Kill-Chain Matrix steps first
  const matrixMatch = killChainMatrix.find(
    step => step.redChallengeId === challenge.id || step.blueChallengeId === challenge.id
  );
  if (matrixMatch) {
    if (matrixMatch.stepNumber === 1) return CYBER_KILL_CHAIN_STAGES[2]; // Delivery / Initial Access
    if (matrixMatch.stepNumber === 2 || matrixMatch.stepNumber === 3) return CYBER_KILL_CHAIN_STAGES[3]; // Exploitation (IDOR / SQLi)
    if (matrixMatch.stepNumber === 4) return CYBER_KILL_CHAIN_STAGES[5]; // Command & Control
    if (matrixMatch.stepNumber === 5) return CYBER_KILL_CHAIN_STAGES[4]; // Installation / Defense Evasion
    if (matrixMatch.stepNumber === 6 || matrixMatch.stepNumber === 7) return CYBER_KILL_CHAIN_STAGES[6]; // Actions on Objectives
  }

  const tactic = (challenge.mitreTechnique?.tactic || "").toLowerCase();

  if (tactic.includes("reconnaissance") || tactic.includes("discovery")) {
    return CYBER_KILL_CHAIN_STAGES[0];
  }
  if (tactic.includes("resource development") || tactic.includes("execution")) {
    return CYBER_KILL_CHAIN_STAGES[1];
  }
  if (tactic.includes("initial access")) {
    return CYBER_KILL_CHAIN_STAGES[2];
  }
  if (tactic.includes("privilege escalation") || tactic.includes("credential access") || tactic.includes("lateral movement")) {
    return CYBER_KILL_CHAIN_STAGES[3];
  }
  if (tactic.includes("persistence") || tactic.includes("defense evasion")) {
    return CYBER_KILL_CHAIN_STAGES[4];
  }
  if (tactic.includes("command and control")) {
    return CYBER_KILL_CHAIN_STAGES[5];
  }
  if (tactic.includes("collection") || tactic.includes("exfiltration") || tactic.includes("impact")) {
    return CYBER_KILL_CHAIN_STAGES[6];
  }

  // Category fallback
  if (challenge.category === "OSINT") return CYBER_KILL_CHAIN_STAGES[0];
  if (challenge.category === "Backlink" || challenge.category === "WarmUp") return CYBER_KILL_CHAIN_STAGES[1];
  if (challenge.category === "Web Exploit" || challenge.category === "Red Team") return CYBER_KILL_CHAIN_STAGES[3];
  if (challenge.category === "Mã độc") return CYBER_KILL_CHAIN_STAGES[4];
  return CYBER_KILL_CHAIN_STAGES[6];
}

function formatTimelineTimestamp(ts: number): string {
  try {
    return new Date(ts).toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return "--:--";
  }
}

interface ThreatTimelineProps {
  solvedIds: number[];
  solveTimestamps: Record<number, number>;
  onSelectChallenge: (challenge: Challenge) => void;
  isOnline?: boolean;
  cachedChallengeIds?: number[];
  defaultCollapsed?: boolean;
  className?: string;
}

export const ThreatTimeline: React.FC<ThreatTimelineProps> = ({
  solvedIds,
  solveTimestamps,
  onSelectChallenge,
  isOnline = true,
  cachedChallengeIds,
  defaultCollapsed = false,
  className = ""
}) => {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(defaultCollapsed);
  const [selectedStage, setSelectedStage] = useState<KillChainStageKey | "ALL">("ALL");
  const [sortOrder, setSortOrder] = useState<"chronological" | "newest">("chronological");

  // Threat Replay simulation state
  const [replayIndex, setReplayIndex] = useState<number | null>(null);
  const [isReplaying, setIsReplaying] = useState<boolean>(false);
  const [replaySpeed, setReplaySpeed] = useState<1 | 2>(1);
  const eventRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const [shakingChallengeId, setShakingChallengeId] = useState<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
    };
  }, []);

  const triggerLockedShake = (challengeId: number) => {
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

  // Full chronological sequence of all solved challenges (used for numbering and Threat Replay)
  const chronologicalEvents = useMemo(() => {
    const solvedChallenges = allChallenges.filter(c => solvedIds.includes(c.id));
    const events = solvedChallenges.map((challenge, idx) => {
      const stage = mapChallengeToKillChainStage(challenge);
      const fallbackTs = Date.now() - (solvedChallenges.length - idx) * 1000 * 60 * 12;
      const timestamp = solveTimestamps[challenge.id] || fallbackTs;
      const matrixStep = killChainMatrix.find(
        s => s.redChallengeId === challenge.id || s.blueChallengeId === challenge.id
      );

      let side: "Red" | "Blue" | "SOC" = "SOC";
      if (matrixStep) {
        side = matrixStep.redChallengeId === challenge.id ? "Red" : "Blue";
      } else if (challenge.category === "Red Team" || challenge.category === "Web Exploit") {
        side = "Red";
      } else if (challenge.category === "Blue Team" || challenge.category === "Forensic" || challenge.category === "HSCD") {
        side = "Blue";
      }

      return {
        challenge,
        stage,
        timestamp,
        side
      };
    });

    events.sort((a, b) => a.timestamp - b.timestamp || a.challenge.id - b.challenge.id);
    return events.map((ev, idx) => ({
      ...ev,
      sequenceIndex: idx + 1
    }));
  }, [solvedIds, solveTimestamps]);

  // Clamp replayIndex if solvedIds shrinks
  useEffect(() => {
    if (replayIndex !== null && chronologicalEvents.length === 0) {
      setReplayIndex(null);
      setIsReplaying(false);
    } else if (replayIndex !== null && replayIndex >= chronologicalEvents.length) {
      setReplayIndex(chronologicalEvents.length - 1);
      setIsReplaying(false);
    }
  }, [chronologicalEvents.length, replayIndex]);

  // Replay timer progression
  useEffect(() => {
    if (!isReplaying || replayIndex === null) return;
    if (replayIndex >= chronologicalEvents.length - 1) {
      setIsReplaying(false);
      return;
    }

    const stepDelay = replaySpeed === 2 ? 750 : 1350;
    const timer = window.setTimeout(() => {
      setReplayIndex(prev => {
        if (prev === null) return null;
        return Math.min(prev + 1, chronologicalEvents.length - 1);
      });
    }, stepDelay);

    return () => window.clearTimeout(timer);
  }, [isReplaying, replayIndex, replaySpeed, chronologicalEvents.length]);

  // Gently scroll active replayed event into view during playback
  useEffect(() => {
    if (!isReplaying || replayIndex === null) return;
    const activeEv = chronologicalEvents[replayIndex];
    if (!activeEv) return;
    const el = eventRefs.current[activeEv.challenge.id];
    if (el) {
      const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "nearest" });
    }
  }, [isReplaying, replayIndex, chronologicalEvents]);

  const isReplayMode = replayIndex !== null && chronologicalEvents.length > 0;
  const activeReplayEvent = isReplayMode ? chronologicalEvents[replayIndex] : null;
  const replayedEventsSlice = useMemo(() => {
    if (!isReplayMode || replayIndex === null) return chronologicalEvents;
    return chronologicalEvents.slice(0, replayIndex + 1);
  }, [isReplayMode, replayIndex, chronologicalEvents]);

  const replayedPointsTotal = useMemo(
    () => replayedEventsSlice.reduce((sum, ev) => sum + ev.challenge.points, 0),
    [replayedEventsSlice]
  );

  const stageSummary = useMemo(() => {
    return CYBER_KILL_CHAIN_STAGES.map(stage => {
      const stageChallenges = allChallenges.filter(c => mapChallengeToKillChainStage(c).key === stage.key);
      const solvedInStage = stageChallenges.filter(c => solvedIds.includes(c.id));
      const replayedInStage = replayedEventsSlice.filter(ev => ev.stage.key === stage.key);
      return {
        stage,
        total: stageChallenges.length,
        solved: solvedInStage.length,
        replayedCount: replayedInStage.length,
        nextUnsolved: stageChallenges.find(c => !solvedIds.includes(c.id)) || null
      };
    });
  }, [solvedIds, replayedEventsSlice]);

  const timelineEvents = useMemo(() => {
    const filtered =
      selectedStage === "ALL" || isReplayMode
        ? chronologicalEvents
        : chronologicalEvents.filter(ev => ev.stage.key === selectedStage);

    return sortOrder === "newest" && !isReplayMode ? [...filtered].reverse() : filtered;
  }, [chronologicalEvents, selectedStage, sortOrder, isReplayMode]);

  const handleToggleThreatReplay = () => {
    if (chronologicalEvents.length === 0) return;

    if (isCollapsed) setIsCollapsed(false);
    if (selectedStage !== "ALL") setSelectedStage("ALL");
    if (sortOrder !== "chronological") setSortOrder("chronological");

    if (!isReplayMode) {
      setReplayIndex(0);
      setIsReplaying(true);
    } else if (isReplaying) {
      setIsReplaying(false);
    } else if (replayIndex !== null && replayIndex >= chronologicalEvents.length - 1) {
      setReplayIndex(0);
      setIsReplaying(true);
    } else {
      setIsReplaying(true);
    }
  };

  const handleStopReplay = () => {
    setIsReplaying(false);
    setReplayIndex(null);
  };

  const completedStagesCount = stageSummary.filter(s => s.solved > 0).length;
  const replayedStagesCount = stageSummary.filter(s => s.replayedCount > 0).length;
  const recommendedNextStage =
    stageSummary.find(s => s.solved === 0 && s.nextUnsolved) ||
    stageSummary.find(s => s.nextUnsolved);

  return (
    <section
      id="dashboard-threat-timeline"
      className={`rounded-2xl border border-slate-800 bg-[#070d18] overflow-hidden ${className}`}
    >
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-900/75 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shrink-0">
            <GitCommitHorizontal className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-sm sm:text-base font-bold text-white tracking-tight">
                Threat Timeline — Dòng Thời Gian Cyber Kill Chain
              </h2>
              <span className="text-xs font-mono text-cyan-300 tabular-nums">
                {completedStagesCount}/7 giai đoạn · {solvedIds.length} sự kiện đã giải
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Ánh xạ trình tự thời gian các thử thách đã hoàn thành qua 7 giai đoạn chuỗi tiêu diệt mạng (Cyber Kill Chain)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end md:self-auto flex-wrap justify-end">
          {/* Threat Replay Button */}
          <button
            id="threat-replay-btn"
            type="button"
            onClick={handleToggleThreatReplay}
            disabled={chronologicalEvents.length === 0}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-40 disabled:cursor-not-allowed ${
              isReplaying
                ? "bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold shadow-sm"
                : isReplayMode
                ? "bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold shadow-sm"
                : "bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold shadow-sm"
            }`}
            title={
              chronologicalEvents.length === 0
                ? "Giải ít nhất 1 thử thách để kích hoạt Threat Replay"
                : isReplaying
                ? "Tạm dừng mô phỏng Threat Replay"
                : isReplayMode && replayIndex === chronologicalEvents.length - 1
                ? "Phát lại chuỗi tấn công & phòng thủ từ đầu"
                : "Mô phỏng trực quan trình tự các thử thách đã giải qua Cyber Kill Chain"
            }
          >
            {isReplaying ? (
              <Pause className="w-3.5 h-3.5 fill-current" />
            ) : isReplayMode && replayIndex === chronologicalEvents.length - 1 ? (
              <RotateCcw className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current" />
            )}
            <span>
              {isReplaying
                ? "Tạm Dừng Replay"
                : isReplayMode && replayIndex === chronologicalEvents.length - 1
                ? "Phát Lại Replay"
                : isReplayMode
                ? "Tiếp Tục Replay"
                : "Threat Replay"}
            </span>
          </button>

          <button
            id="threat-timeline-sort-btn"
            onClick={() => setSortOrder(prev => (prev === "chronological" ? "newest" : "chronological"))}
            disabled={isReplayMode}
            className="px-2.5 py-1.5 rounded-lg border border-slate-800 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
            title="Đổi thứ tự dòng thời gian"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-cyan-400" />
            <span>{sortOrder === "chronological" ? "Trình tự từ đầu" : "Mới nhất trước"}</span>
          </button>

          <button
            id="threat-timeline-collapse-btn"
            onClick={() => setIsCollapsed(prev => !prev)}
            className="p-1.5 rounded-lg border border-slate-800 bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title={isCollapsed ? "Mở rộng Threat Timeline" : "Thu gọn Threat Timeline"}
            aria-label={isCollapsed ? "Mở rộng Threat Timeline" : "Thu gọn Threat Timeline"}
          >
            {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {!isCollapsed && (
        <div className="p-4 sm:p-5 space-y-5">
          {/* Active Threat Replay Playback Strip */}
          {isReplayMode && activeReplayEvent && replayIndex !== null && (
            <div
              id="threat-replay-banner"
              className="rounded-xl border border-cyan-500/40 bg-slate-900/95 p-3 sm:p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="font-bold text-cyan-300 tabular-nums">
                    THREAT REPLAY · BƯỚC {(replayIndex + 1).toString().padStart(2, "0")}/
                    {chronologicalEvents.length.toString().padStart(2, "0")}
                  </span>
                  <span className="text-slate-500">·</span>
                  <span className={`font-semibold ${activeReplayEvent.stage.accentText}`}>
                    P{activeReplayEvent.stage.order} {activeReplayEvent.stage.shortName}
                  </span>
                  <span className="text-slate-500">·</span>
                  <span className="text-slate-300 tabular-nums">
                    {replayedStagesCount}/7 giai đoạn
                  </span>
                  <span className="text-slate-500">·</span>
                  <span className="text-amber-400 font-bold tabular-nums">
                    +{replayedPointsTotal} pts
                  </span>
                </div>
                <p className="text-xs text-slate-200 truncate">
                  <span className="text-slate-400">{formatTimelineTimestamp(activeReplayEvent.timestamp)} — </span>
                  <span className="font-semibold text-white">
                    Bài #{activeReplayEvent.challenge.id}: {activeReplayEvent.challenge.title}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 self-end lg:self-auto">
                <button
                  id="replay-prev-btn"
                  type="button"
                  onClick={() => {
                    setIsReplaying(false);
                    setReplayIndex(prev => (prev !== null ? Math.max(0, prev - 1) : 0));
                  }}
                  disabled={replayIndex <= 0}
                  className="w-8 h-8 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-35"
                  title="Bước trước"
                  aria-label="Bước trước"
                >
                  <SkipBack className="w-3.5 h-3.5" />
                </button>

                <button
                  id="replay-play-pause-btn"
                  type="button"
                  onClick={handleToggleThreatReplay}
                  className="h-8 px-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  title={isReplaying ? "Tạm dừng" : "Tiếp tục"}
                >
                  {isReplaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                  <span>{isReplaying ? "Tạm Dừng" : "Phát"}</span>
                </button>

                <button
                  id="replay-next-btn"
                  type="button"
                  onClick={() => {
                    setIsReplaying(false);
                    setReplayIndex(prev =>
                      prev !== null ? Math.min(chronologicalEvents.length - 1, prev + 1) : 0
                    );
                  }}
                  disabled={replayIndex >= chronologicalEvents.length - 1}
                  className="w-8 h-8 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-35"
                  title="Bước tiếp theo"
                  aria-label="Bước tiếp theo"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                </button>

                <button
                  id="replay-speed-btn"
                  type="button"
                  onClick={() => setReplaySpeed(prev => (prev === 1 ? 2 : 1))}
                  className="h-8 px-2 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-xs font-mono font-bold text-cyan-300 transition-colors cursor-pointer tabular-nums whitespace-nowrap shrink-0"
                  title="Đổi tốc độ mô phỏng (1x / 2x)"
                >
                  {replaySpeed}x
                </button>

                <button
                  id="replay-stop-btn"
                  type="button"
                  onClick={handleStopReplay}
                  className="w-8 h-8 rounded-lg border border-slate-700 bg-slate-950 hover:bg-rose-950/60 hover:border-rose-500/40 text-slate-400 hover:text-rose-300 flex items-center justify-center transition-colors cursor-pointer"
                  title="Thoát chế độ Threat Replay"
                  aria-label="Thoát Threat Replay"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* 7-Stage Cyber Kill Chain Progress Track */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-medium text-slate-300">
                {isReplayMode
                  ? "Mô Phỏng Tiến Trình Qua 7 Giai Đoạn Cyber Kill Chain"
                  : "Tiến Độ 7 Giai Đoạn Cyber Kill Chain (Nhấn để lọc dòng thời gian)"}
              </span>
              {selectedStage !== "ALL" && !isReplayMode && (
                <button
                  onClick={() => setSelectedStage("ALL")}
                  className="text-xs text-cyan-400 hover:text-cyan-300 underline cursor-pointer whitespace-nowrap shrink-0"
                >
                  Hiển thị tất cả giai đoạn
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
              {stageSummary.map(({ stage, total, solved, replayedCount }) => {
                const isSelected = selectedStage === stage.key && !isReplayMode;
                const isActiveReplayStage = isReplayMode && activeReplayEvent?.stage.key === stage.key;
                const displaySolved = isReplayMode ? replayedCount : solved;
                const hasProgress = displaySolved > 0;
                const pct = total > 0 ? Math.round((displaySolved / total) * 100) : 0;

                return (
                  <button
                    key={stage.key}
                    id={`timeline-stage-${stage.key}`}
                    onClick={() => {
                      if (isReplayMode) return;
                      setSelectedStage(prev => (prev === stage.key ? "ALL" : stage.key));
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between gap-1.5 ${
                      isReplayMode ? "cursor-default" : "cursor-pointer"
                    } ${
                      isActiveReplayStage
                        ? `bg-slate-900 ${stage.accentBorder} ring-2 ring-cyan-400/70 shadow-lg shadow-cyan-950/50 scale-[1.02]`
                        : isSelected
                        ? `bg-slate-900 ${stage.accentBorder} ring-1 ring-cyan-500/30`
                        : hasProgress
                        ? "bg-slate-900/75 border-slate-700 hover:border-slate-600"
                        : isReplayMode
                        ? "bg-slate-950/50 border-slate-800/60 opacity-40"
                        : "bg-slate-950/70 border-slate-800/80 hover:border-slate-700 opacity-75"
                    }`}
                    title={`${stage.shortName} (${stage.vietnameseName}): ${stage.description}`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className={`font-mono text-[11px] font-bold tabular-nums ${hasProgress || isActiveReplayStage ? stage.accentText : "text-slate-500"}`}>
                        P{stage.order}
                      </span>
                      <span className="font-mono text-[11px] text-slate-300 tabular-nums">
                        {displaySolved}/{total}
                      </span>
                    </div>

                    <div>
                      <div className="text-xs font-semibold text-white truncate">{stage.vietnameseName}</div>
                      <div className="text-[10px] font-mono text-slate-400 truncate">{stage.shortName}</div>
                    </div>

                    <div className="w-full h-1 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${hasProgress ? stage.accentDot : "bg-slate-700"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chronological Sequence Stream */}
          {timelineEvents.length === 0 ? (
            <div className="p-6 rounded-xl border border-slate-800 bg-slate-950 text-center space-y-2">
              <p className="text-xs text-slate-300 font-medium">
                Chưa có sự kiện nào được ghi nhận ở giai đoạn Kill Chain đang chọn.
              </p>
              {selectedStage !== "ALL" && (
                <button
                  onClick={() => setSelectedStage("ALL")}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-cyan-300 font-semibold cursor-pointer whitespace-nowrap shrink-0"
                >
                  Xem Toàn Bộ Dòng Thời Gian
                </button>
              )}
            </div>
          ) : (
            <div className="relative pl-5 sm:pl-6 space-y-3">
              {/* Vertical rail */}
              <div
                aria-hidden="true"
                className="absolute left-2 sm:left-2.5 top-2 bottom-2 w-px bg-slate-800"
              />

              {timelineEvents.map(({ challenge, stage, timestamp, side, sequenceIndex }) => {
                const isCached = !cachedChallengeIds || cachedChallengeIds.includes(challenge.id);
                const offlineLocked = !isOnline && !isCached;
                const isShaking = offlineLocked && shakingChallengeId === challenge.id;
                const zeroIdx = sequenceIndex - 1;
                const isCurrentReplayItem = isReplayMode && replayIndex === zeroIdx;
                const isAlreadyReplayed = !isReplayMode || (replayIndex !== null && zeroIdx <= replayIndex);

                const handleTimelineCardClick = () => {
                  if (offlineLocked) {
                    triggerLockedShake(challenge.id);
                  }
                  onSelectChallenge(challenge);
                };

                return (
                  <div
                    key={challenge.id}
                    ref={el => {
                      eventRefs.current[challenge.id] = el;
                    }}
                    className={`relative group transition-opacity duration-300 ${
                      isAlreadyReplayed ? "opacity-100" : "opacity-35"
                    }`}
                  >
                    {/* Timeline Node Dot */}
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[18px] sm:-left-[20px] top-3.5 w-3 h-3 rounded-full border-2 border-[#070d18] transition-transform duration-300 ${
                        isCurrentReplayItem
                          ? `${stage.accentDot} scale-125 ring-4 ring-cyan-400/30`
                          : isAlreadyReplayed
                          ? stage.accentDot
                          : "bg-slate-700"
                      }`}
                    />

                    <div
                      onClick={handleTimelineCardClick}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleTimelineCardClick();
                        }
                      }}
                      className={`rounded-xl border p-3 sm:p-3.5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                        isShaking
                          ? "animate-card-shake border-amber-500/80 bg-amber-950/20 ring-2 ring-amber-500/35 cursor-not-allowed"
                          : isCurrentReplayItem
                          ? "border-cyan-400/80 bg-slate-900 ring-1 ring-cyan-400/40 shadow-lg shadow-cyan-950/40 cursor-pointer"
                          : offlineLocked
                          ? "border-slate-800 bg-slate-900/60 hover:border-slate-700 cursor-not-allowed"
                          : "border-slate-800 bg-slate-900/70 hover:bg-slate-900 hover:border-slate-700 cursor-pointer"
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                          <span className="text-slate-400 tabular-nums font-bold">
                            #{sequenceIndex.toString().padStart(2, "0")}
                          </span>
                          <span className="text-slate-500 flex items-center gap-1 tabular-nums">
                            <Clock className="w-3 h-3" />
                            {formatTimelineTimestamp(timestamp)}
                          </span>
                          <span className={`font-semibold ${stage.accentText}`}>
                            P{stage.order} · {stage.shortName} ({stage.vietnameseName})
                          </span>
                          {challenge.mitreTechnique && (
                            <span className="text-purple-300">
                              {challenge.mitreTechnique.id}
                            </span>
                          )}
                          {isCurrentReplayItem && (
                            <span className="text-cyan-300 font-bold">
                              · ĐANG MÔ PHỎNG
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 min-w-0">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <h3 className="text-xs sm:text-sm font-semibold text-white group-hover:text-emerald-300 transition-colors truncate">
                            Bài #{challenge.id}: {challenge.title}
                          </h3>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            {side === "Red" ? (
                              <Swords className="w-3 h-3 text-rose-400" />
                            ) : (
                              <Shield className="w-3 h-3 text-cyan-400" />
                            )}
                            <span>{challenge.category}</span>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{challenge.difficulty}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-amber-400 tabular-nums">+{challenge.points} pts</span>
                          {offlineLocked && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span
                                className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 transition-colors ${
                                  isShaking
                                    ? "bg-amber-500/25 text-amber-200 font-bold border border-amber-500/50"
                                    : "text-amber-400"
                                }`}
                              >
                                <Lock className="w-3 h-3" /> Chưa lưu đệm offline
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div
                        className={`flex items-center gap-1.5 text-xs font-medium shrink-0 self-end sm:self-center whitespace-nowrap ${
                          isShaking ? "text-amber-300 font-bold" : "text-slate-400 group-hover:text-emerald-300"
                        }`}
                      >
                        <span>{offlineLocked ? "Yêu cầu mạng" : "Xem Chi Tiết"}</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Next Recommended Kill-Chain Progression */}
          {recommendedNextStage && recommendedNextStage.nextUnsolved && (
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                <Compass className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
                <div className="text-xs min-w-0">
                  <span className="text-slate-400">Bước Kill Chain kế tiếp được đề xuất: </span>
                  <span className={`font-semibold ${recommendedNextStage.stage.accentText}`}>
                    P{recommendedNextStage.stage.order} {recommendedNextStage.stage.shortName}
                  </span>
                  <span className="text-slate-300"> — </span>
                  <span className="text-white font-semibold">
                    Bài #{recommendedNextStage.nextUnsolved.id}: {recommendedNextStage.nextUnsolved.title}
                  </span>
                </div>
              </div>

              <button
                onClick={() => onSelectChallenge(recommendedNextStage.nextUnsolved!)}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-end sm:self-auto"
              >
                <span>Mở Mục Tiêu</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
