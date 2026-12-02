import { Challenge } from "../types/cyber";
import { ToolDownloadItem } from "./tacticalToolsModels";
import { CYBER_TACTICAL_TOOLS_REGISTRY } from "./tacticalToolsData";

// Bảng ánh xạ chuyên biệt từng thử thách sang danh sách công cụ tối ưu nhất
export const CHALLENGE_SPECIFIC_TOOL_KEYS: Record<number, string[]> = {
  2: ["evtx_dump", "hayabusa", "sigma_cli"],
  3: ["cyberchef", "hashcat"],
  4: ["hashcat", "cyberchef"],
  5: ["zimmerman_tools", "evtx_dump"],
  6: ["ghidra", "pe_bear", "cyberchef"],
  7: ["ghidra", "cyberchef", "pe_bear"],
  8: ["tshark", "scapy", "cyberchef"],
  9: ["tshark", "scapy"],
  12: ["volatility", "ghidra", "hayabusa"],
  13: ["tshark", "cyberchef"],
  14: ["sqlmap", "burpsuite"],
  15: ["impacket", "mimikatz"],
  16: ["impacket", "hashcat", "mimikatz"],
  17: ["evtx_dump", "hayabusa", "sigma_cli"],
  18: ["burpsuite", "sigma_cli"],
  19: ["cyberchef", "zimmerman_tools"],
  20: ["volatility", "ghidra", "pe_bear"],
  21: ["ghidra", "pe_bear"],
  22: ["burpsuite", "tshark"],
  23: ["zimmerman_tools", "evtx_dump"],
  24: ["zimmerman_tools", "evtx_dump"],
  25: ["mimikatz", "impacket", "volatility"],
  26: ["zimmerman_tools", "hayabusa"],
  27: ["pe_bear", "ghidra"],
  28: ["mimikatz", "impacket", "evtx_dump"],
  29: ["tshark", "cyberchef"],
  30: ["volatility", "ghidra"],
  31: ["cyberchef", "burpsuite"],
  32: ["tshark", "scapy"],
  33: ["burpsuite", "ghidra"],
  34: ["impacket", "mimikatz", "sigma_cli"],
  35: ["stego_suite", "cyberchef"],
  36: ["zimmerman_tools", "ghidra"],
  37: ["dnspy", "ghidra", "cyberchef"],
  38: ["cyberchef", "tshark"],
  39: ["ghidra", "cyberchef"],
  40: ["tshark", "cyberchef", "sigma_cli"],
  41: ["burpsuite", "cyberchef"],
  43: ["hayabusa", "evtx_dump", "sigma_cli"]
};

/**
 * Lấy danh sách công cụ tác chiến phù hợp nhất cho thử thách cụ thể,
 * đồng thời gắn lệnh thực chiến mẫu khớp với tên file artifact của bài.
 */
export function getRecommendedToolsForChallenge(challenge: Challenge): ToolDownloadItem[] {
  let toolKeys: string[] = [];

  if (CHALLENGE_SPECIFIC_TOOL_KEYS[challenge.id]) {
    toolKeys = [...CHALLENGE_SPECIFIC_TOOL_KEYS[challenge.id]];
  } else {
    // Thuật toán fallback dựa trên category và artifact
    const cat = challenge.category;
    const desc = (challenge.description + " " + (challenge.scenario || "")).toLowerCase();
    const artifacts = (challenge.keyArtifacts || []).join(" ").toLowerCase();

    if (cat === "HSCD" || artifacts.includes(".evtx") || desc.includes("event log")) {
      toolKeys.push("evtx_dump", "hayabusa");
    }
    if (artifacts.includes(".pcap") || desc.includes("pcap") || desc.includes("network")) {
      toolKeys.push("tshark", "scapy");
    }
    if (cat === "Mã độc" || desc.includes("malware") || desc.includes("reverse") || artifacts.includes(".exe")) {
      toolKeys.push("ghidra", "pe_bear");
    }
    if (desc.includes("memory") || artifacts.includes(".dmp") || artifacts.includes(".raw")) {
      toolKeys.push("volatility");
    }
    if (cat === "Web Exploit" || desc.includes("web") || desc.includes("sql") || desc.includes("jwt")) {
      toolKeys.push("burpsuite", "sqlmap");
    }
    if (cat === "WarmUp" || desc.includes("crypto") || desc.includes("base64") || desc.includes("xor")) {
      toolKeys.push("cyberchef");
    }

    if (toolKeys.length === 0) {
      toolKeys = ["cyberchef", "evtx_dump", "tshark"];
    }
  }

  // Khử trùng lặp
  const uniqueKeys = Array.from(new Set(toolKeys));

  // Chuyển key sang ToolDownloadItem và chèn thông tin tùy chỉnh cho bài
  return uniqueKeys
    .map(key => {
      const baseTool = CYBER_TACTICAL_TOOLS_REGISTRY[key];
      if (!baseTool) return null;

      // Nhân bản để tinh chỉnh riêng cho bài hiện tại
      const specializedTool: ToolDownloadItem = JSON.parse(JSON.stringify(baseTool));
      const artifactName = challenge.mockArtifactData?.filename || "artifact.raw";

      // Bổ sung cú pháp thực thi trực tiếp với artifact của bài
      if (key === "tshark") {
        specializedTool.usageGuide.exampleCommand = `tshark -r "${artifactName}" -Y "frame contains \\"CyberArena\\"" -T fields -e text`;
      } else if (key === "volatility") {
        specializedTool.usageGuide.exampleCommand = `vol -f "${artifactName}" windows.psscan`;
      } else if (key === "evtx_dump") {
        specializedTool.usageGuide.exampleCommand = `EvtxECmd.exe -f "${artifactName}" --csv ./investigation_out`;
      } else if (key === "hayabusa") {
        specializedTool.usageGuide.exampleCommand = `hayabusa csv-timeline -f "${artifactName}" -o ./timeline.csv --min-level medium`;
      } else if (key === "ghidra") {
        specializedTool.usageGuide.exampleCommand = `ghidraHeadless /tmp/Project Analysis -import "${artifactName}"`;
      } else if (key === "pe_bear") {
        specializedTool.usageGuide.exampleCommand = `PE-bear.exe "${artifactName}"`;
      } else if (key === "sqlmap") {
        specializedTool.usageGuide.exampleCommand = `sqlmap -u "http://target/api?id=1" --dbs --batch`;
      } else if (key === "cyberchef") {
        specializedTool.usageGuide.exampleCommand = `CyberChef Recipe: From_Base64 | XOR({'option':'Hex','string':'5a'})`;
      } else if (key === "hashcat") {
        specializedTool.usageGuide.exampleCommand = `hashcat -m 1000 "${artifactName}" /usr/share/wordlists/rockyou.txt`;
      } else if (key === "zimmerman_tools") {
        specializedTool.usageGuide.exampleCommand = `MFTECmd.exe -f "${artifactName}" --csv ./out`;
      } else if (key === "stego_suite") {
        specializedTool.usageGuide.exampleCommand = `zsteg -a "${artifactName}"`;
      } else if (key === "dnspy") {
        specializedTool.usageGuide.exampleCommand = `dnSpy.exe "${artifactName}"`;
      }

      // Tái tạo hàm getContent nếu có asset
      if (baseTool.downloadableAsset) {
        specializedTool.downloadableAsset = {
          ...baseTool.downloadableAsset,
          getContent: baseTool.downloadableAsset.getContent
        };
      }

      return specializedTool;
    })
    .filter((t): t is ToolDownloadItem => t !== null);
}
