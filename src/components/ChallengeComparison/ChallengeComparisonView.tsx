import React, { useMemo, useState } from "react";
import {
  GitCompareArrows,
  ArrowLeftRight,
  Shuffle,
  Shield,
  Target,
  Tag,
  Trophy,
  CheckCircle2,
  Circle,
  ExternalLink,
  Sparkles,
  FileCode2,
  Layers,
  AlertCircle
} from "lucide-react";
import { Challenge, DifficultyLevel } from "../../types/cyber";

interface ChallengeComparisonViewProps {
  allChallenges: Challenge[];
  solvedIds: number[];
  onOpenChallenge: (challenge: Challenge) => void;
  initialChallengeAId?: number;
  initialChallengeBId?: number;
}

const DIFFICULTY_RANK: Record<DifficultyLevel, number> = {
  "Cơ bản": 1,
  "Trung bình": 2,
  "Nâng cao": 3,
  "Chuyên gia": 4
};

const DIFFICULTY_STYLES: Record<
  DifficultyLevel,
  { text: string; bg: string; border: string; bar: string }
> = {
  "Cơ bản": {
    text: "text-emerald-300",
    bg: "bg-emerald-500/15",
    border: "border-emerald-500/40",
    bar: "bg-emerald-400"
  },
  "Trung bình": {
    text: "text-cyan-300",
    bg: "bg-cyan-500/15",
    border: "border-cyan-500/40",
    bar: "bg-cyan-400"
  },
  "Nâng cao": {
    text: "text-amber-300",
    bg: "bg-amber-500/15",
    border: "border-amber-500/40",
    bar: "bg-amber-400"
  },
  "Chuyên gia": {
    text: "text-rose-300",
    bg: "bg-rose-500/15",
    border: "border-rose-500/40",
    bar: "bg-rose-400"
  }
};

