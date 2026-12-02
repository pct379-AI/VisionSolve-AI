import React, { useState, useMemo } from "react";
import {
  Shield,
  Swords,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Lock,
  Unlock,
  Eye,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  Compass,
  Layers,
  ChevronDown,
  ChevronUp,
  Flame
} from "lucide-react";
import { killChainMatrix } from "../../data/killChainData";
import { Challenge } from "../../types/cyber";
import { getChallengeById } from "../../data/challengesData";
import { calculatePredictiveNextStep } from "../../utils/killChainPredictor";
import { ResilientImage } from "../Common/ResilientImage";
import { VISUAL_ASSETS } from "../../utils/visualAssets";

interface KillChainMatrixProps {
  onSelectChallenge: (challenge: Challenge) => void;
  solvedIds: number[];
}

export const KillChainMatrixView: React.FC<KillChainMatrixProps> = ({ onSelectChallenge, solvedIds }) => {
  const [activeStep, setActiveStep] = useState<number>(1);
  const [showDistribution, setShowDistribution] = useState<boolean>(false);
  const [showSchematic, setShowSchematic] = useState<boolean>(false);

  // Compute predictive next step using Markovian progression logic
  const prediction = useMemo(() => calculatePredictiveNextStep(solvedIds), [solvedIds]);

  const currentStepData = killChainMatrix.find(s => s.stepNumber === activeStep) || killChainMatrix[0];
  const redChallenge = getChallengeById(currentStepData.redChallengeId);
  const blueChallenge = getChallengeById(currentStepData.blueChallengeId);

  const redSolved = solvedIds.includes(currentStepData.redChallengeId);
  const blueSolved = solvedIds.includes(currentStepData.blueChallengeId);

  // Target challenge suggested by prediction
  const predictedChallenge = getChallengeById(prediction.targetChallengeId);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl text-slate-200 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400">
              <Swords className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Ma Trận Đối Đầu Red Team vs Blue Team (7 Giai Đoạn Kill-Chain)</h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Mô phỏng chuỗi tấn công APT toàn diện (Red Team Flag 1-7) và tương ứng các giải pháp phát hiện & điều tra SOC/DFIR (Blue Team Flag 1-7).
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowSchematic(prev => !prev)}
            className="text-xs px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-emerald-400" />
            <span>{showSchematic ? "Ẩn Sơ Đồ Kiến Trúc" : "Xem Sơ Đồ Đánh Chặn"}</span>
          </button>
          <span className="text-xs px-2.5 py-1 rounded bg-rose-950/60 border border-rose-500/30 text-rose-300 font-semibold tabular-nums">
            Red Flags: {killChainMatrix.filter(k => solvedIds.includes(k.redChallengeId)).length}/7
          </span>
          <span className="text-xs px-2.5 py-1 rounded bg-blue-950/60 border border-blue-500/30 text-blue-300 font-semibold tabular-nums">
            Blue Flags: {killChainMatrix.filter(k => solvedIds.includes(k.blueChallengeId)).length}/7
          </span>
        </div>
      </div>

      {showSchematic && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch rounded-xl border border-slate-800 bg-slate-950/80 overflow-hidden">
          <div className="lg:col-span-5">
            <ResilientImage
              src={VISUAL_ASSETS.guideKillchainMitre.src}
              alt={VISUAL_ASSETS.guideKillchainMitre.alt}
              caption={VISUAL_ASSETS.guideKillchainMitre.title}
              aspectClassName="aspect-[4/3] lg:h-full"
              className="border-0"
            />
          </div>
          <div className="lg:col-span-7 p-5 flex flex-col justify-center space-y-2.5">
            <div className="text-xs font-mono text-emerald-400">
              Lockheed Martin Cyber Kill-Chain × MITRE ATT&CK
            </div>
            <h4 className="font-display text-base font-bold text-white">
              Nguyên Lý Phá Vỡ Chuỗi Tấn Công Tại Từng Giai Đoạn
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Mỗi bước bên dưới đối chiếu trực tiếp giữa kỹ thuật xâm nhập của Red Team (Reconnaissance, Weaponization, Delivery, Exploitation, Installation, C2, Actions) với lớp phòng thủ đánh chặn của Blue Team (WAF, Email Gateway, EDR, Sandbox và Giám sát SOC).
            </p>
          </div>
        </div>
      )}

      {/* PREDICTIVE NEXT STEP INDICATOR WIDGET */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950/60 border border-indigo-500/30 rounded-xl p-4 sm:p-5 relative overflow-hidden shadow-xl shadow-indigo-950/20">
        {/* Ambient background glow */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          {/* Top Status Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-400">
                <Compass className="w-4 h-4 animate-spin" style={{ animationDuration: "12s" }} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    Chỉ Số Dự Báo Pha Kế Tiếp (Predictive Next Step)
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                    Markov Kill-Chain AI
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="px-3 py-1 rounded-lg bg-slate-900/90 border border-slate-700/80 flex items-center gap-2">
                <span className="text-[11px] text-slate-400">Xác Suất Dự Báo:</span>
                <span className="text-sm font-mono font-extrabold text-amber-400 flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" />
                  {prediction.probability}%
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded font-semibold bg-emerald-950/80 text-emerald-300 border border-emerald-500/30">
                  Độ Tin Cậy: {prediction.confidenceLevel === "VERY_HIGH" ? "Rất Cao" : prediction.confidenceLevel === "HIGH" ? "Cao" : "Trung Bình"}
                </span>
              </div>
            </div>
          </div>

          {/* Detection Gap Alert if any */}
          {prediction.detectionGapNotice && (
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-rose-950/40 border border-rose-500/40 text-rose-200 text-xs">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div className="flex-1">
                <span className="font-bold text-rose-300 block mb-0.5">Phát hiện Lỗ Hổng Quy Trình (SOC Alert):</span>
                <span>{prediction.detectionGapNotice}</span>
              </div>
            </div>
          )}

          {/* Main Predictive Recommendation Content */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            {/* Left: Tactic Target & Explanation */}
            <div className="lg:col-span-8 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-400 font-medium">Chiến thuật MITRE ATT&CK khuyến nghị điều tra:</span>
                <span className={`px-2.5 py-1 rounded-lg text-xs font-bold font-mono border ${prediction.recommendedTactic.bgBadge} ${prediction.recommendedTactic.badgeColor}`}>
                  {prediction.recommendedTactic.code}: {prediction.recommendedTactic.name}
                </span>
                <span className="text-xs text-slate-400">
                  (Thuộc <span className="text-white font-semibold">Giai đoạn P{prediction.predictedStepNumber}</span>)
                </span>
              </div>

              <div className="bg-slate-950/80 border border-slate-800/80 rounded-lg p-3 text-xs space-y-1.5">
                <div className="text-slate-300 leading-relaxed">
                  <span className="text-amber-400 font-semibold">Dự báo hành vi: </span>
                  {prediction.threatForecast}
                </div>
                <div className="text-slate-400 leading-relaxed border-t border-slate-800/60 pt-1.5 text-[11px]">
                  <span className="text-indigo-300 font-semibold">Căn cứ xác suất tiến trình: </span>
                  {prediction.operationalRationale}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  onClick={() => setActiveStep(prediction.predictedStepNumber)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md cursor-pointer ${
                    activeStep === prediction.predictedStepNumber
                      ? "bg-amber-500 text-slate-950 font-bold"
                      : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-900/30"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {activeStep === prediction.predictedStepNumber
                      ? `Đang Xem Pha Khuyến Nghị P${prediction.predictedStepNumber}`
                      : `Chuyển Đến Pha Khuyến Nghị P${prediction.predictedStepNumber}`}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                {predictedChallenge && (
                  <button
                    onClick={() => onSelectChallenge(predictedChallenge)}
                    className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Mở Ngay Bài Thi #{prediction.targetChallengeId}: {predictedChallenge.title.slice(0, 32)}...</span>
                  </button>
                )}

                <button
                  onClick={() => setShowDistribution(!showDistribution)}
                  className="px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>{showDistribution ? "Ẩn Phân Phối Xác Suất" : "Xem Phân Phối Xác Suất"}</span>
                  {showDistribution ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Right: Visual Probability Gauge */}
            <div className="lg:col-span-4 bg-slate-950/90 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold text-slate-300">Xác Suất Chuyển Pha</span>
                <span className="font-mono text-amber-400 font-bold">{prediction.probability}%</span>
              </div>

              {/* Multi-step progress visual */}
              <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden mb-3">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 via-amber-400 to-rose-500 rounded-full transition-all duration-700"
                  style={{ width: `${prediction.probability}%` }}
                />
              </div>

              <div className="space-y-1 text-[11px] text-slate-400">
                <div className="flex items-center justify-between">
                  <span>Mục tiêu ưu tiên:</span>
                  <span className="text-white font-medium">P{prediction.predictedStepNumber} - {prediction.recommendedTactic.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Vai trò khuyến nghị:</span>
                  <span className={`font-semibold ${prediction.targetRole === "Blue" ? "text-blue-400" : prediction.targetRole === "Red" ? "text-rose-400" : "text-purple-400"}`}>
                    {prediction.targetRole === "Blue" ? "Blue Team (SOC Triage)" : prediction.targetRole === "Red" ? "Red Team (Adversary Emulation)" : "Cả Hai Đội"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Collapsible Probability Distribution Breakdown */}
          {showDistribution && (
            <div className="pt-3 border-t border-slate-800/80 mt-3 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span className="font-semibold text-slate-300">
                  Phân Bổ Xác Suất Kế Tiếp Các Chiến Thuật MITRE ATT&CK (Markov Chain Distribution):
                </span>
                <span className="text-[10px] text-slate-500">Chuẩn hóa theo tiến độ nộp cờ</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {prediction.distribution.slice(0, 4).map((item) => (
                  <div
                    key={item.stepNumber}
                    onClick={() => setActiveStep(item.stepNumber)}
                    className={`p-2.5 rounded-lg border text-xs cursor-pointer transition-all ${
                      item.isTop
                        ? "bg-amber-950/30 border-amber-500/50 shadow-md shadow-amber-950/30"
                        : "bg-slate-950 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono text-[10px] text-slate-400">P{item.stepNumber}</span>
                      <span className="font-mono font-bold text-amber-400">{item.probability}%</span>
                    </div>
                    <div className="font-semibold text-slate-200 truncate">{item.tacticName}</div>
                    <div className="text-[10px] text-slate-500 truncate mt-0.5">{item.reason}</div>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full mt-2 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${item.probability}%`,
                          backgroundColor: item.color
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 7-Step Navigation Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {killChainMatrix.map(step => {
          const isSelected = activeStep === step.stepNumber;
          const isPredicted = prediction.predictedStepNumber === step.stepNumber;
          const isRedDone = solvedIds.includes(step.redChallengeId);
          const isBlueDone = solvedIds.includes(step.blueChallengeId);

          return (
            <button
              key={step.stepNumber}
              onClick={() => setActiveStep(step.stepNumber)}
              className={`p-3 rounded-lg border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                isSelected
                  ? "bg-slate-800 border-amber-500/60 shadow-lg shadow-amber-500/10 ring-1 ring-amber-500/40"
                  : isPredicted
                  ? "bg-slate-950 border-amber-500/50 ring-1 ring-amber-500/30 hover:border-amber-400"
                  : "bg-slate-950 border-slate-800 hover:border-slate-700 hover:bg-slate-900"
              }`}
            >
              {/* Predicted Indicator Badge */}
              {isPredicted && (
                <div className="absolute top-0 right-0">
                  <span className="text-[8px] font-mono font-extrabold uppercase px-1.5 py-0.5 rounded-bl bg-amber-500 text-slate-950 flex items-center gap-0.5 shadow-sm">
                    <Sparkles className="w-2 h-2" /> Next {prediction.probability}%
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between mb-1">
                <span className="font-mono text-[10px] font-bold text-slate-400">P{step.stepNumber}</span>
                <div className="flex gap-1 pr-6">
                  <div className={`w-2 h-2 rounded-full ${isRedDone ? "bg-rose-500" : "bg-slate-700"}`} title="Red Flag" />
                  <div className={`w-2 h-2 rounded-full ${isBlueDone ? "bg-blue-500" : "bg-slate-700"}`} title="Blue Flag" />
                </div>
              </div>
              <span className="text-xs font-semibold text-white truncate block">{step.name.split("&")[0]}</span>
              <span className="text-[10px] text-slate-400 truncate block mt-0.5">{step.phase.split(":")[1] || step.phase}</span>
            </button>
          );
        })}
      </div>

      {/* Dual Red vs Blue Active Phase Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Red Team Card */}
        <div className="bg-slate-950 rounded-xl border border-rose-500/30 p-5 relative overflow-hidden flex flex-col justify-between shadow-xl">
          <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full blur-2xl pointer-events-none" />
          
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-rose-900/40 mb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded bg-rose-500/20 text-rose-400">
                  <Swords className="w-4 h-4" />
                </div>
                <span className="font-bold text-sm text-rose-400 uppercase tracking-wider">Tấn công (Red Team - Bài {currentStepData.redChallengeId})</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded font-mono ${redSolved ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-slate-800 text-slate-400"}`}>
                {redSolved ? "ĐÃ GIẢI QUYẾT" : "CHƯA NỘP CỜ"}
              </span>
            </div>

            <h4 className="text-base font-bold text-white mb-1.5">{currentStepData.redTitle}</h4>
            <p className="text-xs text-slate-300 mb-3 leading-relaxed">{currentStepData.redDescription}</p>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded bg-rose-950/30 border border-rose-500/20 font-mono text-[11px]">
                <span className="text-rose-400 font-semibold block text-[10px] uppercase">MITRE ATT&CK Technique:</span>
                <span className="text-slate-200">{currentStepData.redTechnique}</span>
              </div>

              {redChallenge && (
                <div className="p-2.5 rounded bg-slate-900 border border-slate-800 text-xs">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Mục tiêu cờ:</span>
                  <code className="text-rose-300 font-mono text-[11px] block mt-0.5 break-all select-all">
                    {redChallenge.extractedFlag}
                  </code>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-rose-900/30">
            {redChallenge && (
              <button
                id={`inspect-red-${redChallenge.id}`}
                onClick={() => onSelectChallenge(redChallenge)}
                className="w-full py-2 px-3 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-lg shadow-rose-900/30 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Xem chi tiết & Kịch bản khai thác Red Team #{redChallenge.id}</span>
              </button>
            )}
          </div>
        </div>

        {/* Blue Team Card */}
        <div className="bg-slate-950 rounded-xl border border-blue-500/30 p-5 relative overflow-hidden flex flex-col justify-between shadow-xl">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />

          <div>
            <div className="flex items-center justify-between pb-3 border-b border-blue-900/40 mb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded bg-blue-500/20 text-blue-400">
                  <Shield className="w-4 h-4" />
                </div>
                <span className="font-bold text-sm text-blue-400 uppercase tracking-wider">Phòng thủ & Điều tra (Blue Team - Bài {currentStepData.blueChallengeId})</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded font-mono ${blueSolved ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-slate-800 text-slate-400"}`}>
                {blueSolved ? "ĐÃ GIẢI QUYẾT" : "CHƯA NỘP CỜ"}
              </span>
            </div>

            <h4 className="text-base font-bold text-white mb-1.5">{currentStepData.blueTitle}</h4>
            <p className="text-xs text-slate-300 mb-3 leading-relaxed">{currentStepData.blueDescription}</p>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded bg-blue-950/30 border border-blue-500/20 font-mono text-[11px]">
                <span className="text-blue-400 font-semibold block text-[10px] uppercase">Chiến thuật giám sát SOC:</span>
                <span className="text-slate-200">{currentStepData.blueDetection}</span>
              </div>

              {blueChallenge && (
                <div className="p-2.5 rounded bg-slate-900 border border-slate-800 text-xs">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Cờ phản ứng sự cố:</span>
                  <code className="text-blue-300 font-mono text-[11px] block mt-0.5 break-all select-all">
                    {blueChallenge.extractedFlag}
                  </code>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-blue-900/30">
            {blueChallenge && (
              <button
                id={`inspect-blue-${blueChallenge.id}`}
                onClick={() => onSelectChallenge(blueChallenge)}
                className="w-full py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-lg shadow-blue-900/30 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Xem bằng chứng nhật ký & Quy tắc phát hiện Blue Team #{blueChallenge.id}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

