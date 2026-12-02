import { MitreTechnique, IncidentPlaybook, MitreTactic } from "../types/playbook";

export const MITRE_TACTICS_LIST: { name: MitreTactic; code: string; color: string; bgColor: string }[] = [
  { name: "Reconnaissance", code: "TA0043", color: "text-blue-400", bgColor: "bg-blue-500/10 border-blue-500/30" },
  { name: "Initial Access", code: "TA0001", color: "text-sky-400", bgColor: "bg-sky-500/10 border-sky-500/30" },
  { name: "Execution", code: "TA0002", color: "text-cyan-400", bgColor: "bg-cyan-500/10 border-cyan-500/30" },
  { name: "Persistence", code: "TA0003", color: "text-teal-400", bgColor: "bg-teal-500/10 border-teal-500/30" },
  { name: "Privilege Escalation", code: "TA0004", color: "text-amber-400", bgColor: "bg-amber-500/10 border-amber-500/30" },
  { name: "Defense Evasion", code: "TA0005", color: "text-orange-400", bgColor: "bg-orange-500/10 border-orange-500/30" },
  { name: "Credential Access", code: "TA0006", color: "text-rose-400", bgColor: "bg-rose-500/10 border-rose-500/30" },
  { name: "Discovery", code: "TA0007", color: "text-emerald-400", bgColor: "bg-emerald-500/10 border-emerald-500/30" },
  { name: "Lateral Movement", code: "TA0008", color: "text-indigo-400", bgColor: "bg-indigo-500/10 border-indigo-500/30" },
  { name: "Collection", code: "TA0009", color: "text-violet-400", bgColor: "bg-violet-500/10 border-violet-500/30" },
  { name: "Command and Control", code: "TA0011", color: "text-pink-400", bgColor: "bg-pink-500/10 border-pink-500/30" },
  { name: "Exfiltration", code: "TA0010", color: "text-fuchsia-400", bgColor: "bg-fuchsia-500/10 border-fuchsia-500/30" },
  { name: "Impact", code: "TA0040", color: "text-red-400", bgColor: "bg-red-500/10 border-red-500/30" }
];

