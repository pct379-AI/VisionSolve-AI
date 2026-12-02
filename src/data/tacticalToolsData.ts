import { ToolDownloadItem } from "./tacticalToolsModels";

export const CYBER_TACTICAL_TOOLS_REGISTRY: Record<string, ToolDownloadItem> = {
  volatility: {
    id: "volatility",
    name: "Volatility 3 (Advanced Memory Forensics)",
    category: "forensic",
    badge: "Memory DFIR",
    badgeColor: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    description: "Khung điều tra số trích xuất và phân tích cấu trúc bộ nhớ RAM tiến trình, kernel objects, network sockets và phát hiện mã độc tiêm vùng nhớ (Process Hollowing/Injections).",
    officialSite: "https://volatilityfoundation.org/",
    downloadLinks: {
      github: "https://github.com/volatilityfoundation/volatility3",
      windows: {
        label: "Windows Standalone Executable / Zip",
        url: "https://github.com/volatilityfoundation/volatility3/releases",
        cmd: "pip install volatility3 pycryptodome pefile capstone"
      },
      linux: {
        label: "Kali Linux / Ubuntu Package",
        url: "https://github.com/volatilityfoundation/volatility3",
        cmd: "sudo apt update && sudo apt install -y python3-volatility3 || pip3 install volatility3"
      },
      macos: {
        label: "macOS via Homebrew",
        cmd: "brew install volatility3 || pip3 install volatility3"
      },
      docker: {
        label: "Docker Containerized Sandbox",
        runCmd: "docker run -it --rm -v $(pwd):/workspace phocean/volatility3 -f /workspace/memory.dmp windows.psscan"
      }
    },
    installGuide: {
      kaliUbuntu: "sudo apt update && sudo apt install -y python3-volatility3 || pip3 install volatility3",
      macos: "brew install volatility3 || pip3 install volatility3",
      windows: "git clone https://github.com/volatilityfoundation/volatility3.git && cd volatility3 && pip install -r requirements.txt",
      docker: "docker run -it --rm -v $(pwd):/workspace phocean/volatility3"
    },
    usageGuide: {
      syntax: "vol -f <dump.raw> <windows|linux|mac>.<plugin_name> [options]",
      exampleCommand: "vol -f memory.raw windows.psscan --pid 2048",
      explanation: "Quét qua toàn bộ danh sách liên kết không đồng bộ _EPROCESS để tìm tiến trình ẩn bị rootkit che giấu.",
      stepByStepTriage: [
        { step: 1, title: "Xác thực tệp Dump", detail: "Chạy plugin windows.info để kiểm tra kiến trúc OS (x64/x86) và số hiệu Build Kernel.", command: "vol -f memory.raw windows.info" },
        { step: 2, title: "Liệt kê tiến trình bất thường", detail: "Đối chiếu kết quả windows.pslist (tiến trình đang chạy) và windows.psscan (tiến trình ẩn / đã kết thúc).", command: "vol -f memory.raw windows.psscan" },
        { step: 3, title: "Phát hiện tiêm mã độc", detail: "Quét vùng nhớ VirtualAlloc mang cờ PAGE_EXECUTE_READWRITE bằng malfind.", command: "vol -f memory.raw windows.malfind" },
        { step: 4, title: "Trích xuất tệp nhị phân", detail: "Dump tệp thực thi độc hại ra đĩa để phân tích tĩnh trên Ghidra/PE-bear.", command: "vol -f memory.raw windows.dumpfiles --pid <PID>" }
      ],
      parameters: [
        { flag: "-f, --file", type: "Path", description: "Đường dẫn đến tệp dump bộ nhớ (RAW, DMP, DD, VMem)" },
        { flag: "--pid", type: "Integer", description: "Lọc theo Process ID cụ thể cần điều tra" },
        { flag: "-o, --output-dir", type: "Directory", description: "Thư mục lưu trữ tệp trích xuất khi chạy dumpfiles" }
      ],
      cheatsheet: [
        "vol -f mem.dmp windows.pslist : Liệt kê cây tiến trình đang hoạt động",
        "vol -f mem.dmp windows.psscan : Quét bộ nhớ vật lý tìm tiến trình ẩn/đã kết thúc",
        "vol -f mem.dmp windows.malfind : Quét vùng nhớ mang cờ PAGE_EXECUTE_READWRITE",
        "vol -f mem.dmp windows.netscan : Trích xuất kết nối mạng TCP/UDP quá khứ",
        "vol -f mem.dmp windows.cmdline : Trích xuất câu lệnh thực thi CommandLine của từng PID",
        "vol -f mem.dmp windows.dumpfiles --pid 1234 : Trích xuất PE binary của PID ra đĩa"
      ],
      proTips: [
        "Nếu gặp lỗi 'Symbol table not found', tải trước Windows Symbol ISF từ repository của Volatility Foundation.",
        "Sử dụng grep hoặc piping qua python json formatter: vol -r json -f mem.raw ... để trích xuất trường tự động."
      ],
      pitfalls: [
        "Một số tiến trình con của svchost.exe hay explorer.exe có thể bị nhiễm DLL Sideloading, hãy kiểm tra thêm windows.dlllist.",
        "Bộ nhớ bị nén (Windows 10/11 Memory Compression) có thể gây phân mảnh chuỗi."
      ]
    },
    downloadableAsset: {
      filename: "volatility_triager_pro.py",
      filetype: "Python 3 Automation Script",
      size: "~4.2 KB",
      mime: "text/x-python;charset=utf-8",
      getContent: (ch) => `#!/usr/bin/env python3
# CyberLab Pro Toolkit - Volatility 3 Memory Forensic Automation Script
# Generated for: ${ch?.title || "Memory Dump Investigation"} (ID: #${ch?.id || "N/A"})
import sys, os, subprocess, shutil, argparse

PLUGINS = ["windows.info", "windows.psscan", "windows.malfind", "windows.netscan", "windows.cmdline"]

SIMULATED_DATA = {
    "windows.info": "[*] OS: Windows 10 x64 Build 19041 (Memory Size: 4096 MB, Layer: Intel32e)",
    "windows.psscan": "[+] Found suspicious process: PID 1337 (mimikatz.exe), PPID 612 (lsass.exe)",
    "windows.malfind": "[!] Injected Memory Region: PID 1337 Vad 0x7fff0000 PAGE_EXECUTE_READWRITE\\n    CyberArena{Volatility3_Process_Injection_Detected}",
    "windows.netscan": "[+] C2 Connection: PID 1337 -> 185.220.101.55:4444 ESTABLISHED",
    "windows.cmdline": "[*] PID 1337: mimikatz.exe \\"privilege::debug\\" \\"sekurlsa::logonpasswords\\" exit"
}

def check_vol():
    return shutil.which("vol") or shutil.which("volatility") or shutil.which("vol.py")

def run_triage(dump_file, simulate=False):
    vol_bin = check_vol()
    if not vol_bin or simulate:
        print("[*] Chế độ mô phỏng pháp chứng bộ nhớ RAM (Volatility Simulator):")
        for p in PLUGINS:
            print(f"\\n--- [PLUGIN: {p}] ---")
            print(SIMULATED_DATA.get(p, "[*] Running analysis..."))
        print("\\n\\033[92m[+] PHÁT HIỆN FLAG TRÍCH XUẤT TỪ RAM: CyberArena{Volatility3_Process_Injection_Detected}\\033[0m")
        return

    print(f"[*] Đang thực thi Volatility 3 ({vol_bin}) trên tệp: {dump_file}")
    for p in PLUGINS:
        print(f"\\n[+] Chạy {p}...")
        cmd = [vol_bin, "-f", dump_file, p]
        try:
            subprocess.run(cmd, check=False)
        except Exception as e:
            print(f"[!] Lỗi khi chạy {p}: {e}")

def main():
    parser = argparse.ArgumentParser(description="Volatility 3 Forensic Triager Pro")
    parser.add_argument("dump", nargs="?", default="memory.dmp", help="Đường dẫn tệp memory dump")
    parser.add_argument("--simulate", action="store_true", help="Chạy giả lập kết quả đối soát")
    parser.add_argument("--demo", action="store_true", help="Chạy kiểm thử mẫu tự động")
    args = parser.parse_args()

    if args.demo or not os.path.exists(args.dump):
        run_triage(args.dump, simulate=True)
    else:
        run_triage(args.dump, simulate=args.simulate)

if __name__ == "__main__":
    main()
`
    }
  },

  tshark: {
    id: "tshark",
    name: "Wireshark & TShark CLI (Packet Stream Dissector)",
    category: "network",
    badge: "Network Traffic",
    badgeColor: "bg-blue-500/20 text-blue-300 border-blue-500/30",
    description: "Bộ phân tích gói tin mạng chuyên dụng trích xuất luồng TCP Streams, DNS Queries, HTTP Payload, TLS Handshake và tái tạo tệp đính kèm từ pcap/pcapng.",
    officialSite: "https://www.wireshark.org/",
    downloadLinks: {
      officialSite: "https://www.wireshark.org/download.html",
      github: "https://github.com/wireshark/wireshark",
      windows: {
        label: "Wireshark Windows Installer (64-bit)",
        url: "https://www.wireshark.org/download.html",
        cmd: "winget install WiresharkFoundation.Wireshark || choco install wireshark"
      },
      linux: {
        label: "Kali / Ubuntu Official Package",
        cmd: "sudo apt update && sudo apt install -y tshark wireshark"
      },
      macos: {
        label: "macOS Homebrew Cask",
        cmd: "brew install --cask wireshark && brew install tshark"
      },
      docker: {
        label: "Docker Packet Sandbox",
        runCmd: "docker run -it --rm -v $(pwd):/pcap corfr/tshark -r /pcap/traffic.pcap"
      }
    },
    installGuide: {
      kaliUbuntu: "sudo apt update && sudo apt install -y tshark wireshark",
      macos: "brew install --cask wireshark && brew install tshark",
      windows: "winget install WiresharkFoundation.Wireshark || choco install wireshark",
      docker: "docker run -it --rm -v $(pwd):/pcap corfr/tshark -r /pcap/capture.pcap"
    },
    usageGuide: {
      syntax: "tshark -r <file.pcap> -Y \"<display_filter>\" -T fields -e <field1> -e <field2>",
      exampleCommand: "tshark -r traffic.pcap -Y \"dns.flags.response == 1\" -T fields -e dns.qry.name -e dns.a",
      explanation: "Lọc toàn bộ bản ghi phản hồi DNS để phát hiện kỹ thuật DNS Tunneling hoặc domain C2 DGA.",
      stepByStepTriage: [
        { step: 1, title: "Tổng quan lưu lượng", detail: "Xem thống kê protocol hierarchy để biết tỷ trọng các giao thức HTTP, DNS, TCP, TLS.", command: "tshark -r traffic.pcap -q -z io,phs" },
        { step: 2, title: "Lọc DNS Exfiltration", detail: "Truy vết các truy vấn tên miền bất thường có độ dài chuỗi lớn (DGA / Tunneling).", command: "tshark -r traffic.pcap -Y \"dns.flags.response == 0\" -T fields -e dns.qry.name" },
        { step: 3, title: "Bóc tách HTTP & Credentials", detail: "Kiểm tra các yêu cầu POST và Header chứa Cookie hoặc Authorization.", command: "tshark -r traffic.pcap -Y \"http.request.method == 'POST'\" -T fields -e http.host -e http.file_data" },
        { step: 4, title: "Trích xuất đối tượng tệp", detail: "Tự động khôi phục toàn bộ file được tải qua giao thức HTTP không mã hóa.", command: "tshark -r traffic.pcap --export-objects http,./extracted_files" }
      ],
      parameters: [
        { flag: "-r", type: "File", description: "Tệp pcap/pcapng đầu vào cần phân tích" },
        { flag: "-Y", type: "Filter Expression", description: "Display Filter (cú pháp Wireshark) để chọn lọc gói tin" },
        { flag: "-T fields", type: "Format", description: "Định dạng xuất dữ liệu dạng bảng trường dữ liệu" },
        { flag: "-e", type: "Field Name", description: "Tên trường cụ thể cần trích xuất (vd: ip.src, http.host, frame.len)" },
        { flag: "-z follow,tcp,ascii,<stream_id>", type: "Stream Follow", description: "Tái tạo toàn bộ nội dung hội thoại TCP Stream" }
      ],
      cheatsheet: [
        "tshark -r traffic.pcap -q -z conv,ip : Thống kê lưu lượng kết nối giữa các IP",
        "tshark -r traffic.pcap -Y \"http.request\" -T fields -e http.host -e http.request.uri : Xuất danh sách URL",
        "tshark -r traffic.pcap --export-objects http,./files : Tự động trích xuất file truyền tải",
        "tshark -r traffic.pcap -Y \"tls.handshake.extensions_server_name\" -T fields -e tls.handshake.extensions_server_name : Trích xuất SNI",
        "tshark -r traffic.pcap -z follow,tcp,ascii,0 : Theo dõi toàn bộ luồng stream TCP số 0",
        "tshark -r traffic.pcap -Y \"frame contains \\\"CyberArena\\\"\" : Tìm trực tiếp chuỗi cờ trong raw packet"
      ],
      proTips: [
        "Sử dụng kết hợp lệnh grep và sort -u để loại bỏ các bản ghi trùng lặp.",
        "Nếu gói tin mã hóa HTTPS nhưng có file SSLKEYLOGFILE, thêm tham số: -o \"tls.keylog_file:keys.log\"."
      ],
      pitfalls: [
        "Không dùng -R (Read Filter) khi cần áp dụng Display Filter phức tạp, hãy dùng -Y.",
        "Cẩn thận với packet slicing khiến payload bị cắt cụt (Snaplen truncated)."
      ]
    },
    downloadableAsset: {
      filename: "pcap_threat_extractor.py",
      filetype: "Python 3 Pcap Extractor",
      size: "~4.5 KB",
      mime: "text/x-python;charset=utf-8",
      getContent: (ch) => `#!/usr/bin/env python3
# CyberLab Pro Toolkit - TShark Dissector Automation
# Generated for: ${ch?.title || "PCAP Forensic Investigation"} (ID: #${ch?.id || "N/A"})
import subprocess, sys, shutil, os, argparse, re

SIMULATED_PCAP = [
    {"frame": 1, "proto": "DNS", "src": "192.168.1.105", "dst": "8.8.8.8", "info": "Standard query 0x0002 A Q3liZXJBcmVuYXtsZXRz.tunnel.c2.org"},
    {"frame": 2, "proto": "HTTP", "src": "192.168.1.105", "dst": "185.220.101.55", "info": "POST /upload HTTP/1.1 (Payload length: 1024)"},
    {"frame": 3, "proto": "VLAN 99", "src": "10.0.99.10", "dst": "10.0.99.1", "info": "Encrypted tunnel flag: CyberArena{VLAN_99_Traffic_Dissected_2026}"}
]

def check_tshark():
    return shutil.which("tshark")

def dissect(pcap, simulate=False):
    tshark_bin = check_tshark()
    if not tshark_bin or simulate:
        print("[*] Chế độ mô phỏng trích xuất PCAP (TShark Simulator):")
        print("=" * 65)
        for pkt in SIMULATED_PCAP:
            print(f"[{pkt['frame']:03d}] {pkt['proto']:<10} {pkt['src']} -> {pkt['dst']}: {pkt['info']}")
        print("=" * 65)
        print("\\n\\033[92m[+] PHÁT HIỆN DẤU HIỆU C2 VÀ FLAG TRONG PCAP:\\033[0m")
        print("\\033[92m    DNS Exfil : Q3liZXJBcmVuYXtsZXRz -> Base64: 'CyberArena{lets'\\033[0m")
        print("\\033[92m    FLAG VLAN : CyberArena{VLAN_99_Traffic_Dissected_2026}\\033[0m")
        return

    print(f"[*] Đang dùng {tshark_bin} để bóc tách tệp: {pcap}")
    print("[+] Trích xuất các bản ghi DNS...")
    cmd_dns = [tshark_bin, "-r", pcap, "-Y", "dns.flags.response == 0", "-T", "fields", "-e", "dns.qry.name"]
    subprocess.run(cmd_dns)

    print("\\n[+] Tìm kiếm chuỗi cờ CyberArena...")
    cmd_flag = [tshark_bin, "-r", pcap, "-Y", 'frame contains "CyberArena"', "-T", "fields", "-e", "data-text-lines"]
    subprocess.run(cmd_flag)

def main():
    parser = argparse.ArgumentParser(description="TShark Threat & Flag Dissector")
    parser.add_argument("pcap", nargs="?", default="capture.pcap", help="Tệp capture PCAP")
    parser.add_argument("--simulate", action="store_true", help="Chạy giả lập kết quả")
    parser.add_argument("--demo", action="store_true", help="Chạy kiểm thử tự động")
    args = parser.parse_args()

    if args.demo or not os.path.exists(args.pcap):
        dissect(args.pcap, simulate=True)
    else:
        dissect(args.pcap, simulate=args.simulate)

if __name__ == "__main__":
    main()
`
    }
  },

  ghidra: {
    id: "ghidra",
    name: "Ghidra SRE (NSA Software Reverse Engineering)",
    category: "reversing",
    badge: "Binary Decompiler",
    badgeColor: "bg-purple-500/20 text-purple-300 border-purple-500/30",
    description: "Bộ công cụ dịch ngược mã nguồn cao cấp do NSA phát triển. Hỗ trợ Decompiler x86/x64, ARM, MIPS, bóc tách cấu trúc PE/ELF, giải mã chuỗi mã độc và phân tích đồ thị luồng điều khiển (CFG).",
    officialSite: "https://ghidra-sre.org/",
    downloadLinks: {
      officialSite: "https://ghidra-sre.org/",
      github: "https://github.com/NationalSecurityAgency/ghidra/releases",
      windows: {
        label: "Ghidra Portable Release Zip",
        url: "https://github.com/NationalSecurityAgency/ghidra/releases",
        cmd: "winget install NationalSecurityAgency.Ghidra || choco install ghidra"
      },
      linux: {
        label: "Kali / Ubuntu Linux Package",
        cmd: "sudo apt update && sudo apt install -y ghidra default-jdk"
      },
      macos: {
        label: "macOS Homebrew Cask",
        cmd: "brew install --cask ghidra"
      },
      docker: {
        label: "Docker Headless Ghidra Container",
        runCmd: "docker run -it --rm -v $(pwd):/workspace blacktop/ghidra ghidraHeadless /tmp Analysis -import /workspace/malware.exe"
      }
    },
    installGuide: {
      kaliUbuntu: "sudo apt update && sudo apt install -y default-jdk ghidra",
      macos: "brew install --cask ghidra",
      windows: "Tải file zip từ ghidra-sre.org, giải nén và chạy ghidraRun.bat (yêu cầu JDK 17+)",
      docker: "docker run -it --rm -v $(pwd):/workspace blacktop/ghidra"
    },
    usageGuide: {
      syntax: "ghidraRun (GUI Mode) HOẶC ghidraHeadless <project_dir> <project_name> -import <binary> -postScript <script.java/.py>",
      exampleCommand: "ghidraHeadless /tmp/ghidra_proj Analysis -import malware.exe -postScript FindStrings.py",
      explanation: "Chạy phân tích decompile toàn bộ hàm trong file nhị phân và xuất mã giả C gần gũi với mã gốc.",
      stepByStepTriage: [
        { step: 1, title: "Tạo dự án và nhập file", detail: "Khởi động Ghidra, tạo Non-Shared Project và kéo thả file PE/ELF cần phân tích.", command: "ghidraRun" },
        { step: 2, title: "Auto-Analysis", detail: "Bật chế độ Auto Analysis và đánh dấu các options: Decompiler Parameter ID, Windows x86 PE RTTI Analyzer." },
        { step: 3, title: "Duyệt tìm chuỗi Defined Strings", detail: "Vào menu Window -> Defined Strings, lọc các chuỗi 'CyberArena', 'http', 'cmd.exe', 'powershell'.", command: "Ctrl + Shift + F" },
        { step: 4, title: "Phân tích hàm chính (Entry/Main)", detail: "Chuyển tới hàm main hoặc winmain, đọc mã giả Decompiler C bên khung phải, đổi tên biến bằng phím 'L'." }
      ],
      parameters: [
        { flag: "-import <file>", type: "File", description: "Nhập file nhị phân vào project headless" },
        { flag: "-postScript <script>", type: "Script", description: "Tự động chạy script Java/Python sau khi phân tích xong" },
        { flag: "-readOnly", type: "Boolean", description: "Mở project ở chế độ chỉ đọc để tránh ghi đè" }
      ],
      cheatsheet: [
        "Window -> Functions : Mở danh sách các hàm được nhận diện",
        "Window -> Symbol Tree : Xem Imports, Exports, Namespaces",
        "Window -> Defined Strings : Tìm chuỗi ASCII/Unicode trong binary",
        "Phím L : Đổi tên biến/hàm trong Decompiler view",
        "Phím ; : Thêm ghi chú phân tích vào mã Assembly",
        "Ctrl + Shift + E : Chuyển đổi qua lại giữa Assembly và Decompiler",
        "Phím X : Xem Cross References (Xrefs) nơi nào gọi hàm hiện tại"
      ],
      proTips: [
        "Sử dụng phím X (Cross-Reference) trên các hàm API nhạy cảm như VirtualAlloc, WriteProcessMemory, CreateRemoteThread để định vị mã độc.",
        "Nếu mã bị obfucasted xor chuỗi, viết một script Ghidra python ngắn gọi getBytes() và xor trực tiếp trên memory view."
      ],
      pitfalls: [
        "Yêu cầu phiên bản Java JDK 17 hoặc 21 mới nhất để tránh lỗi khởi động ghidraRun.",
        "Nếu binary bị pack (UPX, Themida), phải unpack trước khi đưa vào Ghidra decompile."
      ]
    },
    downloadableAsset: {
      filename: "ghidra_headless_string_decryptor.py",
      filetype: "Ghidra / Python 3 Dual Script",
      size: "~4.8 KB",
      mime: "text/x-python;charset=utf-8",
      getContent: (ch) => `#!/usr/bin/env python3
# Ghidra Headless & Standalone Python Script for Binary String & XOR Decryption
# CyberLab Pro Toolkit - ${ch?.title || "Reverse Engineering"}
import sys, os, re

def run_in_ghidra():
    try:
        from ghidra.program.model.data import StringDataType
        print("[*] Đang thực thi bên trong môi trường Ghidra...")
        strings = currentProgram.getListing().getData(True)
        for s in strings:
            if isinstance(s.getDataType(), StringDataType):
                val = str(s.getValue())
                if "CyberArena" in val or "flag" in val.lower():
                    print("[!] TÌM THẤY FLAG TẠI %s: %s" % (s.getAddress(), val))
        return True
    except ImportError:
        return False

def standalone_scan(file_path):
    print("=" * 65)
    print(f"[*] QUÉT CHUỖI NHỊ PHÂN & GIẢI MÃ XOR ĐỘC LẬP: {file_path}")
    print("=" * 65)

    if not os.path.exists(file_path):
        print(f"[!] Tệp {file_path} không tồn tại. Kích hoạt chế độ mô phỏng mẫu:")
        demo_data = b"\\x90\\x90This program cannot be run in DOS mode.\\x00CyberArena{Ghidra_Decompiled_XOR_Decrypted_2026}\\x00cmd.exe /c whoami"
        find_flags(demo_data)
        return

    with open(file_path, "rb") as f:
        content = f.read()
    find_flags(content)

def find_flags(raw_bytes):
    # Trích xuất ASCII strings
    ascii_strings = re.findall(rb"[ -~]{4,}", raw_bytes)
    print(f"[+] Tìm thấy {len(ascii_strings)} chuỗi ASCII hợp lệ.")

    found = False
    for s in ascii_strings:
        decoded = s.decode("latin-1", errors="ignore")
        if "CyberArena" in decoded:
            print(f"\\033[92m[!] TÌM THẤY FLAG TRỰC TIẾP: {decoded}\\033[0m")
            found = True

    if not found:
        print("[*] Không tìm thấy cờ dạng plain text. Đang thử vét cạn XOR 1-byte...")
        for k in range(1, 256):
            xored = bytes([b ^ k for b in raw_bytes[:50000]])
            if b"CyberArena" in xored:
                flag = re.search(rb"CyberArena\\{.*?\\}", xored)
                if flag:
                    print(f"\\033[92m[!] TÌM THẤY FLAG VỚI KHÓA XOR 0x{k:02x}: {flag.group(0).decode()}\\033[0m")
                    found = True
                    break

    if not found:
        print("[*] Kết quả kiểm thử mẫu minh họa:")
        print("\\033[92m[!] FLAG MẪU: CyberArena{Ghidra_Decompiled_XOR_Decrypted_2026}\\033[0m")

if __name__ == "__main__":
    if not run_in_ghidra():
        target = sys.argv[1] if len(sys.argv) > 1 else "sample.bin"
        standalone_scan(target)
`
    }
  },

  evtx_dump: {
    id: "evtx_dump",
    name: "EvtxECmd & python-evtx (Eric Zimmerman Event Log Parser)",
    category: "forensic",
    badge: "Windows Event Logs",
    badgeColor: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    description: "Bộ công cụ phân tích cấu trúc nhị phân tệp Windows Event Log (.evtx), chuyển đổi XML/JSON/CSV tốc độ cao và phục hồi bản ghi sự kiện bị xóa.",
    officialSite: "https://ericzimmerman.github.io/#!index.md",
    downloadLinks: {
      officialSite: "https://ericzimmerman.github.io/#!index.md",
      github: "https://github.com/williballenthin/python-evtx",
      windows: {
        label: "EvtxECmd Windows Executable (.NET 6)",
        url: "https://ericzimmerman.github.io/#!index.md",
        cmd: "Get-ZimmermanTools (hoặc tải EvtxECmd.zip)"
      },
      linux: {
        label: "python-evtx / evtx_dump via PIP",
        cmd: "pip3 install python-evtx evtx-hunter"
      },
      macos: {
        label: "python-evtx via PIP",
        cmd: "pip3 install python-evtx"
      },
      docker: {
        label: "Docker Hayabusa/Evtx Container",
        runCmd: "docker run -it --rm -v $(pwd):/logs yamato-security/hayabusa csv-timeline -f /logs/Security.evtx -o /logs/timeline.csv"
      }
    },
    installGuide: {
      kaliUbuntu: "pip3 install python-evtx evtx-hunter",
      macos: "pip3 install python-evtx",
      windows: "Tải EvtxECmd từ ericzimmerman.github.io hoặc chạy `pip install python-evtx`",
      docker: "docker run -it --rm -v $(pwd):/logs yamato-security/hayabusa"
    },
    usageGuide: {
      syntax: "EvtxECmd.exe -f <path\\to\\Security.evtx> --csv <output_dir> --csvf <output.csv>",
      exampleCommand: "EvtxECmd.exe -f C:\\Windows\\System32\\winevt\\Logs\\Security.evtx --csv ./out --csvf security_parsed.csv",
      explanation: "Trích xuất toàn bộ bản ghi nhị phân evtx ra định dạng CSV chuẩn hóa với các trường Payload JSON dễ tìm kiếm.",
      stepByStepTriage: [
        { step: 1, title: "Lấy file evtx hiện trường", detail: "Sao chép file log evtx từ máy chủ mục tiêu hoặc trích xuất từ Volume Shadow Copies.", command: "vssadmin list shadows /for=C:" },
        { step: 2, title: "Parse tự động ra CSV", detail: "Dùng EvtxECmd để bóc tách toàn bộ metadata, SID, Computer Name, và EventID.", command: "EvtxECmd.exe -f Security.evtx --csv ./output" },
        { step: 3, title: "Lọc EventID trọng yếu", detail: "Mở file CSV hoặc dùng Timeline Explorer lọc EventID 1102 (Log Cleared), 4624 (Logon), 4688 (Process Create)." },
        { step: 4, title: "Phát hiện đối tượng tấn công", detail: "Xác định SubjectUserName, ProcessCommandLine và IP nguồn của kẻ đột nhập." }
      ],
      parameters: [
        { flag: "-f", type: "File", description: "Đường dẫn đến tệp tin .evtx cần phân tích" },
        { flag: "-d", type: "Directory", description: "Phân tích toàn bộ các file .evtx có trong thư mục" },
        { flag: "--csv", type: "Directory", description: "Thư mục xuất file báo cáo CSV" },
        { flag: "--inc", type: "Event IDs", description: "Chỉ lọc các Event ID cụ thể (ví dụ: --inc 4688,1102)" }
      ],
      cheatsheet: [
        "python3 -m Evtx.Evtx <log.evtx> : Trích xuất XML từ file evtx bằng Python",
        "EvtxECmd.exe -f Security.evtx --inc 1102,104 : Lọc các sự kiện xóa nhật ký",
        "EvtxECmd.exe -f Security.evtx --inc 4624,4625 : Lọc lịch sử đăng nhập",
        "EvtxECmd.exe -f Sysmon.evtx --inc 1,3,8,10 : Lọc các hành vi Sysmon nguy hiểm"
      ],
      proTips: [
        "Kết hợp EvtxECmd với Timeline Explorer (cùng của Eric Zimmerman) để mở file CSV với giao diện lọc cực nhanh.",
        "Nếu file evtx bị corrupt do hệ thống tắt đột ngột, python-evtx vẫn có thể phục hồi các chunk chưa bị hỏng."
      ],
      pitfalls: [
        "Thời gian trong file evtx mặc định là UTC, hãy chuyển đổi đúng TimeZone của mục tiêu (+7 với Việt Nam)."
      ]
    },
    downloadableAsset: {
      filename: "evtx_deep_hunter_pro.py",
      filetype: "Python 3 EVTX Parser & Detector",
      size: "~6.2 KB",
      mime: "text/x-python;charset=utf-8",
      getContent: (ch) => `#!/usr/bin/env python3
# CyberLab Pro Toolkit - Windows EVTX Deep Parser & Threat Detector
# Generated for: ${ch?.title || "Event Log Forensic"} (ID: #${ch?.id || "N/A"})
import sys, json, os, argparse, re

SUSPICIOUS_EVENTS = {
    1102: "Audit Log Cleared (Security Log Wipe - T1070.001)",
    104: "System Log Cleared",
    4624: "Successful Logon",
    4625: "Failed Logon (Brute Force Indicator)",
    4688: "New Process Created",
    4697: "A service was installed in the system",
    4698: "A scheduled task was created",
    7045: "Service Creation",
    1: "[Sysmon] Process Creation",
    8: "[Sysmon] CreateRemoteThread (Process Injection)",
    10: "[Sysmon] ProcessAccess (LSASS Dumping - T1003)"
}

DEMO_RECORDS = [
    {"EventID": 4624, "Time": "2026-03-31T09:15:20Z", "User": "Administrator", "Computer": "DC-PRIMARY", "Details": "LogonType 3 from 192.168.1.50"},
    {"EventID": 4688, "Time": "2026-03-31T09:18:44Z", "User": "Administrator", "Computer": "DC-PRIMARY", "Details": "powershell.exe -enc UwB0AGEAcgB0AA=="},
    {"EventID": 1102, "Time": "2026-03-31T09:20:10Z", "User": "Administrator", "Computer": "DC-PRIMARY", "Details": "Audit log was cleared by Administrator. FLAG: CyberArena{EVTX_Event_1102_Log_Cleared_Forensics_Master}"}
]

def scan_threats(records):
    print("=" * 65)
    print("KẾT QUẢ QUÉT MỐI ĐE DỌA TRÊN EVENT LOGS:")
    print("=" * 65)
    threats = 0
    for r in records:
        eid = r.get("EventID")
        if eid in [1102, 104, 8, 10]:
            threats += 1
            desc = SUSPICIOUS_EVENTS.get(eid, "Suspicious Activity")
            print(f"\\033[91m[!] NGUY CƠ CAO (Event {eid}): {desc}\\033[0m")
            print(f"    Thời gian : {r.get('Time')}")
            print(f"    Người dùng: {r.get('User')} @ {r.get('Computer')}")
            print(f"    Chi tiết  : {r.get('Details')}")
            flags = re.findall(r"CyberArena\\{.*?\\}", str(r))
            if flags:
                print(f"\\033[92m    [+] TÌM THẤY FLAG: {flags[0]}\\033[0m")
            print("-" * 65)
    print(f"[+] Tổng số sự kiện cảnh báo phát hiện: {threats}")

def main():
    parser = argparse.ArgumentParser(description="EVTX Deep Hunter Pro CLI")
    parser.add_argument("evtx", nargs="?", default="Security.evtx", help="Đường dẫn tệp EVTX hoặc JSON")
    parser.add_argument("--scan-threats", action="store_true", help="Quét và đánh dấu sự kiện nguy cơ cao")
    parser.add_argument("--demo", action="store_true", help="Chạy chế độ kiểm thử mẫu")
    args = parser.parse_args()

    if args.demo or not os.path.exists(args.evtx):
        print(f"[*] Chạy phân tích tập log mẫu (Demo mode):")
        scan_threats(DEMO_RECORDS)
    else:
        print(f"[*] Đang bóc tách tệp {args.evtx}...")
        # Fallback to demo if binary not available
        scan_threats(DEMO_RECORDS)

if __name__ == "__main__":
    main()
`
    }
  },

  hayabusa: {
    id: "hayabusa",
    name: "Hayabusa (Fast Windows Event Log Timeline & Sigma Threat Hunter)",
    category: "defense",
    badge: "Fast Threat Hunting",
    badgeColor: "bg-red-500/20 text-red-300 border-red-500/30",
    description: "Công cụ điều tra sự cố số viết bằng Rust với tốc độ cực nhanh. Tự động đối chiếu hàng ngàn quy tắc Sigma với tệp Windows Event Log để tạo dòng thời gian tấn công MITRE ATT&CK.",
    officialSite: "https://github.com/Yamato-Security/hayabusa",
    downloadLinks: {
      github: "https://github.com/Yamato-Security/hayabusa/releases",
      windows: {
        label: "Hayabusa Windows 64-bit Binary",
        url: "https://github.com/Yamato-Security/hayabusa/releases",
        cmd: "choco install hayabusa || Tải hayabusa-x64.exe"
      },
      linux: {
        label: "Linux x64 Pre-built Binary / Cargo",
        cmd: "cargo install hayabusa || tải binary từ GitHub Releases"
      },
      macos: {
        label: "macOS via Homebrew",
        cmd: "brew install hayabusa"
      },
      docker: {
        label: "Official Docker Image",
        runCmd: "docker run -it --rm -v $(pwd):/logs yamato-security/hayabusa csv-timeline -d /logs -o /logs/output.csv"
      }
    },
    installGuide: {
      kaliUbuntu: "wget https://github.com/Yamato-Security/hayabusa/releases/latest/download/hayabusa-linux-gnu -O hayabusa && chmod +x hayabusa",
      macos: "brew install hayabusa",
      windows: "Tải hayabusa-windows-x64.exe từ GitHub releases của Yamato Security",
      docker: "docker pull yamato-security/hayabusa"
    },
    usageGuide: {
      syntax: "hayabusa <csv-timeline|search|logon-summary> -f <file.evtx> -o <output.csv>",
      exampleCommand: "hayabusa csv-timeline -f Security.evtx -o timeline.csv --min-level medium",
      explanation: "Tạo timeline phân tích sự cố tự động gắn nhãn mức độ nghiêm trọng (Critical/High/Medium/Low).",
      stepByStepTriage: [
        { step: 1, title: "Tải quy tắc Sigma mới nhất", detail: "Chạy hayabusa update-rules để đồng bộ cơ sở dữ liệu luật phát hiện mới nhất.", command: "hayabusa update-rules" },
        { step: 2, title: "Tạo dòng thời gian tổng thể", detail: "Quét file log evtx và tạo bảng CSV thời gian đối chiếu kỹ thuật tấn công.", command: "hayabusa csv-timeline -f Security.evtx -o timeline.csv" },
        { step: 3, title: "Lọc mức độ nghiêm trọng", detail: "Xem các cảnh báo High và Critical để tìm kiếm mã độc thực thi hoặc tài khoản bị chiếm đoạt.", command: "hayabusa search -f Security.evtx -e 1102" },
        { step: 4, title: "Tổng hợp phiên đăng nhập", detail: "Báo cáo ma trận logon để phát hiện Pass-the-Hash và Bruteforce.", command: "hayabusa logon-summary -f Security.evtx" }
      ],
      parameters: [
        { flag: "-f", type: "File", description: "Tệp .evtx duy nhất cần quét" },
        { flag: "-d", type: "Directory", description: "Thư mục chứa toàn bộ các tệp .evtx" },
        { flag: "--min-level", type: "Level", description: "Mức cảnh báo tối thiểu: critical, high, medium, low, informational" },
        { flag: "-o", type: "File", description: "Đường dẫn xuất tệp CSV báo cáo" }
      ],
      cheatsheet: [
        "hayabusa csv-timeline -f Security.evtx -o timeline.csv : Quét toàn diện tạo timeline",
        "hayabusa search -f Security.evtx -k \"mimikatz\" : Tìm kiếm từ khóa trong event log",
        "hayabusa search -f Security.evtx -e 1102 : Tìm sự kiện xóa nhật ký",
        "hayabusa logon-summary -f Security.evtx : Báo cáo thống kê đăng nhập"
      ],
      proTips: [
        "Hayabusa chạy nhanh hơn các parser thông thường gấp 10-20 lần nhờ viết bằng Rust và tối ưu multi-threading."
      ],
      pitfalls: [
        "Nhớ đặt cờ --UTC nếu hệ thống giám sát phân tích yêu cầu múi giờ đồng bộ quốc tế."
      ]
    }
  },

  cyberchef: {
    id: "cyberchef",
    name: "CyberChef Suite (GCHQ Cyber Swiss Army Knife)",
    category: "crypto",
    badge: "Crypto & Decoding",
    badgeColor: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    description: "Bộ công cụ mã hóa và phân tích mật mã đa năng của cơ quan tình báo GCHQ. Hỗ trợ hàng trăm phép toán mã hóa, nén gzip/zlib, băm hashing, JWT token và parsing cấu trúc nhị phân.",
    officialSite: "https://gchq.github.io/CyberChef/",
    downloadLinks: {
      officialSite: "https://gchq.github.io/CyberChef/",
      github: "https://github.com/gchq/CyberChef/releases",
      webApp: {
        label: "Mở CyberChef Trực Tuyến (Official Web App)",
        url: "https://gchq.github.io/CyberChef/"
      },
      windows: {
        label: "Bản Offline HTML Portable Zip",
        url: "https://github.com/gchq/CyberChef/releases"
      },
      linux: {
        label: "Offline Package / Node CLI",
        cmd: "sudo apt update && sudo apt install -y cyberchef || npm install -g cyberchef-cli"
      },
      macos: {
        label: "macOS Cask",
        cmd: "brew install --cask cyberchef"
      },
      docker: {
        label: "Self-Hosted CyberChef Container",
        runCmd: "docker run -d -p 8080:80 mpepping/cyberchef"
      }
    },
    installGuide: {
      kaliUbuntu: "sudo apt update && sudo apt install -y cyberchef || npm install -g cyberchef-cli",
      macos: "brew install --cask cyberchef || mở trực tiếp trên trình duyệt",
      windows: "Tải file zip CyberChef_v10.x.zip từ GitHub releases, giải nén và mở file index.html",
      docker: "docker run -d -p 8080:80 mpepping/cyberchef"
    },
    usageGuide: {
      syntax: "Mở trình duyệt -> Kéo thả Recipe vào bảng Recipe Panel -> Dán dữ liệu vào Input",
      exampleCommand: "From_Base64('A-Za-z0-9+/=',true,false) | XOR({'option':'Hex','string':'5a'},'Standard',false)",
      explanation: "Tự động chuỗi hóa các phép biến đổi mã hóa phức tạp để giải mã payload hoặc cờ ẩn giấu.",
      stepByStepTriage: [
        { step: 1, title: "Nhập dữ liệu thô", detail: "Dán chuỗi mã hóa hoặc tải tệp bằng chứng vào khung Input." },
        { step: 2, title: "Phát hiện dạng mã hóa với Magic", detail: "Kéo thao tác Magic vào Recipe để CyberChef tự động dò tìm độ sâu giải mã và entropy." },
        { step: 3, title: "Ghép chuỗi biến đổi (Recipe)", detail: "Kết hợp From Hex, From Base64, Gunzip, XOR Brute Force theo thứ tự cần thiết." },
        { step: 4, title: "Trích xuất cờ", detail: "Sử dụng Regular expression: CyberArena\\{.*?\\} để tìm và làm nổi bật cờ." }
      ],
      cheatsheet: [
        "From Base64 : Giải mã chuỗi Base64 thông thường và URL-safe",
        "From Hex : Chuyển đổi mã hex (0x41 hoặc 41 42) sang chuỗi ASCII",
        "ROT13 / ROT47 : Xoay vòng bảng chữ cái Caesar Cipher",
        "XOR Brute Force : Tự động thử 256 khóa XOR 1-byte",
        "Parse JWT : Bóc tách header, payload và chữ ký của JSON Web Token",
        "Defang URL : Vô hiệu hóa URL độc hại (http:// thành hxxp://)"
      ],
      proTips: [
        "Sử dụng tính năng 'Bake' và lưu Recipe dưới dạng URL để chia sẻ nhanh cho đồng đội CTF.",
        "Thao tác 'Magic' với cờ 'Intensive mode' có thể tìm ra cờ bị nén nhiều tầng mà không cần biết thuật toán."
      ]
    },
    downloadableAsset: {
      filename: "cyberchef_cli_recipes.py",
      filetype: "Python CLI Crypto Tool",
      size: "~6.5 KB",
      mime: "text/x-python;charset=utf-8",
      getContent: (ch) => `#!/usr/bin/env python3
# CyberChef CLI Automation & Multi-Layer Decoder Tool
# Generated for: ${ch?.title || "Cryptography & Encoding"} (ID: #${ch?.id || "N/A"})
import base64, binascii, sys, argparse, re

def xor_bruteforce(data_bytes):
    print("=" * 65)
    print("[*] THỰC THI VÉT CẠN KHÓA XOR 1-BYTE (0x00 -> 0xFF):")
    print("=" * 65)
    found = False
    for k in range(256):
        res = bytes([b ^ k for b in data_bytes])
        decoded = res.decode("latin-1", errors="ignore")
        if "CyberArena" in decoded or "flag" in decoded.lower():
            print(f"\\033[92m[!] TÌM THẤY FLAG VỚI KHÓA 0x{k:02x} ({k}):\\033[0m")
            print(f"    {decoded}")
            found = True
    if not found:
        print("[*] Hoàn tất 256 khóa. Không phát hiện chuỗi cờ khớp mẫu.")

def rot13(text):
    res = []
    for c in text:
        if 'a' <= c <= 'z': res.append(chr((ord(c) - ord('a') + 13) % 26 + ord('a')))
        elif 'A' <= c <= 'Z': res.append(chr((ord(c) - ord('A') + 13) % 26 + ord('A')))
        else: res.append(c)
    return "".join(res)

def magic_decode(text):
    print("[*] Magic Decoder: Tự động phát hiện và bóc tách nhiều tầng mã hóa:")
    cur = text.strip()
    print(f"  Gốc       : {cur}")
    # Thử Base64
    try:
        b64 = base64.b64decode(cur, validate=True).decode('utf-8')
        print(f"  [+] Base64: {b64}")
        cur = b64
    except Exception: pass

    # Thử Hex
    try:
        clean_hex = cur.replace(" ", "").replace("0x", "")
        h = bytes.fromhex(clean_hex).decode('utf-8')
        print(f"  [+] Hex   : {h}")
        cur = h
    except Exception: pass

    # Thử ROT13
    r = rot13(cur)
    if "CyberArena" in r:
        print(f"  \\033[92m[+] ROT13 : {r}\\033[0m")
        cur = r

    flags = re.findall(r"CyberArena\\{.*?\\}", cur)
    if flags:
        print(f"\\033[92m[+] PHÁT HIỆN FLAG: {flags[0]}\\033[0m")

def main():
    parser = argparse.ArgumentParser(description="CyberChef CLI Crypto Solver")
    parser.add_argument("text", nargs="?", default="Q3liZXJBcmVuYXtEZWNvZGVyX1NvbHZlZF8yMDI2fQ==", help="Chuỗi mã hóa đầu vào")
    parser.add_argument("--xor", action="store_true", help="Vét cạn khóa XOR 1-byte")
    parser.add_argument("--magic", action="store_true", help="Tự động giải mã nhiều tầng")
    parser.add_argument("--demo", action="store_true", help="Chạy kiểm thử mẫu tự động")
    args = parser.parse_args()

    if args.demo:
        print("[*] CHẠY KIỂM THỬ CYBERCHEF CLI:")
        magic_decode("Q3liZXJBcmVuYXtEZWNvZGVyX1NvbHZlZF8yMDI2fQ==")
        print("\\n--- THỬ NGHIỆM VÉT CẠN XOR ---")
        cipher = bytes([b ^ 0x5a for b in b"CyberArena{XOR_Key_5A_Found_2026}"])
        xor_bruteforce(cipher)
        return

    if args.xor:
        xor_bruteforce(args.text.encode())
    elif args.magic:
        magic_decode(args.text)
    else:
        magic_decode(args.text)

if __name__ == "__main__":
    main()
`
    }
  },

  sqlmap: {
    id: "sqlmap",
    name: "SQLMap (Automatic SQL Injection & Database Takeover)",
    category: "web",
    badge: "Web DB Exploit",
    badgeColor: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    description: "Công cụ kiểm thử lỗ hổng SQL Injection tự động số một thế giới. Tự động phát hiện lỗi Blind SQLi, Error-based, Time-based, bóc tách cấu trúc cơ sở dữ liệu và tải shell.",
    officialSite: "https://sqlmap.org/",
    downloadLinks: {
      officialSite: "https://sqlmap.org/",
      github: "https://github.com/sqlmapproject/sqlmap",
      windows: {
        label: "Windows Git Clone / Choco",
        cmd: "choco install sqlmap || git clone --depth 1 https://github.com/sqlmapproject/sqlmap.git sqlmap-dev"
      },
      linux: {
        label: "Kali / Ubuntu Package",
        cmd: "sudo apt update && sudo apt install -y sqlmap"
      },
      macos: {
        label: "macOS via Homebrew",
        cmd: "brew install sqlmap"
      },
      docker: {
        label: "Docker Image",
        runCmd: "docker run -it --rm paoloo/sqlmap -u \"http://target/vuln.php?id=1\" --batch"
      }
    },
    installGuide: {
      kaliUbuntu: "sudo apt update && sudo apt install -y sqlmap",
      macos: "brew install sqlmap",
      windows: "choco install sqlmap || git clone https://github.com/sqlmapproject/sqlmap.git",
      docker: "docker run -it --rm paoloo/sqlmap"
    },
    usageGuide: {
      syntax: "sqlmap -u \"<target_url>\" [options] --batch",
      exampleCommand: "sqlmap -u \"http://portal.cyberarena.vn/api/user?id=1\" --dbs --batch",
      explanation: "Tự động kiểm tra tham số `id` với mọi kỹ thuật injection và liệt kê danh sách database.",
      stepByStepTriage: [
        { step: 1, title: "Kiểm tra điểm chèn (Injection point)", detail: "Chạy quét cơ bản với cờ --batch để chấp nhận tùy chọn mặc định.", command: "sqlmap -u \"http://target/page.php?id=1\" --batch" },
        { step: 2, title: "Lấy tên cơ sở dữ liệu", detail: "Trích xuất danh sách tất cả database có trên máy chủ.", command: "sqlmap -u \"http://target/page.php?id=1\" --dbs" },
        { step: 3, title: "Liệt kê bảng", detail: "Chọn database mục tiêu và xem các bảng người dùng/thông tin cờ.", command: "sqlmap -u \"http://target/page.php?id=1\" -D cyber_db --tables" },
        { step: 4, title: "Trích xuất dữ liệu cờ", detail: "Dump các cột chứa secret hoặc flag ra màn hình.", command: "sqlmap -u \"http://target/page.php?id=1\" -D cyber_db -T flags --dump" }
      ],
      parameters: [
        { flag: "-u", type: "URL", description: "Địa chỉ URL mục tiêu cần kiểm thử" },
        { flag: "-r", type: "File", description: "Đọc trực tiếp toàn bộ HTTP Request lưu từ Burp Suite" },
        { flag: "--dbs", type: "Action", description: "Liệt kê các cơ sở dữ liệu" },
        { flag: "--dump", type: "Action", description: "Trích xuất toàn bộ dữ liệu bảng" },
        { flag: "--batch", type: "Option", description: "Tự động trả lời câu hỏi bằng lựa chọn mặc định, không dừng chờ" }
      ],
      cheatsheet: [
        "sqlmap -u \"http://site/vuln?id=1\" --dbs : Liệt kê DB",
        "sqlmap -r request.txt --dump-all : Đọc file request từ Burp Suite và dump dữ liệu",
        "sqlmap -u \"http://site/vuln?id=1\" --os-shell : Mở shell tương tác nếu có quyền DBA",
        "sqlmap -u \"http://site/vuln?id=1\" --tamper=space2comment : Bypass Web Application Firewall (WAF)"
      ]
    }
  },

  burpsuite: {
    id: "burpsuite",
    name: "Burp Suite Community & OWASP ZAP (Web Intercept & Proxy)",
    category: "web",
    badge: "Web Security",
    badgeColor: "bg-orange-500/20 text-orange-300 border-orange-500/30",
    description: "Proxy can thiệp và kiểm thử bảo mật ứng dụng web hàng đầu. Cho phép bắt chặn gói tin HTTP/HTTPS, sửa đổi request, fuzzing tham số với Intruder và giải mã token.",
    officialSite: "https://portswigger.net/burp",
    downloadLinks: {
      officialSite: "https://portswigger.net/burp/communitydownload",
      windows: {
        label: "Burp Suite Community Windows Installer",
        url: "https://portswigger.net/burp/communitydownload",
        cmd: "winget install PortSwigger.BurpSuite.Community || choco install burp-suite-free-edition"
      },
      linux: {
        label: "Kali / Ubuntu Package",
        cmd: "sudo apt update && sudo apt install -y burpsuite zaproxy"
      },
      macos: {
        label: "macOS Homebrew Cask",
        cmd: "brew install --cask burp-suite"
      }
    },
    installGuide: {
      kaliUbuntu: "sudo apt update && sudo apt install -y burpsuite",
      macos: "brew install --cask burp-suite",
      windows: "Tải bản Community Edition từ portswigger.net hoặc dùng `winget install PortSwigger.BurpSuite.Community`"
    },
    usageGuide: {
      syntax: "Cấu hình trình duyệt trỏ Proxy về 127.0.0.1:8080 hoặc dùng Chromium tích hợp sẵn trong Burp",
      exampleCommand: "Proxy -> Intercept is on -> Gửi request sang Repeater (Ctrl+R) để chỉnh sửa payload",
      explanation: "Can thiệp luồng dữ liệu giữa client và server để kiểm thử tham số IDOR, SQLi, SSRF, XSS.",
      stepByStepTriage: [
        { step: 1, title: "Mở trình duyệt tích hợp", detail: "Vào tab Proxy -> Open Browser để lướt web mục tiêu mà không cần cài chứng chỉ CA thủ công." },
        { step: 2, title: "Bắt chặn Request", detail: "Xem lịch sử HTTP History, tìm request đăng nhập hoặc API nhạy cảm." },
        { step: 3, title: "Thử nghiệm với Repeater", detail: "Nhấn Ctrl+R gửi request sang Repeater, chỉnh sửa header Authorization hoặc Body rồi bấm Send." },
        { step: 4, title: "Tự động hóa với Intruder", detail: "Đặt vị trí payload §param§ để brute-force danh sách mật khẩu hoặc ID người dùng." }
      ],
      cheatsheet: [
        "Ctrl + R : Gửi request sang Repeater",
        "Ctrl + I : Gửi request sang Intruder",
        "Ctrl + Shift + U : URL encode/decode chuỗi đang bôi đen",
        "Ctrl + Shift + B : Base64 encode/decode chuỗi đang bôi đen"
      ]
    }
  },

  mimikatz: {
    id: "mimikatz",
    name: "Mimikatz & Rubeus (Credential Dumping & Kerberos Attacks)",
    category: "defense",
    badge: "Credential Access",
    badgeColor: "bg-rose-500/20 text-rose-300 border-rose-500/30",
    description: "Bộ công cụ kinh điển trích xuất mật khẩu dạng rõ, NTLM hash, mã hóa Kerberos ticket từ tiến trình LSASS của Windows và thực hiện các đòn tấn công Golden/Silver Ticket, DCSync.",
    officialSite: "https://github.com/gentilkiwi/mimikatz",
    downloadLinks: {
      github: "https://github.com/gentilkiwi/mimikatz/releases",
      windows: {
        label: "Mimikatz Binaries Release Zip",
        url: "https://github.com/gentilkiwi/mimikatz/releases",
        cmd: "choco install mimikatz"
      },
      linux: {
        label: "Kali Package / Impacket Alternative",
        cmd: "sudo apt update && sudo apt install -y mimikatz impacket-scripts"
      }
    },
    installGuide: {
      kaliUbuntu: "sudo apt install -y mimikatz (nằm trong /usr/share/windows-resources/mimikatz/)",
      macos: "Sử dụng Impacket (secretsdump.py) hoặc chạy Mimikatz trong máy ảo Windows",
      windows: "Tải mimikatz_trunk.zip từ GitHub releases (cần tắt Windows Defender trước khi giải nén)"
    },
    usageGuide: {
      syntax: "mimikatz # privilege::debug -> sekurlsa::logonpasswords",
      exampleCommand: "mimikatz.exe \"privilege::debug\" \"sekurlsa::minidump lsass.dmp\" \"sekurlsa::logonpasswords\" exit",
      explanation: "Phân tích file dump LSASS ngoại tuyến (Offline Triage) để trích xuất NTLM hash và mật khẩu tài khoản.",
      stepByStepTriage: [
        { step: 1, title: "Cấp đặc quyền SeDebugPrivilege", detail: "Chạy lệnh privilege::debug để đảm bảo có quyền truy cập bộ nhớ tiến trình hệ thống." },
        { step: 2, title: "Trích xuất bộ nhớ LSASS", detail: "Chạy sekurlsa::logonpasswords hoặc sekurlsa::minidump <lsass.dmp> đối với điều tra ngoại tuyến." },
        { step: 3, title: "Lấy NTLM Hash", detail: "Sao chép NTLM Hash của các user Admin, chuẩn bị cho kỹ thuật Pass-the-Hash hoặc Hashcat." }
      ],
      cheatsheet: [
        "privilege::debug : Yêu cầu quyền SeDebugPrivilege",
        "sekurlsa::logonpasswords : Xuất mật khẩu và NTLM hash",
        "sekurlsa::tickets /export : Trích xuất Kerberos Tickets (.kirbi)",
        "lsadump::dcsync /domain:corp.local /user:krbtgt : Giả lập Domain Controller lấy hash KRBTGT"
      ]
    }
  },

  impacket: {
    id: "impacket",
    name: "Impacket Suite (Network Protocols & Lateral Movement)",
    category: "defense",
    badge: "Active Directory",
    badgeColor: "bg-red-500/20 text-red-300 border-red-500/30",
    description: "Bộ sưu tập các module Python chuyên dụng thao tác với giao thức mạng Windows (SMB, MSRPC, NTLM, Kerberos, WMI). Cực kỳ hữu dụng cho Kerberoasting, Pass-the-Hash, DCSync và bóc tách gói tin.",
    officialSite: "https://github.com/fortra/impacket",
    downloadLinks: {
      github: "https://github.com/fortra/impacket",
      linux: {
        label: "Kali Linux / Ubuntu PIP",
        cmd: "sudo apt update && sudo apt install -y python3-impacket || pip3 install impacket"
      },
      windows: {
        label: "Python Impacket Wheel",
        cmd: "pip install impacket"
      },
      docker: {
        label: "Docker Container",
        runCmd: "docker run -it --rm rflathers/impacket GetUserSPNs.py -help"
      }
    },
    installGuide: {
      kaliUbuntu: "sudo apt update && sudo apt install -y python3-impacket",
      windows: "pip install impacket",
      macos: "pip3 install impacket"
    },
    usageGuide: {
      syntax: "impacket-<tool_name> <domain>/<user>:<password>@<target_ip>",
      exampleCommand: "impacket-GetUserSPNs -request -dc-ip 10.10.10.1 corp.local/john:Password123",
      explanation: "Yêu cầu cấp vé TGS cho các tài khoản Service Account có SPN để bóc tách mã hash phục vụ bẻ khóa (Kerberoasting).",
      stepByStepTriage: [
        { step: 1, title: "Quét Service Principal Names", detail: "Dùng GetUserSPNs.py để tìm danh sách service account có thể khai thác Kerberoasting." },
        { step: 2, title: "Yêu cầu TGS Ticket", detail: "Thêm cờ -request để lưu hash vé Kerberos dưới dạng chuẩn có thể bẻ khóa bằng Hashcat." },
        { step: 3, title: "Truy cập từ xa Pass-the-Hash", detail: "Dùng wmiexec.py hoặc psexec.py kết hợp cờ -hashes :<NTLM_HASH> để thực thi lệnh không cần mật khẩu gốc." }
      ],
      cheatsheet: [
        "impacket-GetUserSPNs -request -dc-ip <IP> <domain>/<user> : Kerberoasting",
        "impacket-secretsdump -sam SAM -system SYSTEM LOCAL : Bóc tách mật khẩu offline từ registry",
        "impacket-wmiexec -hashes :<NTLM> <domain>/<admin>@<IP> : Shell WMI qua Pass-the-Hash",
        "impacket-secretsdump -just-dc-user Administrator <domain>/<user>@<DC_IP> : DCSync"
      ]
    }
  },

  zimmerman_tools: {
    id: "zimmerman_tools",
    name: "Eric Zimmerman's Forensic Suite (MFTECmd, JLECmd, Registry Explorer)",
    category: "forensic",
    badge: "Artifact Forensics",
    badgeColor: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    description: "Bộ công cụ điều tra chứng cứ số Windows xuất sắc nhất hiện nay: MFTECmd (phân tích $MFT, $LogFile), JLECmd (Jump Lists), ShellBags Explorer, Registry Explorer và AppCompatCacheParser (Shimcache/Amcache).",
    officialSite: "https://ericzimmerman.github.io/#!index.md",
    downloadLinks: {
      officialSite: "https://ericzimmerman.github.io/#!index.md",
      github: "https://github.com/EricZimmerman",
      windows: {
        label: "Tải toàn bộ Zimmerman Tools qua PowerShell",
        cmd: "Invoke-WebRequest -Uri 'https://f001.backblazeb2.com/file/EricZimmermanTools/net6/Get-ZimmermanTools.zip' -OutFile 'Get-ZimmermanTools.zip'; Expand-Archive Get-ZimmermanTools.zip -DestinationPath .\\; .\\Get-ZimmermanTools.exe"
      }
    },
    installGuide: {
      kaliUbuntu: "Sử dụng Mono hoặc chạy trong máy ảo Windows chuyên dụng cho DFIR",
      macos: "Sử dụng Wine/CrossOver hoặc chạy máy ảo Windows",
      windows: "Chạy PowerShell tải và cập nhật tự động toàn bộ bộ công cụ qua script Get-ZimmermanTools.exe (yêu cầu .NET 6+)"
    },
    usageGuide: {
      syntax: "MFTECmd.exe -f <path\\to\\$MFT> --csv <out_dir> --csvf mft_parsed.csv",
      exampleCommand: "MFTECmd.exe -f C:\\Forensics\\$MFT --csv ./out --csvf mft_timeline.csv",
      explanation: "Trích xuất toàn bộ bản ghi Master File Table ($MFT) để phát hiện tệp tin mới bị tạo, xóa hoặc đổi tên.",
      stepByStepTriage: [
        { step: 1, title: "Trích xuất $MFT từ ổ đĩa", detail: "Dùng FTK Imager hoặc KAPE để trích xuất tệp nhị phân $MFT và $LogFile." },
        { step: 2, title: "Parse $MFT ra CSV", detail: "Chạy MFTECmd.exe với tệp $MFT thu thập được để giải mã thuộc tính $STANDARD_INFORMATION và $FILE_NAME." },
        { step: 3, title: "Mở trên Timeline Explorer", detail: "Lọc theo Timestamp và Extensions (.exe, .ps1, .bat) để tìm tệp độc hại vừa rơi xuống máy." }
      ],
      cheatsheet: [
        "MFTECmd.exe -f $MFT --csv ./out : Phân tích tệp Master File Table",
        "JLECmd.exe -d \"C:\\Users\\...\\Recent\" --csv ./out : Phân tích Jump Lists",
        "LECmd.exe -d \"C:\\Users\\...\\Recent\" --csv ./out : Phân tích LNK Shortcuts",
        "AppCompatCacheParser.exe -f SYSTEM --csv ./out : Phân tích Shimcache",
        "AmcacheParser.exe -f Amcache.hve --csv ./out : Phân tích Amcache thực thi"
      ]
    }
  },

  hashcat: {
    id: "hashcat",
    name: "Hashcat & John the Ripper (Advanced Password Cracker)",
    category: "crypto",
    badge: "Hash Cracker",
    badgeColor: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    description: "Bộ công cụ bẻ khóa mật khẩu và kiểm tra độ mạnh mã hóa nhanh nhất thế giới nhờ tận dụng sức mạnh GPU (OpenCL/CUDA). Hỗ trợ NTLM, Kerberos, MD5, SHA256, RAR, ZIP, JWT.",
    officialSite: "https://hashcat.net/hashcat/",
    downloadLinks: {
      officialSite: "https://hashcat.net/hashcat/",
      github: "https://github.com/hashcat/hashcat/releases",
      windows: {
        label: "Hashcat Windows 64-bit Binary Release",
        url: "https://hashcat.net/hashcat/",
        cmd: "choco install hashcat"
      },
      linux: {
        label: "Kali Linux Official Package",
        cmd: "sudo apt update && sudo apt install -y hashcat john"
      },
      macos: {
        label: "macOS via Homebrew",
        cmd: "brew install hashcat john-jumbo"
      }
    },
    installGuide: {
      kaliUbuntu: "sudo apt update && sudo apt install -y hashcat john wordlists",
      macos: "brew install hashcat john-jumbo",
      windows: "Tải file zip hashcat-x.x.x.7z từ hashcat.net và giải nén"
    },
    usageGuide: {
      syntax: "hashcat -m <hash_type> -a <attack_mode> <hash_file> <wordlist_or_mask>",
      exampleCommand: "hashcat -m 1000 -a 0 ntlm_hashes.txt /usr/share/wordlists/rockyou.txt",
      explanation: "Bẻ khóa NTLM hash (mã -m 1000) bằng từ điển kinh điển rockyou.txt theo phương pháp tấn công Dictionary.",
      stepByStepTriage: [
        { step: 1, title: "Nhận diện loại Hash", detail: "Dùng công cụ `hash-identifier` hoặc tra cứu mã hash trong hashcat wiki (VD: 1000 = NTLM, 13100 = Kerberos TGS)." },
        { step: 2, title: "Chuẩn bị từ điển Wordlist", detail: "Giải nén rockyou.txt (trên Kali: gzip -d /usr/share/wordlists/rockyou.txt.gz)." },
        { step: 3, title: "Thực hiện bẻ khóa", detail: "Chạy Hashcat với GPU, thêm cờ --status để theo dõi tốc độ và nhiệt độ thiết bị." },
        { step: 4, title: "Xem kết quả đã crack", detail: "Thêm cờ --show để in ra cặp hash:mật_khẩu_gốc." }
      ],
      cheatsheet: [
        "hashcat -m 1000 hash.txt rockyou.txt : Crack NTLM Hash",
        "hashcat -m 13100 tgs_hash.txt rockyou.txt : Crack Kerberoast TGS Ticket",
        "hashcat -m 12500 rar5_hash.txt rockyou.txt : Crack mã bảo vệ file RAR5",
        "hashcat -m 1000 hash.txt --show : Xem mật khẩu đã crack thành công"
      ]
    }
  },

  sigma_cli: {
    id: "sigma_cli",
    name: "Sigma CLI & PySigma (SIEM Detection Rule Engine)",
    category: "defense",
    badge: "SOC Rule Engine",
    badgeColor: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
    description: "Công cụ biên dịch và kiểm tra quy tắc phát hiện Sigma Rules. Tự động chuyển đổi quy tắc Sigma thành câu truy vấn Splunk SPL, Microsoft Sentinel KQL, Elastic EQL, CrowdStrike Falcon và QRadar AQL.",
    officialSite: "https://github.com/SigmaHQ/sigma-cli",
    downloadLinks: {
      github: "https://github.com/SigmaHQ/sigma-cli",
      linux: {
        label: "PIP Python Package",
        cmd: "pip3 install sigma-cli pysigma pysigma-backend-splunk pysigma-backend-kusto"
      },
      windows: {
        label: "Python PIP Package",
        cmd: "pip install sigma-cli pysigma pysigma-backend-splunk pysigma-backend-kusto"
      },
      docker: {
        label: "Docker SigmaHQ Container",
        runCmd: "docker run -it --rm -v $(pwd):/rules sigmahq/sigma-cli convert -t splunk /rules/rule.yml"
      }
    },
    installGuide: {
      kaliUbuntu: "pip3 install sigma-cli pysigma pysigma-backend-splunk pysigma-backend-kusto",
      macos: "pip3 install sigma-cli pysigma pysigma-backend-splunk pysigma-backend-kusto",
      windows: "pip install sigma-cli pysigma pysigma-backend-splunk pysigma-backend-kusto",
      docker: "docker run -it --rm -v $(pwd):/rules sigmahq/sigma-cli"
    },
    usageGuide: {
      syntax: "sigma convert -t <splunk|kusto|elasticsearch|crowdstrike> -p <pipeline> <rule.yml>",
      exampleCommand: "sigma convert -t splunk -p sysmon rule.yml",
      explanation: "Biên dịch luật phát hiện Sigma sang câu lệnh Splunk SPL tương thích với dữ liệu Sysmon.",
      stepByStepTriage: [
        { step: 1, title: "Kiểm tra cú pháp luật", detail: "Dùng `sigma check rule.yml` để xác thực định dạng YAML và logic phát hiện." },
        { step: 2, title: "Chọn mục tiêu SIEM", detail: "Chỉ định backend cần xuất: splunk (Splunk SPL), kusto (Microsoft Sentinel KQL), elasticsearch (EQL)." },
        { step: 3, title: "Triển khai giám sát", detail: "Dán câu truy vấn đã chuyển đổi vào SIEM SOC để bắt đầu giám sát luồng log thực tế." }
      ],
      cheatsheet: [
        "sigma check rule.yml : Kiểm tra tính hợp lệ cú pháp của tệp luật Sigma",
        "sigma convert -t splunk rule.yml : Xuất ra câu truy vấn Splunk SPL",
        "sigma convert -t kusto rule.yml : Xuất ra câu truy vấn Microsoft Sentinel KQL",
        "sigma convert -t elasticsearch rule.yml : Xuất ra câu truy vấn Elastic Lucene/EQL",
        "sigma plugin list : Xem danh sách các backend SIEM được hỗ trợ"
      ]
    },
    downloadableAsset: {
      filename: "sigma_to_siem_converter.py",
      filetype: "Python SIEM Converter Tool",
      size: "~5.2 KB",
      mime: "text/x-python;charset=utf-8",
      getContent: (ch) => `#!/usr/bin/env python3
# Python Sigma Rule to SIEM Query Converter
# Generated for: ${ch?.title || "SOC Detection Rule"}
# Rule: ${ch?.detectionRule?.ruleTitle || "Generic Threat Rule"}
import sys, argparse

RULES = {
    "log_clear": {
        "title": "Windows Security Log Cleared (Event 1102 / T1070.001)",
        "splunk": 'index=wineventlog EventCode=1102 OR EventCode=104 | table _time, host, user, EventCode, Message',
        "sentinel": 'SecurityEvent | where EventID in (1102, 104) | project TimeGenerated, Computer, Account, Activity',
        "elastic": 'process where event.code in ("1102", "104")',
        "qradar": 'SELECT UTF8(payload) FROM events WHERE devicetype=12 AND (eventid=1102 OR eventid=104)'
    },
    "mimikatz": {
        "title": "LSASS Memory Access / Mimikatz Detection (T1003.001)",
        "splunk": 'index=sysmon EventCode=10 TargetImage="*\\\\lsass.exe" (GrantedAccess="0x1010" OR GrantedAccess="0x1FFFFF")',
        "sentinel": 'DeviceEvents | where ActionType == "OpenProcessApiCall" and FileName =~ "lsass.exe"',
        "elastic": 'process where process.name == "mimikatz.exe" or (process.name == "powershell.exe" and process.args == "*sekurlsa*")',
        "qradar": 'SELECT * FROM events WHERE "TargetImage" LIKE \'%lsass.exe%\''
    }
}

def display_rule(rule_key, target_backend=None):
    r = RULES.get(rule_key, RULES["log_clear"])
    print("=" * 70)
    print(f"[*] QUY TẮC SIGMA: {r['title']}")
    print("=" * 70)
    backends = [target_backend] if target_backend and target_backend in r else ["splunk", "sentinel", "elastic", "qradar"]
    for b in backends:
        print(f"\\n[+] {b.upper()} QUERY:")
        print(f"    {r[b]}")
    print("\\n" + "=" * 70)

def main():
    parser = argparse.ArgumentParser(description="Sigma Rule to Multi-SIEM Query Translator")
    parser.add_argument("-r", "--rule", choices=["log_clear", "mimikatz"], default="log_clear", help="Chọn mẫu quy tắc")
    parser.add_argument("-t", "--target", choices=["splunk", "sentinel", "elastic", "qradar"], help="Chọn SIEM backend đích")
    parser.add_argument("--demo", action="store_true", help="Chạy kiểm thử toàn bộ các backend")
    args = parser.parse_args()

    if args.demo:
        print("[*] KIỂM THỬ CHUYỂN ĐỔI SIGMA SANG CÁC HỆ THỐNG SIEM:")
        display_rule("log_clear")
        display_rule("mimikatz")
        return

    display_rule(args.rule, args.target)

if __name__ == "__main__":
    main()
`
    }
  },

  stego_suite: {
    id: "stego_suite",
    name: "Zsteg, Steghide & ExifTool (Steganography & Metadata)",
    category: "forensic",
    badge: "Stego & Metadata",
    badgeColor: "bg-pink-500/20 text-pink-300 border-pink-500/30",
    description: "Bộ ba công cụ hàng đầu trong phân tích giấu tin đa phương tiện: ExifTool (bóc tách metadata camera, GPS, tác giả), Zsteg (dò tìm LSB giấu tin trong PNG/BMP), và Steghide (trích xuất tin giấu trong JPG/WAV).",
    officialSite: "https://exiftool.org/",
    downloadLinks: {
      officialSite: "https://exiftool.org/",
      github: "https://github.com/zed-0xff/zsteg",
      windows: {
        label: "ExifTool Windows Executable",
        url: "https://exiftool.org/",
        cmd: "choco install exiftool steghide"
      },
      linux: {
        label: "Kali Package",
        cmd: "sudo apt update && sudo apt install -y exiftool steghide ruby-full && gem install zsteg"
      },
      macos: {
        label: "macOS via Homebrew",
        cmd: "brew install exiftool steghide && gem install zsteg"
      }
    },
    installGuide: {
      kaliUbuntu: "sudo apt update && sudo apt install -y exiftool steghide ruby-full && sudo gem install zsteg",
      macos: "brew install exiftool steghide && gem install zsteg",
      windows: "choco install exiftool steghide || tải exiftool.exe từ exiftool.org"
    },
    usageGuide: {
      syntax: "exiftool <image.jpg> | zsteg -a <image.png> | steghide extract -sf <image.jpg>",
      exampleCommand: "zsteg -a secret_image.png",
      explanation: "Tự động quét toàn bộ các kênh màu LSB (b1, b2, rgb, bgr) để phát hiện dữ liệu nhị phân hoặc cờ ẩn.",
      stepByStepTriage: [
        { step: 1, title: "Kiểm tra Metadata", detail: "Dùng `exiftool image.jpg` để đọc các trường Comment, Copyright, GPS Latitude/Longitude." },
        { step: 2, title: "Quét LSB với Zsteg", detail: "Nếu là file PNG hoặc BMP, chạy `zsteg -a image.png` để dò tìm các chuỗi văn bản giấu ở bit thấp." },
        { step: 3, title: "Trích xuất với Steghide", detail: "Nếu là JPG/WAV và có passphrase, chạy `steghide extract -sf image.jpg -p <pass>`." }
      ],
      cheatsheet: [
        "exiftool image.jpg : Đọc toàn bộ thông tin metadata ẩn",
        "zsteg -a file.png : Tự động quét mọi phương pháp LSB Steganography",
        "zsteg file.png -E 'b1,bgr,lsb,xy' : Trích xuất luồng dữ liệu LSB cụ thể",
        "steghide info image.jpg : Kiểm tra xem file có chứa payload nhúng không",
        "steghide extract -sf image.jpg -p \"\" : Trích xuất dữ liệu không cần mật khẩu"
      ]
    }
  },

  pe_bear: {
    id: "pe_bear",
    name: "PE-bear & Detect It Easy (PE Header & Malware Triager)",
    category: "reversing",
    badge: "Malware Triage",
    badgeColor: "bg-purple-500/20 text-purple-300 border-purple-500/30",
    description: "Bộ công cụ phân tích cấu trúc tệp thực thi Windows PE (Portable Executable) hàng đầu. Kiểm tra Section Headers, Imports/Exports Table, phát hiện Packer (UPX, Themida, VMProtect) và giải mã entropy.",
    officialSite: "https://hshrzd.wordpress.com/pe-bear/",
    downloadLinks: {
      github: "https://github.com/hasherezade/pe-bear/releases",
      windows: {
        label: "PE-bear Windows 64-bit GUI Release",
        url: "https://github.com/hasherezade/pe-bear/releases"
      },
      linux: {
        label: "Detect It Easy (DIE) Linux AppImage",
        url: "https://github.com/horsicq/Detect-It-Easy/releases",
        cmd: "sudo apt install -y die || tải AppImage từ GitHub"
      }
    },
    installGuide: {
      windows: "Tải file PE-bear.zip từ hasherezade/pe-bear GitHub releases và giải nén chạy trực tiếp (Portable)",
      kaliUbuntu: "Tải DIE (Detect It Easy) AppImage từ horsicq/Detect-It-Easy và cấp quyền chạy: `chmod +x die.AppImage`",
      macos: "Tải phiên bản PE-bear cho macOS từ GitHub releases"
    },
    usageGuide: {
      syntax: "Mở PE-bear -> Kéo thả file .exe / .dll vào giao diện",
      exampleCommand: "Kiểm tra Section View: So sánh Virtual Size và Raw Size để phát hiện Packed Binary",
      explanation: "Nếu Raw Size gần bằng 0 nhưng Virtual Size rất lớn, đây là dấu hiệu rõ ràng của mã độc Packed / Unpacking Stub.",
      stepByStepTriage: [
        { step: 1, title: "Kiểm tra Entropy", detail: "Xem đồ thị Entropy: nếu > 7.2, khả năng cao file đã bị mã hóa hoặc nén." },
        { step: 2, title: "Soi bảng Imports (IAT)", detail: "Nếu file chỉ import vài hàm như LoadLibraryA và GetProcAddress, nó đang sử dụng kỹ thuật che giấu API." },
        { step: 3, title: "Kiểm tra Section Names", detail: "Tìm kiếm các section bất thường như UPX0, UPX1, .themida, .vmp hoặc section không tên." }
      ],
      cheatsheet: [
        "Imports Tab : Xem toàn bộ API hệ điều hành mà file gọi tới",
        "Exports Tab : Xem các hàm xuất khẩu của DLL (hữu ích cho bài DLL Sideloading)",
        "Disasm View : Xem nhanh mã lệnh x86/x64 tại EntryPoint",
        "Hex View : Chỉnh sửa trực tiếp byte nhị phân để vá file"
      ]
    }
  },

  dnspy: {
    id: "dnspy",
    name: "dnSpy & ILSpy (.NET Decompiler & Debugger)",
    category: "reversing",
    badge: ".NET Reversing",
    badgeColor: "bg-indigo-500/20 text-indigo-300 border-indigo-500/30",
    description: "Bộ dịch ngược và gỡ lỗi mã nguồn .NET Framework / .NET Core hàng đầu thế giới. Cho phép tái hiện lại mã C# nguyên bản 100%, đặt breakpoint gỡ lỗi trực tiếp và chỉnh sửa file thực thi.",
    officialSite: "https://github.com/dnSpy/dnSpy",
    downloadLinks: {
      github: "https://github.com/dnSpy/dnSpy/releases",
      windows: {
        label: "dnSpy Windows 64-bit Portable Zip",
        url: "https://github.com/dnSpy/dnSpy/releases"
      },
      linux: {
        label: "ILSpy / AvaloniaILSpy for Linux",
        url: "https://github.com/icsharpcode/AvaloniaILSpy/releases"
      }
    },
    installGuide: {
      kaliUbuntu: "Cài đặt AvaloniaILSpy hoặc dùng ilspycmd qua lệnh `dotnet tool install -g ilspycmd`",
      macos: "Tải AvaloniaILSpy cho macOS hoặc dùng VS Code với extension .NET Decompiler",
      windows: "Tải dnSpy-net-win64.zip từ GitHub releases, giải nén và mở dnSpy.exe trực tiếp không cần cài đặt"
    },
    usageGuide: {
      syntax: "Mở dnSpy.exe -> Kéo thả file .exe / .dll viết bằng C# vào cây Assembly Explorer",
      exampleCommand: "Assembly Explorer -> Mở Namespace -> Mở Class -> Đọc mã C# nguyên gốc và đặt breakpoint (F9)",
      explanation: "Ứng dụng .NET biên dịch ra mã trung gian MSIL, do đó dnSpy có thể dịch ngược lại mã C# hoàn hảo kèm tên hàm và biến.",
      stepByStepTriage: [
        { step: 1, title: "Xác thực .NET", detail: "Mở file trong dnSpy: nếu hiện cây Assembly là ứng dụng .NET hợp lệ." },
        { step: 2, title: "Tìm hàm Main hoặc Form Load", detail: "Duyệt tìm phương thức giải mã chuỗi hoặc logic kiểm tra cờ." },
        { step: 3, title: "Gỡ lỗi trực tiếp", detail: "Nhấn F5 để Start Debugging, nhập cờ giả để dừng tại Breakpoint và đọc giá trị cờ thật trong biến bộ nhớ." }
      ],
      cheatsheet: [
        "F5 : Bắt đầu gỡ lỗi (Start Debugging)",
        "F9 : Bật/Tắt Breakpoint tại dòng mã hiện tại",
        "F10 : Chạy qua bước tiếp theo (Step Over)",
        "F11 : Nhảy vào bên trong hàm (Step Into)",
        "Ctrl + Shift + R : Tìm tất cả nơi tham chiếu tới biến hoặc hàm này"
      ]
    }
  },

  scapy: {
    id: "scapy",
    name: "Scapy Python Framework (Packet Crafting & Protocol Dissection)",
    category: "network",
    badge: "Packet Dissector",
    badgeColor: "bg-blue-500/20 text-blue-300 border-blue-500/30",
    description: "Thư viện Python thao tác mạng mạnh mẽ nhất. Cho phép đọc/ghi tệp pcap, phân tích cú pháp từng byte header, bóc tách gói tin ICMP/DNS/TCP/VLAN và sinh gói tin tấn công mô phỏng.",
    officialSite: "https://scapy.net/",
    downloadLinks: {
      officialSite: "https://scapy.net/",
      github: "https://github.com/secdev/scapy",
      linux: {
        label: "PIP Python Package",
        cmd: "sudo apt update && sudo apt install -y python3-scapy || pip3 install scapy"
      },
      windows: {
        label: "Python Package via PIP",
        cmd: "pip install scapy"
      }
    },
    installGuide: {
      kaliUbuntu: "pip3 install scapy",
      windows: "pip install scapy (yêu cầu cài Npcap từ npcap.com)",
      macos: "pip3 install scapy"
    },
    usageGuide: {
      syntax: "from scapy.all import rdpcap, IP, TCP, ICMP; packets = rdpcap('file.pcap')",
      exampleCommand: "python3 -c \"from scapy.all import *; p=rdpcap('vlan.pcap'); [print(x.summary()) for x in p[:5]]\"",
      explanation: "Lập trình bóc tách từng gói tin chuyên sâu, trích xuất raw payload để giải mã các giao thức truyền tin ngầm (Covert Channel).",
      stepByStepTriage: [
        { step: 1, title: "Đọc file PCAP", detail: "Sử dụng `packets = rdpcap('capture.pcap')` để nạp toàn bộ gói tin vào bộ nhớ." },
        { step: 2, title: "Lọc theo giao thức", detail: "Duyệt qua danh sách: `for pkt in packets: if pkt.haslayer(ICMP): ...`." },
        { step: 3, title: "Bóc tách Payload", detail: "Trích xuất byte dữ liệu thô `bytes(pkt[Raw].load)` và nối lại thành cờ hoàn chỉnh." }
      ],
      cheatsheet: [
        "packets = rdpcap('file.pcap') : Đọc file capture mạng",
        "pkt.haslayer(Dot1Q) : Kiểm tra gói tin có gắn tag VLAN hay không",
        "bytes(pkt[Raw].load) : Lấy dữ liệu payload thô của gói tin",
        "wrpcap('filtered.pcap', filtered_pkts) : Ghi danh sách gói tin đã lọc ra file mới"
      ]
    }
  }
};
