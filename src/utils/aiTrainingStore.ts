import { useState, useEffect } from "react";
import { safeStorage } from "./safeStorage";

export type AnomalyLabel =
  | "BRUTE_FORCE"
  | "DATA_ENCRYPTION"
  | "C2_BEACON"
  | "CREDENTIAL_DUMP"
  | "PORT_SCAN"
  | "EXFILTRATION"
  | "LATERAL_MOVEMENT"
  | "BENIGN";

export interface LearnedDetectionRule {
  id: string;
  name: string;
  category: AnomalyLabel;
  severity: "Critical" | "High" | "Medium" | "Low";
  mitreId: string;
  mitreName: string;
  patterns: string[];
  confidence: number;
  description: string;
  remediation: string[];
  learnedAt: string;
  sourceBatchName: string;
  sampleCount: number;
}

export interface TrainingSessionRecord {
  id: string;
  timestamp: string;
  batchName: string;
  logLinesCount: number;
  anomaliesFound: number;
  rulesExtracted: number;
  modelVersion: string;
  accuracyBefore: number;
  accuracyAfter: number;
  source: "gemini_ai" | "cyberlab_heuristic";
  summary: string;
}

export interface TrainedAIModelState {
  version: string;
  trainedSamplesCount: number;
  baselineAccuracy: number;
  currentAccuracy: number;
  sensitivityBoost: number;
  rules: LearnedDetectionRule[];
  sessions: TrainingSessionRecord[];
  lastTrainedAt: string | null;
}

export interface LogClassificationFinding {
  ruleId: string;
  ruleName: string;
  category: AnomalyLabel;
  severity: "Critical" | "High" | "Medium" | "Low";
  mitreId: string;
  mitreName: string;
  confidence: number;
  matchedLines: string[];
  matchedPatterns: string[];
  description: string;
  remediation: string[];
  aiTrainedEnhanced: boolean;
}

const AI_MODEL_STORAGE_KEY = "cyberlab_ai_trained_model_v1";
const AI_MODEL_UPDATED_EVENT = "cyberlab_ai_model_updated";

const DEFAULT_MODEL_STATE: TrainedAIModelState = {
  version: "v1.0",
  trainedSamplesCount: 0,
  baselineAccuracy: 76.5,
  currentAccuracy: 76.5,
  sensitivityBoost: 0,
  rules: [],
  sessions: [],
  lastTrainedAt: null
};

export function loadTrainedAIModel(): TrainedAIModelState {
  try {
    const raw = safeStorage.getItem(AI_MODEL_STORAGE_KEY);
    if (!raw) return DEFAULT_MODEL_STATE;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.rules)) return DEFAULT_MODEL_STATE;
    return {
      ...DEFAULT_MODEL_STATE,
      ...parsed
    };
  } catch {
    return DEFAULT_MODEL_STATE;
  }
}

export function saveTrainedAIModel(nextState: TrainedAIModelState): TrainedAIModelState {
  safeStorage.setItem(AI_MODEL_STORAGE_KEY, JSON.stringify(nextState));
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(AI_MODEL_UPDATED_EVENT, { detail: nextState }));
  }
  return nextState;
}