export const MITRE_TECHNIQUES_CATALOG: MitreTechnique[] = [
  // Initial Access
  {
    id: "T1566",
    name: "Phishing: Spearphishing Attachment / Link",
    tactic: "Initial Access",
    description: "Kẻ tấn công gửi email lừa đảo chứa tệp đính kèm mã độc hoặc liên kết độc hại nhằm lừa người dùng nhấp vào.",
    suggestedAction: "Cách ly hộp thư nạn nhân, chặn domain gửi trên Secure Email Gateway (SEG), thu hồi token OAuth rò rỉ.",
    recommendedPhase: "Containment",
    defaultMinutes: 10,
    automationLevel: "Automated",
    scriptSnippet: `# Chặn sender domain trên Gateway & thu hồi Exchange OAuth Session\nRevoke-AzureADUserAllRefreshToken -ObjectId {victim_upn}\nSet-MailboxJunkEmailConfiguration -Identity {victim_upn} -BlockedSendersAndDomains @("{malicious_domain}")`,
    mitreUrl: "https://attack.mitre.org/techniques/T1566/"
  },
  {
    id: "T1190",
    name: "Exploit Public-Facing Application",
    tactic: "Initial Access",
    description: "Khai thác lỗ hổng bảo mật trên dịch vụ web/API công khai (Log4j, Citrix Bleed, MoveIT, SQLi, SSRF).",
    suggestedAction: "Kích hoạt WAF Rule chặn pattern, ngắt kết nối Ingress của Pod bị xâm nhập, rollback về container image an toàn.",
    recommendedPhase: "Containment",
    defaultMinutes: 5,
    automationLevel: "Automated",
    scriptSnippet: `# Khóa IP kẻ tấn công tại WAF/Cloudflare & Cô lập Pod Kubernetes\nkubectl cordon {pod_name} && kubectl annotate pod {pod_name} quarantine=true\ncurl -X POST "https://api.cloudflare.com/client/v4/zones/{zone_id}/firewall/access_rules/rules" -d '{"mode":"block","configuration":{"target":"ip","value":"{attacker_ip}"}}'`,
    mitreUrl: "https://attack.mitre.org/techniques/T1190/"
  },
  {
    id: "T1078",
    name: "Valid Accounts: Compromised Credentials",
    tactic: "Initial Access",
    description: "Sử dụng thông tin đăng nhập hợp lệ bị đánh cắp (VPN, Cloud IAM, Domain Admin) để truy cập hệ thống.",
    suggestedAction: "Buộc đặt lại mật khẩu, chấm dứt toàn bộ phiên đăng nhập đang hoạt động, yêu cầu xác thực FIDO2.",
    recommendedPhase: "Containment",
    defaultMinutes: 8,
    automationLevel: "Automated",
    scriptSnippet: `# Reset mật khẩu AD & vô hiệu hóa phiên làm việc\nDisable-ADAccount -Identity {target_user}\nReset-ADAccountPassword -Identity {target_user} -NewPassword (ConvertTo-SecureString -AsPlainText -Force {random_pw})`,
    mitreUrl: "https://attack.mitre.org/techniques/T1078/"
  },

  // Execution
  {
    id: "T1059",
    name: "Command and Scripting Interpreter (PowerShell / Bash)",
    tactic: "Execution",
    description: "Thực thi lệnh hoặc kịch bản tự động hóa qua PowerShell, Bash, Python, Windows Command Shell để nạp payload.",
    suggestedAction: "Bật chế độ Constrained Language Mode cho PowerShell, kích hoạt EDR chặn script execution từ thư mục tạm (%Temp%).",
    recommendedPhase: "Containment",
    defaultMinutes: 10,
    automationLevel: "Automated",
    scriptSnippet: `# Giết tiến trình độc hại qua PID tầng nhân eBPF/PowerShell\nStop-Process -Id {malicious_pid} -Force\nGet-Process | Where-Object { $_.CommandLine -like "*Invoke-Expression*" } | Stop-Process -Force`,
    mitreUrl: "https://attack.mitre.org/techniques/T1059/"
  },
  {
    id: "T1204",
    name: "User Execution: Malicious File / Link",
    tactic: "Execution",
    description: "Người dùng vô tình bấm mở tập tin độc hại (.vbs, .lnk, .exe, .iso, .docx macro).",
    suggestedAction: "Cách ly máy trạm nạn nhân khỏi mạng nội bộ (Network Quarantine) qua giao thức EDR.",
    recommendedPhase: "Containment",
    defaultMinutes: 5,
    automationLevel: "Automated",
    scriptSnippet: `# Gửi lệnh cô lập máy trạm qua EDR API\ncurl -X POST https://edr.internal.soc/api/v1/endpoints/{endpoint_id}/isolate -H "Authorization: Bearer {edr_token}"`,
    mitreUrl: "https://attack.mitre.org/techniques/T1204/"
  },

  // Persistence
  {
    id: "T1053",
    name: "Scheduled Task / Cron Job",
    tactic: "Persistence",
    description: "Tạo tác vụ tự động kích hoạt theo lịch hoặc sự kiện để duy trì quyền điều khiển sau khi khởi động lại.",
    suggestedAction: "Kiểm toán danh sách tác vụ bất thường bằng lệnh schtasks / crontab -l và xóa các entry không có chữ ký số.",
    recommendedPhase: "Eradication",
    defaultMinutes: 15,
    automationLevel: "Semi-Automated",
    scriptSnippet: `# Rà quét và gỡ bỏ Scheduled Task khả nghi\nUnregister-ScheduledTask -TaskName "{suspicious_task_name}" -Confirm:$false\n# Trên Linux:\ncrontab -l | grep -v "{malicious_script}" | crontab -`,
    mitreUrl: "https://attack.mitre.org/techniques/T1053/"
  },
  {
    id: "T1547",
    name: "Boot or Logon Autostart Execution (Registry Run Keys)",
    tactic: "Persistence",
    description: "Chèn entry vào khóa Registry Run/RunOnce hoặc thư mục Startup để chạy khi người dùng đăng nhập.",
    suggestedAction: "Quét sạch key Registry Run, xóa file persistence tại %APPDATA%\\Microsoft\\Windows\\Start Menu\\Programs\\Startup.",
    recommendedPhase: "Eradication",
    defaultMinutes: 12,
    automationLevel: "Automated",
    scriptSnippet: `# Xóa Run Key độc hại\nRemove-ItemProperty -Path "HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run" -Name "{suspicious_value_name}" -Force`,
    mitreUrl: "https://attack.mitre.org/techniques/T1547/"
  },
  {
    id: "T1505.003",
    name: "Server Software Component: Web Shell",
    tactic: "Persistence",
    description: "Cài cắm mã độc webshell (PHP, ASPX, JSP) vào thư mục webroot để duy trì backdoor điều khiển từ xa.",
    suggestedAction: "Xóa tệp webshell, kiểm tra tính toàn vẹn webroot với Git checksum hoặc golden image, reload lại service IIS/Nginx.",
    recommendedPhase: "Eradication",
    defaultMinutes: 15,
    automationLevel: "Semi-Automated",
    scriptSnippet: `# Phát hiện & xóa webshell theo hàm băm\nfind /var/www/html -type f -name "*.php" -exec grep -l "eval(base64_decode" {} \\;\nrm -f /var/www/html/uploads/{webshell_name}.php`,
    mitreUrl: "https://attack.mitre.org/techniques/T1505/003/"
  },

  // Privilege Escalation
  {
    id: "T1068",
    name: "Exploitation for Privilege Escalation",
    tactic: "Privilege Escalation",
    description: "Khai thác lỗ hổng nhân hệ điều hành hoặc service chạy quyền SYSTEM/root (PrintNightmare, Dirty COW).",
    suggestedAction: "Vá nóng bản vá bảo mật (Hotpatch), restart service bị khai thác, áp dụng chính sách ASLR/DEP.",
    recommendedPhase: "Eradication",
    defaultMinutes: 20,
    automationLevel: "Manual",
    scriptSnippet: `# Kiểm tra quyền hạn và kill tiến trình leo thang\nGet-Service -Name "Spooler" | Stop-Service -Force\nSet-Service -Name "Spooler" -StartupType Disabled`,
    mitreUrl: "https://attack.mitre.org/techniques/T1068/"
  },
  {
    id: "T1548",
    name: "Abuse Elevation Control Mechanism: Sudo / UAC Bypass",
    tactic: "Privilege Escalation",
    description: "Lợi dụng cấu hình sai lệnh sudoers (NOPASSWD) hoặc kỹ thuật bypass UAC để lấy quyền quản trị cao nhất.",
    suggestedAction: "Kiểm tra tập tin /etc/sudoers.d, siết chặt chính sách UAC thành 'Always notify', ghi log auditing.",
    recommendedPhase: "Eradication",
    defaultMinutes: 10,
    automationLevel: "Semi-Automated",
    scriptSnippet: `# Khôi phục sudoers an toàn và kiểm toán UAC\nchmod 0440 /etc/sudoers\nsed -i '/NOPASSWD: ALL/d' /etc/sudoers.d/*`,
    mitreUrl: "https://attack.mitre.org/techniques/T1548/"
  },

  // Defense Evasion
  {
    id: "T1070",
    name: "Indicator Removal on Host: Clear Windows Event Logs",
    tactic: "Defense Evasion",
    description: "Kẻ tấn công xóa nhật ký sự kiện Windows (wevtutil cl Security) để phi tang dấu vết hành vi đột nhập.",
    suggestedAction: "Khai thác log backup trên SIEM trung tâm, cảnh báo ngay khi phát hiện Event ID 1102 (Audit log cleared).",
    recommendedPhase: "Detection",
    defaultMinutes: 8,
    automationLevel: "Automated",
    scriptSnippet: `# Kích hoạt truy vấn SIEM khẩn cấp tìm Event ID 1102 (Security Log Cleared)\nGet-WinEvent -FilterHashtable @{LogName='Security';Id=1102} -ErrorAction SilentlyContinue`,
    mitreUrl: "https://attack.mitre.org/techniques/T1070/"
  },
  {
    id: "T1562",
    name: "Impair Defenses: Disable Windows Defender / EDR",
    tactic: "Defense Evasion",
    description: "Vô hiệu hóa phần mềm diệt virus (Set-MpPreference -DisableRealtimeMonitoring $true) hoặc dịch vụ EDR.",
    suggestedAction: "Bật cơ chế Tamper Protection qua Intune/GPO, khôi phục dịch vụ Defender Realtime Protection.",
    recommendedPhase: "Containment",
    defaultMinutes: 5,
    automationLevel: "Automated",
    scriptSnippet: `# Bật lại Realtime Monitoring và kích hoạt full scan\nSet-MpPreference -DisableRealtimeMonitoring $false\nStart-MpScan -ScanType FullScan`,
    mitreUrl: "https://attack.mitre.org/techniques/T1562/"
  },

  // Credential Access
  {
    id: "T1003",
    name: "OS Credential Dumping: LSASS Memory",
    tactic: "Credential Access",
    description: "Trích xuất tiến trình bộ nhớ LSASS bằng công cụ procdump/mimikatz để thu thập hash NTLM và Kerberos tickets.",
    suggestedAction: "Bật LSA Protection (RunAsPPL), cô lập tài khoản bị dump, vô hiệu hóa Kerberos Ticket TGT của domain.",
    recommendedPhase: "Containment",
    defaultMinutes: 10,
    automationLevel: "Automated",
    scriptSnippet: `# Bật LSA Protection trong Registry & cô lập ngay lập tức\nSet-ItemProperty -Path "HKLM:\\SYSTEM\\CurrentControlSet\\Control\\Lsa" -Name "RunAsPPL" -Value 1 -Type DWord\n# Reset tài khoản krbtgt 2 lần để vô hiệu hóa Golden Ticket\n# & Đổi mật khẩu toàn bộ tài khoản quản trị`,
    mitreUrl: "https://attack.mitre.org/techniques/T1003/"
  },
  {
    id: "T1110",
    name: "Brute Force: Password Spraying",
    tactic: "Credential Access",
    description: "Thử một số lượng nhỏ mật khẩu phổ biến đối với danh sách lớn tài khoản người dùng để tránh bị khóa lockout.",
    suggestedAction: "Khóa IP nguồn tấn công trên Edge Firewall, kích hoạt Conditional Access MFA tức thời.",
    recommendedPhase: "Containment",
    defaultMinutes: 5,
    automationLevel: "Automated",
    scriptSnippet: `# Khóa IP nguồn trên Firewall & bật MFA bắt buộc\nNew-NetFirewallRule -DisplayName "Block-Brute-Attacker" -Direction Inbound -Action Block -RemoteAddress "{attacker_ip}"`,
    mitreUrl: "https://attack.mitre.org/techniques/T1110/"
  },

  // Lateral Movement
  {
    id: "T1021",
    name: "Remote Services: SMB/Windows Admin Shares & RDP",
    tactic: "Lateral Movement",
    description: "Sử dụng PsExec, WMI hoặc RDP để di chuyển ngang sang các máy trạm và máy chủ khác trong cùng mạng LAN.",
    suggestedAction: "Chặn cổng 445 (SMB) và 3389 (RDP) giữa các Workstation bằng chính sách vi phân đoạn eBPF / Windows Firewall.",
    recommendedPhase: "Containment",
    defaultMinutes: 10,
    automationLevel: "Automated",
    scriptSnippet: `# Chặn giao tiếp ngang cổng 445 giữa các máy trạm\nSet-NetFirewallProfile -Profile Domain -DefaultInboundAction Block\nNew-NetFirewallRule -DisplayName "Block-Lateral-SMB" -Direction Inbound -LocalPort 445 -Protocol TCP -Action Block`,
    mitreUrl: "https://attack.mitre.org/techniques/T1021/"
  },
  {
    id: "T1550",
    name: "Use Alternate Authentication Material: Pass the Hash",
    tactic: "Lateral Movement",
    description: "Sử dụng NTLM hash lấy được để xác thực trực tiếp sang các máy chủ khác mà không cần bẻ khóa mật khẩu gốc.",
    suggestedAction: "Cấu hình Protected Users Security Group trong Active Directory để vô hiệu hóa NTLM fallback.",
    recommendedPhase: "Eradication",
    defaultMinutes: 15,
    automationLevel: "Semi-Automated",
    scriptSnippet: `# Thêm tài khoản quản trị vào nhóm Protected Users\nAdd-ADGroupMember -Identity "Protected Users" -Members "{compromised_admin}"`,
    mitreUrl: "https://attack.mitre.org/techniques/T1550/"
  },

  // Command and Control
  {
    id: "T1071",
    name: "Application Layer Protocol: Web Protocols (HTTP/HTTPS / DNS C2)",
    tactic: "Command and Control",
    description: "Giao tiếp kênh điều khiển C2 qua HTTPS mã hóa hoặc kỹ thuật DNS Tunneling lén lút.",
    suggestedAction: "Thêm C2 FQDN vào Sinkhole DNS, cập nhật danh sách đen proxy, cắt đứt kết nối socket của tiến trình liên quan.",
    recommendedPhase: "Containment",
    defaultMinutes: 8,
    automationLevel: "Automated",
    scriptSnippet: `# Sinkhole C2 domain trên DNS Server nội bộ\nAdd-DnsServerResourceRecordA -ZoneName "{internal_zone}" -Name "{c2_subdomain}" -IPv4Address "127.0.0.1"\n# Kill active network connections to C2 IP\nGet-NetTCPConnection -RemoteAddress "{c2_ip}" | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }`,
    mitreUrl: "https://attack.mitre.org/techniques/T1071/"
  },
  {
    id: "T1105",
    name: "Ingress Tool Transfer (Download C2 Beacon)",
    tactic: "Command and Control",
    description: "Tải thêm các công cụ phụ trợ (certutil -urlcache, bitsadmin, wget, curl) từ máy chủ bên ngoài.",
    suggestedAction: "Chặn thực thi certutil tải web, ghi log giám sát Network Ingress qua Proxy/Firewall.",
    recommendedPhase: "Containment",
    defaultMinutes: 6,
    automationLevel: "Automated",
    scriptSnippet: `# Chặn certutil tải file từ URL qua AppLocker / Attack Surface Reduction\nAdd-MpPreference -AttackSurfaceReductionRules_Ids 3B576C44-A2F1-4470-80E5-32657E9254C1 -AttackSurfaceReductionRules_Actions Enabled`,
    mitreUrl: "https://attack.mitre.org/techniques/T1105/"
  },

  // Exfiltration
  {
    id: "T1048",
    name: "Exfiltration Over Alternative Protocol (ICMP / DNS / Cloud Storage)",
    tactic: "Exfiltration",
    description: "Tuồn dữ liệu nhạy cảm ra ngoài qua các giao thức không phổ biến (đường hầm ICMP Echo) hoặc dịch vụ Cloud (Mega, Dropbox).",
    suggestedAction: "Giới hạn kích thước gói ICMP Payload ở mức 0 byte tại Gateway, chặn truy cập Cloud Storage chưa định danh.",
    recommendedPhase: "Containment",
    defaultMinutes: 10,
    automationLevel: "Automated",
    scriptSnippet: `# Chặn gói ICMP echo payload dị thường tại firewall iptables\niptables -A INPUT -p icmp --icmp-type echo-request -m length --length 65:65535 -j DROP\niptables -A OUTPUT -p icmp -j DROP`,
    mitreUrl: "https://attack.mitre.org/techniques/T1048/"
  },

  // Impact
  {
    id: "T1486",
    name: "Data Encrypted for Impact (Ransomware)",
    tactic: "Impact",
    description: "Mã hóa toàn bộ tệp tin trên ổ đĩa và thư mục chia sẻ mạng bằng thuật toán khóa đối xứng AES-256 + RSA-4096 nhằm tống tiền.",
    suggestedAction: "Lập tức đóng băng toàn bộ tiến trình ghi đĩa (eBPF freeze), ngắt kết nối SMB/NFS, kích hoạt khôi phục Snapshot Bất biến (Immutable ZFS Backup).",
    recommendedPhase: "Containment",
    defaultMinutes: 3,
    automationLevel: "Automated",
    scriptSnippet: `# 1. Đóng băng khẩn cấp tiến trình mã hóa tầng nhân\npkill -STOP -f {suspect_process}\n# 2. Khóa cổng chia sẻ file mạng\nSet-SmbServerConfiguration -EnableSMB1Protocol $false -EnableSMB2Protocol $false -Force\n# 3. Kích hoạt Rollback Snapshot ZFS bất biến sạch\nzfs rollback -r tank/production@golden-state-clean`,
    mitreUrl: "https://attack.mitre.org/techniques/T1486/"
  },
  {
    id: "T1489",
    name: "Service Stop: Database / Security Agents Shutdown",
    tactic: "Impact",
    description: "Dừng các dịch vụ bảo vệ (net stop vss, net stop WinDefend) hoặc dừng Database để chuẩn bị mã hóa.",
    suggestedAction: "Tự động khởi động lại dịch vụ qua Watchdog Daemon và bảo vệ tiến trình bằng ACL quyền sở hữu TrustedInstaller.",
    recommendedPhase: "Recovery",
    defaultMinutes: 8,
    automationLevel: "Automated",
    scriptSnippet: `# Khởi động lại dịch vụ bị tắt & kiểm tra trạng thái\nStart-Service -Name "WinDefend", "VSS", "MSSQLSERVER"\nGet-Service -Name "WinDefend", "VSS" | Select-Object Name, Status`,
    mitreUrl: "https://attack.mitre.org/techniques/T1489/"
  }
];

