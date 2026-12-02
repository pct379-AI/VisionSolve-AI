import { Challenge } from "../types/cyber";

export interface ToolDownloadLinks {
  officialSite?: string;
  github?: string;
  windows?: {
    label: string;
    url?: string;
    cmd?: string;
  };
  linux?: {
    label: string;
    url?: string;
    cmd?: string;
  };
  macos?: {
    label: string;
    url?: string;
    cmd?: string;
  };
  docker?: {
    label: string;
    runCmd: string;
  };
  webApp?: {
    label: string;
    url: string;
  };
}

export interface StepByStepTriage {
  step: number;
  title: string;
  detail: string;
  command?: string;
}

export interface ToolParameter {
  flag: string;
  type: string;
  description: string;
  example?: string;
}

export interface ToolUsageGuide {
  syntax: string;
  exampleCommand: string;
  explanation: string;
  stepByStepTriage?: StepByStepTriage[];
  parameters?: ToolParameter[];
  cheatsheet: string[];
  proTips?: string[];
  pitfalls?: string[];
}

export interface ToolDownloadItem {
  id: string;
  name: string;
  category: "forensic" | "reversing" | "network" | "osint" | "web" | "crypto" | "defense" | "identity";
  badge: string;
  badgeColor: string;
  description: string;
  officialSite?: string;
  downloadLinks?: ToolDownloadLinks;
  installGuide: {
    kaliUbuntu: string;
    macos?: string;
    windows: string;
    docker?: string;
  };
  usageGuide: ToolUsageGuide;
  downloadableAsset?: {
    filename: string;
    filetype: string;
    size: string;
    mime: string;
    getContent: (challenge?: Challenge) => string;
  };
}
