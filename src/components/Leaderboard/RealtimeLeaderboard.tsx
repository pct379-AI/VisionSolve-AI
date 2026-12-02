import React, { useState, useEffect, useMemo } from "react";
import {
  Trophy,
  Medal,
  Crown,
  Flame,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  Award,
  Lock,
  Zap,
  Globe,
  MapPin,
  RotateCcw
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { UserProfile } from "../../types/auth";

interface RealtimeLeaderboardProps {
  className?: string;
  onSelectChallenge?: (challengeId: number) => void;
  isCompactMode?: boolean;
}

// Simulated live battle event ticker for atmosphere
const LIVE_ARENA_EVENTS = [
  { user: "Lê Hoàng Long (Đà Nẵng)", text: "vừa bẻ khóa thành công 'SSH Brute-force' (+100 PTS)", time: "1 phút trước" },
  { user: "Trần Thị Mai (TP.HCM)", text: "vừa hoàn tất phân tích 'EVTX Sysmon Attack' (+150 PTS)", time: "4 phút trước" },
  { user: "Elena Vance (California, US)", text: "vừa giải mã 'Kyber PQC Lattice Key' (+200 PTS)", time: "7 phút trước" },
  { user: "Đại tá Nguyễn Văn An (Hà Nội)", text: "vừa thiết lập 'DEFCON 1 Emergency Lockdown'", time: "12 phút trước" }
];

export const RealtimeLeaderboard: React.FC<RealtimeLeaderboardProps> = ({
  className = ""
}) => {
  const { users, currentUser, hasPermission } = useAuth();
  const canViewLeaderboard = hasPermission("leaderboard:view");
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [eventIndex, setEventIndex] = useState<number>(0);

  // Geographical filter state (Country & State/Province)
  const [selectedCountry, setSelectedCountry] = useState<string>("ALL");
  const [selectedState, setSelectedState] = useState<string>("ALL");

  // Cycle live arena events every 6 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setEventIndex((prev) => (prev + 1) % LIVE_ARENA_EVENTS.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  // Derive distinct countries & states from registered specialists
  const countryOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const u of users) {
      const c = u.country || "Việt Nam";
      counts.set(c, (counts.get(c) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ name, count }));
  }, [users]);

  const stateOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const u of users) {
      const c = u.country || "Việt Nam";
      if (selectedCountry !== "ALL" && c !== selectedCountry) continue;
      const st = u.regionState || "Khác";
      counts.set(st, (counts.get(st) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ name, count }));
  }, [users, selectedCountry]);

  // Reset state filter if selected country no longer includes it
  const handleCountryChange = (nextCountry: string) => {
    setSelectedCountry(nextCountry);
    if (nextCountry === "ALL") {
      setSelectedState("ALL");
      return;
    }
    const validStates = new Set(
      users
        .filter((u) => (u.country || "Việt Nam") === nextCountry)
        .map((u) => u.regionState || "Khác")
    );
    if (selectedState !== "ALL" && !validStates.has(selectedState)) {
      setSelectedState("ALL");
    }
  };

  // One-click compare in current user's country or state/province
  const currentUserCountry = currentUser?.country || "Việt Nam";
  const currentUserState = currentUser?.regionState || "Hà Nội";
  const isComparingMyCountry =
    selectedCountry === currentUserCountry && selectedState === "ALL";
  const isComparingMyState =
    selectedCountry === currentUserCountry && selectedState === currentUserState;

  const handleFilterMyRegion = (scope: "country" | "state") => {
    if (scope === "state") {
      setSelectedCountry(currentUserCountry);
      setSelectedState(currentUserState);
    } else {
      setSelectedCountry(currentUserCountry);
      setSelectedState("ALL");
    }
  };

  const handleResetRegion = () => {
    setSelectedCountry("ALL");
    setSelectedState("ALL");
  };

  // Filter users by selected country/state and sort by points descending
  const filteredSortedUsers = useMemo<UserProfile[]>(() => {
    return users
      .filter((u) => {
        const c = u.country || "Việt Nam";
        const st = u.regionState || "Khác";
        if (selectedCountry !== "ALL" && c !== selectedCountry) return false;
        if (selectedState !== "ALL" && st !== selectedState) return false;
        return true;
      })
      .sort((a, b) => {
        if (b.points !== a.points) {
          return b.points - a.points;
        }
        return (b.solvedChallengeIds?.length || 0) - (a.solvedChallengeIds?.length || 0);
      });
  }, [users, selectedCountry, selectedState]);

  // Top 5 Leaders within selected region
  const top5 = useMemo(() => filteredSortedUsers.slice(0, 5), [filteredSortedUsers]);

  // Global & Regional rank for current user
  const globalRank = useMemo(() => {
    if (!currentUser) return null;
    const allSorted = [...users].sort((a, b) =>
      b.points !== a.points
        ? b.points - a.points
        : (b.solvedChallengeIds?.length || 0) - (a.solvedChallengeIds?.length || 0)
    );
    const idx = allSorted.findIndex((u) => u.id === currentUser.id);
    return idx !== -1 ? idx + 1 : null;
  }, [users, currentUser]);

  const regionalRank = useMemo(() => {
    if (!currentUser) return null;
    const index = filteredSortedUsers.findIndex((u) => u.id === currentUser.id);
    return index !== -1 ? index + 1 : null;
  }, [filteredSortedUsers, currentUser]);

  const currentUserInTop5 = regionalRank !== null && regionalRank <= 5;
  const isRegionFiltered = selectedCountry !== "ALL" || selectedState !== "ALL";

  const activeRegionLabel = useMemo(() => {
    if (selectedState !== "ALL" && selectedCountry !== "ALL") {
      return `${selectedState}, ${selectedCountry}`;
    }
    if (selectedState !== "ALL") return selectedState;
    if (selectedCountry !== "ALL") return selectedCountry;
    return "Toàn cầu";
  }, [selectedCountry, selectedState]);

  // Points to catch 5th place in current filtered leaderboard
  const pointsToTop5 = useMemo(() => {
    if (!currentUser || currentUserInTop5 || top5.length < 5) return 0;
    const fifthScore = top5[4].points;
    return Math.max(0, fifthScore - currentUser.points + 50);
  }, [currentUser, currentUserInTop5, top5]);

  if (!canViewLeaderboard) {
    return (
      <div
        id="realtime-leaderboard-widget-locked"
        className={`rounded-xl border border-amber-500/20 bg-[#090e1a]/95 backdrop-blur-md p-4 text-center space-y-2 ${className}`}
      >
        <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto shadow-inner">
          <Lock className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-xs font-bold text-white">Bảng Xếp Hạng Bị Khóa</h4>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Cần quyền <code className="text-amber-300 font-mono">leaderboard:view</code> từ Admin trong Ma Trận Quyền Hạn.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      id="realtime-leaderboard-widget"
      className={`rounded-xl border border-slate-800/90 bg-[#090e1a]/95 backdrop-blur-md shadow-xl transition-all duration-200 overflow-hidden ${className}`}
    >
      {/* Header */}
      <div className="p-3.5 sm:p-4 border-b border-slate-800/80 bg-gradient-to-r from-slate-900/90 via-[#0d1527]/80 to-slate-900/90 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-2 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-400 shrink-0 shadow-sm">
            <Trophy className="w-4 h-4 text-amber-400" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-xs sm:text-sm font-bold text-white tracking-wide truncate">
                Bảng Xếp Hạng Top 5
              </h3>
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                LIVE
              </span>
            </div>
            <p className="text-[10px] text-slate-400 truncate tabular-nums">
              {activeRegionLabel} • {filteredSortedUsers.length} chuyên gia SOC
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors cursor-pointer"
          title={isExpanded ? "Thu gọn bảng xếp hạng" : "Mở rộng bảng xếp hạng"}
        >
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Live Event Ticker */}
      <div className="px-3 py-1.5 bg-slate-950/70 border-b border-slate-800/60 flex items-center gap-2 text-[11px] text-slate-300 overflow-hidden">
        <Flame className="w-3.5 h-3.5 text-rose-400 shrink-0" />
        <div className="truncate flex-1">
          <span className="font-semibold text-emerald-400">
            {LIVE_ARENA_EVENTS[eventIndex].user}:
          </span>{" "}
          <span className="text-slate-300">{LIVE_ARENA_EVENTS[eventIndex].text}</span>
        </div>
        <span className="text-[10px] text-slate-500 shrink-0">
          {LIVE_ARENA_EVENTS[eventIndex].time}
        </span>
      </div>

      {isExpanded && (
        <div className="p-3 space-y-2.5">
          {/* Region Filter Bar (Country & State/Province) */}
          <div
            id="leaderboard-region-filter"
            className="p-2.5 rounded-lg border border-slate-800 bg-slate-950/70 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>Khu vực</span>
              </span>

              <div className="flex items-center gap-1 flex-wrap justify-end">
                <button
                  type="button"
                  onClick={handleResetRegion}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors cursor-pointer ${
                    !isRegionFiltered
                      ? "bg-cyan-600 text-white"
                      : "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
                  }`}
                >
                  Toàn cầu
                </button>
                {currentUser && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleFilterMyRegion("country")}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors cursor-pointer ${
                        isComparingMyCountry
                          ? "bg-cyan-600 text-white"
                          : "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
                      }`}
                      title={`So sánh thứ hạng trong quốc gia ${currentUserCountry}`}
                    >
                      {currentUserCountry}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFilterMyRegion("state")}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors cursor-pointer ${
                        isComparingMyState
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
                      }`}
                      title={`So sánh với chuyên gia tại ${currentUserState}`}
                    >
                      {currentUserState}
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <select
                id="leaderboard-country-select"
                aria-label="Lọc theo quốc gia"
                value={selectedCountry}
                onChange={(e) => handleCountryChange(e.target.value)}
                className="w-full px-2 py-1.5 rounded-md bg-slate-900 border border-slate-800 text-[11px] text-slate-200 focus:outline-none focus:border-cyan-500 cursor-pointer"
              >
                <option value="ALL">Tất cả quốc gia ({users.length})</option>
                {countryOptions.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name} ({c.count})
                  </option>
                ))}
              </select>

              <select
                id="leaderboard-state-select"
                aria-label="Lọc theo bang hoặc tỉnh thành"
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full px-2 py-1.5 rounded-md bg-slate-900 border border-slate-800 text-[11px] text-slate-200 focus:outline-none focus:border-cyan-500 cursor-pointer"
              >
                <option value="ALL">Tất cả bang / tỉnh</option>
                {stateOptions.map((s) => (
                  <option key={s.name} value={s.name}>
                    {s.name} ({s.count})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Top 5 list */}
          {top5.length === 0 ? (
            <div className="p-4 rounded-lg border border-slate-800 bg-slate-950/60 text-center space-y-2">
              <p className="text-xs text-slate-400">
                Chưa có chuyên gia nào được ghi nhận tại khu vực{" "}
                <strong className="text-slate-200">{activeRegionLabel}</strong>.
              </p>
              <button
                type="button"
                onClick={handleResetRegion}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-cyan-300 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Xem toàn cầu</span>
              </button>
            </div>
          ) : (
            <div className="space-y-1.5">
              {top5.map((user, idx) => {
                const rank = idx + 1;
                const isCurrentUser = currentUser?.id === user.id;
                const userLocation = user.regionState
                  ? `${user.regionState}, ${user.country || "Việt Nam"}`
                  : user.country || "Việt Nam";

                // Rank styling
                let rankBadge = (
                  <span className="w-5 h-5 rounded-full bg-slate-800 border border-slate-700 text-slate-400 text-[10px] font-mono font-bold flex items-center justify-center shrink-0 tabular-nums">
                    {rank}
                  </span>
                );

                let cardBorder = isCurrentUser
                  ? "border-emerald-500/50 bg-emerald-950/20 shadow-emerald-950/30"
                  : "border-slate-800/80 bg-slate-900/50 hover:bg-slate-900/80";

                if (rank === 1) {
                  rankBadge = (
                    <span className="w-5 h-5 rounded-full bg-amber-500/20 border border-amber-500/50 text-amber-300 text-[11px] font-bold flex items-center justify-center shrink-0 shadow-sm">
                      <Crown className="w-3 h-3 text-amber-400" />
                    </span>
                  );
                  if (!isCurrentUser) {
                    cardBorder = "border-amber-500/30 bg-amber-950/10 hover:border-amber-500/40";
                  }
                } else if (rank === 2) {
                  rankBadge = (
                    <span className="w-5 h-5 rounded-full bg-slate-300/20 border border-slate-400/40 text-slate-200 text-[11px] font-bold flex items-center justify-center shrink-0">
                      <Medal className="w-3 h-3 text-slate-300" />
                    </span>
                  );
                } else if (rank === 3) {
                  rankBadge = (
                    <span className="w-5 h-5 rounded-full bg-amber-700/20 border border-amber-700/40 text-amber-500 text-[11px] font-bold flex items-center justify-center shrink-0">
                      <Award className="w-3 h-3 text-amber-600" />
                    </span>
                  );
                }

                return (
                  <div
                    key={user.id}
                    className={`p-2 sm:p-2.5 rounded-lg border transition-all flex items-center justify-between gap-2.5 ${cardBorder}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {rankBadge}

                      {/* Avatar */}
                      <div className="relative shrink-0">
                        {user.avatar ? (
                          <img
                            src={user.avatar}
                            alt={user.fullName}
                            referrerPolicy="no-referrer"
                            className="w-7 h-7 rounded-full object-cover border border-slate-700"
                          />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 text-xs font-bold">
                            {user.fullName.charAt(0)}
                          </div>
                        )}
                        {user.status === "active" && (
                          <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 border border-slate-950" />
                        )}
                      </div>

                      {/* Info */}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-white truncate max-w-[115px] sm:max-w-[135px]">
                            {user.fullName}
                          </span>
                          {isCurrentUser && (
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-500 text-slate-950 uppercase tracking-wider shrink-0">
                              Bạn
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                          <span className="inline-flex items-center gap-0.5 truncate max-w-[115px] text-slate-400" title={userLocation}>
                            <MapPin className="w-2.5 h-2.5 text-cyan-400 shrink-0" />
                            <span className="truncate">{userLocation}</span>
                          </span>
                          <span>•</span>
                          <span className="text-cyan-400 font-mono tabular-nums shrink-0">
                            {user.solvedChallengeIds?.length || 0} cờ
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Points */}
                    <div className="text-right shrink-0">
                      <div className="text-xs sm:text-sm font-bold font-mono text-amber-400 tabular-nums">
                        {user.points.toLocaleString()}
                      </div>
                      <div className="text-[9px] font-mono text-slate-500 uppercase">
                        PTS
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Current User Status if NOT in Top 5 of selected region */}
          {currentUser && !currentUserInTop5 && regionalRank && (
            <div className="mt-2.5 p-2.5 rounded-lg border border-cyan-500/30 bg-cyan-950/20 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-[10px] font-mono font-bold flex items-center justify-center shrink-0 tabular-nums">
                  #{regionalRank}
                </span>
                <div className="min-w-0">
                  <span className="text-[11px] font-bold text-cyan-200 truncate block">
                    Hạng của bạn ({activeRegionLabel})
                  </span>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1 tabular-nums">
                    <TrendingUp className="w-3 h-3 text-emerald-400 shrink-0" />
                    Cần +{pointsToTop5} PTS để vào Top 5
                  </span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-xs font-bold font-mono text-cyan-300 tabular-nums">
                  {currentUser.points.toLocaleString()} PTS
                </div>
                <span className="text-[9px] text-slate-400 font-mono tabular-nums">
                  {currentUser.solvedChallengeIds?.length || 0} bài giải
                </span>
              </div>
            </div>
          )}

          {/* Notice if user is viewing a different region */}
          {currentUser && isRegionFiltered && regionalRank === null && (
            <div className="p-2.5 rounded-lg border border-slate-800 bg-slate-900/60 flex items-center justify-between gap-2 text-[11px]">
              <div className="min-w-0">
                <div className="text-slate-300 font-semibold truncate">
                  Bạn thuộc {currentUserState}, {currentUserCountry}
                  {globalRank ? ` (Toàn cầu #${globalRank})` : ""}
                </div>
                <div className="text-[10px] text-slate-400">
                  Đang xem bảng xếp hạng khu vực {activeRegionLabel}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleFilterMyRegion("country")}
                className="px-2.5 py-1 rounded bg-cyan-600/20 hover:bg-cyan-600/40 border border-cyan-500/40 text-cyan-300 text-[10px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                Khu vực của tôi
              </button>
            </div>
          )}

          {/* Tactical encouragement tip */}
          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
            <span className="flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-400" />
              Giải thêm 1 bài để bứt phá hạng!
            </span>
            <span className="text-slate-500 font-mono">
              {globalRank ? `Toàn cầu #${globalRank}` : "Tự động đồng bộ"}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
