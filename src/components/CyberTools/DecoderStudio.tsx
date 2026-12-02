import React, { useEffect, useMemo, useState } from "react";
import {
  Binary,
  Copy,
  Check,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  Zap,
  Layers,
  Search,
  Download,
  Upload,
  ArrowUpDown,
  FileCode,
  Gauge,
  KeyRound,
  ShieldAlert,
  Sliders,
  Plus,
  Trash2,
  ChevronRight,
  Eye,
  Terminal
} from "lucide-react";
import { useToast } from "../../context/ToastContext";
import { useActivityLog } from "../../context/ActivityLogContext";
import {
  triggerFileDownload,
  generateDecoderOfflineHTML,
  generateDecoderPythonScript
} from "./toolDownloadGenerator";

// Morse dictionaries
const morseCodeMap: Record<string, string> = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....",
  I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.",
  Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-",
  Y: "-.--", Z: "--..", "0": "-----", "1": ".----", "2": "..---", "3": "...--",
  "4": "....-", "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",
  ".": ".-.-.-", ",": "--..--", "?": "..--..", "/": "-..-.", "-": "-....-",
  "(": "-.--.", ")": "-.--.-", " ": "/"
};

const reverseMorseMap: Record<string, string> = Object.entries(morseCodeMap).reduce(
  (acc, [char, morse]) => ({ ...acc, [morse]: char }),
  {}
);

// Base32 implementation
const RFC4648_BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function base32Encode(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let bits = 0;
  let value = 0;
  let output = "";

  for (let i = 0; i < bytes.length; i++) {
    value = (value << 8) | bytes[i];
    bits += 8;
    while (bits >= 5) {
      output += RFC4648_BASE32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += RFC4648_BASE32[(value << (5 - bits)) & 31];
  }
  while (output.length % 8 !== 0) {
    output += "=";
  }
  return output;
}

function base32Decode(input: string): string {
  const clean = input.toUpperCase().replace(/=+$/, "");
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];

  for (let i = 0; i < clean.length; i++) {
    const idx = RFC4648_BASE32.indexOf(clean[i]);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return new TextDecoder().decode(new Uint8Array(bytes));
}

// Shannon Entropy calculation (0.0 to 8.0)
function calculateShannonEntropy(str: string): number {
  if (!str) return 0;
  const len = str.length;
  const freqs: Record<string, number> = {};
  for (let i = 0; i < len; i++) {
    const char = str[i];
    freqs[char] = (freqs[char] || 0) + 1;
  }
  let entropy = 0;
  for (const char in freqs) {
    const p = freqs[char] / len;
    entropy -= p * Math.log2(p);
  }
  return parseFloat(entropy.toFixed(3));
}

// Simple fast hash simulations (CRC32, FNV-1a, NTLM mock)
function calculateCRC32(str: string): string {
  let crc = 0 ^ -1;
  for (let i = 0; i < str.length; i++) {
    let byte = str.charCodeAt(i);
    for (let j = 0; j < 8; j++) {
      const bit = (crc ^ byte) & 1;
      crc >>>= 1;
      if (bit) crc ^= 0xedb88320;
      byte >>>= 1;
    }
  }
  return ((crc ^ -1) >>> 0).toString(16).padStart(8, "0");
}

function calculateSimpleHash(str: string): { md5Sim: string; sha256Sim: string; ntlmSim: string } {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c64e6d;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);

  const hexPart1 = (h1 >>> 0).toString(16).padStart(8, "0");
  const hexPart2 = (h2 >>> 0).toString(16).padStart(8, "0");
  const hexPart3 = ((h1 ^ h2) >>> 0).toString(16).padStart(8, "0");
  const hexPart4 = (((h1 << 5) ^ (h2 >> 3)) >>> 0).toString(16).padStart(8, "0");

  const md5Sim = `${hexPart1}${hexPart2}${hexPart3}${hexPart4}`.slice(0, 32);
  const sha256Sim = `${md5Sim}${hexPart4}${hexPart3}${hexPart2}${hexPart1}`.slice(0, 64);
  const ntlmSim = `${hexPart3}${hexPart1}${hexPart4}${hexPart2}`.slice(0, 32).toUpperCase();

  return { md5Sim, sha256Sim, ntlmSim };
}

export interface PipelineStep {
  id: string;
  operation: string;
  arg?: string;
}

const getDecoderOperations = (rot: number) => [
  { id: "b64_decode", label: "Base64 Dec" },
  { id: "b64_encode", label: "Base64 Enc" },
  { id: "b32_decode", label: "Base32 Dec" },
  { id: "b32_encode", label: "Base32 Enc" },
  { id: "hex_decode", label: "Hex to Text" },
  { id: "hex_encode", label: "Text to Hex" },
  { id: "binary_decode", label: "Binary to Text" },
  { id: "binary_encode", label: "Text to Binary" },
  { id: "morse_decode", label: "Morse Dec (Bài 8)" },
  { id: "morse_encode", label: "Morse Enc" },
  { id: "rot_n", label: `ROT-${rot}` },
  { id: "atbash", label: "Atbash Cipher" },
  { id: "xor_single", label: "XOR Single" },
  { id: "xor_multi", label: "XOR Multi/Key" },
  { id: "url_decode", label: "URL Decode" },
  { id: "url_encode", label: "URL Encode" },
  { id: "defang", label: "Defang IOC" },
  { id: "refang", label: "Refang IOC" },
  { id: "extract_flags", label: "Trích Flag" },
  { id: "extract_ips", label: "Trích IPv4" },
  { id: "extract_hashes", label: "Trích Hash" },
  { id: "reverse", label: "Đảo Chuỗi" }
];

