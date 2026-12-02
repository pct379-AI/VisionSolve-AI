export type MitreTactic =
  | "Reconnaissance"
  | "Initial Access"
  | "Execution"
  | "Persistence"
  | "Privilege Escalation"
  | "Defense Evasion"
  | "Credential Access"
  | "Discovery"
  | "Lateral Movement"
  | "Collection"
  | "Command and Control"
  | "Exfiltration"
  | "Impact";

export type IncidentPhase =
  | "Preparation"
  | "Detection"
  | "Containment"
  | "Eradication"
  | "Recovery"
  | "LessonsLearned";

export type AutomationLevel = "Automated" | "Semi-Automated" | "Manual";

export interface MitreTechnique {
  id: string; // e.g. "T1059", "T1003.001"
  name: string;
  tactic: MitreTactic;
  subTactic?: string;
  description: string;
  suggestedAction: string;
  recommendedPhase: IncidentPhase;
  defaultMinutes: number;
  automationLevel: AutomationLevel;
  scriptSnippet: string;
  mitreUrl: string;
}

export interface PlaybookActionItem {
  id: string;
  text: string;
  completed?: boolean;
}

export interface PlaybookStep {
  id: string;
  stepNumber: number;
  techniqueId: string;
  techniqueName: string;
  tactic: MitreTactic;
  phase: IncidentPhase;
  actionTitle: string;
  actionDescription: string;
  automationLevel: AutomationLevel;
  estimatedMinutes: number;
  assigneeRole: "SOC L1" | "SOC L2" | "Incident Commander" | "DFIR Specialist" | "Cloud Engineer" | "SysAdmin";
  commandScript: string;
  conditionNotes?: string;
  customNotes?: string;
  actionItems?: PlaybookActionItem[];
}

export interface IncidentPlaybook {
  id: string;
  title: string;
  description: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  category: "Ransomware" | "Credential Theft" | "Web Intrusion" | "Phishing & C2" | "Supply Chain" | "Data Exfiltration" | "Custom";
  targetThreatActors: string[];
  steps: PlaybookStep[];
  createdAt: number;
  updatedAt: number;
  tags: string[];
  version: string;
  isTemplate?: boolean;
}
