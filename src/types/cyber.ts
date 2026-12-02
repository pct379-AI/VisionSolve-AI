export type ChallengeCategory =
  | "Tất cả"
  | "HSCD"
  | "Mã độc"
  | "Red Team"
  | "Blue Team"
  | "Forensic"
  | "OSINT"
  | "Web Exploit"
  | "Backlink"
  | "WarmUp"
  | "CyberArena";

export type DifficultyLevel = "Cơ bản" | "Trung bình" | "Nâng cao" | "Chuyên gia";

export interface MitreMapping {
  id: string;
  name: string;
  tactic: string;
  url?: string;
}

export interface SampleCommand {
  tool: string;
  command: string;
  explanation: string;
}

export interface SolverScript {
  language: "python" | "bash" | "powershell" | "javascript" | "sql";
  title: string;
  code: string;
}

export interface MockArtifact {
  type: "log" | "hex" | "code" | "pcap" | "registry" | "cccd" | "morse" | "network" | "json";
  filename?: string;
  content: string;
  highlightPatterns?: string[];
}

export interface DetectionRule {
  type: "Sigma" | "YARA" | "Splunk SPL" | "KQL" | "Snort" | "Suricata";
  ruleTitle: string;
  ruleContent: string;
}

export interface Challenge {
  id: number;
  title: string;
  category: ChallengeCategory;
  difficulty: DifficultyLevel;
  points: number;
  description: string;
  scenario: string;
  keyArtifacts: string[];
  mitreTechnique: MitreMapping;
  investigationSteps: string[];
  technicalDeepDive: string;
  sampleCommands: SampleCommand[];
  solverScript: SolverScript;
  mockArtifactData: MockArtifact;
  extractedFlag: string;
  flagHint: string;
  detectionRule: DetectionRule;
  relatedChallengeId?: number;
  tags: string[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
}

export interface KillChainStep {
  stepNumber: number;
  name: string;
  phase: string;
  redChallengeId: number;
  redTitle: string;
  redDescription: string;
  redTechnique: string;
  blueChallengeId: number;
  blueTitle: string;
  blueDescription: string;
  blueDetection: string;
}

export interface MitreTacticItem {
  tactic: string;
  techniqueId: string;
  name: string;
}

export interface MalwareIOCs {
  hashes: string[];
  ips: string[];
  domains: string[];
  registryKeys: string[];
  mutexes: string[];
  filePaths: string[];
}

export interface MalwareFileProperties {
  inputType: string;
  detectedFormat: string;
  entropy: number;
  suspectedPacker?: string;
  architecture?: string;
}

export interface MalwareBehavioralAnalysis {
  processExecution: string[];
  fileActivity: string[];
  registryActivity: string[];
  networkActivity: string[];
  defenseEvasion: string[];
}

export interface MalwareThreatReport {
  verdict: "MALICIOUS" | "SUSPICIOUS" | "BENIGN" | "UNKNOWN";
  threatFamily: string;
  riskScore: number;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  confidence: "VERY_HIGH" | "HIGH" | "MEDIUM";
  summary: string;
  fileProperties: MalwareFileProperties;
  behavioralAnalysis: MalwareBehavioralAnalysis;
  mitreAttackMapping: MitreTacticItem[];
  iocs: MalwareIOCs;
  yaraRule: string;
  remediationGuidance: string[];
}