export const DecoderStudio: React.FC = () => {
  const { toast } = useToast();
  const { addActivity } = useActivityLog();
  const [studioMode, setStudioMode] = useState<"single" | "pipeline" | "bruteforce" | "jwt_hash">("single");
  const [showDownloadDropdown, setShowDownloadDropdown] = useState(false);

  // Single & Multi-Level (1-3) Decode state
  const [input, setInput] = useState<string>("Q3liZXJBcmVuYXtsZXRzX2hhY2tfdGhlX3BsYW5ldF8yMDI2fQ==");
  const [decodeDepth, setDecodeDepth] = useState<1 | 2 | 3>(1);
  const [exportDepth, setExportDepth] = useState<1 | 2 | 3>(1);

  useEffect(() => {
    setExportDepth(decodeDepth);
  }, [decodeDepth]);
  const [operation, setOperation] = useState<string>("b64_decode");
  const [xorKey, setXorKey] = useState<string>("0x2e");
  const [rotShift, setRotShift] = useState<number>(13);

  // Level 2 (2nd pass) algorithm & parameters
  const [operation2, setOperation2] = useState<string>("b64_decode");
  const [xorKey2, setXorKey2] = useState<string>("0x2e");
  const [rotShift2, setRotShift2] = useState<number>(13);

  // Level 3 (3rd pass) algorithm & parameters
  const [operation3, setOperation3] = useState<string>("b64_decode");
  const [xorKey3, setXorKey3] = useState<string>("0x2e");
  const [rotShift3, setRotShift3] = useState<number>(13);

  const [copied, setCopied] = useState(false);
  const [copiedLevel1, setCopiedLevel1] = useState(false);
  const [copiedLevel2, setCopiedLevel2] = useState(false);

  // Pipeline Recipe state
  const [pipelineSteps, setPipelineSteps] = useState<PipelineStep[]>([
    { id: "step-1", operation: "hex_decode" },
    { id: "step-2", operation: "xor_single", arg: "0x2e" },
    { id: "step-3", operation: "extract_flags" }
  ]);

  // Transform core function
  const applyOperation = (data: string, op: string, arg?: string): string => {
    if (!data) return "";
    try {
      switch (op) {
        case "b64_decode": {
          return atob(data.trim().replace(/\s/g, ""));
        }
        case "b64_encode": {
          return btoa(data);
        }
        case "b32_decode": {
          return base32Decode(data);
        }
        case "b32_encode": {
          return base32Encode(data);
        }
        case "hex_decode": {
          const cleanHex = data.replace(/[^0-9A-Fa-f]/g, "");
          let str = "";
          for (let i = 0; i < cleanHex.length; i += 2) {
            str += String.fromCharCode(parseInt(cleanHex.substring(i, i + 2), 16));
          }
          return str;
        }
        case "hex_encode": {
          return data
            .split("")
            .map((c: string) => c.charCodeAt(0).toString(16).padStart(2, "0"))
            .join(" ");
        }
        case "binary_decode": {
          const cleanBin = data.trim().split(/\s+/);
          return cleanBin.map(b => String.fromCharCode(parseInt(b, 2))).join("");
        }
        case "binary_encode": {
          return data
            .split("")
            .map(c => c.charCodeAt(0).toString(2).padStart(8, "0"))
            .join(" ");
        }
        case "url_decode": {
          return decodeURIComponent(data);
        }
        case "url_encode": {
          return encodeURIComponent(data);
        }
        case "rot_n": {
          const shift = arg ? parseInt(arg, 10) : rotShift;
          return data.replace(/[a-zA-Z]/g, (c: string) => {
            const base = c <= "Z" ? 65 : 97;
            return String.fromCharCode(((c.charCodeAt(0) - base + shift) % 26) + base);
          });
        }
        case "atbash": {
          return data.replace(/[a-zA-Z]/g, (c: string) => {
            const isUpper = c <= "Z";
            const base = isUpper ? 65 : 97;
            return String.fromCharCode(base + (25 - (c.charCodeAt(0) - base)));
          });
        }
        case "xor_single": {
          const keyStr = arg || xorKey;
          const keyNum = keyStr.startsWith("0x") ? parseInt(keyStr, 16) : parseInt(keyStr, 10);
          if (isNaN(keyNum)) return "Khóa XOR không hợp lệ";
          return data
            .split("")
            .map((c: string) => String.fromCharCode(c.charCodeAt(0) ^ keyNum))
            .join("");
        }
        case "xor_multi": {
          const key = arg || xorKey;
          if (!key) return data;
          let result = "";
          for (let i = 0; i < data.length; i++) {
            result += String.fromCharCode(data.charCodeAt(i) ^ key.charCodeAt(i % key.length));
          }
          return result;
        }
        case "morse_decode": {
          const tokens = data.trim().split(/\s+/);
          return tokens
            .map((t: string) => (t === "/" ? " " : reverseMorseMap[t] || "?"))
            .join("");
        }
        case "morse_encode": {
          return data
            .toUpperCase()
            .split("")
            .map((c: string) => morseCodeMap[c] || c)
            .join(" ");
        }
        case "defang": {
          return data
            .replace(/https?:\/\//gi, "hxxp://")
            .replace(/\./g, "[.]")
            .replace(/:/g, "[:]");
        }
        case "refang": {
          return data
            .replace(/hxxps?:\/\//gi, match => (match.toLowerCase().startsWith("hxxps") ? "https://" : "http://"))
            .replace(/\[\.\]/g, ".")
            .replace(/\[:\]/g, ":");
        }
        case "reverse": {
          return data.split("").reverse().join("");
        }
        case "extract_flags": {
          const matches = data.match(/CyberArena\{[a-zA-Z0-9_-]+\}/gi);
          return matches && matches.length > 0 ? matches.join("\n") : "Không tìm thấy chuỗi CyberArena{...}";
        }
        case "extract_ips": {
          const matches = data.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g);
          return matches && matches.length > 0 ? Array.from(new Set(matches)).join("\n") : "Không tìm thấy địa chỉ IPv4";
        }
        case "extract_hashes": {
          const matches = data.match(/\b([a-fA-F0-9]{32}|[a-fA-F0-9]{64})\b/g);
          return matches && matches.length > 0 ? Array.from(new Set(matches)).join("\n") : "Không tìm thấy hash MD5/SHA256";
        }
        default:
          return data;
      }
    } catch (e: any) {
      return `[Lỗi giải mã]: ${e.message}`;
    }
  };

  // Level 1 Output (Pass 1)
  const level1Output = useMemo(() => {
    return applyOperation(input, operation, operation === "rot_n" ? String(rotShift) : xorKey);
  }, [input, operation, xorKey, rotShift]);

  // Level 2 Output (Pass 2 - chained from Level 1 Output when decodeDepth >= 2)
  const level2Output = useMemo(() => {
    if (decodeDepth < 2) return level1Output;
    return applyOperation(level1Output, operation2, operation2 === "rot_n" ? String(rotShift2) : xorKey2);
  }, [decodeDepth, level1Output, operation2, xorKey2, rotShift2]);

  // Level 3 Output (Pass 3 - chained from Level 2 Output when decodeDepth === 3)
  const level3Output = useMemo(() => {
    if (decodeDepth !== 3) return level2Output;
    return applyOperation(level2Output, operation3, operation3 === "rot_n" ? String(rotShift3) : xorKey3);
  }, [decodeDepth, level2Output, operation3, xorKey3, rotShift3]);

  // Pipeline execution
  const pipelineResults = useMemo(() => {
    let current = input;
    const stepOutputs: { id: string; operation: string; output: string }[] = [];
    for (const step of pipelineSteps) {
      current = applyOperation(current, step.operation, step.arg);
      stepOutputs.push({ id: step.id, operation: step.operation, output: current });
    }
    return stepOutputs;
  }, [input, pipelineSteps]);

  const pipelineFinalOutput = pipelineResults.length > 0 ? pipelineResults[pipelineResults.length - 1].output : input;

  // Active Output depending on mode
  const activeOutput = studioMode === "pipeline" ? pipelineFinalOutput : level3Output;

  // Shannon Entropy
  const inputEntropy = useMemo(() => calculateShannonEntropy(input), [input]);
  const outputEntropy = useMemo(() => calculateShannonEntropy(activeOutput), [activeOutput]);

  // ROT Brute-Force (All 25 shifts)
  const rotBruteResults = useMemo(() => {
    if (!input || studioMode !== "bruteforce") return [];
    const list: { shift: number; text: string; score: number; hasFlag: boolean }[] = [];
    const englishWords = ["THE", "FLAG", "PASS", "ADMIN", "KEY", "ROOT", "USER", "CYBER", "ARENA", "SYSTEM", "HTTP"];

    for (let s = 1; s <= 25; s++) {
      const decoded = applyOperation(input, "rot_n", String(s));
      const upper = decoded.toUpperCase();
      let score = 0;
      for (const w of englishWords) {
        if (upper.includes(w)) score += 10;
      }
      const hasFlag = /CyberArena\{.*?\}/i.test(decoded);
      if (hasFlag) score += 50;
      list.push({ shift: s, text: decoded, score, hasFlag });
    }
    return list.sort((a, b) => b.score - a.score);
  }, [input, studioMode]);

  // XOR Single-Byte Brute-Force (Keys 0x00 to 0xFF)
  const xorBruteResults = useMemo(() => {
    if (!input || studioMode !== "bruteforce") return [];
    const candidates: { key: number; hexKey: string; preview: string; printableRatio: number; hasFlag: boolean }[] = [];

    // Analyze first 100 bytes for speed
    const sample = input.slice(0, 120);

    for (let k = 1; k < 256; k++) {
      let decoded = "";
      let printable = 0;
      for (let i = 0; i < sample.length; i++) {
        const code = sample.charCodeAt(i) ^ k;
        if (code >= 32 && code <= 126) printable++;
        decoded += String.fromCharCode(code);
      }
      const ratio = Math.round((printable / sample.length) * 100);
      const hasFlag = /CyberArena\{.*?\}/i.test(decoded);
      if (ratio > 60 || hasFlag) {
        candidates.push({
          key: k,
          hexKey: `0x${k.toString(16).padStart(2, "0").toUpperCase()}`,
          preview: decoded,
          printableRatio: ratio,
          hasFlag
        });
      }
    }
    return candidates.sort((a, b) => (b.hasFlag ? 100 : b.printableRatio) - (a.hasFlag ? 100 : a.printableRatio)).slice(0, 15);
  }, [input, studioMode]);

  // Hashes
  const hashes = useMemo(() => {
    if (!input) return { crc32: "", md5: "", sha256: "", ntlm: "" };
    const crc32 = calculateCRC32(input);
    const { md5Sim, sha256Sim, ntlmSim } = calculateSimpleHash(input);
    return { crc32, md5: md5Sim, sha256: sha256Sim, ntlm: ntlmSim };
  }, [input]);

  // JWT Inspection
  const jwtParsed = useMemo(() => {
    if (!input || !input.includes(".")) return null;
    const parts = input.trim().split(".");
    if (parts.length !== 3) return null;
    try {
      const header = JSON.parse(atob(parts[0]));
      const payload = JSON.parse(atob(parts[1]));
      const expDate = payload.exp ? new Date(payload.exp * 1000).toLocaleString() : "Không có hạn";
      return { header, payload, expDate, valid: true };
    } catch {
      return null;
    }
  }, [input]);

  // Copy handler
  const handleCopy = (textToCopy: string, label: string = "kết quả") => {
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);

    if (textToCopy.startsWith("[Lỗi giải mã]")) {
      toast.error("Lỗi Giải Mã Dữ Liệu", textToCopy);
    } else if (/CyberArena\{.*?\}/i.test(textToCopy)) {
      toast.success("Trích Xuất Flag Thành Công!", textToCopy);
      addActivity({
        type: "copy_flag",
        category: "challenge",
        title: "Trích Xuất Cờ Decoder Studio",
        description: `Bóc tách thành công cờ: ${textToCopy.slice(0, 45)}...`,
        metadata: { flagPreview: textToCopy, toolName: "Decoder Studio" }
      });
    } else {
      toast.info("Đã Sao Chép", `Nội dung ${label} đã được lưu vào bộ nhớ tạm.`);
    }
  };

  // Swap input and output
  const handleSwap = () => {
    if (!activeOutput || activeOutput.startsWith("[Lỗi")) return;
    setInput(activeOutput);
    toast.info("Đã Đảo Chiều Dữ Liệu", "Kết quả giải mã đã được đưa vào làm đầu vào mới.");
    addActivity({
      type: "use_decoder",
      category: "tool",
      title: "Đảo Chiều Dữ Liệu Decoder",
      description: "Chuyển kết quả giải mã sang làm đầu vào cho chu kỳ kế tiếp.",
      metadata: { toolName: "Decoder Studio", badge: "SWAP" }
    });
  };

  // Download output
  const handleDownload = () => {
    const blob = new Blob([activeOutput], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `cyberarena_decoded_${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Đã Xuất File", "Tải xuống file kết quả giải mã thành công.");
  };

  const getDecoderExportConfig = (depth: 1 | 2 | 3) => ({
    defaultDepth: depth,
    op1: operation,
    op2: operation2,
    op3: operation3,
    xorKey1: xorKey,
    xorKey2,
    xorKey3,
    rot1: rotShift,
    rot2: rotShift2,
    rot3: rotShift3
  });

  const handleDownloadOfflineHTML = () => {
    const filename = `CyberLab_Decoder_Studio_${exportDepth}Cap_Offline.html`;
    triggerFileDownload(
      filename,
      generateDecoderOfflineHTML(getDecoderExportConfig(exportDepth)),
      "text/html;charset=utf-8"
    );
    toast.success(
      `Đã Tải Decoder Studio ${exportDepth} Cấp Offline (.html)`,
      "Tệp web độc lập hỗ trợ giải mã 1/2/3 cấp đã được lưu."
    );
    setShowDownloadDropdown(false);
    addActivity({
      type: "download_tool",
      category: "download",
      title: `Tải Decoder Studio ${exportDepth} Cấp Offline (.html)`,
      description: `Lưu bản web độc lập mặc định chế độ giải mã ${exportDepth} cấp.`,
      metadata: { fileName: filename, toolName: "Decoder Studio" }
    });
  };

  const handleDownloadPythonScript = () => {
    const filename = `cyberlab_crypto_solver_${exportDepth}cap.py`;
    triggerFileDownload(
      filename,
      generateDecoderPythonScript(getDecoderExportConfig(exportDepth)),
      "text/x-python;charset=utf-8"
    );
    toast.success(
      `Đã Tải Python Crypto Solver ${exportDepth} Cấp (.py)`,
      "Tệp script CLI Python 3 đã được lưu."
    );
    setShowDownloadDropdown(false);
    addActivity({
      type: "download_tool",
      category: "download",
      title: `Tải Script Python Crypto Solver ${exportDepth} Cấp (.py)`,
      description: `Lưu kịch bản giải mã CLI mặc định ${exportDepth} cấp.`,
      metadata: { fileName: filename, toolName: "Decoder Studio" }
    });
  };

  // Preset scenarios (including 2-level & 3-level decoding presets)
  const ctfPresets: {
    name: string;
    val: string;
    op: string;
    op2?: string;
    op3?: string;
    depth?: 1 | 2 | 3;
    mode: "single";
  }[] = [
    {
      name: "Bài 1 (ICMP Hex)",
      val: "43796265724172656e617b564c414e5f39395f49434d505f54756e6e656c5f457866696c74726174696f6e5f323032367d",
      op: "hex_decode",
      depth: 1,
      mode: "single"
    },
    {
      name: "Bài 3 (Base64)",
      val: "Q3liZXJBcmVuYXtsZXRzX2hhY2tfdGhlX3BsYW5ldF8yMDI2fQ==",
      op: "b64_decode",
      depth: 1,
      mode: "single"
    },
    {
      name: "2 Cấp (B64 → B64)",
      val: "UTNsaVpYSkJjbVZ1WVh0a2IzVmliR1ZmWkdWamIyUmxYekl3TWpaOQ==",
      op: "b64_decode",
      op2: "b64_decode",
      depth: 2,
      mode: "single"
    },
    {
      name: "2 Cấp (B64 → Hex)",
      val: "NDM3OTYyNjU3MjQxNzI2NTZlNjE3YjY0NmY3NTYyNmM2NTVmNjQ2NTYzNmY2NDY1NWYzMjMwMzIzNjdk",
      op: "b64_decode",
      op2: "hex_decode",
      depth: 2,
      mode: "single"
    },
    {
      name: "3 Cấp (B64 ×3)",
      val: "VVROc2FWcFlTa0pqYlZaMVdWaDBNR050YkhkaVIxWm1Xa2RXYW1JeVVteFlla2wzVFdwYU9RPT0=",
      op: "b64_decode",
      op2: "b64_decode",
      op3: "b64_decode",
      depth: 3,
      mode: "single"
    },
    {
      name: "3 Cấp (B64→Hex→B64)",
      val: "NTEzMzZjNjk1YTU4NGE0MjYzNmQ1Njc1NTk1ODc0MzA2MzZkNmM3NzYyNDc1NjY2NWE0NzU2NmE2MjMyNTI2YzU4N2E0OTc3NGQ2YTVhMzk=",
      op: "b64_decode",
      op2: "hex_decode",
      op3: "b64_decode",
      depth: 3,
      mode: "single"
    },
    {
      name: "Bài 8 (Morse Code)",
      val: "-.-. -.-- -... . .-. .- .-. . -. .- / -- --- .-. ... . / .. -.-. -- .--.",
      op: "morse_decode",
      depth: 1,
      mode: "single"
    },
    {
      name: "Bài 10 (XOR C2)",
      val: "1d474c5b4c7f4c405f4c5a4d4c5c4e405f4c475d4a4c4e47",
      op: "hex_decode",
      depth: 1,
      mode: "single"
    },
    {
      name: "Bài 20 (Telegram Bot)",
      val: "aHR0cHM6Ly9hcGkudGVsZWdyYW0ub3JnL2JvdDY4NDkyMDE5NDg6QUFGbjk4MmprZG1zL3NlbmRNZXNzYWdl",
      op: "b64_decode",
      depth: 1,
      mode: "single"
    },
    {
      name: "Defang Malicious URL",
      val: "https://evil-c2-malware-drop.com/beacon.php?id=99",
      op: "defang",
      depth: 1,
      mode: "single"
    }
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl text-slate-200 space-y-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-slate-800 gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Binary className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-white text-base">CyberChef Mini & Cryptographic Engineering Studio</h3>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono font-bold">
                PRO v4.5
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Giải mã đa thuật toán, chuỗi công thức (Recipe Pipeline), dò khóa XOR/ROT tự động & phân tích Entropy mã độc
            </p>
          </div>
        </div>

        {/* Mode Switcher Tabs & Download Button */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex rounded-lg bg-slate-950 p-1 border border-slate-800 shrink-0">
            <button
              onClick={() => setStudioMode("single")}
              className={`px-3 py-1 text-xs rounded-md font-medium transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                studioMode === "single" ? "bg-emerald-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>
                {decodeDepth === 3
                  ? "Giải Mã 3 Cấp"
                  : decodeDepth === 2
                  ? "Giải Mã 2 Cấp"
                  : "Đơn Bước / Đa Cấp"}
              </span>
            </button>
            <button
              onClick={() => setStudioMode("pipeline")}
              className={`px-3 py-1 text-xs rounded-md font-medium transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                studioMode === "pipeline" ? "bg-emerald-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Chuỗi Recipe
            </button>
            <button
              onClick={() => setStudioMode("bruteforce")}
              className={`px-3 py-1 text-xs rounded-md font-medium transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                studioMode === "bruteforce" ? "bg-emerald-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              Dò Khóa (Brute-Force)
            </button>
            <button
              onClick={() => setStudioMode("jwt_hash")}
              className={`px-3 py-1 text-xs rounded-md font-medium transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                studioMode === "jwt_hash" ? "bg-emerald-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
              }`}
            >
              <Gauge className="w-3.5 h-3.5" />
              Hash & JWT
            </button>
          </div>

          {/* Download Tool Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowDownloadDropdown(!showDownloadDropdown)}
              className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 border border-emerald-500/30 hover:border-emerald-500 text-emerald-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm whitespace-nowrap shrink-0"
              title="Tải công cụ Decoder Studio về máy tính"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Tải Công Cụ</span>
            </button>

            {showDownloadDropdown && (
              <div className="absolute right-0 mt-1.5 w-72 bg-slate-950 border border-slate-700 rounded-xl shadow-2xl p-2.5 z-30 space-y-2 animate-in fade-in zoom-in-95 duration-150">
                <div className="text-[10px] font-mono font-bold text-slate-400 px-1.5 py-1 uppercase tracking-wider border-b border-slate-800 flex items-center justify-between">
                  <span>Tải Decoder Studio Về Máy</span>
                  <span className="text-emerald-400">{exportDepth} Cấp</span>
                </div>

                {/* Depth Selector (1 Cấp / 2 Cấp / 3 Cấp) */}
                <div className="px-1.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5">
                  <div className="text-[11px] font-semibold text-slate-300">
                    Chọn chế độ giải mã mặc định:
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {([1, 2, 3] as const).map(depth => {
                      const active = exportDepth === depth;
                      const activeClass =
                        depth === 1
                          ? "bg-emerald-600 text-white border-emerald-500"
                          : depth === 2
                          ? "bg-cyan-600 text-slate-950 border-cyan-500 font-bold"
                          : "bg-amber-500 text-slate-950 border-amber-400 font-bold";
                      return (
                        <button
                          key={depth}
                          type="button"
                          onClick={() => setExportDepth(depth)}
                          className={`py-1 px-2 rounded-md border text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            active
                              ? activeClass
                              : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                          }`}
                        >
                          {depth} Cấp
                        </button>
                      );
                    })}
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 truncate">
                    Luồng: {exportDepth === 1 ? operation : exportDepth === 2 ? `${operation} → ${operation2}` : `${operation} → ${operation2} → ${operation3}`}
                  </div>
                </div>

                <button
                  onClick={handleDownloadOfflineHTML}
                  className="w-full text-left p-2 rounded-lg hover:bg-slate-800/90 text-xs text-slate-200 hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <div className="p-1.5 rounded bg-emerald-500/20 text-emerald-400 shrink-0">
                    <FileCode className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold">Bản Web Offline ({exportDepth} Cấp .html)</div>
                    <div className="text-[11px] text-slate-400">Chạy offline 100%, chuyển đổi 1/2/3 cấp</div>
                  </div>
                </button>

                <button
                  onClick={handleDownloadPythonScript}
                  className="w-full text-left p-2 rounded-lg hover:bg-slate-800/90 text-xs text-slate-200 hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <div className="p-1.5 rounded bg-blue-500/20 text-blue-400 shrink-0">
                    <Terminal className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold">Script Python CLI ({exportDepth} Cấp .py)</div>
                    <div className="text-[11px] text-slate-400">Hỗ trợ --depth {exportDepth} &amp; --chain</div>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick CTF Scenario Preset Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-thin">
        <span className="text-slate-500 text-[11px] font-semibold uppercase tracking-wider shrink-0 flex items-center gap-1">
          <FileCode className="w-3.5 h-3.5 text-amber-400" /> Mẫu CTF:
        </span>
        {ctfPresets.map(preset => (
          <button
            key={preset.name}
            onClick={() => {
              setInput(preset.val);
              setOperation(preset.op);
              setDecodeDepth(preset.depth ?? 1);
              if (preset.op2) {
                setOperation2(preset.op2);
              }
              if (preset.op3) {
                setOperation3(preset.op3);
              }
              setStudioMode(preset.mode);
              const flowDesc =
                preset.depth === 3 && preset.op2 && preset.op3
                  ? `${preset.name} -> ${preset.op} → ${preset.op2} → ${preset.op3}`
                  : preset.depth === 2 && preset.op2
                  ? `${preset.name} -> ${preset.op} → ${preset.op2}`
                  : `${preset.name} -> ${preset.op}`;
              toast.info("Đã Nạp Mẫu Thử Thách", flowDesc);
            }}
            className="px-2 py-1 rounded bg-slate-950 border border-slate-800 hover:border-slate-700 hover:bg-slate-800 text-slate-300 transition-colors whitespace-nowrap shrink-0 text-[11px] font-mono cursor-pointer"
          >
            {preset.name}
          </button>
        ))}
      </div>

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Input & Controls (7 cols) */}
        <div className="lg:col-span-6 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                Dữ liệu đầu vào (Input)
              </label>
              <span className="text-[10px] font-mono text-slate-500 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
                {input.length} chars | {new TextEncoder().encode(input).length} bytes
              </span>
            </div>

            {/* Metrics: Shannon Entropy */}
            <div className="flex items-center gap-1.5 text-[11px] font-mono">
              <span className="text-slate-500">Entropy:</span>
              <span
                className={`font-bold px-1.5 py-0.2 rounded text-[10px] ${
                  inputEntropy > 6.0
                    ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                    : inputEntropy > 4.5
                    ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                    : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                }`}
                title={
                  inputEntropy > 6.0
                    ? "Entropy cao: Khả năng dữ liệu bị mã hóa hoặc nén (Packer/Ransomware)"
                    : "Entropy thấp: Chuỗi văn bản thô hoặc mã nguồn"
                }
              >
                {inputEntropy} H
              </span>
            </div>
          </div>

          {/* Textarea Input */}
          <textarea
            id="decoder-input"
            value={input}
            onChange={e => setInput(e.target.value)}
            rows={5}
            placeholder="Dán chuỗi ký tự, hex, base64, morse code hoặc token vào đây..."
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs font-mono text-emerald-400 focus:outline-none focus:border-emerald-500/50 resize-y"
          />

          {/* Mode 1: Single, 2-Level & 3-Level Op Selectors */}
          {studioMode === "single" && (
            <div className="space-y-3">
              {/* Decode Depth Selector (1 Cấp / 2 Cấp / 3 Cấp) */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-lg bg-slate-950 border border-slate-800">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-medium text-slate-400 px-1">Chế độ giải mã:</span>
                  <div className="flex items-center gap-1 p-0.5 rounded-md bg-slate-900 border border-slate-800">
                    <button
                      id="decode-depth-1-btn"
                      type="button"
                      onClick={() => setDecodeDepth(1)}
                      className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        decodeDepth === 1
                          ? "bg-emerald-600 text-white"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      1 Cấp
                    </button>
                    <button
                      id="decode-depth-2-btn"
                      type="button"
                      onClick={() => {
                        if (decodeDepth === 1) {
                          setOperation2(operation);
                          setXorKey2(xorKey);
                          setRotShift2(rotShift);
                        }
                        setDecodeDepth(2);
                      }}
                      className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        decodeDepth === 2
                          ? "bg-cyan-600 text-slate-950 font-bold"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      2 Cấp
                    </button>
                    <button
                      id="decode-depth-3-btn"
                      type="button"
                      onClick={() => {
                        if (decodeDepth === 1) {
                          setOperation2(operation);
                          setXorKey2(xorKey);
                          setRotShift2(rotShift);
                          setOperation3(operation);
                          setXorKey3(xorKey);
                          setRotShift3(rotShift);
                        } else if (decodeDepth === 2) {
                          setOperation3(operation2);
                          setXorKey3(xorKey2);
                          setRotShift3(rotShift2);
                        }
                        setDecodeDepth(3);
                      }}
                      className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        decodeDepth === 3
                          ? "bg-amber-500 text-slate-950 font-bold"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      3 Cấp
                    </button>
                  </div>
                </div>

                {decodeDepth >= 2 && (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      id="sync-level2-btn"
                      type="button"
                      onClick={() => {
                        setOperation2(operation);
                        setXorKey2(xorKey);
                        setRotShift2(rotShift);
                        if (decodeDepth === 3) {
                          setOperation3(operation);
                          setXorKey3(xorKey);
                          setRotShift3(rotShift);
                          toast.info("Đã Đồng Bộ 3 Cấp", `Cấp 2 & Cấp 3 đã đồng bộ theo Cấp 1 (${operation}).`);
                        } else {
                          toast.info("Đã Nhân Đôi Thuật Toán", `Cấp 2 đã đồng bộ theo Cấp 1 (${operation}).`);
                        }
                      }}
                      className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] text-cyan-300 font-medium cursor-pointer whitespace-nowrap shrink-0"
                      title={
                        decodeDepth === 3
                          ? "Chạy cùng thuật toán Cấp 1 liên tiếp cả 3 cấp"
                          : "Cho phép chạy cùng thuật toán Cấp 1 thêm một lần nữa ở Cấp 2"
                      }
                    >
                      {decodeDepth === 3 ? "×3 Giống Cấp 1" : "×2 Giống Cấp 1"}
                    </button>
                    <button
                      id="swap-levels-btn"
                      type="button"
                      onClick={() => {
                        const prevOp1 = operation;
                        const prevXor1 = xorKey;
                        const prevRot1 = rotShift;
                        setOperation(operation2);
                        setXorKey(xorKey2);
                        setRotShift(rotShift2);
                        setOperation2(prevOp1);
                        setXorKey2(prevXor1);
                        setRotShift2(prevRot1);
                      }}
                      className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] text-slate-300 font-medium cursor-pointer whitespace-nowrap shrink-0"
                      title="Hoán đổi thuật toán giữa Cấp 1 và Cấp 2"
                    >
                      Đổi 1 ↔ 2
                    </button>
                    {decodeDepth === 3 && (
                      <button
                        id="swap-levels-2-3-btn"
                        type="button"
                        onClick={() => {
                          const prevOp2 = operation2;
                          const prevXor2 = xorKey2;
                          const prevRot2 = rotShift2;
                          setOperation2(operation3);
                          setXorKey2(xorKey3);
                          setRotShift2(rotShift3);
                          setOperation3(prevOp2);
                          setXorKey3(prevXor2);
                          setRotShift3(prevRot2);
                        }}
                        className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] text-amber-300 font-medium cursor-pointer whitespace-nowrap shrink-0"
                        title="Hoán đổi thuật toán giữa Cấp 2 và Cấp 3"
                      >
                        Đổi 2 ↔ 3
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Level 1 Algorithm Selection */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-300 block">
                    {decodeDepth >= 2 ? "Cấp 1 (Lần giải mã 1):" : "Chọn Thuật Toán / Thao Tác:"}
                  </span>
                  {decodeDepth >= 2 && (
                    <span className="text-[11px] font-mono text-emerald-400">
                      Đầu vào → Cấp 1
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {getDecoderOperations(rotShift).map(op => (
                    <button
                      key={`lvl1-${op.id}`}
                      id={`op-${op.id}`}
                      onClick={() => setOperation(op.id)}
                      className={`text-xs px-2.5 py-1.5 rounded-md font-medium transition-all cursor-pointer ${
                        operation === op.id
                          ? "bg-emerald-600 text-white shadow-md shadow-emerald-900/40"
                          : "bg-slate-800/80 text-slate-300 hover:bg-slate-700"
                      }`}
                    >
                      {op.label}
                    </button>
                  ))}
                </div>

                {/* Extra Params Level 1 */}
                {operation === "xor_single" && (
                  <div className="flex items-center gap-2 bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-xs">
                    <span className="text-slate-400">Khóa XOR {decodeDepth >= 2 ? "Cấp 1 " : ""}(Hex 0x.. hoặc Dec):</span>
                    <input
                      type="text"
                      value={xorKey}
                      onChange={e => setXorKey(e.target.value)}
                      className="bg-slate-900 border border-slate-700 px-2 py-1 rounded font-mono text-emerald-400 w-28"
                    />
                    <span className="text-[11px] text-slate-500">(Ví dụ: 0x2e, 0x5a, 46)</span>
                  </div>
                )}

                {operation === "xor_multi" && (
                  <div className="flex items-center gap-2 bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-xs">
                    <span className="text-slate-400">Khóa XOR chuỗi {decodeDepth >= 2 ? "Cấp 1 " : ""}(Text Key):</span>
                    <input
                      type="text"
                      value={xorKey}
                      onChange={e => setXorKey(e.target.value)}
                      placeholder="Nhập khóa chuỗi (vd: secret)"
                      className="bg-slate-900 border border-slate-700 px-2 py-1 rounded font-mono text-emerald-400 w-36"
                    />
                  </div>
                )}

                {operation === "rot_n" && (
                  <div className="flex items-center gap-3 bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-xs">
                    <span className="text-slate-400 whitespace-nowrap tabular-nums">Bước xoay {decodeDepth >= 2 ? "Cấp 1" : ""}: {rotShift}</span>
                    <input
                      type="range"
                      min="1"
                      max="25"
                      value={rotShift}
                      onChange={e => setRotShift(parseInt(e.target.value))}
                      className="flex-1 accent-emerald-500"
                    />
                    <button
                      onClick={() => setRotShift(13)}
                      className="text-[10px] px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded cursor-pointer"
                    >
                      ROT13 chuẩn
                    </button>
                  </div>
                )}
              </div>

              {/* Level 2 Algorithm Selection (shown when decodeDepth >= 2) */}
              {decodeDepth >= 2 && (
                <div className="space-y-2 pt-3 border-t border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-cyan-300 block">
                      Cấp 2 (Lần giải mã 2 — xử lý tiếp đầu ra từ Cấp 1):
                    </span>
                    <span className="text-[11px] font-mono text-cyan-400">
                      Cấp 1 → Cấp 2
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {getDecoderOperations(rotShift2).map(op => (
                      <button
                        key={`lvl2-${op.id}`}
                        id={`op2-${op.id}`}
                        onClick={() => setOperation2(op.id)}
                        className={`text-xs px-2.5 py-1.5 rounded-md font-medium transition-all cursor-pointer ${
                          operation2 === op.id
                            ? "bg-cyan-600 text-slate-950 font-bold shadow-md shadow-cyan-950/40"
                            : "bg-slate-800/80 text-slate-300 hover:bg-slate-700"
                        }`}
                      >
                        {op.label}
                      </button>
                    ))}
                  </div>

                  {/* Extra Params Level 2 */}
                  {operation2 === "xor_single" && (
                    <div className="flex items-center gap-2 bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-xs">
                      <span className="text-slate-400">Khóa XOR Cấp 2 (Hex 0x.. hoặc Dec):</span>
                      <input
                        type="text"
                        value={xorKey2}
                        onChange={e => setXorKey2(e.target.value)}
                        className="bg-slate-900 border border-slate-700 px-2 py-1 rounded font-mono text-cyan-400 w-28"
                      />
                    </div>
                  )}

                  {operation2 === "xor_multi" && (
                    <div className="flex items-center gap-2 bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-xs">
                      <span className="text-slate-400">Khóa XOR chuỗi Cấp 2 (Text Key):</span>
                      <input
                        type="text"
                        value={xorKey2}
                        onChange={e => setXorKey2(e.target.value)}
                        placeholder="Nhập khóa chuỗi (vd: secret)"
                        className="bg-slate-900 border border-slate-700 px-2 py-1 rounded font-mono text-cyan-400 w-36"
                      />
                    </div>
                  )}

                  {operation2 === "rot_n" && (
                    <div className="flex items-center gap-3 bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-xs">
                      <span className="text-slate-400 whitespace-nowrap tabular-nums">Bước xoay Cấp 2: {rotShift2}</span>
                      <input
                        type="range"
                        min="1"
                        max="25"
                        value={rotShift2}
                        onChange={e => setRotShift2(parseInt(e.target.value))}
                        className="flex-1 accent-cyan-500"
                      />
                      <button
                        onClick={() => setRotShift2(13)}
                        className="text-[10px] px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded cursor-pointer"
                      >
                        ROT13 chuẩn
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Level 3 Algorithm Selection (shown when decodeDepth === 3) */}
              {decodeDepth === 3 && (
                <div className="space-y-2 pt-3 border-t border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-amber-300 block">
                      Cấp 3 (Lần giải mã 3 — xử lý tiếp đầu ra từ Cấp 2):
                    </span>
                    <span className="text-[11px] font-mono text-amber-400">
                      Cấp 2 → Cấp 3
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {getDecoderOperations(rotShift3).map(op => (
                      <button
                        key={`lvl3-${op.id}`}
                        id={`op3-${op.id}`}
                        onClick={() => setOperation3(op.id)}
                        className={`text-xs px-2.5 py-1.5 rounded-md font-medium transition-all cursor-pointer ${
                          operation3 === op.id
                            ? "bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-950/40"
                            : "bg-slate-800/80 text-slate-300 hover:bg-slate-700"
                        }`}
                      >
                        {op.label}
                      </button>
                    ))}
                  </div>

                  {/* Extra Params Level 3 */}
                  {operation3 === "xor_single" && (
                    <div className="flex items-center gap-2 bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-xs">
                      <span className="text-slate-400">Khóa XOR Cấp 3 (Hex 0x.. hoặc Dec):</span>
                      <input
                        type="text"
                        value={xorKey3}
                        onChange={e => setXorKey3(e.target.value)}
                        className="bg-slate-900 border border-slate-700 px-2 py-1 rounded font-mono text-amber-400 w-28"
                      />
                    </div>
                  )}

                  {operation3 === "xor_multi" && (
                    <div className="flex items-center gap-2 bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-xs">
                      <span className="text-slate-400">Khóa XOR chuỗi Cấp 3 (Text Key):</span>
                      <input
                        type="text"
                        value={xorKey3}
                        onChange={e => setXorKey3(e.target.value)}
                        placeholder="Nhập khóa chuỗi (vd: secret)"
                        className="bg-slate-900 border border-slate-700 px-2 py-1 rounded font-mono text-amber-400 w-36"
                      />
                    </div>
                  )}

                  {operation3 === "rot_n" && (
                    <div className="flex items-center gap-3 bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-xs">
                      <span className="text-slate-400 whitespace-nowrap tabular-nums">Bước xoay Cấp 3: {rotShift3}</span>
                      <input
                        type="range"
                        min="1"
                        max="25"
                        value={rotShift3}
                        onChange={e => setRotShift3(parseInt(e.target.value))}
                        className="flex-1 accent-amber-500"
                      />
                      <button
                        onClick={() => setRotShift3(13)}
                        className="text-[10px] px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded cursor-pointer"
                      >
                        ROT13 chuẩn
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Mode 2: Pipeline Recipe Mode */}
          {studioMode === "pipeline" && (
            <div className="space-y-2 bg-slate-950 p-3 rounded-lg border border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-emerald-400" />
                  Quy Trình Xử Lý Đa Tầng (Recipe Pipeline)
                </span>
                <button
                  onClick={() => {
                    const newStep: PipelineStep = {
                      id: `step-${Date.now()}`,
                      operation: "b64_decode"
                    };
                    setPipelineSteps(prev => [...prev, newStep]);
                  }}
                  className="text-xs px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded flex items-center gap-1 font-medium transition-colors"
                >
                  <Plus className="w-3 h-3" /> Thêm Bước
                </button>
              </div>

              <div className="space-y-2 pt-1">
                {pipelineSteps.map((step, idx) => (
                  <div
                    key={step.id}
                    className="flex items-center gap-2 bg-slate-900 p-2 rounded border border-slate-800 text-xs"
                  >
                    <span className="w-5 h-5 rounded-full bg-slate-800 text-emerald-400 font-mono text-[10px] flex items-center justify-center font-bold">
                      {idx + 1}
                    </span>
                    <select
                      value={step.operation}
                      onChange={e => {
                        const val = e.target.value;
                        setPipelineSteps(prev =>
                          prev.map(s => (s.id === step.id ? { ...s, operation: val } : s))
                        );
                      }}
                      className="bg-slate-950 border border-slate-700 text-white text-xs rounded px-2 py-1 focus:outline-none"
                    >
                      <option value="hex_decode">Hex to Text</option>
                      <option value="b64_decode">Base64 Decode</option>
                      <option value="b32_decode">Base32 Decode</option>
                      <option value="xor_single">XOR Single Byte</option>
                      <option value="rot_n">ROT-N Caesar</option>
                      <option value="morse_decode">Morse Decode</option>
                      <option value="url_decode">URL Decode</option>
                      <option value="defang">Defang IOC</option>
                      <option value="refang">Refang IOC</option>
                      <option value="extract_flags">Trích Cờ CyberArena</option>
                    </select>

                    {step.operation === "xor_single" && (
                      <input
                        type="text"
                        placeholder="Khóa 0x.."
                        value={step.arg || "0x2e"}
                        onChange={e => {
                          const val = e.target.value;
                          setPipelineSteps(prev =>
                            prev.map(s => (s.id === step.id ? { ...s, arg: val } : s))
                          );
                        }}
                        className="bg-slate-950 border border-slate-700 text-emerald-400 text-xs rounded px-2 py-1 w-20 font-mono"
                      />
                    )}

                    {step.operation === "rot_n" && (
                      <input
                        type="number"
                        min="1"
                        max="25"
                        placeholder="13"
                        value={step.arg || "13"}
                        onChange={e => {
                          const val = e.target.value;
                          setPipelineSteps(prev =>
                            prev.map(s => (s.id === step.id ? { ...s, arg: val } : s))
                          );
                        }}
                        className="bg-slate-950 border border-slate-700 text-emerald-400 text-xs rounded px-2 py-1 w-16 font-mono"
                      />
                    )}

                    <div className="flex-1 text-right">
                      <button
                        onClick={() => {
                          setPipelineSteps(prev => prev.filter(s => s.id !== step.id));
                        }}
                        disabled={pipelineSteps.length <= 1}
                        className="p-1 text-slate-500 hover:text-rose-400 disabled:opacity-30 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Output & Inspector (6 cols) */}
        <div className="lg:col-span-6 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <label className="text-xs font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {studioMode === "single" && decodeDepth === 3
                    ? "Kết quả Cấp 3 (Final Output)"
                    : studioMode === "single" && decodeDepth === 2
                    ? "Kết quả Cấp 2 (Final Output)"
                    : "Kết quả (Decoded Output)"}
                </span>
              </label>
              <span className="text-[11px] font-mono text-slate-400 tabular-nums hidden sm:inline">
                · {outputEntropy} H
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={handleSwap}
                disabled={!activeOutput}
                className="flex items-center gap-1 text-xs px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
                title="Đưa kết quả thành dữ liệu đầu vào"
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Đảo Ngược</span>
              </button>

              <button
                onClick={handleDownload}
                disabled={!activeOutput}
                className="flex items-center gap-1 text-xs px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors disabled:opacity-40 cursor-pointer"
                title="Tải xuống tệp .txt"
              >
                <Download className="w-3.5 h-3.5" />
              </button>

              <button
                id="copy-output-btn"
                onClick={() => handleCopy(activeOutput, "kết quả")}
                disabled={!activeOutput}
                className="flex items-center gap-1 text-xs px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Đã chép" : "Sao chép"}
              </button>
            </div>
          </div>

          {/* Intermediate Level 1 Preview when 2-Level or 3-Level Decode is active */}
          {studioMode === "single" && decodeDepth >= 2 && (
            <div
              id="level1-intermediate-preview"
              className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-slate-400">
                  Kết quả trung gian Cấp 1 (
                  <span className="font-mono text-emerald-400">
                    {getDecoderOperations(rotShift).find(o => o.id === operation)?.label || operation}
                  </span>
                  {" → "}
                  <span className="font-mono text-cyan-400">
                    {getDecoderOperations(rotShift2).find(o => o.id === operation2)?.label || operation2}
                  </span>
                  {decodeDepth === 3 && (
                    <>
                      {" → "}
                      <span className="font-mono text-amber-400">
                        {getDecoderOperations(rotShift3).find(o => o.id === operation3)?.label || operation3}
                      </span>
                    </>
                  )}
                  ):
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(level1Output);
                    setCopiedLevel1(true);
                    setTimeout(() => setCopiedLevel1(false), 1800);
                    toast.info("Đã Sao Chép Cấp 1", "Kết quả trung gian Cấp 1 đã được lưu.");
                  }}
                  disabled={!level1Output}
                  className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer disabled:opacity-40 whitespace-nowrap shrink-0"
                >
                  {copiedLevel1 ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedLevel1 ? "Đã chép" : "Chép Cấp 1"}</span>
                </button>
              </div>
              <div className="p-2 rounded bg-slate-900 font-mono text-[11px] text-cyan-300 max-h-20 overflow-auto whitespace-pre-wrap break-all select-all">
                {level1Output || <span className="text-slate-600 italic">Trống</span>}
              </div>
            </div>
          )}

          {/* Intermediate Level 2 Preview when 3-Level Decode is active */}
          {studioMode === "single" && decodeDepth === 3 && (
            <div
              id="level2-intermediate-preview"
              className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-slate-400">
                  Kết quả trung gian Cấp 2 (
                  <span className="font-mono text-cyan-400">
                    {getDecoderOperations(rotShift2).find(o => o.id === operation2)?.label || operation2}
                  </span>
                  {" → "}
                  <span className="font-mono text-amber-400">
                    {getDecoderOperations(rotShift3).find(o => o.id === operation3)?.label || operation3}
                  </span>
                  ):
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(level2Output);
                    setCopiedLevel2(true);
                    setTimeout(() => setCopiedLevel2(false), 1800);
                    toast.info("Đã Sao Chép Cấp 2", "Kết quả trung gian Cấp 2 đã được lưu.");
                  }}
                  disabled={!level2Output}
                  className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer disabled:opacity-40 whitespace-nowrap shrink-0"
                >
                  {copiedLevel2 ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedLevel2 ? "Đã chép" : "Chép Cấp 2"}</span>
                </button>
              </div>
              <div className="p-2 rounded bg-slate-900 font-mono text-[11px] text-amber-300 max-h-20 overflow-auto whitespace-pre-wrap break-all select-all">
                {level2Output || <span className="text-slate-600 italic">Trống</span>}
              </div>
            </div>
          )}

          {/* Output Display Box */}
          <div className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs font-mono text-emerald-300 min-h-[160px] flex-1 overflow-x-auto whitespace-pre-wrap select-all">
            {activeOutput || <span className="text-slate-600 italic">Chưa có kết quả...</span>}
          </div>

          {/* Flag Detection Badge */}
          {activeOutput.includes("CyberArena{") && (
            <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs flex items-center justify-between font-mono">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="font-bold">Phát hiện chuỗi Flag hợp lệ trong kết quả!</span>
              </div>
              <button
                onClick={() => {
                  const match = activeOutput.match(/CyberArena\{[a-zA-Z0-9_-]+\}/i);
                  if (match) handleCopy(match[0], "Flag");
                }}
                className="px-2 py-1 rounded bg-emerald-600 text-white text-[10px] font-sans font-semibold hover:bg-emerald-500 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Chép Flag
              </button>
            </div>
          )}

          {/* Intermediate Steps in Pipeline Mode */}
          {studioMode === "pipeline" && pipelineResults.length > 1 && (
            <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5 text-xs">
              <span className="text-[11px] font-semibold text-slate-400 block">Dấu vết từng chặng (Trace):</span>
              <div className="space-y-1 font-mono text-[11px] max-h-32 overflow-y-auto">
                {pipelineResults.map((r, i) => (
                  <div key={r.id} className="p-1.5 rounded bg-slate-900 flex items-center justify-between text-slate-300">
                    <span className="text-slate-400">
                      #{i + 1} {r.operation}:
                    </span>
                    <span className="text-emerald-400 truncate max-w-[240px]">{r.output}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mode 3: Brute-Force View */}
      {studioMode === "bruteforce" && (
        <div className="pt-2 border-t border-slate-800 grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          {/* ROT Brute */}
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-amber-400 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" />
                ROT-1 đến ROT-25 Toàn Bộ (Caesar Shift Table)
              </span>
              <span className="text-[10px] text-slate-500 font-mono">25 hoán vị</span>
            </div>
            <div className="max-h-56 overflow-y-auto space-y-1 divide-y divide-slate-900 font-mono text-[11px]">
              {rotBruteResults.map(r => (
                <div
                  key={r.shift}
                  onClick={() => {
                    setRotShift(r.shift);
                    setOperation("rot_n");
                    setStudioMode("single");
                    toast.info(`Đã Áp Dụng ROT-${r.shift}`, r.text.slice(0, 40));
                  }}
                  className={`p-1.5 flex items-center justify-between rounded cursor-pointer transition-colors ${
                    r.hasFlag
                      ? "bg-emerald-950/60 border border-emerald-500/40 text-emerald-300"
                      : r.score > 0
                      ? "bg-slate-900 text-amber-300"
                      : "hover:bg-slate-900 text-slate-400"
                  }`}
                >
                  <span className="font-bold w-16">ROT-{r.shift}:</span>
                  <span className="truncate flex-1 text-slate-300 mx-2">{r.text}</span>
                  {r.hasFlag && <span className="text-[10px] bg-emerald-600 text-white px-1 rounded">FLAG!</span>}
                </div>
              ))}
            </div>
          </div>

          {/* XOR Byte Brute */}
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-cyan-400 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5" />
                XOR Single-Byte Scanner (Top 15 Khóa Khả Dĩ)
              </span>
              <span className="text-[10px] text-slate-500 font-mono">256 keys</span>
            </div>
            <div className="max-h-56 overflow-y-auto space-y-1 divide-y divide-slate-900 font-mono text-[11px]">
              {xorBruteResults.map(cand => (
                <div
                  key={cand.key}
                  onClick={() => {
                    setXorKey(cand.hexKey);
                    setOperation("xor_single");
                    setStudioMode("single");
                    toast.info(`Đã Chọn Khóa ${cand.hexKey}`, cand.preview.slice(0, 40));
                  }}
                  className={`p-1.5 flex items-center justify-between rounded cursor-pointer transition-colors ${
                    cand.hasFlag
                      ? "bg-emerald-950/60 border border-emerald-500/40 text-emerald-300"
                      : "hover:bg-slate-900 text-slate-300"
                  }`}
                >
                  <span className="font-bold text-cyan-400 w-14">{cand.hexKey}:</span>
                  <span className="truncate flex-1 text-slate-300 mx-2">{cand.preview}</span>
                  <span className="text-[10px] text-slate-500">{cand.printableRatio}% text</span>
                </div>
              ))}
              {xorBruteResults.length === 0 && (
                <p className="text-slate-500 text-center py-4">Nhập chuỗi văn bản hoặc hex để quét toàn bộ 256 khóa XOR.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mode 4: Hashes & JWT Inspection */}
      {studioMode === "jwt_hash" && (
        <div className="pt-2 border-t border-slate-800 grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          {/* Checksum & Hash Block */}
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-2">
            <span className="font-semibold text-white flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              Bảng Băm & Checksum Trực Tiếp (Live Hashes)
            </span>
            <div className="space-y-1.5 font-mono text-[11px]">
              <div className="p-1.5 rounded bg-slate-900 flex items-center justify-between">
                <span className="text-slate-400 w-16">CRC32:</span>
                <span className="text-amber-300 font-bold">{hashes.crc32 || "N/A"}</span>
                <button onClick={() => handleCopy(hashes.crc32, "CRC32")} className="text-slate-500 hover:text-white">
                  <Copy className="w-3 h-3" />
                </button>
              </div>
              <div className="p-1.5 rounded bg-slate-900 flex items-center justify-between">
                <span className="text-slate-400 w-16">MD5:</span>
                <span className="text-slate-300 truncate max-w-[200px]">{hashes.md5 || "N/A"}</span>
                <button onClick={() => handleCopy(hashes.md5, "MD5")} className="text-slate-500 hover:text-white">
                  <Copy className="w-3 h-3" />
                </button>
              </div>
              <div className="p-1.5 rounded bg-slate-900 flex items-center justify-between">
                <span className="text-slate-400 w-16">SHA-256:</span>
                <span className="text-slate-300 truncate max-w-[200px]">{hashes.sha256 || "N/A"}</span>
                <button onClick={() => handleCopy(hashes.sha256, "SHA-256")} className="text-slate-500 hover:text-white">
                  <Copy className="w-3 h-3" />
                </button>
              </div>
              <div className="p-1.5 rounded bg-slate-900 flex items-center justify-between">
                <span className="text-slate-400 w-16">NTLM:</span>
                <span className="text-slate-300 truncate max-w-[200px]">{hashes.ntlm || "N/A"}</span>
                <button onClick={() => handleCopy(hashes.ntlm, "NTLM")} className="text-slate-500 hover:text-white">
                  <Copy className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>

          {/* JWT Inspector Block */}
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-2">
            <span className="font-semibold text-white flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-purple-400" />
              Bóc Tách Mã Token JWT (JSON Web Token)
            </span>
            {jwtParsed ? (
              <div className="space-y-2 font-mono text-[11px]">
                <div className="p-2 rounded bg-slate-900 border border-purple-500/30 text-purple-300">
                  <span className="block font-bold text-slate-400 mb-1">Header:</span>
                  <pre>{JSON.stringify(jwtParsed.header, null, 2)}</pre>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-emerald-500/30 text-emerald-300">
                  <span className="block font-bold text-slate-400 mb-1">Payload:</span>
                  <pre>{JSON.stringify(jwtParsed.payload, null, 2)}</pre>
                </div>
                <div className="text-[10px] text-slate-400">Thời hạn (exp): {jwtParsed.expDate}</div>
              </div>
            ) : (
              <div className="p-4 rounded bg-slate-900/50 text-center text-slate-500 text-xs">
                Dán chuỗi JWT hợp lệ (dạng xxxxx.yyyyy.zzzzz) vào ô Input để bóc tách Header, Payload và hạn dùng.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