// Pre-packaged Professional Playbook Templates
export const DEFAULT_PLAYBOOK_TEMPLATES: IncidentPlaybook[] = [
  {
    id: "template-ransomware-containment",
    title: "Quy Trình Ứng Phó Khẩn Cấp Ransomware & Phục Hồi Bất Biến",
    description: "Chiến thuật đối phó toàn diện trước các biến thể mã độc tống tiền (LockBit, BlackCat, ALPHV). Tự động cô lập tầng nhân, ngắt chia sẻ mạng và phục hồi Snapshot ZFS không mất dữ liệu.",
    severity: "CRITICAL",
    category: "Ransomware",
    targetThreatActors: ["LockBit 3.0", "ALPHV / BlackCat", "Akira", "Royal"],
    version: "2.4.0",
    isTemplate: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 7,
    updatedAt: Date.now() - 1000 * 60 * 60 * 12,
    tags: ["Ransomware", "Immutable Backup", "ZFS", "EDR Isolation", "NIST-SP800-61"],
    steps: [
      {
        id: "step-r1",
        stepNumber: 1,
        techniqueId: "T1486",
        techniqueName: "Data Encrypted for Impact (Ransomware)",
        tactic: "Impact",
        phase: "Containment",
        actionTitle: "Đóng Băng Tiến Trình Mã Hóa & Cô Lập Host",
        actionDescription: "Nhận diện đợt biến thiên Entropy cao (>7.8 bit/byte) trong hệ thống tệp. eBPF gửi tín hiệu SIGSTOP tới PID độc hại và cô lập máy khỏi mạng nội bộ.",
        automationLevel: "Automated",
        estimatedMinutes: 2,
        assigneeRole: "SOC L1",
        commandScript: `# 1. Đóng băng tiến trình độc hại tầng nhân\npkill -STOP -f {suspect_process}\n# 2. Khóa giao diện mạng ngoại trừ kênh EDR\nNew-NetFirewallRule -DisplayName "EDR-Quarantine" -Direction Inbound -Action Block`,
        conditionNotes: "Tự động kích hoạt ngay khi Entropy phát hiện vượt ngưỡng hoặc có tiến trình gọi vssadmin delete shadows.",
        customNotes: "Ưu tiên bảo toàn bộ nhớ RAM và khóa phiên SMB ngay trước khi tiến trình lan sang phân vùng backup. Ghi nhận SHA256 của ransomware binary vào EDR blacklist.",
        actionItems: [
          { id: "ai-r1-1", text: "Gửi tín hiệu SIGSTOP tạm dừng mọi PID có entropy file > 7.8", completed: true },
          { id: "ai-r1-2", text: "Xác minh rule cô lập card mạng EDR đã áp dụng thành công", completed: true },
          { id: "ai-r1-3", text: "Chụp dump memory PID độc hại bằng Procdump trước khi kill", completed: false }
        ]
      },
      {
        id: "step-r2",
        stepNumber: 2,
        techniqueId: "T1021",
        techniqueName: "Remote Services: SMB/Windows Admin Shares & RDP",
        tactic: "Lateral Movement",
        phase: "Containment",
        actionTitle: "Khóa Giao Tiếp Ngang SMB Cổng 445 & Tắt Dịch Vụ Chia Sẻ",
        actionDescription: "Ngăn chặn mã độc di chuyển sang các máy chủ lưu trữ (File Server) và máy trạm đồng cấp qua giao thức chia sẻ file.",
        automationLevel: "Automated",
        estimatedMinutes: 3,
        assigneeRole: "SOC L2",
        commandScript: `Set-SmbServerConfiguration -EnableSMB1Protocol $false -EnableSMB2Protocol $false -Force\nNew-NetFirewallRule -DisplayName "Emergency-Block-SMB" -Direction Inbound -LocalPort 445 -Protocol TCP -Action Block`,
        conditionNotes: "Bắt buộc thực thi song song với bước 1.",
        customNotes: "Kiểm tra danh sách các session SMB đang mở từ máy bị nhiễm sang File Server nội bộ qua net session.",
        actionItems: [
          { id: "ai-r2-1", text: "Vô hiệu hóa SMBv1 và chặn cổng TCP 445 tại switch access", completed: true },
          { id: "ai-r2-2", text: "Kiểm tra các phiên chia sẻ C$ và ADMIN$ đang mở", completed: false }
        ]
      },
      {
        id: "step-r3",
        stepNumber: 3,
        techniqueId: "T1070",
        techniqueName: "Indicator Removal on Host: Clear Windows Event Logs",
        tactic: "Defense Evasion",
        phase: "Detection",
        actionTitle: "Khóa Băng Chứng Cứ Số & Thu Thập Memory Dump",
        actionDescription: "Trích xuất ảnh bộ nhớ RAM của máy bị nhiễm trước khi khởi động lại để phục vụ dịch ngược khóa giải mã trong bộ nhớ.",
        automationLevel: "Semi-Automated",
        estimatedMinutes: 12,
        assigneeRole: "DFIR Specialist",
        commandScript: `winpmem.exe -o C:\\Forensics\\Incident_RAM_Dump.raw\nsha256sum C:\\Forensics\\Incident_RAM_Dump.raw > C:\\Forensics\\hash.txt`,
        conditionNotes: "Không được tắt nguồn cưỡng bức máy tính để tránh làm mất khóa đối xứng AES đang nằm trong RAM.",
        customNotes: "Lưu bản dump bộ nhớ vào thiết bị lưu trữ gắn ngoài chỉ đọc (Write-Blocker) kèm mã băm SHA-256.",
        actionItems: [
          { id: "ai-r3-1", text: "Khởi chạy Winpmem trích xuất toàn bộ RAM vật lý", completed: false },
          { id: "ai-r3-2", text: "Tính mã băm SHA-256 đối chiếu Chain of Custody", completed: false }
        ]
      },
      {
        id: "step-r4",
        stepNumber: 4,
        techniqueId: "T1489",
        techniqueName: "Service Stop: Database / Security Agents Shutdown",
        tactic: "Impact",
        phase: "Recovery",
        actionTitle: "Kích Hoạt Khôi Phục Snapshot Bất Biến (Immutable Snapshot)",
        actionDescription: "Khôi phục dữ liệu từ bản sao lưu ZFS/WORM Snapshot được tạo tự động trước thời điểm lây nhiễm 15 phút.",
        automationLevel: "Automated",
        estimatedMinutes: 5,
        assigneeRole: "SysAdmin",
        commandScript: `zfs list -t snapshot\nzfs rollback -r tank/critical-data@snapshot-auto-clean-pre-breach`,
        conditionNotes: "Đảm bảo mã độc đã bị cô lập hoàn toàn trước khi rollback dữ liệu.",
        customNotes: "Thực hiện kiểm thử tính toàn vẹn cơ sở dữ liệu sau khi hoàn tất lệnh zfs rollback.",
        actionItems: [
          { id: "ai-r4-1", text: "Xác thực danh sách snapshot gần nhất trước thời điểm IOC", completed: false },
          { id: "ai-r4-2", text: "Thực thi rollback phân vùng production sang trạng thái sạch", completed: false },
          { id: "ai-r4-3", text: "Kiểm tra dịch vụ MSSQL và Web Server hoạt động bình thường", completed: false }
        ]
      }
    ]
  },
  {
    id: "template-lsass-credential-theft",
    title: "Quy Trình Xử Lý Đánh Cắp Tài Khoản Quản Trị (LSASS / Pass-The-Hash)",
    description: "Quy trình đối phó tình huống tin tặc trích xuất NTLM hash và Kerberos TGT từ bộ nhớ LSASS, ngăn chặn di chuyển ngang và chiếm quyền Domain Controller.",
    severity: "HIGH",
    category: "Credential Theft",
    targetThreatActors: ["Lazarus Group", "APT29", "Volt Typhoon"],
    version: "1.8.0",
    isTemplate: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 14,
    updatedAt: Date.now() - 1000 * 60 * 60 * 20,
    tags: ["LSASS", "Mimikatz", "Pass-The-Hash", "Active Directory", "Privilege Escalation"],
    steps: [
      {
        id: "step-c1",
        stepNumber: 1,
        techniqueId: "T1003",
        techniqueName: "OS Credential Dumping: LSASS Memory",
        tactic: "Credential Access",
        phase: "Detection",
        actionTitle: "Phát Hiện Tiến Trình Thăm Dò LSASS & Bật LSA Protection",
        actionDescription: "EDR phát hiện handle OpenProcess với quyền PROCESS_VM_READ nhắm vào lsass.exe. Lập tức kích hoạt cơ chế RunAsPPL.",
        automationLevel: "Automated",
        estimatedMinutes: 3,
        assigneeRole: "SOC L1",
        commandScript: `Set-ItemProperty -Path "HKLM:\\SYSTEM\\CurrentControlSet\\Control\\Lsa" -Name "RunAsPPL" -Value 1 -Type DWord -Force`,
        conditionNotes: "Kiểm tra Event ID 4656 hoặc Sysmon Event ID 10.",
        customNotes: "Theo dõi chặt chẽ mọi tiến trình không có chứng chỉ số Microsoft truy vấn quyền VM_READ vào bộ nhớ LSASS.",
        actionItems: [
          { id: "ai-c1-1", text: "Kiểm tra Event 4656 đối với Object Name \\Device\\HarddiskVolume*\\lsass.exe", completed: true },
          { id: "ai-c1-2", text: "Kích hoạt LSA Protection (RunAsPPL=1) và yêu cầu khởi động lại nếu cần", completed: false }
        ]
      },
      {
        id: "step-c2",
        stepNumber: 2,
        techniqueId: "T1078",
        techniqueName: "Valid Accounts: Compromised Credentials",
        tactic: "Initial Access",
        phase: "Containment",
        actionTitle: "Thu Hồi Phiên & Đổi Mật Khẩu Toàn Bộ Tài Khoản Quản Trị",
        actionDescription: "Vô hiệu hóa phiên Kerberos TGT đang mở và reset mật khẩu ngẫu nhiên cho tất cả tài khoản thuộc nhóm Domain Admins.",
        automationLevel: "Automated",
        estimatedMinutes: 6,
        assigneeRole: "SOC L2",
        commandScript: `klist purge\nGet-ADUser -Filter {MemberOf -RecursiveMatch "CN=Domain Admins,CN=Users,DC=cyberarena,DC=local"} | ForEach-Object { Revoke-AzureADUserAllRefreshToken -ObjectId $_.UserPrincipalName }`,
        conditionNotes: "Bắt buộc đổi mật khẩu tài khoản krbtgt 2 lần cách nhau 10 phút để vô hiệu hóa Golden Ticket.",
        customNotes: "Lưu ý kiểm tra các Kerberos Ticket tồn tại lâu hơn 10 tiếng (dấu hiệu Forged Golden Ticket).",
        actionItems: [
          { id: "ai-c2-1", text: "Reset mật khẩu tài khoản KRBTGT lần 1", completed: false },
          { id: "ai-c2-2", text: "Chờ 10 phút cho đồng bộ Active Directory và reset mật khẩu KRBTGT lần 2", completed: false },
          { id: "ai-c2-3", text: "Thu hồi toàn bộ Refresh Token trên Microsoft Entra ID / Azure AD", completed: false }
        ]
      },
      {
        id: "step-c3",
        stepNumber: 3,
        techniqueId: "T1550",
        techniqueName: "Use Alternate Authentication Material: Pass the Hash",
        tactic: "Lateral Movement",
        phase: "Eradication",
        actionTitle: "Kích Hoạt Nhóm 'Protected Users' Trong Active Directory",
        actionDescription: "Đưa các tài khoản nhạy cảm vào nhóm Protected Users nhằm chặn vĩnh viễn NTLM fallback và bộ đệm mật khẩu dạng văn bản rõ.",
        automationLevel: "Semi-Automated",
        estimatedMinutes: 8,
        assigneeRole: "Incident Commander",
        commandScript: `Add-ADGroupMember -Identity "Protected Users" -Members "admin_soc", "backup_admin"`,
        conditionNotes: "Chỉ áp dụng với hệ điều hành Windows Server 2012 R2 trở lên.",
        customNotes: "Các tài khoản trong nhóm Protected Users sẽ không thể sử dụng NTLM, Digest Authentication hoặc CredSSP delegation.",
        actionItems: [
          { id: "ai-c3-1", text: "Thêm danh sách tài khoản Domain Admin vào nhóm Protected Users", completed: false },
          { id: "ai-c3-2", text: "Kiểm tra log Event 4768 lọc theo Ticket Encryption Type 0x17 (RC4)", completed: false }
        ]
      }
    ]
  },
  {
    id: "template-phishing-c2-triage",
    title: "Quy Trình Ứng Phó Tấn Công Phishing Email & C2 Beaconing",
    description: "Phản ứng tự động trước chiến dịch email lừa đảo nạp mã độc điều khiển từ xa C2 Reverse Shell qua giao thức HTTPS / DNS Tunneling.",
    severity: "HIGH",
    category: "Phishing & C2",
    targetThreatActors: ["FIN7", "Scattered Spider", "APT33"],
    version: "2.1.0",
    isTemplate: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 30,
    updatedAt: Date.now() - 1000 * 60 * 60 * 48,
    tags: ["Phishing", "C2", "DNS Sinkhole", "Reverse Shell", "Mail Gateway"],
    steps: [
      {
        id: "step-p1",
        stepNumber: 1,
        techniqueId: "T1566",
        techniqueName: "Phishing: Spearphishing Attachment / Link",
        tactic: "Initial Access",
        phase: "Containment",
        actionTitle: "Cách Ly Hộp Thư Nạn Nhân & Xóa Mail Khỏi Toàn Hệ Thống",
        actionDescription: "Tìm kiếm mã định danh Message-ID hoặc sha256 tệp đính kèm trên Mail Gateway và tiến hành Soft-Delete tự động trên toàn tổ chức.",
        automationLevel: "Automated",
        estimatedMinutes: 5,
        assigneeRole: "SOC L1",
        commandScript: `New-ComplianceSearchAction -SearchName "Malicious-Phish-Campaign" -Purge -PurgeType SoftDelete`,
        conditionNotes: "Tự động truy vết tất cả người dùng đã nhận thư trong vòng 7 ngày qua.",
        customNotes: "Trích xuất danh sách tất cả người dùng đã bấm vào đường link URL độc hại từ Proofpoint / Defender for Office 365.",
        actionItems: [
          { id: "ai-p1-1", text: "Tìm kiếm và soft-delete toàn bộ email có Message-ID độc hại", completed: true },
          { id: "ai-p1-2", text: "Cô lập tạm thời hộp thư của 3 nhân sự đã mở tệp đính kèm", completed: true },
          { id: "ai-p1-3", text: "Gửi thông báo cảnh báo nội bộ tới toàn bộ nhân viên", completed: false }
        ]
      },
      {
        id: "step-p2",
        stepNumber: 2,
        techniqueId: "T1071",
        techniqueName: "Application Layer Protocol: Web Protocols (HTTP/HTTPS / DNS C2)",
        tactic: "Command and Control",
        phase: "Containment",
        actionTitle: "Chặn Miền C2 Trên DNS Sinkhole & Tường Lửa Biên",
        actionDescription: "Điều hướng toàn bộ truy vấn DNS của domain C2 về địa chỉ 127.0.0.1 (Blackhole) và chặn địa chỉ IP tại Firewall.",
        automationLevel: "Automated",
        estimatedMinutes: 4,
        assigneeRole: "SOC L2",
        commandScript: `Add-DnsServerResourceRecordA -ZoneName "corp.local" -Name "{c2_subdomain}" -IPv4Address "127.0.0.1"`,
        conditionNotes: "Ghi nhận danh sách các IP nội bộ vẫn đang cố gắng gửi request tới Sinkhole để xác định thêm nạn nhân lây nhiễm.",
        customNotes: "Khai thác log DNS Sinkhole để lọc ra danh sách máy trạm (Workstations) nhiễm malware gửi beacon định kỳ (Jitter interval 30-60s).",
        actionItems: [
          { id: "ai-p2-1", text: "Thêm rule A-record trỏ domain C2 về 127.0.0.1 trên Internal DNS", completed: true },
          { id: "ai-p2-2", text: "Đẩy IP C2 vào Blocklist tường lửa biên Palo Alto / Fortinet", completed: false }
        ]
      },
      {
        id: "step-p3",
        stepNumber: 3,
        techniqueId: "T1048",
        techniqueName: "Exfiltration Over Alternative Protocol (ICMP / DNS / Cloud Storage)",
        tactic: "Exfiltration",
        phase: "Eradication",
        actionTitle: "Phân Tích Lưu Lượng Xuất Ngoại & Đóng Kênh Rò Rỉ",
        actionDescription: "Kiểm tra dung lượng egress data truyền ra ngoài thông qua NetFlow/PCAP nhằm xác định phạm vi mất mát dữ liệu mật.",
        automationLevel: "Semi-Automated",
        estimatedMinutes: 15,
        assigneeRole: "DFIR Specialist",
        commandScript: `tshark -r capture.pcap -Y "ip.dst == {c2_ip}" -T fields -e frame.len | awk '{s+=$1} END {print "Total Bytes Exfiltrated:", s}'`,
        conditionNotes: "Lưu trữ toàn bộ file PCAP làm bằng chứng số phục vụ điều tra pháp lý.",
        customNotes: "Tính toán tổng dung lượng byte truyền ra ngoài, so sánh với kích thước các cơ sở dữ liệu nội bộ.",
        actionItems: [
          { id: "ai-p3-1", text: "Thu thập file PCAP từ TAP switch của phân vùng DMZ", completed: false },
          { id: "ai-p3-2", text: "Lọc gói tin HTTP POST/DNS Tunneling trích xuất dung lượng payload", completed: false },
          { id: "ai-p3-3", text: "Lập biên bản đánh giá mức độ vi phạm dữ liệu theo chuẩn GDPR / Nghị định 13", completed: false }
        ]
      }
    ]
  }
];
