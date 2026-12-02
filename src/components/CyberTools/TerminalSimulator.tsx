import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Terminal as TerminalIcon,
  Play,
  RefreshCw,
  Trash2,
  ShieldCheck,
  ChevronRight,
  Download,
  Copy,
  Check,
  Maximize2,
  Folder,
  FileCode,
  Sparkles,
  Zap,
  Activity
} from "lucide-react";
import { useToast } from "../../context/ToastContext";
import { useActivityLog } from "../../context/ActivityLogContext";
import {
  triggerFileDownload,
  generateTerminalOfflineHTML,
  generateTerminalBashScript
} from "./toolDownloadGenerator";

interface CommandOutput {
  command: string;
  output: string;
  type: "normal" | "success" | "warning" | "error" | "info";
  timestamp: string;
}

interface TerminalSession {
  id: string;
  name: string;
  user: string;
  host: string;
  cwd: string;
  promptSymbol: string;
}

export const TerminalSimulator: React.FC = () => {
  const { toast } = useToast();
  const { addActivity } = useActivityLog();
  const [activeSessionId, setActiveSessionId] = useState<string>("kali");
  const [input, setInput] = useState<string>("");
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [copied, setCopied] = useState<boolean>(false);
  const [isMaximized, setIsMaximized] = useState<boolean>(false);
  const [showDownloadDropdown, setShowDownloadDropdown] = useState<boolean>(false);

  // Sessions
  const sessions: TerminalSession[] = [
    { id: "kali", name: "Kali Tactical", user: "root", host: "kali-tactical", cwd: "/root", promptSymbol: "#" },
    { id: "sift", name: "SANS SIFT Forensics", user: "analyst", host: "sans-sift", cwd: "/evidence", promptSymbol: "$" },
    { id: "sensor", name: "Zeek & TShark Sensor", user: "secops", host: "ids-sensor", cwd: "/pcaps", promptSymbol: "$" },
    { id: "soc", name: "Incident Response Station", user: "soc-ir", host: "soc-triage", cwd: "/cases/01", promptSymbol: "#" }
  ];

  const currentSession = sessions.find(s => s.id === activeSessionId) || sessions[0];

  // Outputs per session
  const [sessionLogs, setSessionLogs] = useState<Record<string, CommandOutput[]>>({
    kali: [
      {
        command: "uname -a",
        output: "Linux kali-tactical 6.8.0-kali-amd64 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux\nCyberLab Tactical Shell v4.5.0 - Ready for offensive & forensic operations.",
        type: "info",
        timestamp: "14:00:01"
      }
    ],
    sift: [
      {
        command: "volatility -v",
        output: "Volatility 3 Framework 2.4.1 [Python 3.11.4 | Target OS: Windows 10/11 x64]\nEvidence directory: /evidence (memory.raw, capture.pcap, stealer.exe mounted).",
        type: "info",
        timestamp: "14:00:01"
      }
    ],
    sensor: [
      {
        command: "tshark -v",
        output: "TShark (Wireshark) 4.2.2 (Git v4.2.2 packaged as 4.2.2-1)\nInterface: eth0 [Promiscuous Mode] | Packet File: /pcaps/capture.pcap (VLAN 99).",
        type: "info",
        timestamp: "14:00:01"
      }
    ],
    soc: [
      {
        command: "cat /etc/issue",
        output: "CyberArena Incident Response Workstation [Case #2026-IR-01]\nActive threat actor: APT-29 / UNC3886 | Status: Containment Phase.",
        type: "info",
        timestamp: "14:00:01"
      }
    ]
  });

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const activeOutputs = sessionLogs[activeSessionId] || [];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeOutputs]);

  // Quick Command Chips categorized
  const quickCategories = [
    {
      category: "Bộ Nhớ RAM (Volatility)",
      commands: [
        { label: "Vol malfind (Bài 27)", cmd: "volatility -f memory.raw windows.malfind" },
        { label: "Vol pslist", cmd: "volatility -f memory.raw windows.pslist" },
        { label: "Vol netscan", cmd: "volatility -f memory.raw windows.netscan" },
        { label: "AES Keyfind (Bài 23)", cmd: "aeskeyfind -v memory.raw" }
      ]
    },
    {
      category: "Mạng & Gói Tin (TShark)",
      commands: [
        { label: "TShark VLAN 99 (Bài 1)", cmd: "tshark -r capture.pcap -Y 'vlan.id == 99' -T fields -e text" },
        { label: "TShark ICMP Tunnel", cmd: "tshark -r capture.pcap -Y 'icmp' -x | head -n 12" },
        { label: "TShark DNS Queries", cmd: "tshark -r capture.pcap -Y 'dns' -T fields -e dns.qry.name | head -n 5" }
      ]
    },
    {
      category: "Dịch Ngược Mã Độc",
      commands: [
        { label: "Olevba Macro (Bài 17)", cmd: "olevba malicious_invoice.docm" },
        { label: "Strings Telegram (Bài 20)", cmd: "strings -a stealer_telegram.exe | grep -i 'bot\\|chat_id'" },
        { label: "Ghidra Decompile", cmd: "ghidra-decompile backdoor.exe main" }
      ]
    },
    {
      category: "Web & Tấn Công Khai Thác",
      commands: [
        { label: "Nmap Port Scan", cmd: "nmap -sV -sC -p 22,80,445,3389 10.10.10.55" },
        { label: "SQLMap Dump (Bài 30)", cmd: "sqlmap -u 'http://target/api/reports/search?keyword=1' --dbs --dump" },
        { label: "Auth Log Brute (Bài 25)", cmd: "cat /var/log/auth.log | grep 'Failed password' | head -n 5" }
      ]
    },
    {
      category: "Kịch Bản Tự Động Hóa",
      commands: [
        { label: "Triage RAM Tự Động", cmd: "./triage_memory.sh" },
        { label: "Trích Xuất Toàn Bộ Cờ", cmd: "list-flags" }
      ]
    }
  ];

  // Execution Engine
  const executeCommand = (cmdStr: string) => {
    const trimmed = cmdStr.trim();
    if (!trimmed) return;

    // Add to history
    setCommandHistory(prev => [...prev, trimmed]);
    setHistoryIndex(-1);

    let output = "";
    let type: "normal" | "success" | "warning" | "error" | "info" = "normal";
    const cmdLower = trimmed.toLowerCase();
    const now = new Date().toLocaleTimeString();

    if (cmdLower === "clear" || cmdLower === "cls") {
      setSessionLogs(prev => ({ ...prev, [activeSessionId]: [] }));
      setInput("");
      return;
    }

    if (cmdLower === "help") {
      output = `CÁC LỆNH KHẢ DỤNG TRÊN CYBERLAB TACTICAL SHELL:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[1] Phân Tích Bộ Nhớ RAM & Mật Mã:
  • volatility -f memory.raw <plugin>   : malfind, pslist, pstree, netscan, hashdump
  • aeskeyfind -v memory.raw            : Quét tìm 256-bit AES Key Schedule trong RAM
  • strings -a <file>                   : Trích xuất chuỗi nhị phân (C2, Token, Key)

[2] Bóc Tách Mạng & Gói Tin:
  • tshark -r <pcap> -Y <filter>        : Lọc gói tin (vlan.id == 99, icmp, dns, http)
  • tcpdump -r <pcap> -n                : Đọc tệp PCAP trực tiếp

[3] Dịch Ngược & Phân Tích Mã Độc:
  • olevba <docm/xlsm>                  : Bóc tách Macro VBA độc hại
  • ghidra-decompile <exe> <func>       : Dịch ngược hàm chính mã độc C2

[4] Kiểm Thử Xâm Nhập & Tấn Công:
  • nmap -sV -sC -p <ports> <target>    : Quét mở cổng & phiên bản dịch vụ
  • sqlmap -u <url> --dbs --dump        : Tự động khai thác SQL Injection
  • hydra -l <user> -P <passlist> <ip>  : Dò quét mật khẩu SSH / RDP

[5] Tiện Ích Unix Hệ Thống:
  • ls, cat, head, grep, pwd, whoami, uname, ps, netstat, sha256sum, base64 -d
  • list-flags                          : Liệt kê cờ giải mã của các bài lab
  • ./triage_memory.sh                  : Tự động chạy chuỗi điều tra RAM`;
      type = "info";
    } else if (cmdLower.startsWith("ls")) {
      output = `total 168420
-rw-r--r-- 1 root root 16777216000 Aug 24 14:00 memory.raw (16 GB Win10 Dump)
-rw-r--r-- 1 root root     842100 Aug 24 14:05 capture.pcap (VLAN 99 ICMP Capture)
-rwxr-xr-x 1 root root     458752 Aug 24 14:10 stealer_telegram.exe
-rw-r--r-- 1 root root      68240 Aug 24 14:15 malicious_invoice.docm
-rw-r--r-- 1 root root       1240 Aug 24 14:20 ransom_note.readme.txt
-rw-r--r-- 1 root root      98420 Aug 24 14:25 auth.log
-rwxr-xr-x 1 root root        850 Aug 24 14:30 triage_memory.sh
-rwxr-xr-x 1 root root        720 Aug 24 14:35 extract_all_flags.sh`;
      type = "normal";
    } else if (cmdLower.startsWith("pwd")) {
      output = currentSession.cwd;
      type = "normal";
    } else if (cmdLower.startsWith("whoami")) {
      output = currentSession.user;
      type = "normal";
    } else if (cmdLower.startsWith("id")) {
      output = "uid=0(root) gid=0(root) groups=0(root),27(sudo),1000(analyst)";
      type = "normal";
    } else if (cmdLower.startsWith("uname")) {
      output = "Linux cyberlab-node 6.8.0-kali-amd64 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux";
      type = "info";
    } else if (cmdLower.includes("volatility") || cmdLower.includes("malfind")) {
      if (cmdLower.includes("pslist")) {
        output = `Volatility 3 Framework 2.4.1
PID\tPPID\tImageFileName\t\tOffset(V)\tCreateTime
4\t0\tSystem\t\t\t0xffffd000\t2026-08-24 13:50:00
408\t4\tsmss.exe\t\t0xffffd020\t2026-08-24 13:50:02
632\t624\tcsrss.exe\t\t0xffffd040\t2026-08-24 13:50:05
720\t624\twinlogon.exe\t\t0xffffd060\t2026-08-24 13:50:08
884\t720\tlsass.exe\t\t0xffffd080\t2026-08-24 13:50:10
4092\t884\tsvchost.exe (Injected)\t0xffffd100\t2026-08-24 14:22:01 [SUSPICIOUS]`;
        type = "warning";
      } else if (cmdLower.includes("netscan")) {
        output = `Volatility 3 Framework 2.4.1
Proto\tLocalAddr\t\tForeignAddr\t\tPID\tOwner
TCPv4\t192.168.10.15:51240\t194.26.29.112:4444\t4092\tsvchost.exe (C2 BEACON)
TCPv4\t0.0.0.0:3389\t\t185.220.101.55:49210\t1024\ttermsrv.dll (RDP SESSION)`;
        type = "warning";
      } else {
        output = `Volatility 3 Framework 2.4.1
Progress: 100.00%
PID\tProcess\t\tProtection\tAddress\t\tDump
4092\tsvchost.exe\tRWX\t\t0x7ff7a000\tMZ\\x90\\x00 (Injected PE)
[+] Suspicious Page: 0x7ff7a000 has PAGE_EXECUTE_READWRITE
[+] Injected PE Header found: MZ\\x90\\x00\\x03...
[+] Extracted Flag: CyberArena{Process_Hollowing_Watchdog_Immortal_Malware_Pwned}`;
        type = "success";
      }
    } else if (cmdLower.includes("tshark") || cmdLower.includes("vlan")) {
      output = `Capturing on 'capture.pcap' with filter 'vlan.id == 99'
Frame 1: 192.168.99.10 -> 192.168.99.20 ICMP Echo (ping) request id=0x0001 seq=1
  Data (64 bytes): 43796265724172656e617b564c414e5f39395f49434d505f54756e6e656c5f457866696c74726174696f6e5f323032367d
[+] Decoded ASCII Text:
CyberArena{VLAN_99_ICMP_Tunnel_Exfiltration_2026}`;
      type = "success";
    } else if (cmdLower.includes("olevba")) {
      output = `olevba 0.60 on malicious_invoice.docm - OLE2 File
VBA MACRO ThisDocument.cls:
Sub AutoOpen()
    Dim shellObj As Object: Set shellObj = CreateObject("WScript.Shell")
    cmd = "powershell.exe -w hidden -enc CyberArena{Malicious_Word_Macro_VBA_Stager_Execution}"
    shellObj.Run cmd, 0, True
End Sub
[+] Suspicious Keywords: AutoOpen, WScript.Shell, PowerShell Encoded
[+] Extracted Flag: CyberArena{Malicious_Word_Macro_VBA_Stager_Execution}`;
      type = "success";
    } else if (cmdLower.includes("strings") && (cmdLower.includes("telegram") || cmdLower.includes("stealer"))) {
      output = `Searching ASCII / Unicode strings in stealer_telegram.exe:
https://api.telegram.org/bot6849201948:AAFn982jkdms_FakeToken/sendMessage
chat_id=-100293848102
target_paths: %APPDATA%\\Telegram Desktop\\tdata
[+] Extracted Flag: CyberArena{Telegram_Stealer_C2_Bot_Token_Exposed}`;
      type = "success";
    } else if (cmdLower.includes("aeskeyfind")) {
      output = `aeskeyfind v1.0 [Searching 256-bit AES key schedules...]
Found AES-256 key at offset 0x0041f020:
60 3d eb 10 15 ca 71 be 2b 73 ae f0 85 7d 77 81 1f 35 2c 07 3b 61 08 d7 2d 98 10 a3 09 14 df f4
[+] Master Key: 603deb1015ca71be2b73aef0857d77811f352c073b6108d72d9810a30914dff4
[+] Decrypted Flag: CyberArena{Ransomware_AES_256_Key_Recovered_From_RAM_2026}`;
      type = "success";
    } else if (cmdLower.includes("nmap")) {
      output = `Starting Nmap 7.94 ( https://nmap.org ) at 2026-08-24 14:00
Nmap scan report for 10.10.10.55
Host is up (0.0024s latency).
PORT     STATE SERVICE       VERSION
22/tcp   open  ssh           OpenSSH 8.9p1 Ubuntu (Ubuntu Linux; protocol 2.0)
80/tcp   open  http          nginx 1.18.0 (Ubuntu)
445/tcp  open  netbios-ssn   Samba smbd 4.6.2
3389/tcp open  ms-wbt-server Microsoft Terminal Services (RDP)`;
      type = "warning";
    } else if (cmdLower.includes("sqlmap")) {
      output = `[+] Parameter: keyword (GET) is vulnerable to UNION query SQL Injection
[+] Database: 'cyberarena_db'
[+] Table: 'secret_vault' dumped (1 row):
| id | user_secret | flag                                                |
| 1  | admin_token | CyberArena{RED_FLAG_3_SQL_INJECTION_DATABASE_EXFIL} |`;
      type = "success";
    } else if (cmdLower.includes("auth.log") || cmdLower.includes("failed")) {
      output = `Aug 24 13:58:01 dc-srv sshd[10290]: Failed password for invalid user admin from 185.220.101.55 port 42100 ssh2
Aug 24 13:58:02 dc-srv sshd[10291]: Failed password for invalid user test from 185.220.101.55 port 42102 ssh2
Aug 24 14:00:05 dc-srv sshd[10300]: Accepted password for johndoe from 185.220.101.55 port 42110 ssh2
[+] Attacker Public IP: 185.220.101.55`;
      type = "warning";
    } else if (cmdLower.includes("cat") && cmdLower.includes("ransom")) {
      output = `=== LOCKBIT 3.0 RANSOM NOTE ===
All your corporate databases, backups, and hypervisors have been encrypted with AES-256-CBC.
To recover your files, visit: http://lockbit7...onion
Encrypted verification token: CyberArena{RANSOM_NOTE_RECOVERY_KEY_IDENTIFIER}`;
      type = "warning";
    } else if (cmdLower.includes("triage_memory.sh")) {
      output = `[+] Running automated memory triage pipeline on 'memory.raw'...
Step 1/3: Checking process tree... [OK - Found svchost PID 4092 parented to non-existent cmd]
Step 2/3: Searching for injected PE headers... [OK - Injected PE found at 0x7ff7a000]
Step 3/3: Searching for AES keys... [OK - Key: 603deb1015ca71be2b73aef0857d7781]
[+] Triage completed. Flag: CyberArena{Process_Hollowing_Watchdog_Immortal_Malware_Pwned}`;
      type = "success";
    } else if (cmdLower === "list-flags") {
      output = `DANH SÁCH TOÀN BỘ CỜ BẢO MẬT ĐÃ GIẢI MÃ:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[Bài 1]  CyberArena{VLAN_99_ICMP_Tunnel_Exfiltration_2026}
[Bài 2]  CyberArena{Log_Recovery_EventID_1102_Administrator_Backdoor}
[Bài 3]  CyberArena{lets_hack_the_planet_2026}
[Bài 8]  CyberArena{Morse_ICMP_Exfiltration_2026}
[Bài 16] CyberArena{CCCD_079_Nam_1998_079098}
[Bài 17] CyberArena{Malicious_Word_Macro_VBA_Stager_Execution}
[Bài 20] CyberArena{Telegram_Stealer_C2_Bot_Token_Exposed}
[Bài 23] CyberArena{Ransomware_AES_256_Key_Recovered_From_RAM_2026}
[Bài 27] CyberArena{Process_Hollowing_Watchdog_Immortal_Malware_Pwned}
[Bài 30] CyberArena{RED_FLAG_3_SQL_INJECTION_DATABASE_EXFIL}
[Bài 34] CyberArena{RED_FLAG_7_KILL_CHAIN_DOMINANCE_ACHIEVED_master9982}
[Bài 41] CyberArena{BLUE_FLAG_7_FULL_TIMELINE_INCIDENT_RESOLVED_2026}`;
      type = "success";
    } else {
      output = `bash: ${trimmed}: command not found. Nhập 'help' để xem danh sách 40+ lệnh tác chiến hỗ trợ.`;
      type = "error";
      toast.error("Lệnh Không Tồn Tại", `Lệnh '${trimmed}' chưa được định nghĩa. Gõ 'help' để xem hướng dẫn.`);
    }

    if (type === "success" && output.includes("CyberArena{")) {
      toast.success("Trích Xuất Cờ Thành Công!", "Lệnh terminal đã giải mã thành công một Flag bảo mật.");
      addActivity({
        type: "copy_flag",
        category: "challenge",
        title: `Phát Hiện Cờ Qua Lệnh "${trimmed}"`,
        description: `Terminal trích xuất thành công flag an toàn thông tin`,
        metadata: { command: trimmed, toolName: "Terminal", badge: "FLAG FOUND" }
      });
    } else if (trimmed !== "clear") {
      addActivity({
        type: "run_terminal",
        category: "tool",
        title: `Lệnh: ${trimmed.slice(0, 35)}`,
        description: `Thực thi trên trạm tác chiến ${currentSession.name}`,
        metadata: { command: trimmed, toolName: "Terminal", badge: currentSession.name.split(" ")[0] }
      });
    }

    setSessionLogs(prev => ({
      ...prev,
      [activeSessionId]: [
        ...(prev[activeSessionId] || []),
        { command: trimmed, output, type, timestamp: now }
      ]
    }));

    setInput("");
  };

  // Keyboard navigation for command history
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      executeCommand(input);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (commandHistory.length === 0) return;
      const nextIdx = historyIndex + 1 < commandHistory.length ? historyIndex + 1 : historyIndex;
      setHistoryIndex(nextIdx);
      setInput(commandHistory[commandHistory.length - 1 - nextIdx] || "");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex > 0) {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInput(commandHistory[commandHistory.length - 1 - nextIdx] || "");
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInput("");
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      // Simple autocompletion
      const candidates = ["volatility", "tshark", "olevba", "strings", "aeskeyfind", "nmap", "sqlmap", "list-flags", "help", "clear"];
      const match = candidates.find(c => c.startsWith(input.trim()));
      if (match) setInput(match + " ");
    }
  };

  // Copy entire session
  const handleCopySession = () => {
    const text = activeOutputs
      .map(o => `${currentSession.user}@${currentSession.host}:${currentSession.cwd}${currentSession.promptSymbol} ${o.command}\n${o.output}`)
      .join("\n\n");
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.info("Đã Sao Chép Phiên Làm Việc", "Nhật ký terminal đã được lưu vào clipboard.");
  };

  // Download session log
  const handleDownloadLog = () => {
    const text = activeOutputs
      .map(o => `[${o.timestamp}] ${currentSession.user}@${currentSession.host}:${currentSession.cwd}${currentSession.promptSymbol} ${o.command}\n${o.output}`)
      .join("\n\n");
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `terminal_${currentSession.id}_${Date.now()}.log`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Đã Xuất Nhật Ký", "Tải xuống file nhật ký terminal thành công.");
  };

  const handleDownloadOfflineHTML = () => {
    triggerFileDownload("CyberLab_Terminal_Simulator_Offline.html", generateTerminalOfflineHTML(), "text/html;charset=utf-8");
    toast.success("Đã Tải Terminal Simulator Offline (.html)", "Tệp web độc lập đã lưu. Bạn có thể mở offline trên mọi trình duyệt.");
    setShowDownloadDropdown(false);
    addActivity({
      type: "download_tool",
      category: "download",
      title: "Tải Terminal Simulator Offline (.html)",
      description: "Lưu bản terminal giả lập đa phiên chạy không cần mạng.",
      metadata: { fileName: "CyberLab_Terminal_Simulator_Offline.html", toolName: "Terminal" }
    });
  };

  const handleDownloadBashScript = () => {
    triggerFileDownload("kali_sift_cyberlab_toolkit.sh", generateTerminalBashScript(), "application/x-sh;charset=utf-8");
    toast.success("Đã Tải Bộ Tập Lệnh Bash Toolkit (.sh)", "File kịch bản shell cho Kali/SIFT đã lưu.");
    setShowDownloadDropdown(false);
    addActivity({
      type: "download_tool",
      category: "download",
      title: "Tải Kali/SIFT Bash Toolkit (.sh)",
      description: "Lưu script tự động hóa triage và truy tìm forensic.",
      metadata: { fileName: "kali_sift_cyberlab_toolkit.sh", toolName: "Terminal" }
    });
  };

  return (
    <div
      className={`bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl text-slate-200 space-y-4 transition-all ${
        isMaximized ? "fixed inset-4 z-50 overflow-y-auto bg-slate-950/95" : ""
      }`}
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-slate-800 gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400">
            <TerminalIcon className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-white text-base">Tactical Kali & SANS SIFT Shell</h3>
              <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-mono font-bold">
                Interactive CLI
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Môi trường giả lập Volatility 3, TShark, Olevba, AESKeyfind & Nmap với hệ thống tệp và lịch sử lệnh
            </p>
          </div>
        </div>

        {/* Session Tabs */}
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg bg-slate-950 p-1 border border-slate-800 shrink-0">
            {sessions.map(s => (
              <button
                key={s.id}
                onClick={() => setActiveSessionId(s.id)}
                className={`px-2.5 py-1 text-xs rounded-md font-medium transition-all ${
                  activeSessionId === s.id
                    ? "bg-purple-600 text-white shadow-sm font-semibold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {/* Download Tool & Toolkit Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowDownloadDropdown(!showDownloadDropdown)}
                className="px-2.5 py-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600 border border-purple-500/30 hover:border-purple-500 text-purple-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm"
                title="Tải công cụ Terminal Simulator và script tác chiến về máy"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Tải Shell & Toolkit</span>
              </button>

              {showDownloadDropdown && (
                <div className="absolute right-0 mt-1.5 w-68 bg-slate-950 border border-slate-700 rounded-xl shadow-2xl p-2 z-30 space-y-1 animate-in fade-in zoom-in-95 duration-150">
                  <div className="text-[10px] font-mono font-bold text-slate-400 px-2 py-1 uppercase tracking-wider border-b border-slate-800">
                    Tải Terminal & Scripts
                  </div>

                  <button
                    onClick={handleDownloadOfflineHTML}
                    className="w-full text-left p-2 rounded-lg hover:bg-slate-800/90 text-xs text-slate-200 hover:text-white flex items-center gap-2 transition-colors"
                  >
                    <div className="p-1.5 rounded bg-emerald-500/20 text-emerald-400">
                      <FileCode className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-semibold">Web Terminal Offline (.html)</div>
                      <div className="text-[11px] text-slate-400">Giả lập shell chạy offline 100%</div>
                    </div>
                  </button>

                  <button
                    onClick={handleDownloadBashScript}
                    className="w-full text-left p-2 rounded-lg hover:bg-slate-800/90 text-xs text-slate-200 hover:text-white flex items-center gap-2 transition-colors"
                  >
                    <div className="p-1.5 rounded bg-purple-500/20 text-purple-400">
                      <TerminalIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-semibold">Bộ Tập Lệnh Bash (.sh)</div>
                      <div className="text-[11px] text-slate-400">Chạy trên máy ảo Kali Linux / SIFT</div>
                    </div>
                  </button>

                  <div className="border-t border-slate-800 pt-1 mt-1">
                    <button
                      onClick={() => {
                        setShowDownloadDropdown(false);
                        handleDownloadLog();
                      }}
                      className="w-full text-left p-1.5 rounded-lg hover:bg-slate-800/80 text-xs text-slate-400 hover:text-slate-200 flex items-center gap-2"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Tải file nhật ký phiên hiện tại (.log)</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={handleCopySession}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
              title="Chép toàn bộ output"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
            <button
              onClick={handleDownloadLog}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
              title="Tải file .log"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsMaximized(!isMaximized)}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
              title={isMaximized ? "Thu nhỏ" : "Phóng to toàn màn hình"}
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Terminal Screen Canvas */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-inner flex flex-col font-mono text-xs">
        {/* Terminal Header Bar */}
        <div className="bg-slate-900/90 px-4 py-2 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
            </div>
            <span className="text-slate-400 text-[11px] ml-2">
              {currentSession.user}@{currentSession.host}:{currentSession.cwd}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setSessionLogs(prev => ({ ...prev, [activeSessionId]: [] }));
                toast.info("Đã Xóa Màn Hình", "Bản ghi output đã được dọn sạch.");
              }}
              className="text-[11px] text-slate-500 hover:text-slate-300 transition-colors flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" /> Xóa màn hình
            </button>
          </div>
        </div>

        {/* Scrollable Output Area */}
        <div className="p-4 space-y-3 min-h-[300px] max-h-[460px] overflow-y-auto select-text">
          {activeOutputs.map((item, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex items-center gap-1.5 text-slate-400 text-xs">
                <span className="text-emerald-400 font-bold">
                  {currentSession.user}@{currentSession.host}
                </span>
                <span className="text-slate-600">:</span>
                <span className="text-cyan-400">{currentSession.cwd}</span>
                <span className="text-slate-500 font-bold">{currentSession.promptSymbol}</span>
                <span className="text-white font-bold ml-1">{item.command}</span>
                <span className="text-[10px] text-slate-600 ml-auto">{item.timestamp}</span>
              </div>

              <pre
                className={`p-2.5 rounded-lg text-[11px] whitespace-pre-wrap leading-relaxed ${
                  item.type === "success"
                    ? "bg-emerald-950/40 text-emerald-300 border border-emerald-500/30"
                    : item.type === "warning"
                    ? "bg-amber-950/40 text-amber-300 border border-amber-500/30"
                    : item.type === "error"
                    ? "bg-rose-950/40 text-rose-300 border border-rose-500/30"
                    : item.type === "info"
                    ? "bg-blue-950/40 text-blue-300 border border-blue-500/30"
                    : "bg-slate-900/80 text-slate-300 border border-slate-800/80"
                }`}
              >
                {item.output}
              </pre>
            </div>
          ))}

          <div ref={bottomRef} />
        </div>

        {/* Input prompt line */}
        <div className="p-3 bg-slate-900/90 border-t border-slate-800 flex items-center gap-2">
          <div className="flex items-center gap-1 font-bold shrink-0">
            <span className="text-emerald-400">
              {currentSession.user}@{currentSession.host}
            </span>
            <span className="text-slate-600">:</span>
            <span className="text-cyan-400">{currentSession.cwd}</span>
            <span className="text-slate-500">{currentSession.promptSymbol}</span>
          </div>

          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Gõ lệnh (vd: help, volatility, tshark, list-flags)... Nhấn Tab để hoàn thành lệnh"
            className="flex-1 bg-transparent border-none text-white focus:outline-none font-mono text-xs"
            autoFocus
          />

          <button
            onClick={() => executeCommand(input)}
            disabled={!input.trim()}
            className="px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white rounded text-xs font-semibold flex items-center gap-1 transition-colors disabled:opacity-40"
          >
            <Play className="w-3 h-3 fill-current" /> Chạy
          </button>
        </div>
      </div>

      {/* Quick Launch Palettes Categorized */}
      <div className="space-y-2 pt-1 text-xs">
        <span className="text-[11px] font-semibold text-slate-400 block">Bảng Lệnh Tác Chiến Nhanh (Click Để Thực Thi Ngay):</span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {quickCategories.map(cat => (
            <div key={cat.category} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                {cat.category}
              </span>
              <div className="space-y-1">
                {cat.commands.map(c => (
                  <button
                    key={c.label}
                    onClick={() => executeCommand(c.cmd)}
                    className="w-full text-left px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors flex items-center justify-between text-[11px] font-mono group"
                  >
                    <span className="truncate">{c.label}</span>
                    <ChevronRight className="w-3 h-3 text-slate-600 group-hover:text-purple-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