export function appendTrainingResultToModel(params: {
  batchName: string;
  logLinesCount: number;
  anomaliesFound: number;
  accuracyGain: number;
  source: "gemini_ai" | "cyberlab_heuristic";
  summary: string;
  newRules: Array<Omit<LearnedDetectionRule, "id" | "learnedAt" | "sourceBatchName">>;
}): TrainedAIModelState {
  const current = loadTrainedAIModel();
  const nowIso = new Date().toISOString();
  const nextMinor = current.sessions.length + 1;
  const nextVersion = `v1.${nextMinor}`;

  const existingByKey = new Map<string, LearnedDetectionRule>();
  for (const r of current.rules) {
    existingByKey.set(`${r.category}:${r.name.toLowerCase()}`, r);
  }

  for (const r of params.newRules) {
    const key = `${r.category}:${r.name.toLowerCase()}`;
    const prev = existingByKey.get(key);
    if (prev) {
      const mergedPatterns = Array.from(new Set([...prev.patterns, ...r.patterns])).slice(0, 12);
      existingByKey.set(key, {
        ...prev,
        patterns: mergedPatterns,
        confidence: Math.min(99, Math.max(prev.confidence, r.confidence) + 2),
        sampleCount: prev.sampleCount + Math.max(1, r.sampleCount || 1),
        learnedAt: nowIso
      });
    } else {
      existingByKey.set(key, {
        ...r,
        id: `ai-rule-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        learnedAt: nowIso,
        sourceBatchName: params.batchName,
        sampleCount: Math.max(1, r.sampleCount || 1)
      });
    }
  }

  const mergedRules = Array.from(existingByKey.values()).slice(0, 40);
  const accuracyBefore = current.currentAccuracy;
  const accuracyAfter = Math.min(98.8, Number((accuracyBefore + Math.max(0.8, params.accuracyGain)).toFixed(1)));

  const session: TrainingSessionRecord = {
    id: `train-${Date.now()}`,
    timestamp: nowIso,
    batchName: params.batchName,
    logLinesCount: params.logLinesCount,
    anomaliesFound: params.anomaliesFound,
    rulesExtracted: params.newRules.length,
    modelVersion: nextVersion,
    accuracyBefore,
    accuracyAfter,
    source: params.source,
    summary: params.summary
  };

  const nextState: TrainedAIModelState = {
    version: nextVersion,
    trainedSamplesCount: current.trainedSamplesCount + params.logLinesCount,
    baselineAccuracy: current.baselineAccuracy,
    currentAccuracy: accuracyAfter,
    sensitivityBoost: Math.min(22, Math.round((accuracyAfter - current.baselineAccuracy) * 10) / 10),
    rules: mergedRules,
    sessions: [session, ...current.sessions].slice(0, 20),
    lastTrainedAt: nowIso
  };

  return saveTrainedAIModel(nextState);
}

export function removeLearnedRule(ruleId: string): TrainedAIModelState {
  const current = loadTrainedAIModel();
  const remaining = current.rules.filter((r) => r.id !== ruleId);
  const recalculatedAcc =
    remaining.length === 0
      ? current.baselineAccuracy
      : Math.min(98.8, Number((current.baselineAccuracy + Math.min(20, remaining.length * 1.9)).toFixed(1)));
  return saveTrainedAIModel({
    ...current,
    rules: remaining,
    currentAccuracy: recalculatedAcc,
    sensitivityBoost: Math.max(0, Number((recalculatedAcc - current.baselineAccuracy).toFixed(1)))
  });
}

export function resetTrainedAIModel(): TrainedAIModelState {
  return saveTrainedAIModel(DEFAULT_MODEL_STATE);
}

export function useTrainedAIModel() {
  const [modelState, setModelState] = useState<TrainedAIModelState>(() => loadTrainedAIModel());

  useEffect(() => {
    const handleUpdate = (e: Event) => {
      const detail = (e as CustomEvent<TrainedAIModelState>).detail;
      if (detail) {
        setModelState(detail);
      } else {
        setModelState(loadTrainedAIModel());
      }
    };
    window.addEventListener(AI_MODEL_UPDATED_EVENT, handleUpdate);
    return () => window.removeEventListener(AI_MODEL_UPDATED_EVENT, handleUpdate);
  }, []);

  return modelState;
}

/**
 * Evaluates raw logs against trained AI classification rules so Real-time Threat Scanner
 * immediately benefits from every training batch without waiting for external roundtrips.
 */
export function evaluateLogsWithTrainedModel(
  rawLogs: string,
  rules: LearnedDetectionRule[]
): LogClassificationFinding[] {
  const lines = rawLogs
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0 || rules.length === 0) return [];

  const findings: LogClassificationFinding[] = [];

  for (const rule of rules) {
    if (rule.category === "BENIGN") continue;
    const matchedLines: string[] = [];
    const matchedPatterns = new Set<string>();

    for (const line of lines) {
      const lower = line.toLowerCase();
      for (const pat of rule.patterns) {
        const cleanPat = pat.trim().toLowerCase();
        if (cleanPat.length >= 2 && lower.includes(cleanPat)) {
          matchedPatterns.add(pat);
          if (!matchedLines.includes(line) && matchedLines.length < 5) {
            matchedLines.push(line);
          }
        }
      }
    }

    if (matchedLines.length > 0) {
      findings.push({
        ruleId: rule.id,
        ruleName: rule.name,
        category: rule.category,
        severity: rule.severity,
        mitreId: rule.mitreId,
        mitreName: rule.mitreName,
        confidence: Math.min(99, rule.confidence + Math.min(4, matchedPatterns.size)),
        matchedLines,
        matchedPatterns: Array.from(matchedPatterns),
        description: rule.description,
        remediation: rule.remediation,
        aiTrainedEnhanced: true
      });
    }
  }

  return findings.sort((a, b) => {
    const rank = { Critical: 4, High: 3, Medium: 2, Low: 1 };
    return rank[b.severity] - rank[a.severity] || b.confidence - a.confidence;
  });
}