export const ChallengeComparisonView: React.FC<ChallengeComparisonViewProps> = ({
  allChallenges,
  solvedIds,
  onOpenChallenge,
  initialChallengeAId,
  initialChallengeBId
}) => {
  const solvedSet = useMemo(() => new Set(solvedIds), [solvedIds]);

  const defaultIds = useMemo(() => {
    const first =
      allChallenges.find(c => c.id === initialChallengeAId)?.id ??
      allChallenges[0]?.id ??
      1;
    const second =
      allChallenges.find(c => c.id === initialChallengeBId && c.id !== first)?.id ??
      allChallenges.find(c => c.id !== first && c.difficulty !== allChallenges[0]?.difficulty)?.id ??
      allChallenges.find(c => c.id !== first)?.id ??
      first;
    return { first, second };
  }, [allChallenges, initialChallengeAId, initialChallengeBId]);

  const [challengeAId, setChallengeAId] = useState<number>(defaultIds.first);
  const [challengeBId, setChallengeBId] = useState<number>(defaultIds.second);
  const [searchFilter, setSearchFilter] = useState<string>("");

  const challengeA = useMemo(
    () => allChallenges.find(c => c.id === challengeAId) || allChallenges[0],
    [allChallenges, challengeAId]
  );

  const challengeB = useMemo(
    () => allChallenges.find(c => c.id === challengeBId) || allChallenges[1] || allChallenges[0],
    [allChallenges, challengeBId]
  );

  const filteredSelectorList = useMemo(() => {
    const q = searchFilter.trim().toLowerCase();
    if (!q) return allChallenges;
    return allChallenges.filter(
      c =>
        c.title.toLowerCase().includes(q) ||
        String(c.id).includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.mitreTechnique.id.toLowerCase().includes(q) ||
        c.mitreTechnique.tactic.toLowerCase().includes(q) ||
        c.tags.some(t => t.toLowerCase().includes(q))
    );
  }, [allChallenges, searchFilter]);

  const handleSelectA = (nextId: number) => {
    if (nextId === challengeBId) {
      setChallengeBId(challengeAId);
    }
    setChallengeAId(nextId);
  };

  const handleSelectB = (nextId: number) => {
    if (nextId === challengeAId) {
      setChallengeAId(challengeBId);
    }
    setChallengeBId(nextId);
  };

  const handleSwap = () => {
    setChallengeAId(challengeBId);
    setChallengeBId(challengeAId);
  };

  const handlePickRandomPair = () => {
    if (allChallenges.length < 2) return;
    const idxA = Math.floor(Math.random() * allChallenges.length);
    let idxB = Math.floor(Math.random() * allChallenges.length);
    while (idxB === idxA) {
      idxB = Math.floor(Math.random() * allChallenges.length);
    }
    setChallengeAId(allChallenges[idxA].id);
    setChallengeBId(allChallenges[idxB].id);
  };

  const applyPreset = (type: "difficulty_gap" | "same_mitre" | "points_extreme" | "related_pair") => {
    if (allChallenges.length < 2) return;
    if (type === "difficulty_gap") {
      const easy = allChallenges.find(c => c.difficulty === "Cơ bản") || allChallenges[0];
      const expert = allChallenges.find(c => c.difficulty === "Chuyên gia" && c.id !== easy.id) || allChallenges[allChallenges.length - 1];
      setChallengeAId(easy.id);
      setChallengeBId(expert.id);
      return;
    }
    if (type === "points_extreme") {
      const sorted = [...allChallenges].sort((a, b) => a.points - b.points);
      setChallengeAId(sorted[0].id);
      setChallengeBId(sorted[sorted.length - 1].id);
      return;
    }
    if (type === "related_pair") {
      const linked = allChallenges.find(c => c.relatedChallengeId && allChallenges.some(x => x.id === c.relatedChallengeId));
      if (linked && linked.relatedChallengeId) {
        setChallengeAId(linked.id);
        setChallengeBId(linked.relatedChallengeId);
        return;
      }
    }
    // same_mitre
    for (let i = 0; i < allChallenges.length; i++) {
      const match = allChallenges.find(
        c => c.id !== allChallenges[i].id && c.mitreTechnique.tactic === allChallenges[i].mitreTechnique.tactic
      );
      if (match) {
        setChallengeAId(allChallenges[i].id);
        setChallengeBId(match.id);
        return;
      }
    }
  };

  const comparison = useMemo(() => {
    if (!challengeA || !challengeB) return null;

    const rankA = DIFFICULTY_RANK[challengeA.difficulty] || 2;
    const rankB = DIFFICULTY_RANK[challengeB.difficulty] || 2;
    const diffDelta = rankB - rankA;

    const pointsDelta = challengeB.points - challengeA.points;
    const maxPoints = Math.max(challengeA.points, challengeB.points, 1);

    const sameTactic =
      challengeA.mitreTechnique.tactic.toLowerCase() === challengeB.mitreTechnique.tactic.toLowerCase();
    const sameTechniqueId =
      challengeA.mitreTechnique.id.split(".")[0].toLowerCase() ===
      challengeB.mitreTechnique.id.split(".")[0].toLowerCase();

    const tagsA = Array.from(new Set(challengeA.tags || []));
    const tagsB = Array.from(new Set(challengeB.tags || []));
    const tagsBSet = new Set(tagsB.map(t => t.toLowerCase()));
    const tagsASet = new Set(tagsA.map(t => t.toLowerCase()));

    const sharedTags = tagsA.filter(t => tagsBSet.has(t.toLowerCase()));
    const uniqueTagsA = tagsA.filter(t => !tagsBSet.has(t.toLowerCase()));
    const uniqueTagsB = tagsB.filter(t => !tagsASet.has(t.toLowerCase()));

    const unionSize = new Set([...tagsA.map(t => t.toLowerCase()), ...tagsB.map(t => t.toLowerCase())]).size;
    const tagSimilarityPct = unionSize > 0 ? Math.round((sharedTags.length / unionSize) * 100) : 0;

    return {
      rankA,
      rankB,
      diffDelta,
      pointsDelta,
      maxPoints,
      sameTactic,
      sameTechniqueId,
      tagsA,
      tagsB,
      sharedTags,
      uniqueTagsA,
      uniqueTagsB,
      tagSimilarityPct,
      isSameChallenge: challengeA.id === challengeB.id
    };
  }, [challengeA, challengeB]);

  if (!challengeA || !challengeB || !comparison) {
    return null;
  }

  const diffStyleA = DIFFICULTY_STYLES[challengeA.difficulty] || DIFFICULTY_STYLES["Trung bình"];
  const diffStyleB = DIFFICULTY_STYLES[challengeB.difficulty] || DIFFICULTY_STYLES["Trung bình"];

  const isSolvedA = solvedSet.has(challengeA.id);
  const isSolvedB = solvedSet.has(challengeB.id);

  return (
    <div className="space-y-6" id="challenge-comparison-view">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900/95 to-slate-950 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute -right-14 -top-14 w-60 h-60 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div className="flex items-start gap-3.5">
            <div className="p-3 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 shrink-0">
              <GitCompareArrows className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg sm:text-xl font-bold text-white tracking-tight">
                  So Sánh Thử Thách (Challenge Comparison)
                </h2>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase">
                  Side-by-Side Matrix
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-3xl">
                Chọn hai thử thách bất kỳ để đối chiếu trực diện cấp độ khó, thang điểm thưởng, kỹ thuật MITRE ATT&CK và cấu trúc gắn thẻ (tags) trong cùng một bảng phân tích.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              id="swap-comparison-btn"
              onClick={handleSwap}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Hoán đổi vị trí Thử thách A và B"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-cyan-400" />
              <span>Đảo A ↔ B</span>
            </button>
            <button
              id="random-comparison-btn"
              onClick={handlePickRandomPair}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-indigo-950/50"
              title="Chọn ngẫu nhiên 2 thử thách khác nhau để đối chiếu"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Cặp Ngẫu Nhiên</span>
            </button>
          </div>
        </div>

        {/* Quick Preset Chips & Filter Input */}
        <div className="mt-5 pt-4 border-t border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-slate-400 font-medium mr-1">Mẫu so sánh nhanh:</span>
            <button
              onClick={() => applyPreset("difficulty_gap")}
              className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-emerald-500/40 transition-colors cursor-pointer"
            >
              Cơ bản vs Chuyên gia
            </button>
            <button
              onClick={() => applyPreset("same_mitre")}
              className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-purple-500/40 transition-colors cursor-pointer"
            >
              Cùng chiến thuật MITRE
            </button>
            <button
              onClick={() => applyPreset("points_extreme")}
              className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-amber-500/40 transition-colors cursor-pointer"
            >
              Điểm thấp nhất vs cao nhất
            </button>
            <button
              onClick={() => applyPreset("related_pair")}
              className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-cyan-500/40 transition-colors cursor-pointer"
            >
              Cặp bài liên kết
            </button>
          </div>

          <div className="w-full md:w-64">
            <input
              id="comparison-filter-input"
              type="text"
              value={searchFilter}
              onChange={e => setSearchFilter(e.target.value)}
              placeholder="Lọc danh sách chọn theo tên, MITRE, tag..."
              className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* Dual Challenge Selector Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Selector A */}
        <div className="bg-slate-900/90 border border-cyan-500/30 rounded-xl p-4 space-y-2.5 shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
              Thử Thách A (Đối Chiếu 1)
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              {isSolvedA ? (
                <span className="text-emerald-400 inline-flex items-center gap-1 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Đã giải
                </span>
              ) : (
                <span className="text-slate-400 inline-flex items-center gap-1">
                  <Circle className="w-3.5 h-3.5" /> Chưa giải
                </span>
              )}
            </span>
          </div>
          <select
            id="compare-select-a"
            value={challengeA.id}
            onChange={e => handleSelectA(Number(e.target.value))}
            className="w-full bg-slate-950 border border-slate-700 hover:border-cyan-500/60 rounded-xl px-3 py-2.5 text-sm font-semibold text-white focus:outline-none focus:border-cyan-400 cursor-pointer"
          >
            {!filteredSelectorList.some(c => c.id === challengeA.id) && (
              <option value={challengeA.id}>
                #{challengeA.id} — {challengeA.title} ({challengeA.difficulty} · {challengeA.points} pts)
              </option>
            )}
            {filteredSelectorList.map(c => (
              <option key={c.id} value={c.id} disabled={c.id === challengeB.id}>
                #{c.id} — {c.title} [{c.difficulty} · {c.points} pts · {c.mitreTechnique.id}]
                {c.id === challengeB.id ? " (Đang chọn ở B)" : ""}
              </option>
            ))}
          </select>
        </div>

        {/* Selector B */}
        <div className="bg-slate-900/90 border border-purple-500/30 rounded-xl p-4 space-y-2.5 shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-purple-400">
              Thử Thách B (Đối Chiếu 2)
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              {isSolvedB ? (
                <span className="text-emerald-400 inline-flex items-center gap-1 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Đã giải
                </span>
              ) : (
                <span className="text-slate-400 inline-flex items-center gap-1">
                  <Circle className="w-3.5 h-3.5" /> Chưa giải
                </span>
              )}
            </span>
          </div>
          <select
            id="compare-select-b"
            value={challengeB.id}
            onChange={e => handleSelectB(Number(e.target.value))}
            className="w-full bg-slate-950 border border-slate-700 hover:border-purple-500/60 rounded-xl px-3 py-2.5 text-sm font-semibold text-white focus:outline-none focus:border-purple-400 cursor-pointer"
          >
            {!filteredSelectorList.some(c => c.id === challengeB.id) && (
              <option value={challengeB.id}>
                #{challengeB.id} — {challengeB.title} ({challengeB.difficulty} · {challengeB.points} pts)
              </option>
            )}
            {filteredSelectorList.map(c => (
              <option key={c.id} value={c.id} disabled={c.id === challengeA.id}>
                #{c.id} — {c.title} [{c.difficulty} · {c.points} pts · {c.mitreTechnique.id}]
                {c.id === challengeA.id ? " (Đang chọn ở A)" : ""}
              </option>
            ))}
          </select>
        </div>
      </div>

      {comparison.isSameChallenge && (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>Bạn đang chọn cùng một thử thách cho cả hai cột. Hãy chọn hai bài khác nhau để so sánh đầy đủ.</span>
        </div>
      )}

      {/* 4 Summary Delta Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5">
          <div className="text-[11px] font-mono text-slate-400 uppercase flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-amber-400" />
            <span>Chênh Lệch Độ Khó</span>
          </div>
          <div className="mt-1.5 text-base font-bold font-mono text-white">
            {comparison.diffDelta === 0
              ? "Cùng cấp độ"
              : comparison.diffDelta > 0
              ? `B khó hơn +${comparison.diffDelta} bậc`
              : `A khó hơn +${Math.abs(comparison.diffDelta)} bậc`}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {challengeA.difficulty} vs {challengeB.difficulty}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5">
          <div className="text-[11px] font-mono text-slate-400 uppercase flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-emerald-400" />
            <span>Chênh Lệch Điểm</span>
          </div>
          <div className="mt-1.5 text-base font-bold font-mono text-amber-400 tabular-nums">
            {comparison.pointsDelta === 0
              ? "Bằng điểm (0 pts)"
              : `${Math.abs(comparison.pointsDelta)} pts`}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {comparison.pointsDelta === 0
              ? `${challengeA.points} pts mỗi bài`
              : comparison.pointsDelta > 0
              ? `Bài B cao hơn (+${comparison.pointsDelta} pts)`
              : `Bài A cao hơn (+${Math.abs(comparison.pointsDelta)} pts)`}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5">
          <div className="text-[11px] font-mono text-slate-400 uppercase flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-purple-400" />
            <span>Liên Kết MITRE</span>
          </div>
          <div className="mt-1.5 text-base font-bold font-mono text-purple-300">
            {comparison.sameTechniqueId
              ? "Cùng Kỹ Thuật Gốc"
              : comparison.sameTactic
              ? "Cùng Chiến Thuật"
              : "Khác Giai Đoạn"}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5 truncate">
            {challengeA.mitreTechnique.id} vs {challengeB.mitreTechnique.id}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5">
          <div className="text-[11px] font-mono text-slate-400 uppercase flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-cyan-400" />
            <span>Tương Đồng Tag</span>
          </div>
          <div className="mt-1.5 text-base font-bold font-mono text-cyan-300 tabular-nums">
            {comparison.sharedTags.length} thẻ chung ({comparison.tagSimilarityPct}%)
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {comparison.tagsA.length} thẻ A · {comparison.tagsB.length} thẻ B
          </div>
        </div>
      </div>

      {/* Side-by-Side Readable Comparison Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="bg-slate-950 border-b border-slate-800">
                <th className="p-4 text-xs font-mono font-bold uppercase tracking-wider text-slate-400 w-[18%]">
                  Tiêu Chí So Sánh
                </th>
                <th className="p-4 w-[32%] border-l border-slate-800/80">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono uppercase text-cyan-400 block">
                        Thử thách A · #{challengeA.id}
                      </span>
                      <span className="text-sm font-bold text-white line-clamp-1">
                        {challengeA.title}
                      </span>
                    </div>
                    <button
                      onClick={() => onOpenChallenge(challengeA)}
                      className="px-2.5 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-600 text-cyan-300 hover:text-white border border-cyan-500/30 text-[11px] font-semibold flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
                    >
                      <span>Mở</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </th>
                <th className="p-4 w-[32%] border-l border-slate-800/80">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono uppercase text-purple-400 block">
                        Thử thách B · #{challengeB.id}
                      </span>
                      <span className="text-sm font-bold text-white line-clamp-1">
                        {challengeB.title}
                      </span>
                    </div>
                    <button
                      onClick={() => onOpenChallenge(challengeB)}
                      className="px-2.5 py-1 rounded-lg bg-purple-500/15 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/30 text-[11px] font-semibold flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
                    >
                      <span>Mở</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </th>
                <th className="p-4 text-xs font-mono font-bold uppercase tracking-wider text-slate-400 w-[18%] border-l border-slate-800/80">
                  Đối Chiếu & Nhận Định
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/80 text-xs">
              {/* Row 1: Category & Status */}
              <tr className="hover:bg-slate-950/40 transition-colors">
                <td className="p-4 font-semibold text-slate-200 align-top">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-blue-400 shrink-0" />
                    <span>Phân Hệ & Trạng Thái</span>
                  </div>
                </td>
                <td className="p-4 border-l border-slate-800/70 align-top">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30 font-semibold">
                      {challengeA.category}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded font-mono text-[11px] border ${
                        isSolvedA
                          ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                          : "bg-slate-800 text-slate-400 border-slate-700"
                      }`}
                    >
                      {isSolvedA ? "Đã hoàn thành" : "Chưa giải"}
                    </span>
                  </div>
                </td>
                <td className="p-4 border-l border-slate-800/70 align-top">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30 font-semibold">
                      {challengeB.category}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded font-mono text-[11px] border ${
                        isSolvedB
                          ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                          : "bg-slate-800 text-slate-400 border-slate-700"
                      }`}
                    >
                      {isSolvedB ? "Đã hoàn thành" : "Chưa giải"}
                    </span>
                  </div>
                </td>
                <td className="p-4 border-l border-slate-800/70 align-top text-slate-300">
                  {challengeA.category === challengeB.category
                    ? `Cùng phân hệ ${challengeA.category}`
                    : `Khác phân hệ (${challengeA.category} vs ${challengeB.category})`}
                </td>
              </tr>

              {/* Row 2: Difficulty */}
              <tr className="hover:bg-slate-950/40 transition-colors">
                <td className="p-4 font-semibold text-slate-200 align-top">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Cấp Độ Khó (Difficulty)</span>
                  </div>
                </td>
                <td className="p-4 border-l border-slate-800/70 align-top space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded font-bold border ${diffStyleA.bg} ${diffStyleA.text} ${diffStyleA.border}`}
                    >
                      {challengeA.difficulty}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      Cấp {comparison.rankA}/4
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {[1, 2, 3, 4].map(step => (
                      <div
                        key={step}
                        className={`h-1.5 rounded-full ${
                          step <= comparison.rankA ? diffStyleA.bar : "bg-slate-800"
                        }`}
                      />
                    ))}
                  </div>
                </td>
                <td className="p-4 border-l border-slate-800/70 align-top space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded font-bold border ${diffStyleB.bg} ${diffStyleB.text} ${diffStyleB.border}`}
                    >
                      {challengeB.difficulty}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      Cấp {comparison.rankB}/4
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {[1, 2, 3, 4].map(step => (
                      <div
                        key={step}
                        className={`h-1.5 rounded-full ${
                          step <= comparison.rankB ? diffStyleB.bar : "bg-slate-800"
                        }`}
                      />
                    ))}
                  </div>
                </td>
                <td className="p-4 border-l border-slate-800/70 align-top text-slate-300">
                  {comparison.diffDelta === 0 ? (
                    <span className="text-emerald-400 font-semibold">Tương đương cấp độ</span>
                  ) : comparison.diffDelta > 0 ? (
                    <span className="text-amber-300 font-semibold">
                      Bài B cao hơn {comparison.diffDelta} bậc độ khó
                    </span>
                  ) : (
                    <span className="text-cyan-300 font-semibold">
                      Bài A cao hơn {Math.abs(comparison.diffDelta)} bậc độ khó
                    </span>
                  )}
                </td>
              </tr>

              {/* Row 3: Points */}
              <tr className="hover:bg-slate-950/40 transition-colors">
                <td className="p-4 font-semibold text-slate-200 align-top">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Điểm Thưởng (Points)</span>
                  </div>
                </td>
                <td className="p-4 border-l border-slate-800/70 align-top space-y-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-lg font-black font-mono text-amber-400 tabular-nums">
                      {challengeA.points} pts
                    </span>
                    {challengeA.points > challengeB.points && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        Cao hơn
                      </span>
                    )}
                  </div>
                  <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full"
                      style={{ width: `${Math.round((challengeA.points / comparison.maxPoints) * 100)}%` }}
                    />
                  </div>
                </td>
                <td className="p-4 border-l border-slate-800/70 align-top space-y-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-lg font-black font-mono text-amber-400 tabular-nums">
                      {challengeB.points} pts
                    </span>
                    {challengeB.points > challengeA.points && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        Cao hơn
                      </span>
                    )}
                  </div>
                  <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-amber-400 rounded-full"
                      style={{ width: `${Math.round((challengeB.points / comparison.maxPoints) * 100)}%` }}
                    />
                  </div>
                </td>
                <td className="p-4 border-l border-slate-800/70 align-top font-mono text-slate-300">
                  {comparison.pointsDelta === 0
                    ? "Không chênh lệch (0 pts)"
                    : comparison.pointsDelta > 0
                    ? `+${comparison.pointsDelta} pts nghiêng về B`
                    : `+${Math.abs(comparison.pointsDelta)} pts nghiêng về A`}
                </td>
              </tr>

              {/* Row 4: MITRE ATT&CK Technique & Tactic */}
              <tr className="hover:bg-slate-950/40 transition-colors">
                <td className="p-4 font-semibold text-slate-200 align-top">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>Kỹ Thuật MITRE ATT&CK</span>
                  </div>
                </td>
                <td className="p-4 border-l border-slate-800/70 align-top space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40 font-mono font-bold">
                      {challengeA.mitreTechnique.id}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-800 font-mono text-[11px]">
                      {challengeA.mitreTechnique.tactic}
                    </span>
                  </div>
                  <div className="text-slate-200 font-medium leading-relaxed">
                    {challengeA.mitreTechnique.name}
                  </div>
                </td>
                <td className="p-4 border-l border-slate-800/70 align-top space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40 font-mono font-bold">
                      {challengeB.mitreTechnique.id}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-800 font-mono text-[11px]">
                      {challengeB.mitreTechnique.tactic}
                    </span>
                  </div>
                  <div className="text-slate-200 font-medium leading-relaxed">
                    {challengeB.mitreTechnique.name}
                  </div>
                </td>
                <td className="p-4 border-l border-slate-800/70 align-top space-y-1">
                  <div
                    className={`font-semibold ${
                      comparison.sameTechniqueId
                        ? "text-emerald-400"
                        : comparison.sameTactic
                        ? "text-cyan-300"
                        : "text-slate-300"
                    }`}
                  >
                    {comparison.sameTechniqueId
                      ? "Trùng mã kỹ thuật gốc"
                      : comparison.sameTactic
                      ? "Cùng nhóm chiến thuật"
                      : "Khác giai đoạn Kill Chain"}
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {comparison.sameTactic
                      ? `Cả hai đều thuộc chiến thuật ${challengeA.mitreTechnique.tactic}.`
                      : `Kết hợp luyện tập đa pha từ ${challengeA.mitreTechnique.tactic} sang ${challengeB.mitreTechnique.tactic}.`}
                  </p>
                </td>
              </tr>

              {/* Row 5: Tagging Structure */}
              <tr className="hover:bg-slate-950/40 transition-colors">
                <td className="p-4 font-semibold text-slate-200 align-top">
                  <div className="flex items-center gap-2">
                    <Tag className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>Cấu Trúc Gắn Thẻ (Tags)</span>
                  </div>
                </td>
                <td className="p-4 border-l border-slate-800/70 align-top space-y-2.5">
                  <div className="text-[11px] font-mono text-slate-400">
                    Tổng số: <strong className="text-white">{comparison.tagsA.length}</strong> thẻ
                  </div>
                  {comparison.sharedTags.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono uppercase text-emerald-400 block">
                        Thẻ trùng khớp ({comparison.sharedTags.length}):
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {comparison.sharedTags.map(tag => (
                          <span
                            key={`a-shared-${tag}`}
                            className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 font-mono text-[11px]"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono uppercase text-slate-400 block">
                      Thẻ riêng của A ({comparison.uniqueTagsA.length}):
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {comparison.uniqueTagsA.length > 0 ? (
                        comparison.uniqueTagsA.map(tag => (
                          <span
                            key={`a-uniq-${tag}`}
                            className="px-2 py-0.5 rounded bg-slate-950 text-cyan-200 border border-slate-800 font-mono text-[11px]"
                          >
                            #{tag}
                          </span>
                        ))
                      ) : (
                        <span className="text-slate-500 italic">Không có thẻ riêng</span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="p-4 border-l border-slate-800/70 align-top space-y-2.5">
                  <div className="text-[11px] font-mono text-slate-400">
                    Tổng số: <strong className="text-white">{comparison.tagsB.length}</strong> thẻ
                  </div>
                  {comparison.sharedTags.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono uppercase text-emerald-400 block">
                        Thẻ trùng khớp ({comparison.sharedTags.length}):
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {comparison.sharedTags.map(tag => (
                          <span
                            key={`b-shared-${tag}`}
                            className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 font-mono text-[11px]"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono uppercase text-slate-400 block">
                      Thẻ riêng của B ({comparison.uniqueTagsB.length}):
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {comparison.uniqueTagsB.length > 0 ? (
                        comparison.uniqueTagsB.map(tag => (
                          <span
                            key={`b-uniq-${tag}`}
                            className="px-2 py-0.5 rounded bg-slate-950 text-purple-200 border border-slate-800 font-mono text-[11px]"
                          >
                            #{tag}
                          </span>
                        ))
                      ) : (
                        <span className="text-slate-500 italic">Không có thẻ riêng</span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="p-4 border-l border-slate-800/70 align-top space-y-1.5">
                  <div className="font-mono font-bold text-cyan-300">
                    Độ giao thoa: {comparison.tagSimilarityPct}%
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {comparison.sharedTags.length > 0
                      ? `Chung ${comparison.sharedTags.length} chủ đề (${comparison.sharedTags.map(t => `#${t}`).join(", ")}).`
                      : "Hai bài tập không có thẻ gắn nhãn trùng nhau, bao phủ hai mảng kỹ năng tách biệt."}
                  </p>
                </td>
              </tr>

              {/* Row 6: Technical Artifacts, Solver & Detection Rule */}
              <tr className="hover:bg-slate-950/40 transition-colors">
                <td className="p-4 font-semibold text-slate-200 align-top">
                  <div className="flex items-center gap-2">
                    <FileCode2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Hiện Vật & Quy Tắc Phát Hiện</span>
                  </div>
                </td>
                <td className="p-4 border-l border-slate-800/70 align-top space-y-1.5">
                  <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300">
                      Artifact: {challengeA.mockArtifactData.type.toUpperCase()}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-emerald-300">
                      Solver: {challengeA.solverScript.language}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-amber-300">
                      Rule: {challengeA.detectionRule.type}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {challengeA.keyArtifacts.length} dấu vết chính · {challengeA.investigationSteps.length} bước điều tra
                  </div>
                </td>
                <td className="p-4 border-l border-slate-800/70 align-top space-y-1.5">
                  <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300">
                      Artifact: {challengeB.mockArtifactData.type.toUpperCase()}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-emerald-300">
                      Solver: {challengeB.solverScript.language}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-amber-300">
                      Rule: {challengeB.detectionRule.type}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {challengeB.keyArtifacts.length} dấu vết chính · {challengeB.investigationSteps.length} bước điều tra
                  </div>
                </td>
                <td className="p-4 border-l border-slate-800/70 align-top text-[11px] text-slate-400">
                  {challengeA.detectionRule.type === challengeB.detectionRule.type
                    ? `Cùng chuẩn luật ${challengeA.detectionRule.type}`
                    : `${challengeA.detectionRule.type} vs ${challengeB.detectionRule.type}`}
                </td>
              </tr>

              {/* Row 7: Scenario Overview */}
              <tr className="hover:bg-slate-950/40 transition-colors">
                <td className="p-4 font-semibold text-slate-200 align-top">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>Mô Tả Tác Chiến</span>
                  </div>
                </td>
                <td className="p-4 border-l border-slate-800/70 align-top space-y-3">
                  <p className="text-slate-300 leading-relaxed">{challengeA.description}</p>
                  <button
                    onClick={() => onOpenChallenge(challengeA)}
                    className="px-3 py-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600 text-cyan-300 hover:text-white border border-cyan-500/30 font-semibold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Mở Bài #{challengeA.id}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </td>
                <td className="p-4 border-l border-slate-800/70 align-top space-y-3">
                  <p className="text-slate-300 leading-relaxed">{challengeB.description}</p>
                  <button
                    onClick={() => onOpenChallenge(challengeB)}
                    className="px-3 py-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/30 font-semibold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Mở Bài #{challengeB.id}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </td>
                <td className="p-4 border-l border-slate-800/70 align-top text-[11px] text-slate-400 leading-relaxed">
                  Mở trực tiếp cửa sổ phân tích & lời giải chi tiết cho từng thử thách để đối chiếu thực hành.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
