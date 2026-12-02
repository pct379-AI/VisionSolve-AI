export type GuideTargetView =
  | "challenges"
  | "radar"
  | "killchain"
  | "ai_center"
  | "tools"
  | "defense"
  | "guide";

export type GuideTargetTool =
  | "all"
  | "scanner"
  | "sandbox"
  | "playbook"
  | "decoder"
  | "evtx"
  | "cccd"
  | "terminal";

export interface TechStackBlueprint {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  standardRef: string;
  summary: string;
  specifications: { label: string; value: string }[];
  operationalBenefit: string;
  imageKey: "archPqcZeroTrust" | "guideDfirForensics" | "guideKillchainMitre" | "guideAiThreatEngine";
  targetView: GuideTargetView;
  targetTool?: GuideTargetTool;
}

export interface GuideStep {
  stepNumber: string;
  title: string;
  detail: string;
  uiHint?: string;
  expectedResult: string;
}

export interface GuideSnippet {
  label: string;
  language: string;
  code: string;
}

export interface GuideReferenceRow {
  item: string;
  specification: string;
  meaning: string;
}

export interface GuideChapter {
  id: string;
  number: string;
  title: string;
  shortName: string;
  category: "core" | "tools" | "defense" | "admin";
  summary: string;
  goal: string;
  prerequisites: string;
  requiredPermission: string;
  mechanismTitle: string;
  mechanismExplanation: string;
  targetView: GuideTargetView;
  targetTool?: GuideTargetTool;
  shortcutHint: string;
  imageKey: "heroSocCommandCenter" | "archPqcZeroTrust" | "guideDfirForensics" | "guideKillchainMitre" | "guideAiThreatEngine";
  referenceTableTitle: string;
  referenceColumns: [string, string, string];
  referenceRows: GuideReferenceRow[];
  steps: GuideStep[];
  snippets: GuideSnippet[];
  proTips: string[];
  troubleshooting: { issue: string; resolution: string }[];
}

export interface OnboardingTask {
  id: string;
  title: string;
  description: string;
  targetView: GuideTargetView;
  targetTool?: GuideTargetTool;
  estimatedMinutes: number;
}

export type DrillToolGroup =
  | "Hạ tầng"
  | "Diễn tập & Điều hành"
  | "Giám sát SIEM & NIDS"
  | "Điều tra Mạng & DFIR"
  | "Kiểm thử Web & Mã nguồn"
  | "Ngăn chặn & Ứng cứu IR"
  | "Phân tích Mã độc & Red Trace";

export type DrillTeamRole = "Blue" | "Red" | "White" | "Green" | "Multi";

export interface DrillToolEntry {
  id: string;
  name: string;
  group: DrillToolGroup;
  teamRole: DrillTeamRole;
  officialSource: string;
  purpose: string;
  installOrCommand: string;
  cyberLabEquivalent?: {
    label: string;
    targetView: GuideTargetView;
    targetTool?: GuideTargetTool;
  };
}

export interface RedBlueTraceEntry {
  tool: string;
  purpose: string;
  traceLeft: string;
  blueDetection: string;
  mitigationHint: string;
}

export interface WiresharkSignatureEntry {
  attackType: string;
  displayFilter: string;
  indicator: string;
  responseAction: string;
}

export const TECH_STACK_BLUEPRINTS: TechStackBlueprint[] = [
  {
    id: "pqc-zta",
    index: "01",
    title: "Mật Mã Kháng Lượng Tử (NIST FIPS 203 / 204) & Zero Trust",
    subtitle: "ML-KEM-1024 + ML-DSA-87 + NIST SP 800-207",
    standardRef: "NIST FIPS 203 · FIPS 204 · SP 800-207",
    summary:
      "Kết hợp cơ chế đóng gói khóa mạng tinh thể ML-KEM-1024 (Kyber) và chữ ký số ML-DSA-87 (Dilithium) cùng chính sách đánh giá tin cậy liên tục theo từng phiên yêu cầu.",
    specifications: [
      { label: "Độ an toàn lượng tử", value: "NIST Level 5 (256-bit post-quantum)" },
      { label: "Vi phân đoạn nhân", value: "eBPF L4/L7 Kernel Enforcer (148 rules)" },
      { label: "Thời gian thu hồi phiên", value: "0 ms Continuous Risk Evaluation" },
      { label: "Header bảo vệ HTTP", value: "X-Defense-Level: DEFCON-1-MAXIMUM" }
    ],
    operationalBenefit:
      "Vô hiệu hóa hoàn toàn chiến thuật thu thập trước - giải mã sau (Harvest Now, Decrypt Later) và ngăn chặn di chuyển ngang nội bộ.",
    imageKey: "archPqcZeroTrust",
    targetView: "defense"
  },
  {
    id: "dfir-scanner",
    index: "02",
    title: "Điều Tra Hiện Trường Số (DFIR) & Quét Mã Độc Thời Gian Thực",
    subtitle: "Shannon Entropy + YARA/Sigma + EVTX Sysmon Correlation",
    standardRef: "MITRE ATT&CK v15 · SigmaHQ · YARA 4.5",
    summary:
      "Hệ thống bóc tách hiện vật số đa tầng: từ quét chỉ số hỗn loạn Shannon Entropy của file thực thi PE/ELF, đối chiếu Event ID Windows/Sysmon đến phân tích chuỗi hex dump.",
    specifications: [
      { label: "Ngưỡng phát hiện Ransomware", value: "Entropy >= 7.80 bits/byte" },
      { label: "Hệ thống phân loại", value: "4 cấp màu (Low / Medium / High / Critical)" },
      { label: "Chuẩn log hỗ trợ", value: "Windows Security (4624/4625/4688), Sysmon (1,3,10,11)" },
      { label: "Xuất báo cáo SOC", value: "JSON / CSV chuẩn hóa kèm IOC & Hash SHA-256" }
    ],
    operationalBenefit:
      "Rút ngắn thời gian phân loại sự cố (MTTR) từ hàng giờ xuống dưới 60 giây với đầy đủ quy tắc phát hiện sẵn sàng triển khai SIEM.",
    imageKey: "guideDfirForensics",
    targetView: "tools",
    targetTool: "scanner"
  },
  {
    id: "ai-vision",
    index: "03",
    title: "Động Cơ Phân Tích Mã Độc AI & Gemini Multimodal Vision",
    subtitle: "AST Deobfuscation + Optical Evidence Extraction",
    standardRef: "Gemini Threat Engine · CWE Mapping",
    summary:
      "Phân tích tĩnh và ngữ nghĩa đối với mã nguồn PowerShell/Python/C++ bị làm rối, tra cứu chữ ký hash SHA-256, và nhận diện văn bản/cấu trúc từ ảnh chụp màn hình hiện trường.",
    specifications: [
      { label: "Đầu vào đa phương thức", value: "Mã nguồn, Hex Dump, SHA-256, Ảnh chụp PNG/JPG" },
      { label: "Đầu ra chuẩn hóa", value: "IOC, MITRE TTP, Sigma Rule, YARA Rule, Script vá lỗi" },
      { label: "Trợ lý theo ngữ cảnh", value: "Gắn trực tiếp bài CTF/HSCD đang điều tra" },
      { label: "Chế độ dự phòng an toàn", value: "Phân tích cục bộ khi mất kết nối API" }
    ],
    operationalBenefit:
      "Tự động giải mã các tầng payload Base64/XOR lồng nhau và đề xuất ngay câu truy vấn SIEM tương ứng.",
    imageKey: "guideAiThreatEngine",
    targetView: "ai_center"
  },
  {
    id: "wasm-killchain",
    index: "04",
    title: "Exploit Sandbox WebAssembly (Pyodide) & Ma Trận Kill-Chain",
    subtitle: "Isolated In-Browser Python 3.11 + Markovian Red/Blue Matrix",
    standardRef: "WebAssembly WASI · Lockheed Martin Kill-Chain",
    summary:
      "Thực thi mã Python và JavaScript khai thác/giải mã trực tiếp trong hộp cát trình duyệt WebAssembly cô lập hoàn toàn, kết hợp ma trận đối đầu 7 giai đoạn Red Team và Blue Team.",
    specifications: [
      { label: "Môi trường thực thi", value: "Pyodide WASM + Isolated JS Worker" },
      { label: "Rủi ro RCE máy chủ", value: "0% (Cô lập hoàn toàn ở Client Sandbox)" },
      { label: "Chuỗi tác chiến", value: "7 pha Recon → Weaponize → Actions on Objectives" },
      { label: "Dự báo bước tiếp theo", value: "Markov Chain Predictor dựa trên tiến độ giải" }
    ],
    operationalBenefit:
      "Cho phép chuyên viên thử nghiệm script giải mã, viết exploit PoC và đối chiếu kỹ thuật phòng thủ ngay lập tức mà không cần cài đặt máy ảo.",
    imageKey: "guideKillchainMitre",
    targetView: "killchain"
  }
];

export const GUIDE_CHAPTERS: GuideChapter[] = [
  {
    id: "chapter-challenges",
    number: "01",
    title: "Giải Đề CTF & Điều Tra Hiện Trường Sự Cố (HSCD)",
    shortName: "Thử Thách & HSCD",
    category: "core",
    summary:
      "Quy trình chuẩn DFIR & CTF từ phân loại mục tiêu theo MITRE ATT&CK, bóc tách hiện vật số (PCAP, Memory Dump, EVTX), chạy script giải mã đến xác thực Flag và viết quy tắc SIEM.",
    goal: "Hoàn thành chính xác quy trình điều tra 6 bước cho mỗi sự cố/thử thách: Xác định phạm vi → Đọc Artifact → Chạy công cụ khuyến nghị → Giải mã tìm Flag → Đối chiếu Sigma/YARA → Ghi nhận điểm năng lực.",
    prerequisites: "Tài khoản có quyền xem thử thách (`challenges:view`) và nộp cờ (`challenges:solve`).",
    requiredPermission: "challenges:view · challenges:solve · challenges:view_solution",
    mechanismTitle: "Kiến trúc Hồ sơ Sự cố 6 Tab & Biểu đồ Radar 8 Phân hệ",
    mechanismExplanation:
      "Mỗi thử thách trong hệ thống được ánh xạ trực tiếp tới mã kỹ thuật MITRE ATT&CK (ví dụ T1003.001, T1059.001, T1048), gắn sẵn dữ liệu hiện trường giả lập (Artifact), script giải Python/Bash/PowerShell, danh sách công cụ khuyến nghị và rule phòng thủ Blue Team (Sigma/YARA/Splunk). Khi bạn nộp đúng Flag, hệ thống cập nhật đồng thời điểm tích lũy, biểu đồ Radar 8 phân hệ, bản đồ nhiệt rủi ro (ThreatRiskHeatmap) và chuỗi dự báo Markov trên Ma Trận Kill-Chain.",
    targetView: "challenges",
    shortcutHint: "Phím 1 hoặc Alt+1 · Tìm kiếm: / hoặc Ctrl+K · Bốc ngẫu nhiên: R",
    imageKey: "guideDfirForensics",
    referenceTableTitle: "Cấu Trúc 6 Tab Bên Trong Cửa Sổ Chi Tiết Thử Thách (Challenge Detail Modal)",
    referenceColumns: ["Tab & Phím Tắt", "Chức Năng Cốt Lõi", "Khi Nào Cần Sử Dụng"],
    referenceRows: [
      {
        item: "Tab 1 · Hướng Dẫn Giải (Alt+1)",
        specification: "Walkthrough chi tiết từng bước",
        meaning: "Đọc định hướng tư duy điều tra, kiến thức nền và thứ tự phân tích bằng chứng."
      },
      {
        item: "Tab 2 · Script Giải & Exploit (Alt+2)",
        specification: "Mã nguồn Python / PowerShell / Bash",
        meaning: "Sao chép hoặc nạp sang Exploit Sandbox để tự động giải mã, vét cạn hoặc trích xuất cờ."
      },
      {
        item: "Tab 3 · Dữ Liệu Hiện Trường (Alt+3)",
        specification: "Raw Artifact (Hex / Log / PCAP / Source)",
        meaning: "Kiểm tra trực tiếp bằng chứng thô thu thập từ hiện trường sự cố."
      },
      {
        item: "Tab 4 · Công Cụ & Link Tải (Alt+4)",
        specification: "Tactical Tools Registry theo bài",
        meaning: "Xem hướng dẫn tham số, cheatsheet lệnh và tải script offline cấu hình riêng cho bài."
      },
      {
        item: "Tab 5 · Phát Hiện SOC (Alt+5)",
        specification: "Sigma / YARA / Splunk / KQL Rules",
        meaning: "Triển khai quy tắc phát hiện Blue Team tương ứng để ngăn chặn tái diễn sự cố."
      },
      {
        item: "Tab 6 · AI Playbook (Alt+6)",
        specification: "Tổng hợp báo cáo AI theo ngữ cảnh",
        meaning: "Sinh nhanh báo cáo phân tích chuyên sâu hoặc chuyển thẳng sang AI Cyber Copilot."
      }
    ],
    steps: [
      {
        stepNumber: "Bước 1",
        title: "Khoanh vùng mục tiêu qua Bộ lọc đa chiều & Bản đồ nhiệt",
        detail:
          "Tại tab 30+ Thử Thách (phím 1), sử dụng thanh lọc nâng cao để lọc theo Phân hệ (Network, Memory Forensics, Windows EVTX, Crypto & Steg, Web, OSINT), Độ khó, Chiến thuật MITRE ATT&CK, Khoảng điểm hoặc trạng thái Chưa giải. Nhấn R để hệ thống tự chọn một mục tiêu luyện tập ngẫu nhiên.",
        uiHint: "ChallengeFilterBar & ThreatRiskHeatmap",
        expectedResult: "Danh sách thẻ bài thu gọn đúng chuyên mục cần luyện tập hoặc mở ngay modal mục tiêu ngẫu nhiên."
      },
      {
        stepNumber: "Bước 2",
        title: "Phân tích bối cảnh sự cố & ánh xạ MITRE ATT&CK",
        detail:
          "Nhấn 'Phân Tích & Lời Giải' trên thẻ thử thách. Đọc kỹ mô tả kịch bản, chiến thuật MITRE ATT&CK và định dạng Flag yêu cầu (thường là CyberArena{...} hoặc flag{...}).",
        uiHint: "Phần đầu ChallengeDetailModal",
        expectedResult: "Nắm rõ loại bằng chứng (log, memory dump, gói tin hay file thực thi) và mục tiêu trích xuất."
      },
      {
        stepNumber: "Bước 3",
        title: "Kiểm tra Artifact thô & chọn công cụ tác chiến khuyến nghị",
        detail:
          "Nhấn Alt+3 để kiểm tra dữ liệu Artifact thô. Nếu cần công cụ chuyên sâu, nhấn Alt+4 để xem danh sách phần mềm khuyến nghị (Volatility3, Wireshark, CyberChef, Ghidra) cùng bộ tham số mẫu và nút tải script cấu hình riêng.",
        uiHint: "Tab Artifact (Alt+3) & Tab Công Cụ (Alt+4)",
        expectedResult: "Xác định được chuỗi mã hóa, địa chỉ offset, PID tiến trình độc hại hoặc trường dữ liệu chứa manh mối."
      },
      {
        stepNumber: "Bước 4",
        title: "Thực thi Script giải mã & sao chép Flag",
        detail:
          "Nhấn Alt+2 để xem Script giải chuẩn xác. Bạn có thể chạy đoạn script này trong tab Exploit Sandbox (Công Cụ SOC → Exploit Sandbox) hoặc máy trạm Kali/SIFT. Khi đã tìm thấy Flag, nhấn phím C để sao chép nhanh Flag.",
        uiHint: "Tab Script Giải (Alt+2) · Phím tắt C",
        expectedResult: "Thu được chuỗi Flag hợp lệ và lưu vào clipboard."
      },
      {
        stepNumber: "Bước 5",
        title: "Nộp Flag xác thực & Triển khai rule phòng thủ Blue Team",
        detail:
          "Dán Flag vào ô 'Nhập Flag để xác thực' ở đầu modal và nhấn Gửi. Sau khi hệ thống xác nhận thành công, chuyển sang Alt+5 để đọc quy tắc Sigma/YARA/Splunk giúp phát hiện kỹ thuật tấn công này trong thực tế.",
        uiHint: "Khung Nộp Flag & Tab Phát Hiện SOC (Alt+5)",
        expectedResult: "Điểm số cộng dồn, thẻ bài chuyển viền xanh lá 'Đã giải' và Nhật Ký Tác Chiến ghi nhận sự kiện."
      }
    ],
    snippets: [
      {
        label: "Lệnh Linux săn nhanh chuỗi Flag trong ảnh bộ nhớ / gói tin thô",
        language: "bash",
        code: `strings -n 8 evidence_dump.raw | grep -iE "(CyberArena|flag|CTF)\\{[^\\}]+\\}" | sort -u`
      },
      {
        label: "Truy vấn PowerShell lọc nhanh chuỗi mã hóa Base64 dài khả nghi trong Script",
        language: "powershell",
        code: `Select-String -Path ".\\artifact\\*" -Pattern "[A-Za-z0-9+/]{24,}={0,2}" -AllMatches | Select-Object Filename, LineNumber, Matches`
      }
    ],
    proTips: [
      "Nhấn Space hoặc N ngay khi đang mở cửa sổ thử thách ngẫu nhiên để chuyển lập tức sang bài chưa giải kế tiếp.",
      "Nhấn vào nhãn chiến thuật MITRE màu tím ngay trên thẻ bài để lọc toàn bộ các bài tập có cùng kỹ thuật tấn công đó.",
      "Sử dụng biểu tượng tia sáng cạnh nút mở bài để đưa thẳng bối cảnh thử thách vào AI Cyber Copilot Chat."
    ],
    troubleshooting: [
      {
        issue: "Nộp đúng chuỗi nhưng hệ thống báo sai Flag",
        resolution:
          "Kiểm tra khoảng trắng thừa ở đầu/cuối chuỗi, phân biệt chữ hoa/chữ thường và đảm bảo giữ nguyên vỏ bọc định dạng (ví dụ CyberArena{...} hoặc flag{...})."
      },
      {
        issue: "Không thể mở lời giải hoặc nút nộp Flag bị vô hiệu hóa",
        resolution:
          "Tài khoản hiện tại có thể đang ở vai trò Viewer. Hãy bấm vào Hồ sơ người dùng (góc phải trên) để chuyển sang Analyst hoặc bật quyền trong Quản Trị RBAC."
      }
    ]
  },
  {
    id: "chapter-scanner",
    number: "02",
    title: "Real-time Threat Scanner — Radar, Entropy & Hệ Thống 4 Màu",
    shortName: "Threat Scanner",
    category: "tools",
    summary:
      "Hướng dẫn vận hành trình quét mã độc thời gian thực: đọc biểu đồ Radar phân bố điểm phát hiện, giải mã chỉ số Shannon Entropy, quy trình 4 màu (Xanh-Vàng-Cam-Đỏ) và xử lý tệp tại Kho Cách Ly.",
    goal: "Phân loại chính xác mức độ nguy hại của từng tệp thực thi/script/dump, thực hiện bóc tách Deep Threat Inspection, cách ly kịp thời tệp Critical và xuất báo cáo IOC.",
    prerequisites: "Quyền truy cập bộ công cụ (`tools:access`). Có thể quét bộ dữ liệu mô phỏng hoặc kéo-thả tệp thật từ máy tính.",
    requiredPermission: "tools:access",
    mechanismTitle: "Động Cơ Đo Lường Shannon Entropy, Heuristic Signature & Radar Trực Quan",
    mechanismExplanation:
      "Scanner sử dụng thuật toán Shannon Entropy H(X) = -Σ p(x)·log₂(p(x)) trên thang 0.00 – 8.00 bits/byte kết hợp đối chiếu dấu hiệu hành vi (Import Address Table, lệnh xóa Shadow Copy, Webshell eval/system, LSASS minidump). Khi bạn tải tệp thật lên trình duyệt, hàm WebCrypto `crypto.subtle.digest('SHA-256')` tính hash cục bộ hoàn toàn trên máy khách mà không gửi tệp ra ngoài.",
    targetView: "tools",
    targetTool: "scanner",
    shortcutHint: "Nút THREAT SCANNER trên Header hoặc Công Cụ SOC (5) → Real-time Threat Scanner",
    imageKey: "guideDfirForensics",
    referenceTableTitle: "Ma Trận Phân Cấp Rủi Ro 4 Màu & Ngưỡng Shannon Entropy",
    referenceColumns: ["Màu & Mức Độ", "Ngưỡng Entropy / Dấu Hiệu", "Hành Động Khuyến Nghị (SOP)"],
    referenceRows: [
      {
        item: "Đỏ · Critical (Nguy cấp)",
        specification: "Entropy 7.60–8.00 · Ransomware, C2 Beacon, Rootkit",
        meaning: "Cách ly (Quarantine) ngay lập tức, ngắt mạng host và mở Deep Inspection để thu hồi khóa/IOC."
      },
      {
        item: "Cam · High (Cao)",
        specification: "Entropy 6.80–7.59 · Webshell, Stealer, LSASS Dump",
        meaning: "Cô lập tiến trình, kiểm tra đường dẫn lưu trú và săn vết tích qua EVTX / Sysmon ID 10."
      },
      {
        item: "Vàng · Medium (Trung bình)",
        specification: "Entropy 5.50–6.79 · Tunnel Script, Lỗi cấu hình dịch vụ",
        meaning: "Khử độc (Clean) hoặc kiểm toán lại quyền thực thi, rà soát kết nối DNS/Outbound."
      },
      {
        item: "Xanh · Low (Thấp)",
        specification: "Entropy < 5.50 · Tệp kiểm thử EICAR, lộ biến môi trường",
        meaning: "Xác nhận mục đích kiểm thử hoặc xoay vòng bí mật (rotate secret), đánh dấu an toàn nếu hợp lệ."
      }
    ],
    steps: [
      {
        stepNumber: "Bước 1",
        title: "Khởi chạy phiên quét hoặc Tải tệp thực tế để kiểm tra cục bộ",
        detail:
          "Mở Real-time Threat Scanner. Chọn chế độ 'Quét Toàn Diện (Deep Scan)' hoặc 'Quét Nhanh', rồi bấm 'Bắt Đầu Quét'. Bạn cũng có thể kéo-thả tệp từ máy cá nhân vào vùng Dropzone để tính SHA-256 & Shannon Entropy ngay tại trình duyệt.",
        uiHint: "Bảng Điều Khiển Scanner & Vùng Kéo-Thả Tệp",
        expectedResult: "Radar bắt đầu quay, thanh tiến trình cập nhật từng tệp đang kiểm tra và các chấm màu xuất hiện trên Radar."
      },
      {
        stepNumber: "Bước 2",
        title: "Lọc ưu tiên theo 4 cấp độ màu (Đỏ → Cam → Vàng → Xanh)",
        detail:
          "Quan sát bộ đếm phân bổ 4 màu trên thanh tiêu đề. Sử dụng dropdown 'Lọc mức độ' để ưu tiên hiển thị các tệp Critical (Đỏ) và High (Cam) trước.",
        uiHint: "Thanh Bộ Đếm 4 Màu & Bộ Lọc Severity",
        expectedResult: "Danh sách thu gọn chỉ còn các mối nguy cần phản ứng khẩn cấp nhất."
      },
      {
        stepNumber: "Bước 3",
        title: "Mở hộp thoại Bóc Tách Chi Tiết (Deep Threat Inspection)",
        detail:
          "Nhấn trực tiếp vào tên tệp hoặc nút 'Phân Tích Sâu' trên dòng phát hiện. Kiểm tra đầy đủ Hash SHA-256, Entropy, đường dẫn thực thi, mẫu Hex/Payload trích xuất và mã kỹ thuật MITRE ATT&CK.",
        uiHint: "Modal Deep Threat Inspection",
        expectedResult: "Hiển thị đầy đủ bằng chứng kỹ thuật để phân biệt chính xác mã độc thật với cảnh báo giả (False Positive)."
      },
      {
        stepNumber: "Bước 4",
        title: "Thực thi phản ứng: Cách Ly, Làm Sạch hoặc Bỏ Qua",
        detail:
          "Nhấn 'Cách Ly' để khóa tệp vào tab Kho Cách Ly, 'Làm Sạch' để vô hiệu hóa mã độc, hoặc 'Bỏ Qua' nếu là công cụ quản trị hợp lệ. Có thể chuyển sang tab Kho Cách Ly để khôi phục hoặc xóa vĩnh viễn.",
        uiHint: "Các nút hành động bên phải thẻ phát hiện & Tab Kho Cách Ly",
        expectedResult: "Số lượng mối nguy hoạt động giảm về 0, trạng thái chuyển sang Quarantined/Cleaned."
      },
      {
        stepNumber: "Bước 5",
        title: "Xuất báo cáo IOC (JSON / CSV)",
        detail:
          "Nhấn nút 'Xuất Báo Cáo' ở góc trên danh sách để tải về file JSON hoặc CSV chứa toàn bộ Hash, mức độ và trạng thái xử lý phục vụ báo cáo sự cố.",
        uiHint: "Nút Export JSON / CSV",
        expectedResult: "File báo cáo tải xuống hoàn chỉnh với dấu thời gian và chữ ký phân loại."
      }
    ],
    snippets: [
      {
        label: "Script Python tính nhanh Shannon Entropy cho bất kỳ file nghi ngờ nào",
        language: "python",
        code: `import math, collections

def shannon_entropy(data: bytes) -> float:
    if not data:
        return 0.0
    counts = collections.Counter(data)
    length = len(data)
    return -sum((c / length) * math.log2(c / length) for c in counts.values())

# Ví dụ kiểm tra ngưỡng đóng gói/mã hóa (> 7.5 là rất khả nghi)
sample = open("suspect.bin", "rb").read()
print(f"Entropy: {shannon_entropy(sample):.4f} bits/byte")`
      }
    ],
    proTips: [
      "Tệp văn bản/script thường có Entropy khoảng 4.5–5.8; nếu một file `.txt` hoặc `.ps1` có Entropy > 7.2 chứng tỏ nó chứa khối dữ liệu mã hóa nhị phân hoặc shellcode.",
      "Luôn kiểm tra kỹ các tệp High/Critical trước khi nhấn Làm Sạch để tránh mất mẫu vật chứng (Artifact) phục vụ điều tra pháp y số."
    ],
    troubleshooting: [
      {
        issue: "Quá nhiều phát hiện khi quét sâu khiến khó theo dõi",
        resolution:
          "Chuyển bộ lọc sang '🔴 Critical (Nguy cấp - Đỏ)' hoặc dùng ô tìm kiếm theo tên tiến trình/đuôi file (ví dụ `.exe`, `.sys`, `.php`)."
      }
    ]
  },
  {
    id: "chapter-sandbox",
    number: "03",
    title: "Exploit Sandbox (Pyodide WebAssembly & JavaScript)",
    shortName: "Exploit Sandbox",
    category: "tools",
    summary:
      "Hướng dẫn viết, hiệu chỉnh và thực thi mã Python 3.11+ (Pyodide WASM) và JavaScript trực tiếp trong hộp cát cô lập trình duyệt để giải mã payload và kiểm thử PoC.",
    goal: "Tận dụng sức mạnh xử lý nhị phân, regex, crypto của Python ngay trên trình duyệt mà không cần cài môi trường hay lo ngại rủi ro lây nhiễm ra hệ điều hành.",
    prerequisites: "Trình duyệt hỗ trợ WebAssembly (Chrome, Edge, Firefox, Safari bản hiện đại).",
    requiredPermission: "tools:access",
    mechanismTitle: "Cô Lập Thực Thi WebAssembly (WASI Client-Side Execution)",
    mechanismExplanation:
      "Thay vì gửi mã nguồn của bạn lên máy chủ (dễ gây lỗ hổng RCE), Exploit Sandbox tải nhân Python biên dịch sang WebAssembly (Pyodide) chạy trong bộ nhớ RAM riêng biệt của tab trình duyệt. Mọi luồng `stdout` và `stderr` được bắt trực tiếp và định tuyến ra cửa sổ Terminal Output theo thời gian thực.",
    targetView: "tools",
    targetTool: "sandbox",
    shortcutHint: "Công Cụ SOC (Phím 5) → Tab Exploit Sandbox (Pyodide & JS)",
    imageKey: "guideKillchainMitre",
    referenceTableTitle: "So Sánh Hai Runtime & Các Thư Viện Hỗ Trợ Trong Sandbox",
    referenceColumns: ["Runtime", "Thư Viện Sẵn Có", "Trường Hợp Sử Dụng Tối Ưu"],
    referenceRows: [
      {
        item: "Python (Pyodide WASM)",
        specification: "base64, hashlib, hmac, json, re, struct, zlib, binascii",
        meaning: "Giải mã đa tầng Base64/XOR, phân tích cấu trúc binary struct, bẻ khóa hash, giải nén zlib."
      },
      {
        item: "JavaScript (V8 Isolate)",
        specification: "TextEncoder, Crypto.subtle, atob/btoa, RegExp, BigInt",
        meaning: "Xử lý tức thì (0ms khởi động) các bài toán giải mã web, JWT, AST JS hoặc tính toán BigInt RSA."
      }
    ],
    steps: [
      {
        stepNumber: "Bước 1",
        title: "Chọn ngôn ngữ thực thi & Nạp mẫu hoặc gắn với Bài CTF",
        detail:
          "Tại Exploit Sandbox, chọn nút 'Python (Pyodide)' hoặc 'JavaScript'. Bấm vào danh sách Template mẫu (XOR Flag Hunter, JWT Cracker, RSA Moduli) hoặc chọn trực tiếp một bài thử thách trong danh sách liên kết để nạp sẵn script giải của bài đó.",
        uiHint: "Thanh chọn Runtime & Dropdown Template / Challenge",
        expectedResult: "Trình soạn thảo hiển thị mã nguồn hoàn chỉnh, sẵn sàng chỉnh sửa payload."
      },
      {
        stepNumber: "Bước 2",
        title: "Thay thế Payload mục tiêu & Khởi chạy",
        detail:
          "Dán chuỗi mã hóa hoặc dữ liệu hiện trường bạn cần phân tích vào biến đầu vào trong code, sau đó nhấn 'Chạy Script' (Run Code). Lần chạy Pyodide đầu tiên mất 2–4 giây để khởi tạo nhân WASM.",
        uiHint: "Code Editor & Nút Chạy Script",
        expectedResult: "Trạng thái chuyển sang 'Đang thực thi' rồi in kết quả ra khung Output bên phải."
      },
      {
        stepNumber: "Bước 3",
        title: "Đọc kết quả Stdout/Stderr & Xuất script về máy",
        detail:
          "Kiểm tra luồng kết quả ở khung Terminal Output. Nếu có lỗi cú pháp, đọc dòng thông báo lỗi ở Stderr để sửa ngay. Bấm 'Sao Chép' hoặc 'Tải xuống (.py/.js)' để lưu lại kịch bản.",
        uiHint: "Khung Output & Thanh công cụ phía trên Editor",
        expectedResult: "Thu được chuỗi Flag hoặc dữ liệu giải mã rõ ràng; script được lưu trữ tái sử dụng."
      }
    ],
    snippets: [
      {
        label: "Python: Giải mã tệp zlib nén + Base64 thường gặp trong mã độc Python",
        language: "python",
        code: `import base64, zlib
payload = b"eJwLycxNVUjOzytJzStRKEhNzMkJSS0uUajmAgBsMglR"
decompressed = zlib.decompress(base64.b64decode(payload))
print("[+] Ket qua giai nen:", decompressed.decode())`
      },
      {
        label: "JavaScript: Giải mã nhanh Header & Payload của JWT Token",
        language: "javascript",
        code: `const jwt = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhZG1pbiIsInJvbGUiOiJzdXBlcmFkbWluIn0.sig";
const [hdr, pay] = jwt.split(".").slice(0, 2).map(s => JSON.parse(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
console.log("Header:", hdr);
console.log("Payload:", pay);`
      }
    ],
    proTips: [
      "Nếu cần chạy một phép thử chuỗi nhanh (hex, base64, URL) mà không muốn đợi Pyodide tải lần đầu, hãy chuyển sang tab JavaScript để chạy tức thì.",
      "Hạn chế viết vòng lặp vô tận (`while True:`) vì code chạy trực tiếp trên luồng trình duyệt; luôn đặt giới hạn `range(...)` rõ ràng."
    ],
    troubleshooting: [
      {
        issue: "Thông báo lỗi `ModuleNotFoundError` khi import thư viện ngoài",
        resolution:
          "Pyodide mặc định nạp sẵn thư viện chuẩn Python (`base64`, `hashlib`, `zlib`, `json`, `re`, `struct`). Hãy ưu tiên dùng thư viện chuẩn hoặc thuật toán thuần Python."
      }
    ]
  },
  {
    id: "chapter-ai",
    number: "04",
    title: "Trung Tâm AI & Gemini Multimodal Vision Threat Intelligence",
    shortName: "AI & Vision",
    category: "core",
    summary:
      "Hướng dẫn khai thác tối đa 3 công cụ AI: Phân tích mã độc đa tầng (Malware Analyzer), Bóc tách hình ảnh hiện trường bằng thị giác máy tính (AI Vision) và Hỏi đáp chuyên gia (Cyber Copilot).",
    goal: "Tự động hóa khâu phân tích mã nguồn bị làm rối, trích xuất văn bản từ ảnh chụp bằng chứng và tổng hợp nhanh IOC + Rule Sigma/YARA.",
    prerequisites: "Quyền sử dụng trợ lý AI (`ai:use_assistant`).",
    requiredPermission: "ai:use_assistant",
    mechanismTitle: "Phân Tích Ngữ Nghĩa Đa Phương Thức & Chế Độ Dự Phòng Heuristic",
    mechanismExplanation:
      "Yêu cầu phân tích được chuyển an toàn qua API proxy máy chủ (`/api/ai/analyze`, `/api/ai/analyze-image`, `/api/ai/chat`) kết nối Gemini AI với System Prompt chuyên gia DFIR/SOC. Trong trường hợp máy chủ chưa gắn khóa API hoặc mạng gián đoạn, hệ thống tự động chuyển sang bộ phân tích Heuristic cục bộ để trích xuất IOC, kỹ thuật và cấu trúc cơ bản.",
    targetView: "ai_center",
    shortcutHint: "Phím 4 hoặc Alt+4",
    imageKey: "guideAiThreatEngine",
    referenceTableTitle: "Ba Phân Hệ Chuyên Sâu Trong Trung Tâm AI & Vision",
    referenceColumns: ["Phân Hệ", "Định Dạng Đầu Vào", "Sản Phẩm Đầu Ra Chuyên Sâu"],
    referenceRows: [
      {
        item: "1. AI Malware Analysis",
        specification: "Hash SHA-256, Hex Dump, PowerShell/Python/C++",
        meaning: "Báo cáo hành vi, trích xuất IOC (IP/Domain/Registry), MITRE ATT&CK & Rule YARA/Sigma."
      },
      {
        item: "2. AI Vision & Bóc Tách",
        specification: "Ảnh chụp PNG / JPG (Wireshark, Terminal, Đề CTF)",
        meaning: "Nhận diện văn bản OCR chính xác, phân tích lỗi/gói tin trong ảnh và gợi ý bài thử thách liên quan."
      },
      {
        item: "3. AI Cyber Copilot Chat",
        specification: "Ngôn ngữ tự nhiên + Ngữ cảnh bài CTF đang chọn",
        meaning: "Hướng dẫn lệnh CLI (Volatility3, tshark, Ghidra), giải thích lỗ hổng và viết script tự động hóa."
      }
    ],
    steps: [
      {
        stepNumber: "Bước 1",
        title: "Chạy AI Malware Analysis với mẫu có sẵn hoặc mã nghi ngờ",
        detail:
          "Vào AI & Vision (phím 4) → Tab 'AI Malware Analysis'. Chọn một trong các mẫu thử (Telegram Stealer, WannaCry AES, PowerShell Triage) hoặc dán đoạn script/hash của bạn. Nhấn 'Phân Tích Sâu AI'.",
        uiHint: "Tab AI Malware Analysis & Danh sách Preset Samples",
        expectedResult: "Báo cáo cấu trúc hiển thị danh sách hành vi nguy hại, CWE, MITRE TTP và rule phát hiện."
      },
      {
        stepNumber: "Bước 2",
        title: "Theo dõi thống kê trên Malware Threat Mini Dashboard",
        detail:
          "Quan sát bảng thống kê mini ngay trong phân hệ Malware Analysis để xem tổng số mẫu đã phân tích, phân bố mức độ rủi ro và lịch sử IOC trong phiên làm việc.",
        uiHint: "MalwareThreatMiniDashboard",
        expectedResult: "Nắm bắt tổng quan các mẫu đã kiểm tra và chuyển nhanh lại báo cáo trước đó."
      },
      {
        stepNumber: "Bước 3",
        title: "Bóc tách văn bản & bằng chứng từ ảnh qua AI Vision",
        detail:
          "Chuyển sang Tab 'AI Vision & Bóc Tách Bảng Đề'. Tải lên ảnh chụp màn hình hoặc kéo ảnh trực tiếp. Nhập thêm câu hỏi gợi ý (ví dụ: 'Trích xuất địa chỉ IP đích và mã lỗi trong ảnh') rồi nhấn Phân tích.",
        uiHint: "Tab AI Vision Upload Zone",
        expectedResult: "Hệ thống trích xuất đầy đủ text từ ảnh và chỉ rõ manh mối kỹ thuật quan trọng."
      },
      {
        stepNumber: "Bước 4",
        title: "Trao đổi chiến thuật chuyên sâu với AI Cyber Copilot",
        detail:
          "Chuyển sang Tab 'AI Cyber Copilot Chat'. Nếu bạn đi từ một thẻ bài CTF, ngữ cảnh bài đó sẽ được gắn tự động. Hỏi từng bước lệnh điều tra hoặc nhờ viết rule Sigma/Splunk.",
        uiHint: "Tab AI Cyber Copilot Chat",
        expectedResult: "Nhận câu trả lời có định dạng Markdown, code block và lệnh CLI thực thi ngay."
      }
    ],
    snippets: [
      {
        label: "Cấu trúc Prompt 3 phần giúp AI Cyber Copilot trả lời chính xác nhất",
        language: "text",
        code: `[Bối cảnh]: Máy chủ Windows Server 2022 nghi bị chèn Webshell IIS.
[Bằng chứng]: Tìm thấy file proxy.aspx chứa hàm Request.Form["cmd"] và Process.Start("cmd.exe").
[Yêu cầu]: 1) Giải thích luồng thực thi. 2) Viết truy vấn Splunk SPL tìm các request POST bất thường vào .aspx. 3) Viết YARA rule phát hiện mẫu webshell này.`
      }
    ],
    proTips: [
      "Luôn ẩn/che (redact) mật khẩu, API key hoặc IP thật của hệ thống doanh nghiệp trước khi dán log thực tế vào AI.",
      "Với ảnh chụp màn hình terminal hoặc Wireshark, hãy cắt gọn đúng vùng chữ/hex cần đọc để độ chính xác OCR đạt tối đa."
    ],
    troubleshooting: [
      {
        issue: "Phản hồi AI hiển thị nhãn chế độ cục bộ / Heuristic",
        resolution:
          "Máy chủ hiện chưa thiết lập `GEMINI_API_KEY` trong môi trường chạy. Kết quả vẫn cung cấp phân tích mẫu tĩnh cơ bản; hãy cấu hình biến môi trường máy chủ để mở khóa suy luận AI đầy đủ."
      }
    ]
  },
  {
    id: "chapter-decoder",
    number: "05",
    title: "Multi-Decoder Studio — Giải Mã Đa Tầng & Kiểm Định JWT/Hash",
    shortName: "Decoder Studio",
    category: "tools",
    summary:
      "Hướng dẫn sử dụng xưởng chuyển đổi dữ liệu mật mã học: Base64, Base32, Hex, Binary, URL Encode, ROT13, Morse, XOR Key và phân tích cấu trúc JWT/Hash.",
    goal: "Giải mã các chuỗi payload bị làm rối nhiều lớp trong CTF và log tấn công (Command-line obfuscation) chỉ trong vài giây.",
    prerequisites: "Quyền truy cập `tools:access`.",
    requiredPermission: "tools:access",
    mechanismTitle: "Pipeline Chuyển Đổi Chuỗi Byte UTF-8 & Thử Khóa XOR Không Mất Dữ Liệu",
    mechanismExplanation:
      "Multi-Decoder Studio sử dụng `TextEncoder` / `TextDecoder` chuẩn UTF-8 kết hợp bộ chuyển đổi RFC 4648 (Base32/Base64), phép dịch vòng Caesar/ROT13, phép toán bit XOR theo khóa ký tự hoặc mã hex, và bộ tách 3 phần Base64Url của JSON Web Token (JWT) để kiểm tra thuật toán ký (`alg: none`, `HS256`).",
    targetView: "tools",
    targetTool: "decoder",
    shortcutHint: "Phím tắt Alt + B từ bất kỳ màn hình nào",
    imageKey: "guideDfirForensics",
    referenceTableTitle: "Bảng Nhận Diện Nhanh Các Định Dạng Mã Hóa Phổ Biến",
    referenceColumns: ["Định Dạng", "Dấu Hiệu Nhận Biết (Signature)", "Lưu Ý Kỹ Thuật Khi Giải Mã"],
    referenceRows: [
      {
        item: "Base64",
        specification: "Ký tự A–Z, a–z, 0–9, +, / · Kết thúc bằng = hoặc ==",
        meaning: "Nếu kết thúc không có = hãy kiểm tra Base64Url (- và _) hoặc Base64 không padding."
      },
      {
        item: "Base32 (RFC 4648)",
        specification: "Chỉ gồm chữ HOA A–Z và số 2–7 · Padding =",
        meaning: "Thường dùng trong tên miền DNS Tunneling hoặc mã OTP bí mật."
      },
      {
        item: "Hexadecimal",
        specification: "Cặp ký tự 0–9 và a–f (độ dài chẵn)",
        meaning: "Nếu đầu chuỗi là `4d5a` (MZ) là file Windows PE; `7f454c46` là file Linux ELF."
      },
      {
        item: "UTF-16LE Base64",
        specification: "Chuỗi Base64 PowerShell dạng `JAB...` hoặc `SQBFAFg...`",
        meaning: "PowerShell `-EncodedCommand` luôn mã hóa UTF-16LE (có byte `0x00` xen kẽ sau mỗi ký tự ASCII)."
      }
    ],
    steps: [
      {
        stepNumber: "Bước 1",
        title: "Dán chuỗi mã hóa vào khung Input hoặc chọn Sample mẫu",
        detail:
          "Mở Decoder Studio (Alt+B). Dán chuỗi dữ liệu thu được từ artifact hoặc bấm một trong các mẫu thử nhanh để làm quen.",
        uiHint: "Khung Input Văn Bản & Thanh Nút Mẫu Thử",
        expectedResult: "Bộ đếm ký tự và nhận diện định dạng tự động hiển thị thông tin chuỗi."
      },
      {
        stepNumber: "Bước 2",
        title: "Chọn thuật toán giải mã hoặc chạy Magic Auto-Detect",
        detail:
          "Chọn phép biến đổi tương ứng (Base64 Decode, Hex to ASCII, ROT13, Morse, URL Decode, XOR với khóa). Nếu chuỗi lồng nhiều lớp, dùng nút 'Đưa Output lên Input' để giải tiếp lớp kế tiếp.",
        uiHint: "Bảng Chọn Thuật Toán & Nút Hoán Đổi Output → Input",
        expectedResult: "Kết quả rõ ràng xuất hiện ngay ở khung Output."
      },
      {
        stepNumber: "Bước 3",
        title: "Phân tích JWT hoặc Tải phiên bản Offline HTML/Python",
        detail:
          "Với chuỗi JWT, kiểm tra phần Header/Payload tách sẵn. Có thể bấm nút 'Tải Offline' ngay trên thanh công cụ để tải bản Decoder HTML hoặc Python chạy độc lập khi không có Internet.",
        uiHint: "Nút Tải HTML / Python Script trên thanh Header Decoder",
        expectedResult: "Hoàn tất giải mã nhiều lớp và có bản dự phòng offline."
      }
    ],
    snippets: [
      {
        label: "Giải mã PowerShell -EncodedCommand (UTF-16LE) nhanh bằng Python",
        language: "python",
        code: `import base64
b64 = "RwBlAHQALQBQAHIAbwBjAGUAcwBzAA=="
print(base64.b64decode(b64).decode("utf-16-le"))`
      }
    ],
    proTips: [
      "Khi thấy chuỗi bắt đầu bằng `eyJ` có hai dấu chấm `.`, đó chắc chắn là một JWT Token (`eyJ` chính là `{\" ` mã hóa Base64).",
      "Nếu kết quả giải mã Base64 ra toàn ký tự lạ có xen khoảng trắng, hãy thử giải theo bảng mã UTF-16LE (đặc trưng của PowerShell)."
    ],
    troubleshooting: [
      {
        issue: "Giải mã Base64 báo lỗi ký tự không hợp lệ",
        resolution:
          "Kiểm tra xem chuỗi có chứa khoảng trắng/xuống dòng hay đang dùng chuẩn Base64Url (thay `-` bằng `+`, `_` bằng `/`) trước khi giải."
      }
    ]
  },
  {
    id: "chapter-evtx",
    number: "06",
    title: "EVTX & Sysmon Log Hunter — Săn Vết Tích Windows & Viết Sigma",
    shortName: "EVTX Log Hunter",
    category: "tools",
    summary:
      "Hướng dẫn truy vết nhật ký sự kiện Windows (Security, System, PowerShell) và Sysmon: lọc theo Event ID trọng yếu, bóc tách Raw XML và xuất bộ quy tắc phát hiện Sigma YAML.",
    goal: "Tái dựng chuỗi thời gian tấn công trên hệ điều hành Windows (Brute-force, Process Injection, LSASS Dump, Lateral Movement) và xuất quy tắc SIEM.",
    prerequisites: "Quyền truy cập `tools:access`.",
    requiredPermission: "tools:access",
    mechanismTitle: "Tương Quan Nhật Ký Đa Kênh (Security + Sysmon + PowerShell Operational)",
    mechanismExplanation:
      "EVTX Hunter ánh xạ từng bản ghi sự kiện theo kênh nguồn (`Security`, `Sysmon`, `PowerShell`, `System`), chỉ số Event ID, tài khoản thực thi, cây tiến trình cha-con (`ParentImage` → `Image` → `CommandLine`) và liên kết thẳng tới kỹ thuật MITRE ATT&CK cùng mẫu Sigma YAML tương ứng.",
    targetView: "tools",
    targetTool: "evtx",
    shortcutHint: "Phím tắt Alt + E từ bất kỳ màn hình nào",
    imageKey: "guideDfirForensics",
    referenceTableTitle: "Danh Mục Event ID Trọng Yếu Phải Kiểm Tra Khi Điều Tra Windows",
    referenceColumns: ["Event ID & Kênh", "Tên Sự Kiện", "Ý Nghĩa Săn Mối Nguy (Threat Hunting)"],
    referenceRows: [
      {
        item: "4625 · Security",
        specification: "An account failed to log on",
        meaning: "Phát hiện tấn công dò mật khẩu Brute-force / Password Spraying (chú ý Logon Type 3 hoặc 10)."
      },
      {
        item: "4688 / Sysmon 1",
        specification: "Process Creation",
        meaning: "Bắt tiến trình con bất thường như `winword.exe` → `cmd.exe` hoặc `powershell.exe -enc`."
      },
      {
        item: "Sysmon ID 3",
        specification: "Network Connection",
        meaning: "Phát hiện tiến trình lạ mở kết nối TCP/UDP ra IP điều khiển C2 bên ngoài."
      },
      {
        item: "Sysmon ID 10",
        specification: "ProcessAccess (Target: lsass.exe)",
        meaning: "Dấu hiệu kinh điển của hành vi trích xuất mật khẩu bộ nhớ (Mimikatz / MiniDumpWriteDump)."
      },
      {
        item: "1102 / 104",
        specification: "Audit Log Cleared",
        meaning: "Kẻ tấn công xóa nhật ký sự kiện để phi tang dấu vết (MITRE T1070.001)."
      }
    ],
    steps: [
      {
        stepNumber: "Bước 1",
        title: "Lọc theo Kênh nhật ký & Mức độ nghiêm trọng",
        detail:
          "Mở EVTX & Sysmon Hunter (Alt+E). Dùng bộ lọc kênh (Security, Sysmon, PowerShell, System) và mức độ (Critical, High, Warning) để cô lập các sự kiện bất thường.",
        uiHint: "Thanh Bộ Lọc Channel & Severity",
        expectedResult: "Bảng dòng thời gian hiển thị các sự kiện đáng ngờ theo trình tự thời gian."
      },
      {
        stepNumber: "Bước 2",
        title: "Tìm kiếm theo từ khóa tiến trình, người dùng hoặc Event ID",
        detail:
          "Gõ vào ô tìm kiếm các từ khóa săn mối nguy như `lsass`, `powershell`, `4625`, `4688`, `T1003` hoặc tên user bị xâm nhập.",
        uiHint: "Thanh Tìm Kiếm EVTX",
        expectedResult: "Lọc chính xác chuỗi sự kiện liên quan đến tiến trình hoặc tài khoản mục tiêu."
      },
      {
        stepNumber: "Bước 3",
        title: "Kiểm tra Chi tiết Trường Dữ Liệu & Raw XML",
        detail:
          "Bấm chọn một sự kiện trong danh sách để mở bảng chi tiết bên phải. Kiểm tra CommandLine, ParentProcess, Source IP và cấu trúc `<EventData>` trong tab Raw XML.",
        uiHint: "Panel Chi Tiết & Raw XML Viewer",
        expectedResult: "Xác định được tiến trình cha khởi phát, tham số dòng lệnh và dấu hiệu Flag/IOC."
      },
      {
        stepNumber: "Bước 4",
        title: "Sao chép hoặc Tải Bộ Sigma Rules YAML",
        detail:
          "Xem quy tắc Sigma đi kèm sự kiện và bấm 'Tải Sigma YAML' hoặc 'Tải Dataset JSON' để đưa vào hệ thống SIEM (Splunk, Elastic, Sentinel) thực tế.",
        uiHint: "Nút Tải Sigma YAML / Offline Script",
        expectedResult: "Nhận được bộ rule Sigma chuẩn hóa sẵn sàng chuyển đổi bằng `sigma-cli`."
      }
    ],
    snippets: [
      {
        label: "Truy vấn PowerShell đọc nhanh Event ID 4688 & 1102 trực tiếp từ file .evtx",
        language: "powershell",
        code: `Get-WinEvent -Path ".\\Security.evtx" -FilterXPath "*[System[(EventID=4688 or EventID=1102)]]" | Select-Object TimeCreated, Id, Message | Format-Table -Wrap`
      }
    ],
    proTips: [
      "Khi thấy sự kiện `4625` lặp lại hàng trăm lần rồi theo sau bởi một sự kiện `4624` thành công từ cùng một địa chỉ IP, hãy lập tức điều tra phiên đăng nhập đó.",
      "Trong Sysmon ID 1, hãy đặc biệt chú ý trường `ParentImage`: các ứng dụng văn phòng (`winword.exe`, `excel.exe`) hoặc dịch vụ web (`w3wp.exe`) hầu như không bao giờ được phép sinh ra `cmd.exe` hay `powershell.exe`."
    ],
    troubleshooting: [
      {
        issue: "Không thấy trường CommandLine trong sự kiện 4688 thực tế",
        resolution:
          "Trong môi trường Windows doanh nghiệp, cần bật chính sách Group Policy 'Include command line in process creation events' hoặc cài đặt Sysmon để ghi nhận đầy đủ tham số dòng lệnh."
      }
    ]
  },
  {
    id: "chapter-cccd",
    number: "07",
    title: "OSINT CCCD Inspector — Giải Mã Cấu Trúc 12 Số & Dữ Liệu QR",
    shortName: "CCCD Inspector",
    category: "tools",
    summary:
      "Hướng dẫn kiểm định tính hợp lệ cấu trúc 12 chữ số Căn cước công dân Việt Nam (63 tỉnh/thành, mã thế kỷ & giới tính, năm sinh) và bóc tách chuỗi QR định danh theo quy chuẩn.",
    goal: "Kiểm tra nhanh tính nhất quán của dữ liệu định danh trong các bài tập OSINT / Digital Forensics hoặc rà soát dữ liệu nghi vấn giả mạo.",
    prerequisites: "Quyền truy cập `tools:access`. Chỉ sử dụng cho mục đích học tập, kiểm thử OSINT và xác minh tính hợp lệ cấu trúc.",
    requiredPermission: "tools:access",
    mechanismTitle: "Giải Mã Trường Bit Cấu Trúc 12 Chữ Số & Chuẩn Delimiter QR",
    mechanismExplanation:
      "Số định danh cá nhân 12 chữ số Việt Nam có cấu trúc cố định gồm 4 phân đoạn: `[3 số: Mã tỉnh/thành nơi đăng ký khai sinh]` + `[1 số: Mã thế kỷ & giới tính]` + `[2 số: Hai số cuối năm sinh]` + `[6 số: Khoảng số ngẫu nhiên]`. Công cụ đối chiếu 63 mã tỉnh chính thức (từ `001` Hà Nội đến `096` Cà Mau) và phân tích chuỗi QR phân tách bởi dấu `|` gồm 7 trường thông tin.",
    targetView: "tools",
    targetTool: "cccd",
    shortcutHint: "Phím tắt Alt + C từ bất kỳ màn hình nào",
    imageKey: "guideDfirForensics",
    referenceTableTitle: "Quy Ước Giải Mã 12 Chữ Số Định Danh Cá Nhân",
    referenceColumns: ["Vị Trí Ký Tự", "Ý Nghĩa Trường Dữ Liệu", "Bảng Giá Trị Hợp Lệ"],
    referenceRows: [
      {
        item: "3 số đầu (vị trí 1–3)",
        specification: "Mã Tỉnh / Thành phố trực thuộc TW",
        meaning: "Ví dụ: 001 (Hà Nội), 031 (Hải Phòng), 048 (Đà Nẵng), 079 (TP.HCM), 092 (Cần Thơ)."
      },
      {
        item: "Số thứ 4 (vị trí 4)",
        specification: "Mã Thế kỷ & Giới tính",
        meaning: "Thế kỷ 20 (1900–1999): 0 Nam / 1 Nữ · Thế kỷ 21 (2000–2099): 2 Nam / 3 Nữ · TK 22: 4/5."
      },
      {
        item: "2 số tiếp (vị trí 5–6)",
        specification: "Hai chữ số cuối năm sinh",
        meaning: "Kết hợp với mã thế kỷ cho ra năm sinh đầy đủ (ví dụ mã 2 + 04 → Nam sinh năm 2004)."
      },
      {
        item: "6 số cuối (vị trí 7–12)",
        specification: "Dãy số ngẫu nhiên định danh",
        meaning: "Phân biệt các công dân có cùng nơi sinh, giới tính và năm sinh."
      }
    ],
    steps: [
      {
        stepNumber: "Bước 1",
        title: "Nhập dãy 12 số hoặc Chọn chế độ bóc tách chuỗi QR",
        detail:
          "Mở OSINT CCCD Inspector (Alt+C). Nhập 12 chữ số vào ô tra cứu (hoặc nhấn nút Tạo Mẫu Ngẫu Nhiên / Mẫu Kiểm Chứng để thử nghiệm), hoặc chuyển sang chế độ dán chuỗi QR có dấu phân cách `|`.",
        uiHint: "Ô Nhập 12 Số & Chuyển Đổi Chế Độ QR",
        expectedResult: "Hệ thống tự động tách màu 4 phân đoạn cấu trúc và hiển thị kết quả giải mã tức thì."
      },
      {
        stepNumber: "Bước 2",
        title: "Đối chiếu tính nhất quán logic giữa các trường",
        detail:
          "Kiểm tra đối chiếu giữa Mã tỉnh, Năm sinh suy ra từ chữ số 4–6 với thông tin Ngày sinh trên chuỗi QR (nếu có) để phát hiện dấu hiệu chỉnh sửa, giả mạo dữ liệu.",
        uiHint: "Thẻ Kết Quả Kiểm Định Tính Hợp Lệ",
        expectedResult: "Xác nhận khớp hoặc phát hiện cảnh báo sai lệch năm sinh/mã tỉnh không tồn tại."
      },
      {
        stepNumber: "Bước 3",
        title: "Tải danh mục 63 tỉnh thành JSON hoặc Script Python kiểm định",
        detail:
          "Nhấn nút tải về để xuất tệp `provinces.json` hoặc script Python `cccd_validator.py` phục vụ tích hợp vào quy trình OSINT tự động.",
        uiHint: "Thanh Công Cụ Xuất Dữ Liệu CCCD",
        expectedResult: "Tải thành công tài nguyên chuẩn dùng lại cho các bài toán xử lý dữ liệu."
      }
    ],
    snippets: [
      {
        label: "Định dạng chuẩn chuỗi dữ liệu bên trong QR Code Căn cước công dân",
        language: "text",
        code: `<Số CCCD 12 số>|<Số CMND 9 số cũ (hoặc trống)>|<Họ và tên>|<Ngày sinh DDMMYYYY>|<Giới tính>|<Địa chỉ thường trú>|<Ngày cấp DDMMYYYY>`
      }
    ],
    proTips: [
      "Trong các bài tập OSINT hoặc kiểm tra dữ liệu rò rỉ, dấu hiệu giả mạo phổ biến nhất là mã thế kỷ (số thứ 4) bị lệch với năm sinh trên thẻ (ví dụ sinh năm 2002 nhưng số thứ 4 lại ghi 0 hoặc 1).",
      "Luôn tuân thủ nguyên tắc bảo mật dữ liệu cá nhân: không nhập dữ liệu công dân thật lên các công cụ công cộng không đáng tin cậy."
    ],
    troubleshooting: [
      {
        issue: "Hệ thống báo mã tỉnh không hợp lệ dù đủ 12 số",
        resolution:
          "Không phải mọi số từ 001 đến 099 đều được cấp (ví dụ 003, 005, 007 không tồn tại). Kiểm tra bảng mã 63 tỉnh thành chuẩn đi kèm trong công cụ."
      }
    ]
  },
  {
    id: "chapter-playbook-terminal",
    number: "08",
    title: "Playbook Builder (MITRE IR) & Terminal Mô Phỏng SIFT/Kali",
    shortName: "Playbook & Terminal",
    category: "tools",
    summary:
      "Hướng dẫn thiết kế kịch bản ứng phó sự cố chuẩn NIST/SOAR bằng Playbook Builder và thực hành câu lệnh điều tra trên 4 phiên Terminal (Kali, SANS SIFT, Zeek/TShark, SOC IR).",
    goal: "Chuẩn hóa quy trình ứng phó sự cố doanh nghiệp (Playbook) xuất được ra Markdown/JSON và thành thạo thao tác CLI điều tra sự cố Linux/Forensics.",
    prerequisites: "Quyền truy cập `tools:access`.",
    requiredPermission: "tools:access",
    mechanismTitle: "Vòng Đời Ứng Phó NIST SP 800-61 & Shell Điều Tra 4 Môi Trường",
    mechanismExplanation:
      "Playbook Builder tổ chức kịch bản ứng phó theo 4 pha chuẩn NIST: Preparation → Detection & Analysis → Containment/Eradication/Recovery → Post-Incident Activity. Song song, Terminal Simulator giả lập hệ thống tệp bằng chứng riêng cho 4 máy trạm chuyên biệt (`kali-tactical`, `sans-sift`, `ids-sensor`, `soc-triage`) với bộ lệnh phân tích log, hash và gói tin.",
    targetView: "tools",
    targetTool: "terminal",
    shortcutHint: "Alt+T (Mở Terminal) hoặc Công Cụ SOC (5) → Playbook Builder",
    imageKey: "guideKillchainMitre",
    referenceTableTitle: "4 Phiên Máy Trạm Trong Terminal Simulator & Lệnh Trọng Tâm",
    referenceColumns: ["Phiên Máy Trạm", "Thư Mục Mặc Định", "Lệnh Chuyên Biệt Khuyến Nghị"],
    referenceRows: [
      {
        item: "Kali Tactical (root)",
        specification: "/root",
        meaning: "nmap, gobuster, sqlmap, hydra, nc, base64, python3 — tác chiến kiểm thử xâm nhập."
      },
      {
        item: "SANS SIFT Forensics",
        specification: "/evidence",
        meaning: "vol3 (Volatility), strings, sha256sum, exiftool, fls — điều tra bộ nhớ và ổ đĩa."
      },
      {
        item: "Zeek & TShark Sensor",
        specification: "/pcaps",
        meaning: "tshark, tcpdump, zeek, grep — phân tích luồng mạng và săn DNS/ICMP Tunnel."
      },
      {
        item: "SOC IR Station",
        specification: "/cases/01",
        meaning: "ps, netstat, lsof, journalctl, yara, sigma — phân loại nhanh (triage) máy chủ bị xâm nhập."
      }
    ],
    steps: [
      {
        stepNumber: "Bước 1",
        title: "Thiết kế Playbook ứng phó sự cố theo pha NIST/MITRE",
        detail:
          "Vào tab Playbook Builder. Chọn mẫu sự cố có sẵn (Ransomware, Phishing, Compromised Credentials, Data Exfiltration) hoặc thêm bước tùy chỉnh, gán người phụ trách (SOC Tier 1/2, IR Lead) và thời gian SLA.",
        uiHint: "Playbook Builder → Danh sách Pha & Bước Hành Động",
        expectedResult: "Hoàn thiện sơ đồ kịch bản ứng phó đầy đủ các bước cô lập, diệt trừ và khôi phục."
      },
      {
        stepNumber: "Bước 2",
        title: "Xuất Playbook ra JSON / Markdown để lưu hồ sơ SOP",
        detail:
          "Nhấn 'Xuất Markdown' hoặc 'Xuất JSON' trên Playbook Builder để tải tài liệu quy trình ứng phó hoàn chỉnh về máy.",
        uiHint: "Thanh công cụ Export trên Playbook Builder",
        expectedResult: "Tài liệu SOP chuẩn hóa sẵn sàng chia sẻ cho đội ngũ SOC/CSIRT."
      },
      {
        stepNumber: "Bước 3",
        title: "Thực hành lệnh điều tra trên 4 phiên Terminal (Alt+T)",
        detail:
          "Chuyển sang Terminal SIFT & Kali (Alt+T). Chọn tab máy trạm phù hợp (ví dụ SANS SIFT Forensics), gõ `help` để xem danh sách lệnh hỗ trợ và `ls -la` để kiểm tra kho bằng chứng giả lập.",
        uiHint: "Tab Chọn Phiên Máy Trạm & Dòng Lệnh CLI",
        expectedResult: "Terminal trả về kết quả mô phỏng sát thực tế để luyện phản xạ điều tra CLI."
      }
    ],
    snippets: [
      {
        label: "Chuỗi lệnh Triage nhanh trên SANS SIFT & Zeek Sensor Terminal",
        language: "bash",
        code: `ls -la
help
sha256sum *
strings memory.raw | grep -i "flag"`
      }
    ],
    proTips: [
      "Sử dụng phím mũi tên Lên (↑) / Xuống (↓) trong Terminal Simulator để gọi lại lịch sử các lệnh đã gõ.",
      "Nhấn nút Phóng To (Maximize) trên Terminal để mở rộng toàn vùng làm việc khi cần đọc output dài."
    ],
    troubleshooting: [
      {
        issue: "Terminal báo 'command not found'",
        resolution:
          "Kiểm tra xem bạn có đang ở đúng phiên máy trạm không (ví dụ lệnh `vol3` ở phiên SANS SIFT, lệnh `tshark` ở phiên Zeek Sensor) hoặc gõ `help` để liệt kê lệnh hợp lệ."
      }
    ]
  },
  {
    id: "chapter-defense",
    number: "09",
    title: "Trung Tâm Phòng Thủ Tối Thượng — DEFCON 1, PQC, eBPF & Deception",
    shortName: "Phòng Thủ DEFCON 1",
    category: "defense",
    summary:
      "Hướng dẫn vận hành toàn diện hệ thống phòng thủ tự động: chuyển đổi trạng thái DEFCON, kích hoạt 5 kịch bản mô phỏng tấn công đối kháng và giám sát luồng Telemetry tầng nhân.",
    goal: "Hiểu rõ cơ chế tự phòng vệ của 4 công nghệ cốt lõi (PQC FIPS 203/204, eBPF Kernel, Zero Trust SP 800-207, Cyber Deception) và kiểm thử khả năng đánh chặn tự động < 200ms.",
    prerequisites: "Quyền truy cập Trung Tâm Phòng Thủ (`defense:access`).",
    requiredPermission: "defense:access",
    mechanismTitle: "Vòng Lặp Đánh Chặn Tự Động 4 Tầng (Quantum Shield + eBPF + Deception + SOAR)",
    mechanismExplanation:
      "Khi kích hoạt DEFCON 1 hoặc bấm 'Tái Lập Phòng Thủ', máy khách đồng bộ với API `POST /api/defense/lockdown` trên máy chủ Express để thiết lập bộ HTTP Security Headers (`X-Defense-Level: DEFCON-1-MAXIMUM`, `X-Quantum-Safe-Standard: FIPS-203-ML-KEM-1024-FIPS-204-ML-DSA-87`, `X-eBPF-Microsegmentation: ENFORCED-L4-L7`), xoay vòng epoch khóa mạng tinh thể và đặt 24 bẫy Honeytokens ở trạng thái vũ trang.",
    targetView: "defense",
    shortcutHint: "Phím 6 / Alt+6 hoặc nút DEFCON 1 trên Header",
    imageKey: "archPqcZeroTrust",
    referenceTableTitle: "5 Kịch Bản Tấn Công Đối Kháng & Cơ Chế Tự Đánh Chặn",
    referenceColumns: ["Kịch Bản Tấn Công", "Kỹ Thuật MITRE", "Biện Pháp Đánh Chặn Tự Động"],
    referenceRows: [
      {
        item: "Quantum Shor's Probe",
        specification: "T1040 / T1557",
        meaning: "Bắt tay lai ML-KEM-1024 + chữ ký ML-DSA-87 vô hiệu hóa giải mã lượng tử (142ms)."
      },
      {
        item: "Ransomware Entropy Spike",
        specification: "T1486",
        meaning: "Cảm biến EDR đo entropy >= 7.98 bit/byte, eBPF đóng băng PID & khôi phục ZFS (84ms)."
      },
      {
        item: "LSASS Honeytoken Trip",
        specification: "T1003.001",
        meaning: "Chạm bẫy thông tin giả, kích nổ cảnh báo tĩnh lặng và Blackhole BGP IP nguồn (115ms)."
      },
      {
        item: "NPM/PyPI Supply Chain",
        specification: "T1195.002",
        meaning: "Kiểm toán chữ ký SBOM Sigstore & chặn syscall mở socket lạ tại tầng kernel (198ms)."
      },
      {
        item: "Token Session Hijacking",
        specification: "T1539",
        meaning: "Continuous Adaptive Trust (CAEP) phát hiện sai vân tay phần cứng, thu hồi phiên tức thì (62ms)."
      }
    ],
    steps: [
      {
        stepNumber: "Bước 1",
        title: "Kiểm tra trạng thái DEFCON & 4 trụ cột bảo vệ",
        detail:
          "Truy cập Phòng Thủ Tối Cao (phím 6). Quan sát thanh DEFCON (1–5), số Epoch khóa lượng tử đã xoay và trạng thái 4 công tắc: PQC ML-KEM-1024, Zero Trust eBPF, Autonomous SOAR và Deception Mesh.",
        uiHint: "Bảng Trạng Thái DEFCON & 4 Module Bảo Vệ",
        expectedResult: "Xác nhận hệ thống đang giữ mức DEFCON 1 với toàn bộ 4 trụ cột ở trạng thái ACTIVE."
      },
      {
        stepNumber: "Bước 2",
        title: "Chạy Mô Phỏng Tấn Công Đối Kháng",
        detail:
          "Chọn một trong 5 kịch bản tấn công (ví dụ: Phá Mã Lượng Tử hoặc Ransomware Entropy) rồi nhấn 'Chạy Mô Phỏng Tấn Công'. Quan sát tiến trình phản ứng tự động từng bước.",
        uiHint: "Danh sách Kịch Bản Mô Phỏng Tấn Công",
        expectedResult: "Hệ thống hiển thị 4 bước đánh chặn thành công kèm thời gian phản hồi tính bằng mili-giây và đẩy log mới vào luồng Telemetry."
      },
      {
        stepNumber: "Bước 3",
        title: "Lọc & Tìm kiếm Luồng Telemetry Thời Gian Thực",
        detail:
          "Sử dụng bộ lọc loại sự kiện (`PQC`, `eBPF`, `DECOY`, `ZTA`, `SOAR`) hoặc ô tìm kiếm ở bảng Telemetry Live Stream để kiểm toán chi tiết từng gói tin bị chặn.",
        uiHint: "Bảng Live Defense Telemetry Stream",
        expectedResult: "Theo dõi chính xác nguồn phát hiện, hành động xử lý và thông số kỹ thuật đi kèm."
      },
      {
        stepNumber: "Bước 4",
        title: "Kích hoạt Phong Tỏa Khẩn Cấp (Emergency Lockdown)",
        detail:
          "Khi cần kiểm thử quy trình ứng phó khẩn cấp toàn hệ thống, nhấn 'Tái Lập Phòng Thủ' trên thanh Banner hoặc nút Phong Tỏa Khẩn Cấp để đồng bộ API `/api/defense/lockdown`.",
        uiHint: "Nút Tái Lập Phòng Thủ / Emergency Lockdown",
        expectedResult: "Máy chủ trả về biên nhận Lockdown receipt, xoay khóa lượng tử và phát âm báo xác nhận."
      }
    ],
    snippets: [
      {
        label: "Kiểm tra thực tế Security Headers DEFCON 1 do máy chủ Express phản hồi",
        language: "bash",
        code: `curl -I http://localhost:3000/api/health
curl -s http://localhost:3000/api/defense/status | head -c 500`
      }
    ],
    proTips: [
      "Nên giữ hệ thống ở mức DEFCON 1 trong mọi tình huống tác chiến để toàn bộ HTTP header kháng lượng tử và bộ lọc eBPF mô phỏng luôn hoạt động.",
      "Mỗi lần mô phỏng đánh chặn thành công sẽ tự động ghi nhận vào Nhật Ký Tác Chiến (Activity Log) kèm huy hiệu `DEFENSE-OK`."
    ],
    troubleshooting: [
      {
        issue: "Không nghe thấy âm thanh phản hồi khi kích hoạt Lockdown",
        resolution:
          "Kiểm tra xem âm thanh hệ thống có đang tắt (biểu tượng loa hoặc phím M) hay trình duyệt đang chặn Web Audio API trước khi có tương tác chuột."
      }
    ]
  },
  {
    id: "chapter-rbac-hud",
    number: "10",
    title: "Quản Trị RBAC, Nhật Ký Tác Chiến, Tùy Biến Giao Diện & Phím Tắt",
    shortName: "RBAC, Nhật Ký & HUD",
    category: "admin",
    summary:
      "Hướng dẫn quản lý phân quyền người dùng theo vai trò (RBAC), sử dụng thanh Nhật Ký Tác Chiến ở chế độ Neo (Dock Mode), tùy biến giao diện và làm chủ toàn bộ phím tắt tốc độ cao.",
    goal: "Tùy chỉnh môi trường làm việc chuyên nghiệp như một bàn điều khiển SOC thực thụ, kiểm soát chặt chẽ quyền hạn và đạt tốc độ thao tác tối đa.",
    prerequisites: "Mọi vai trò đều dùng được Phím tắt, Nhật ký và Cấu hình cá nhân; mục Quản Trị RBAC yêu cầu vai trò Admin hoặc quyền `admin:manage_users`.",
    requiredPermission: "admin:manage_users (chỉ dành cho Quản Trị RBAC)",
    mechanismTitle: "Phân Quyền RBAC Chi Tiết 12+ Quyền & Đồng Bộ Trạng Thái LocalStorage",
    mechanismExplanation:
      "Hệ thống AuthContext duy trì ma trận quyền hạn theo từng vai trò (`super_admin`, `admin`, `soc_lead`, `analyst`, `viewer`) và hỗ trợ ghi đè quyền riêng cho từng tài khoản. Mọi tùy chọn giao diện (Theme, Âm lượng, Tab đang mở, Chế độ Dock Sidebar, Tiến độ Checklist) đều được đồng bộ tự động qua `safeStorage` lên trình duyệt.",
    targetView: "guide",
    shortcutHint: "Phím ? (Bảng phím tắt) · L (Nhật ký) · D (Neo Sidebar) · M (Âm thanh)",
    imageKey: "heroSocCommandCenter",
    referenceTableTitle: "Bảng Tra Cứu Phím Tắt Tác Chiến Toàn Hệ Thống",
    referenceColumns: ["Phím / Tổ Hợp", "Phạm Vi Áp Dụng", "Chức Năng Thực Thi"],
    referenceRows: [
      {
        item: "1 – 7 (hoặc Alt + 1–7)",
        specification: "Toàn hệ thống",
        meaning: "Chuyển nhanh giữa 7 phân hệ: Thử thách (1), Radar (2), Kill-Chain (3), AI (4), Công cụ (5), Phòng thủ (6), Hướng dẫn (7)."
      },
      {
        item: "[ và ]",
        specification: "Toàn hệ thống",
        meaning: "Duyệt lùi hoặc tiến qua từng tab chính liền kề."
      },
      {
        item: "/ hoặc Ctrl + K",
        specification: "Toàn hệ thống",
        meaning: "Chuyển về danh sách Thử thách và đặt con trỏ ngay vào ô tìm kiếm."
      },
      {
        item: "Alt + B / E / C / T",
        specification: "Toàn hệ thống",
        meaning: "Mở thẳng Decoder Studio (B), EVTX Hunter (E), CCCD Inspector (C), Terminal (T)."
      },
      {
        item: "L · D · M · R · ?",
        specification: "Ngoài ô nhập văn bản",
        meaning: "L: Nhật ký · D: Neo cột phải · M: Bật/tắt âm · R: Bốc bài ngẫu nhiên · ?: Bảng phím tắt."
      }
    ],
    steps: [
      {
        stepNumber: "Bước 1",
        title: "Chuyển đổi vai trò & Quản trị ma trận RBAC",
        detail:
          "Bấm vào Hồ sơ người dùng ở góc phải trên cùng để xem thông tin tài khoản hoặc chuyển nhanh sang vai trò khác. Nếu là Admin, bấm nút 'Quản Trị RBAC' để tạo người dùng mới, bật/tắt từng quyền cụ thể hoặc xuất Audit Log (JSON/CSV).",
        uiHint: "UserProfileButton & AdminManagementModal",
        expectedResult: "Các phân hệ bị giới hạn quyền sẽ lập tức khóa hoặc mở khóa theo cấu hình RBAC mới."
      },
      {
        stepNumber: "Bước 2",
        title: "Neo cố định Nhật Ký Tác Chiến & Bảng Xếp Hạng (Dock Mode)",
        detail:
          "Nhấn phím L để mở Nhật Ký Tác Chiến và nhấn phím D để bật chế độ Neo (Dock). Khung làm việc sẽ tự động mở rộng lên 1680px với cột phải hiển thị liên tục Top Leaderboard và luồng sự kiện.",
        uiHint: "Nút Nhật Ký (L) & Nút Neo Thanh Bên (D)",
        expectedResult: "Theo dõi hoạt động giải bài, giải mã và đánh chặn song song theo thời gian thực."
      },
      {
        stepNumber: "Bước 3",
        title: "Tùy biến Giao Diện & Âm Thanh Trong Mục Cấu Hình",
        detail:
          "Bấm nút 'Cấu Hình' (biểu tượng thanh trượt) trên Header để đổi giữa 4 giao diện (`Cyber Dark`, `Matrix`, `Deep Ocean`, `High Contrast`) và chỉnh âm lượng thông báo.",
        uiHint: "Nút Cấu Hình trên Header",
        expectedResult: "Toàn bộ bảng màu lưới nền thay đổi tức thì và được lưu tự động cho lần truy cập sau."
      }
    ],
    snippets: [
      {
        label: "Quy trình thao tác bàn phím tối ưu cho Chuyên viên SOC",
        language: "text",
        code: `1. Nhấn [1] -> [R] để bốc ngẫu nhiên thử thách chưa giải.
2. Trong Modal: [Alt+3] xem Artifact -> [Alt+2] xem Script -> [C] chép Flag.
3. Nhấn [Esc] đóng Modal -> [Alt+E] nhảy thẳng sang EVTX Hunter kiểm chứng log.
4. Nhấn [L] rồi [D] để neo Nhật Ký Tác Chiến cố định bên phải màn hình.`
      }
    ],
    proTips: [
      "Khi sử dụng màn hình rộng (>= 1280px), chế độ Neo Nhật Ký (phím D) giúp tối đa hóa mật độ thông tin mà không che mất vùng làm việc chính.",
      "Nhấn `?` bất kỳ lúc nào để mở bảng tra cứu nhanh toàn bộ phím tắt có phân nhóm trực quan."
    ],
    troubleshooting: [
      {
        issue: "Phím tắt một ký tự (R, L, D, M) không chạy khi vừa tìm kiếm xong",
        resolution:
          "Con trỏ bàn phím vẫn đang nằm trong ô `<input>` tìm kiếm. Hãy nhấn `Esc` một lần để thoát khỏi ô nhập liệu rồi sử dụng phím tắt bình thường."
      }
    ]
  },
  {
    id: "chapter-cyberrange-ctfd-wazuh",
    number: "11",
    title: "Nền Tảng Cyber Range, CTFd, Wazuh SIEM & Giám Sát Suricata",
    shortName: "Cyber Range & Wazuh",
    category: "tools",
    summary:
      "Hướng dẫn tổ chức hạ tầng diễn tập 5 vùng tách biệt (Proxmox, pfSense, Guacamole), triển khai bảng điểm chung CTFd (SNV{...}) và giám sát phát hiện sớm qua Wazuh, Kibana, Suricata và Security Onion.",
    goal: "Nắm vững kiến trúc diễn tập ATTT theo 4 đội màu (Red/Blue/White/Green), cài đặt sẵn bộ công cụ trước khi cắt Internet và truy vấn thành thạo cảnh báo Wazuh KQL + Sysmon + luật tùy chỉnh.",
    prerequisites: "Quyền truy cập `tools:access` hoặc vai trò điều hành diễn tập / Blue Team.",
    requiredPermission: "tools:access",
    mechanismTitle: "Kiến Trúc 2 Giai Đoạn Chung Bảng Điểm CTFd & Tương Quan Wazuh + Sysmon + Suricata",
    mechanismExplanation:
      "Mọi thử thách Jeopardy trên CTFd (giai đoạn 1) và nhiệm vụ ứng cứu thực chiến trên Cyber Range 5 vùng cô lập (giai đoạn 2: Red Team tấn công, Vùng DMZ, Vùng nội bộ DC/File/DB, White Team điều hành qua Guacamole/Uptime Kuma/OBS) đều quy đổi về flag chuẩn `SNV{...}` trên một bảng xếp hạng chung. Ở tầng giám sát, `wazuh-agent` thu thập log hệ thống, File Integrity Monitoring (`syscheck.path`) và log chi tiết từ `Sysmon` (Event ID 1, 3, 10, 11, 22) gửi về Wazuh Manager/Indexer để đánh giá mức độ `rule.level` (0–15) và ánh xạ trực tiếp sang kỹ thuật MITRE ATT&CK.",
    targetView: "tools",
    targetTool: "evtx",
    shortcutHint: "Alt + E (EVTX/Sysmon) hoặc mục Bảng Tra Cứu Công Cụ",
    imageKey: "guideKillchainMitre",
    referenceTableTitle: "Trường Dữ Liệu Cảnh Báo Wazuh & Sự Kiện Sysmon Trọng Tâm",
    referenceColumns: ["Trường / Sysmon ID", "Phạm Vi Giá Trị", "Ý Nghĩa Điều Tra Blue Team"],
    referenceRows: [
      {
        item: "rule.level & data.srcip",
        specification: "Mức 0–15 (>= 10 xem ngay, 12+ khẩn)",
        meaning: "Xác định mức độ nghiêm trọng cảnh báo (ví dụ SQLi/Brute Force) và IP nguồn của kẻ tấn công."
      },
      {
        item: "syscheck.path & syscheck.event",
        specification: "Wazuh FIM (added / modified)",
        meaning: "Phát hiện file mới thêm/sửa bất thường trong thư mục web (`/uploads/*.php`) để truy tìm webshell."
      },
      {
        item: "Sysmon ID 1 & ID 3",
        specification: "Process Create & Network Connect",
        meaning: "Ghi đầy đủ dòng lệnh khởi tạo tiến trình (ID 1) và kết nối mạng đi ra máy chủ C2 (ID 3)."
      },
      {
        item: "Sysmon ID 10",
        specification: "ProcessAccess (TargetImage: lsass.exe)",
        meaning: "Phát hiện tiến trình lạ đọc bộ nhớ `lsass.exe` nhằm trích xuất thông tin đăng nhập (nghi mimikatz)."
      },
      {
        item: "Sysmon ID 11 & ID 22",
        specification: "FileCreate & DNSEvent",
        meaning: "Theo dõi hành vi thả mã độc xuống đĩa (drop file) và truy vấn tên miền điều khiển C2."
      }
    ],
    steps: [
      {
        stepNumber: "Bước 1",
        title: "Chuẩn bị & Kiểm chứng Checklist công cụ trước khi cô lập mạng",
        detail:
          "Vì mạng Cyber Range tách biệt hoàn toàn với Internet, cần tải từ nguồn chính thức (đối chiếu checksum) và cài sẵn Proxmox/ESXi, pfSense, Guacamole, CTFd (Docker Compose), Wazuh All-in-One, Suricata, Security Onion, REMnux và FLARE-VM trước ngày diễn tập.",
        uiHint: "Tab Bảng Tra Cứu Công Cụ Diễn Tập",
        expectedResult: "Toàn bộ máy ảo, agent giám sát và công cụ điều tra chạy ổn định trong mạng cô lập."
      },
      {
        stepNumber: "Bước 2",
        title: "Vận hành bảng điểm CTFd & Quy tắc nộp Flag SNV{...}",
        detail:
          "Người chơi đăng nhập CTFd và dùng mã đội trưởng cung cấp để Join Team. Khi giải đề hoặc hoàn thành nhiệm vụ Cyber Range, dán flag qua trình soạn thảo thuần (Notepad) để loại khoảng trắng/xuống dòng thừa trước khi Submit, tránh bị Rate Limit (Too fast).",
        uiHint: "CTFd Challenges & Solves Tab",
        expectedResult: "Nộp đúng flag `SNV{...}` ngay lần đầu với thông báo `Correct`, tránh bị khóa tạm thời."
      },
      {
        stepNumber: "Bước 3",
        title: "Săn cảnh báo thời gian thực trên Wazuh Dashboard bằng KQL",
        detail:
          "Trên Kibana/Wazuh Dashboard, lọc nhanh cảnh báo mức cao (`rule.level >= 10`), lọc theo IP nghi vấn (`data.srcip`), nhóm lỗi xác thực (`authentication_failed`) hoặc biến động FIM (`syscheck.event : \"added\"`). Kết hợp cảnh báo NIDS từ Suricata / Zeek để xác nhận tương quan mạng–host.",
        uiHint: "Wazuh Search Bar (KQL) & EVTX Hunter (Alt+E)",
        expectedResult: "Khoanh vùng chính xác IP nguồn tấn công, máy chủ bị nhắm tới và thời điểm xâm nhập đầu tiên."
      },
      {
        stepNumber: "Bước 4",
        title: "Viết luật phát hiện tùy chỉnh trong local_rules.xml",
        detail:
          "Khi phát hiện kỹ thuật mới (như truy cập `lsass.exe` từ Sysmon SID `61650`), bổ sung rule tùy chỉnh vào `/var/ossec/etc/rules/local_rules.xml` kèm thẻ `<mitre><id>T1003</id></mitre>` và khởi động lại Wazuh Manager để tự động nâng mức cảnh báo.",
        uiHint: "/var/ossec/etc/rules/local_rules.xml",
        expectedResult: "Các sự kiện xâm nhập tương tự lập tức kích hoạt cảnh báo level 12 gắn nhãn MITRE ATT&CK."
      }
    ],
    snippets: [
      {
        label: "Triển khai CTFd & Wazuh All-in-One + Agent Ubuntu (chạy trước khi cắt Internet)",
        language: "bash",
        code: `# 1. Triển khai máy chủ CTFd bằng Docker Compose
git clone https://github.com/CTFd/CTFd.git && cd CTFd
head -c 64 /dev/urandom > .ctfd_secret_key
docker compose up -d                 # Truy cập http://<IP>:8000

# 2. Cài đặt Wazuh All-in-One (Manager + Indexer + Dashboard)
curl -sO https://packages.wazuh.com/4.x/wazuh-install.sh
sudo bash wazuh-install.sh -a

# 3. Cài đặt Wazuh Agent lên máy chủ Ubuntu cần giám sát
WAZUH_MANAGER="<IP-manager>" apt install ./wazuh-agent.deb
sudo systemctl enable --now wazuh-agent`
      },
      {
        label: "Truy vấn KQL trên Wazuh/Kibana & Luật tùy chỉnh phát hiện truy cập lsass.exe",
        language: "xml",
        code: `<!-- Truy vấn KQL mẫu trong ô Search của Wazuh Dashboard -->
rule.level >= 10
data.srcip : "203.0.113.45"
rule.groups : "authentication_failed"
syscheck.event : "added" and syscheck.path : *.php

<!-- Luật tùy chỉnh trong /var/ossec/etc/rules/local_rules.xml -->
<rule id="100010" level="12">
  <if_sid>61650</if_sid>
  <field name="win.eventdata.targetImage">lsass.exe</field>
  <description>Nghi lay cap thong tin dang nhap (truy cap lsass)</description>
  <mitre><id>T1003</id></mitre>
</rule>`
      }
    ],
    proTips: [
      "White Team sử dụng Apache Guacamole (xem qua trình duyệt không cần client), Uptime Kuma (giám sát dịch vụ sống/sập) và OBS Studio (ghi hình toàn buổi) để chấm điểm và rút kinh nghiệm chính xác.",
      "Trên CTFd, hãy xem số lượng Solves ở các bài điểm thấp để khởi động trước khi dồn lực cho các bài Forensics/Network phức tạp."
    ],
    troubleshooting: [
      {
        issue: "Wazuh Agent đã cài nhưng không hiện cảnh báo Sysmon chi tiết trên Windows",
        resolution:
          "Kiểm tra đã cài đặt Sysmon kèm tệp cấu hình (`sysmon64.exe -accepteula -i sysmonconfig.xml`) và cấu hình kênh `Microsoft-Windows-Sysmon/Operational` trong `ossec.conf` của Agent hay chưa."
      }
    ]
  },
  {
    id: "chapter-dfir-wireshark-volatility",
    number: "12",
    title: "Điều Tra Wireshark, RAM Volatility 3, Ổ Đĩa Autopsy & File Forensics",
    shortName: "Wireshark & Volatility",
    category: "tools",
    summary:
      "Cẩm nang điều tra hiện trường số toàn diện từ lưu lượng mạng PCAP (Wireshark + giải mã TLS SSLKEYLOGFILE), bộ nhớ RAM (Volatility 3), ảnh đĩa (Autopsy), Windows Sysinternals đến lệnh CLI Linux & phân tích tệp nhị phân.",
    goal: "Truy vết trọn vẹn chuỗi tấn công qua gói tin mạng, cây tiến trình trong RAM, dấu vết file đã xóa trên ổ đĩa và bóc tách dữ liệu ẩn trong tệp bằng chứng mà không làm mất chứng cứ khả biến.",
    prerequisites: "Quyền truy cập `tools:access`. Không tắt nguồn máy nhiễm trước khi chụp RAM.",
    requiredPermission: "tools:access",
    mechanismTitle: "Bảo Toàn Chứng Cứ Khả Biến (RAM -> Disk -> Network) & Quy Trình 5 Bước PCAP",
    mechanismExplanation:
      "Trong ứng cứu sự cố, RAM chứa toàn bộ tiến trình ẩn, kết nối C2 đang mở, mã tiêm nhiễm (code injection) và khóa giải mã sẽ biến mất ngay nếu rút điện máy chủ. Do đó, nguyên tắc bắt buộc là cô lập mạng trước, chụp ảnh RAM bằng WinPMEM/DumpIt để phân tích bằng Volatility 3 (`pstree`, `netscan`, `malfind`, `VadYaraScan`), sau đó mới phân tích ảnh đĩa `.E01/.dd` trên Autopsy, kiểm tra log Windows (Event Viewer 4624/4625/4672/4720/7045/1102, Process Explorer, Autoruns) hoặc truy vết nhanh qua Terminal Linux (`auth.log`, `access.log`, `ss`, `crontab`).",
    targetView: "tools",
    targetTool: "terminal",
    shortcutHint: "Alt + T (Terminal SIFT/Zeek) hoặc Alt + B (Decoder Studio)",
    imageKey: "guideDfirForensics",
    referenceTableTitle: "Bộ Lọc Wireshark Trọng Tâm & Lệnh Điều Tra Volatility 3 / File",
    referenceColumns: ["Công Cụ / Tình Huống", "Bộ Lọc hoặc Lệnh Chuẩn", "Mục Tiêu Phát Hiện"],
    referenceRows: [
      {
        item: "Wireshark · Quét cổng & SQLi",
        specification: "tcp.flags.syn==1 and tcp.flags.ack==0 | http.request.uri contains \"union\"",
        meaning: "Phát hiện hành vi quét cổng SYN hàng loạt và các yêu cầu HTTP chứa payload SQL Injection."
      },
      {
        item: "Wireshark · Mật khẩu rõ & POST",
        specification: "ftp or telnet or pop or imap or http | http.request.method == \"POST\"",
        meaning: "Lọc các giao thức truyền thông tin dạng rõ (USER/PASS FTP) và các phiên upload/đăng nhập POST."
      },
      {
        item: "Volatility 3 · Tiến trình & C2",
        specification: "vol -f mem.raw windows.pstree | windows.cmdline | windows.netscan",
        meaning: "Dựng cây cha–con (ví dụ winword -> powershell -> svch0st.exe), xem dòng lệnh và IP C2."
      },
      {
        item: "Volatility 3 · Tiêm nhiễm & YARA",
        specification: "windows.malfind | windows.vadyarascan.VadYaraScan --yara-file rules.yar",
        meaning: "Phát hiện vùng nhớ tiêm nhiễm mã độc, kiểm tra DLL (`dlllist`) và dựng timeline (`timeliner`)."
      },
      {
        item: "File & Steganography CLI",
        specification: "file | exiftool | strings -n 6 | binwalk -e | sha256sum",
        meaning: "Xác định định dạng thật (magic bytes), đọc metadata GPS/comment, tách file giấu và băm chứng cứ."
      }
    ],
    steps: [
      {
        stepNumber: "Bước 1",
        title: "Phân tích PCAP theo quy trình 5 bước trên Wireshark",
        detail:
          "Mở tệp `.pcap` và đi tuần tự: (1) Statistics → Capture File Properties → (2) Protocol Hierarchy → (3) Conversations (tìm cặp IP lưu lượng bất thường) → (4) Áp dụng Display Filter (`ftp`, `http.request.method == \"POST\"`, `ip.addr == ...`) → (5) Chuột phải chọn Follow TCP/HTTP Stream hoặc File → Export Objects.",
        uiHint: "Wireshark Statistics & Display Filter Bar",
        expectedResult: "Lấy được thông tin đăng nhập truyền rõ, tệp mã độc bị tải về hoặc lệnh điều khiển C2."
      },
      {
        stepNumber: "Bước 2",
        title: "Giải mã lưu lượng HTTPS/TLS trong phòng Lab bằng SSLKEYLOGFILE",
        detail:
          "Trên máy kiểm soát, đặt biến môi trường `SSLKEYLOGFILE` (ví dụ `export SSLKEYLOGFILE=~/sslkeys.log`) trước khi mở trình duyệt để ghi lại khóa phiên. Trong Wireshark vào Edit → Preferences → Protocols → TLS → trỏ `(Pre)-Master-Secret log filename` tới tệp này để đọc nội dung HTTP bên trong.",
        uiHint: "Wireshark → Preferences → Protocols → TLS",
        expectedResult: "Các gói TLS được giải mã ngay lập tức để Follow HTTP Stream và Export Objects."
      },
      {
        stepNumber: "Bước 3",
        title: "Điều tra Host Windows (Sysinternals) & Linux CLI trước khi diệt",
        detail:
          "Trên Windows: bật Options → Verify Image Signatures trong Process Explorer, luôn **Suspend** và tạo dump trước khi Kill tiến trình giả danh (`svchost.exe` ngoài `System32`, `winword.exe → powershell.exe`), đồng thời lọc bỏ chữ ký Microsoft trong Autoruns. Trên Linux: kiểm tra `auth.log`, `access.log`, `ss -tunap`, `ps aux`, `/etc/cron.*` và `/etc/passwd`.",
        uiHint: "Process Explorer / Autoruns / Terminal IR (Alt+T)",
        expectedResult: "Ghi nhận đầy đủ điểm duy trì (persistence) và băm `sha256sum` toàn bộ tệp bằng chứng."
      },
      {
        stepNumber: "Bước 4",
        title: "Điều tra ảnh RAM bằng Volatility 3 & ảnh đĩa bằng Autopsy",
        detail:
          "Chụp RAM bằng WinPMEM/DumpIt rồi chạy Volatility 3 (`windows.pstree`, `windows.cmdline`, `windows.netscan`, `windows.malfind`, `timeliner`). Với ổ đĩa `.E01/.dd`, tạo New Case trên Autopsy → Add Data Source → chạy Ingest Modules → kiểm tra Deleted Files, Web History, Timeline → Export Report (HTML/Excel).",
        uiHint: "SANS SIFT Terminal (Alt+T) / REMnux / FLARE-VM",
        expectedResult: "Khôi phục được tệp đã xóa, xác định chính xác tiến trình độc hại và địa chỉ IP máy chủ C2."
      }
    ],
    snippets: [
      {
        label: "Bộ lệnh điều tra nhanh Linux IR & trích xuất chuỗi/ẩn dữ liệu trên bằng chứng",
        language: "bash",
        code: `# 1. Thống kê IP dò mật khẩu SSH & IP truy vấn web nhiều nhất
sudo grep "Failed password" /var/log/auth.log | grep -oE "from [0-9.]+" | sort | uniq -c | sort -nr
sudo awk '{print $1}' /var/log/apache2/access.log | sort | uniq -c | sort -nr | head

# 2. Kiểm tra kết nối mạng, tiến trình ngốn CPU, cronjob và tài khoản có shell đăng nhập
sudo ss -tunap
ps aux --sort=-%cpu | head
sudo crontab -l ; ls -la /etc/cron.*
grep -vE "/nologin|/false" /etc/passwd

# 3. Giám định định dạng thật, metadata, chuỗi ký tự, tách file ẩn & băm toàn vẹn
file bi_an.bin && exiftool anh.jpg && strings -n 6 mau.bin
binwalk -e anh.jpg && sha256sum mau.bin`
      },
      {
        label: "Chuỗi lệnh Volatility 3 tiêu chuẩn điều tra ảnh RAM Windows",
        language: "bash",
        code: `vol -f mem.raw windows.pstree
vol -f mem.raw windows.cmdline
vol -f mem.raw windows.netscan
vol -f mem.raw windows.malfind
vol -f mem.raw windows.dlllist --pid 4288
vol -f mem.raw windows.vadyarascan.VadYaraScan --yara-file rules.yar
vol -f mem.raw timeliner | grep "09:3"`
      }
    ],
    proTips: [
      "Khi phân tích mẫu mã độc sâu hơn, sử dụng máy trạm chuyên dụng REMnux (Linux) hoặc FLARE-VM (Windows) trong mạng cô lập hoàn toàn.",
      "CyberChef chạy bản offline (`CyberChef_vX.html` từ GitHub Release) hoặc dùng ngay Decoder Studio (Alt+B) trong CyberLab với chế độ giải mã 1–3 cấp và Magic Auto-Detect."
    ],
    troubleshooting: [
      {
        issue: "Không thể giải mã lưu lượng HTTPS dù đã mở lại Wireshark",
        resolution:
          "Biến môi trường `SSLKEYLOGFILE` phải được thiết lập **trước khi** khởi chạy tiến trình trình duyệt. Nếu không có tệp khóa phiên từ phía máy kiểm soát thì không thể giải mã TLS theo thiết kế bảo mật thực tế."
      }
    ]
  },
  {
    id: "chapter-webpentest-webshell-redtrace",
    number: "13",
    title: "Kiểm Thử Web (Burp Suite, ZAP, sqlmap), Săn Webshell & Dấu Vết Red Team",
    shortName: "Web Pentest & Webshell",
    category: "tools",
    summary:
      "Hướng dẫn kiểm thử bảo mật ứng dụng web trong phạm vi được cấp phép (Burp Suite, OWASP ZAP, sqlmap), kỹ thuật phát hiện & vá gốc Webshell (Apache/Nginx) và bảng nhận diện dấu vết 6 nhóm công cụ Red Team.",
    goal: "Chủ động phát hiện lỗ hổng SQL Injection/XSS/Upload tùy tiện để vá gốc bằng Prepared Statement & cấu hình web server, đồng thời nhận diện ngay dấu vết công cụ Red Team trong log.",
    prerequisites: "Chỉ kiểm thử trên ứng dụng sở hữu / môi trường diễn tập có văn bản cho phép và đã báo trước IP/khung giờ cho Blue Team.",
    requiredPermission: "tools:access",
    mechanismTitle: "Chuỗi Khai Thác Webshell 4 Điểm Chặn & Ánh Xạ Dấu Vết Công Cụ Red Team",
    mechanismExplanation:
      "Cuộc tấn công web điển hình đi qua 4 mắt xích: (1) Quét thư mục & dò SQLi (`gobuster`, `nikto`, `sqlmap`) để lại hàng loạt mã HTTP 404 và chuỗi `union select` trong `access.log` → (2) Tải file giả mạo lên thư mục `/uploads/` kích hoạt cảnh báo Wazuh FIM → (3) Gửi nhiều request HTTP `POST` tới file ảnh/PHP vừa tải → (4) Chạy lệnh hệ thống hoặc kết nối ngược (`Metasploit` reverse shell) và truy cập `lsass.exe` (`mimikatz` / Sysmon ID 10). Blue Team chặn ở càng sớm (Whitelist loại file, cấm thực thi PHP trong `/uploads/`, tham số hóa SQL) thì thiệt hại càng nhỏ.",
    targetView: "killchain",
    shortcutHint: "Phím 3 (Kill-Chain) hoặc mục Bảng Tra Cứu Ma Trận Red-Blue",
    imageKey: "guideAiThreatEngine",
    referenceTableTitle: "Ma Trận Dấu Vết Công Cụ Red Team & Cách Blue Team Phát Hiện",
    referenceColumns: ["Công Cụ Red Team", "Dấu Vết Để Lại Trong Log / Mạng", "Công Cụ / Luật Blue Team Phát Hiện"],
    referenceRows: [
      {
        item: "Nmap, masscan",
        specification: "Nhiều gói TCP SYN tới hàng loạt cổng trong thời gian ngắn",
        meaning: "Cảnh báo rule scan trên Suricata và Statistics → Conversations / SYN filter trên Wireshark."
      },
      {
        item: "gobuster, nikto",
        specification: "Hàng trăm mã lỗi HTTP 404 liên tiếp từ cùng một IP nguồn",
        meaning: "Lọc `access.log` bằng `grep`/`awk` đếm mã 404 theo IP hoặc cảnh báo web scanner trên Wazuh."
      },
      {
        item: "sqlmap, Burp Suite",
        specification: "Chuỗi `union select`, `%27`, `information_schema`, User-Agent `sqlmap`",
        meaning: "Tìm bằng `grep` trong `access.log` và luật Suricata ET SQLi / Wazuh level >= 12."
      },
      {
        item: "Hydra, Medusa",
        specification: "Hàng loạt Event `4625` (Windows) hoặc `Failed password` (SSH `auth.log`)",
        meaning: "Wazuh rule group `authentication_failed` và theo dõi `4625` nối tiếp bởi `4624` thành công."
      },
      {
        item: "Metasploit & mimikatz",
        specification: "Reverse shell cổng lạ (vd 4444) & truy cập bộ nhớ tiến trình `lsass.exe`",
        meaning: "TCPView / `Volatility netscan` phát hiện kết nối C2; `Sysmon ID 10` bắt hành vi đọc `lsass.exe`."
      }
    ],
    steps: [
      {
        stepNumber: "Bước 1",
        title: "Kiểm thử thủ công với Burp Suite (Proxy → Target → Repeater)",
        detail:
          "Mở Burp's Browser để duyệt ứng dụng staging/diễn tập; toàn bộ request được ghi vào Target → Site map. Chuột phải một request chọn Send to Repeater, thử thêm dấu nháy `'` (kiểm tra lỗi SQL 500) hoặc `<script>alert(1)</script>` (kiểm tra phản chiếu XSS chưa escape). Dùng Intruder có kiểm soát khi cần rà tham số.",
        uiHint: "Burp Suite → Target / Repeater / Intruder",
        expectedResult: "Xác nhận chính xác tham số bị lỗ hổng SQLi/XSS trước khi viết khuyến nghị vá."
      },
      {
        stepNumber: "Bước 2",
        title: "Kiểm chứng SQLi tự động bằng sqlmap & OWASP ZAP",
        detail:
          "Lưu nguyên vẹn HTTP request (kèm cookie/header phiên) từ Burp thành tệp `request.txt`, sau đó chạy `sqlmap -r request.txt --batch` (hoặc `--dbs` trong phạm vi diễn tập cho phép). Kết hợp OWASP ZAP để rà quét tự động các thiếu sót header bảo mật.",
        uiHint: "Kali / Staging Pentest Terminal",
        expectedResult: "Xác nhận mức độ khai thác và lập danh sách điểm yếu cần vá triệt để."
      },
      {
        stepNumber: "Bước 3",
        title: "Săn tìm Webshell đang ẩn trong thư mục Web & Access Log",
        detail:
          "Tìm ngay các tệp `.php/.jsp/.aspx` mới xuất hiện hoặc nằm trong thư mục `/uploads/` bằng `find`, quét hàm thực thi nguy hiểm (`eval`, `system`, `shell_exec`, `passthru`, `base64_decode`, `gzinflate`) bằng `grep -rlE`, và truy vết IP đã gửi POST tới webshell trong `access.log`.",
        uiHint: "Linux Web Server Terminal & Wazuh FIM",
        expectedResult: "Xác định tên file webshell, thời điểm tải lên, lưu hash `sha256sum` rồi mới xóa bỏ."
      },
      {
        stepNumber: "Bước 4",
        title: "Vá gốc lỗ hổng SQLi, XSS và Upload thực thi PHP",
        detail:
          "Chuyển toàn bộ truy vấn ghép chuỗi sang Prepared Statement (PDO `?` trong PHP hoặc `%s` parameterized trong Python), mã hóa đầu ra + bật CSP chống XSS, đồng thời chặn thực thi PHP trong thư mục `/uploads/` bằng `.htaccess` (Apache) hoặc block `location ^~ /uploads/` (Nginx).",
        uiHint: "Cấu hình Apache `.htaccess` / Nginx & Mã nguồn Backend",
        expectedResult: "Đóng triệt để đường xâm nhập lại ngay cả khi tệp lạ lọt vào thư mục upload."
      }
    ],
    snippets: [
      {
        label: "Lệnh sqlmap kiểm thử & Chuỗi lệnh săn Webshell trên máy chủ Web",
        language: "bash",
        code: `# Kiểm thử SQLi tự động bằng request đã lưu từ Burp Suite (giữ nguyên cookie/header)
sqlmap -u "http://staging.local/tin-tuc?id=12" --batch
sqlmap -r request.txt --batch --dbs

# Săn Webshell trong thư mục upload & quét hàm thực thi nguy hiểm
find /var/www -path "*/uploads/*" -name "*.php" -ls
grep -rlE "eval\\(|system\\(|shell_exec|passthru|base64_decode|gzinflate" /var/www
grep "avatar.php" /var/log/apache2/access.log`
      },
      {
        label: "Vá gốc: Cấm thực thi PHP trong thư mục uploads & Prepared Statement",
        language: "apache",
        code: `# Apache (.htaccess đặt trong thư mục uploads)
<FilesMatch "\\.(php|phtml|php[0-9])$">
    Require all denied
</FilesMatch>

# Nginx (trong server block)
location ^~ /uploads/ { location ~ \\.php$ { deny all; } }

# PHP PDO & Python Prepared Statement (chống SQL Injection triệt để)
# PHP: $stmt = $pdo->prepare("SELECT * FROM tin_tuc WHERE id = ?"); $stmt->execute([$_GET['id']]);
# Python: cur.execute("SELECT * FROM tin_tuc WHERE id = %s", (id,))`
      }
    ],
    proTips: [
      "Nguyên tắc vàng cho Blue Team: không cần học thuộc cú pháp tấn công của Red Team — chỉ cần nắm chắc **dấu vết** công cụ để lại (404 hàng loạt, User-Agent `sqlmap`, port 4444, Sysmon ID 10) để phát hiện tức thì.",
      "Sau khi xóa webshell bắt buộc phải vá lỗ hổng upload (kiểm tra magic bytes, đổi tên ngẫu nhiên, lưu ngoài webroot) — nếu chỉ xóa file, kẻ tấn công sẽ tải lại sau vài phút."
    ],
    troubleshooting: [
      {
        issue: "Xóa webshell xong nhưng vài phút sau file lại xuất hiện",
        resolution:
          "Kẻ tấn công vẫn còn lỗ hổng upload/SQLi ban đầu hoặc đã cài thêm cronjob/tài khoản cửa sau. Kiểm tra ngay `crontab -l`, sự kiện `4720` và áp dụng rule chặn thực thi PHP trong `/uploads/`."
      }
    ]
  },
  {
    id: "chapter-containment-thehive-report",
    number: "14",
    title: "Cô Lập, Chặn IP/Tài Khoản, TheHive IR & Mẫu Báo Cáo Sự Cố 7 Phần",
    shortName: "Cô Lập & TheHive IR",
    category: "defense",
    summary:
      "Quy trình ngăn chặn và ứng cứu sự cố thực chiến chuẩn NIST 6 bước: thứ tự cô lập giữ nguyên RAM, chặn IP trên ufw/iptables/Windows/pfSense, khóa tài khoản Active Directory, điều phối Case trên TheHive và lập báo cáo sự cố 7 phần.",
    goal: "Thực hiện chính xác thao tác cô lập, chặn nguồn tấn công mà không gây gián đoạn nhầm dịch vụ cốt lõi, bảo toàn bằng chứng và bàn giao hồ sơ TheHive + báo cáo 7 phần hoàn chỉnh.",
    prerequisites: "Quyền truy cập Trung Tâm Phòng Thủ (`defense:access`) và sự phê duyệt của Đội trưởng trước khi chặn/khóa trên hệ thống diễn tập.",
    requiredPermission: "defense:access",
    mechanismTitle: "Thứ Tự Xử Lý 5 Khâu Bảo Toàn Chứng Cứ & Quy Trình NIST SP 800-61 (6 Bước)",
    mechanismExplanation:
      "Mọi hành động ứng cứu phải tuân thủ nghiêm ngặt trình tự: **Cô lập** (tách VLAN trên pfSense / ngắt cổng switch, tuyệt đối không tắt nguồn) → **Thu bằng chứng** (chụp RAM WinPMEM/DumpIt, snapshot VM, băm `sha256sum`) → **Chặn / Khóa** (ufw, iptables, New-NetFirewallRule, pfBlockerNG, `Disable-ADAccount`, reset Kerberos) → **Vá & Khôi phục** (gỡ webshell/mã độc, vá lỗ hổng gốc, phục hồi backup sạch) → **Báo cáo** (đóng Case TheHive & nộp báo cáo 7 phần). Toàn bộ nhật ký hành động và Observables IOC đều có dấu thời gian phục vụ chấm điểm White Team.",
    targetView: "tools",
    targetTool: "playbook",
    shortcutHint: "Playbook Builder (Phím 5) hoặc Phòng Thủ DEFCON 1 (Phím 6)",
    imageKey: "archPqcZeroTrust",
    referenceTableTitle: "Khung Quản Lý Case TheHive & Cấu Trúc Báo Cáo Sự Cố 7 Phần",
    referenceColumns: ["Thành Phần / Phần Báo Cáo", "Công Cụ / Chuẩn Áp Dụng", "Nội Dung Bắt Buộc Ghi Nhận"],
    referenceRows: [
      {
        item: "TheHive · Case & Tasks",
        specification: "Severity (HIGH) · TLP:AMBER · Phân công",
        meaning: "Mở Case theo vụ việc, chia Tasks cho từng thành viên (Chặn IP, Săn Webshell, Khôi phục FS01)."
      },
      {
        item: "TheHive · Observables & Task Log",
        specification: "IP, Hash SHA-256, Filename đánh dấu IOC",
        meaning: "Lưu toàn bộ dấu hiệu xâm nhập (IOC) và nhật ký xử lý có dấu thời gian thực trước khi Close Case."
      },
      {
        item: "Báo cáo Phần 1–3",
        specification: "Thông tin chung · Timeline · Phạm vi",
        meaning: "Tên đội, giờ phát hiện, bảng diễn biến theo mốc giờ (tấn công vs phản ứng) và máy/dữ liệu ảnh hưởng."
      },
      {
        item: "Báo cáo Phần 4–5",
        specification: "Bằng chứng (IOC) · Nguyên nhân gốc",
        meaning: "Danh sách IP/hash/tài khoản liên quan và lỗ hổng bị khai thác (ví dụ SQLi thiếu prepared statement)."
      },
      {
        item: "Báo cáo Phần 6–7",
        specification: "Biện pháp xử lý · Đề xuất phòng ngừa",
        meaning: "Từng bước cô lập/chặn/vá/khôi phục kèm mốc giờ và khuyến nghị kỹ thuật chống tái diễn."
      }
    ],
    steps: [
      {
        stepNumber: "Bước 1",
        title: "Xin duyệt, ghi nhật ký & Cô lập máy bị nhiễm đúng cách",
        detail:
          "Trước khi chặn IP/khóa tài khoản, báo Đội trưởng duyệt và ghi rõ giờ, đối tượng, lý do để tránh chặn nhầm IP nội bộ/giám sát làm sập dịch vụ. Tách VLAN trên pfSense hoặc tắt cổng switch máy nhiễm — **KHÔNG tắt nguồn** để bảo toàn RAM (hoặc snapshot máy ảo).",
        uiHint: "pfSense VLAN / Switch Port / Snapshot VM",
        expectedResult: "Ngăn chặn mã độc/kẻ tấn công di chuyển ngang trong khi nguyên trạng RAM vẫn còn nguyên vẹn."
      },
      {
        stepNumber: "Bước 2",
        title: "Chặn IP tấn công trên Tường lửa Host & Vành đai pfSense",
        detail:
          "Áp dụng luật chặn IP nguồn ở interface WAN trên pfSense (hoặc pfBlockerNG) và trực tiếp trên máy chủ mục tiêu bằng `ufw`, `iptables` (Linux) hoặc `New-NetFirewallRule` (Windows PowerShell).",
        uiHint: "pfSense Rules / Linux & Windows Firewall",
        expectedResult: "Toàn bộ lưu lượng từ IP tấn công bị rớt ngay tại lớp vành đai và host."
      },
      {
        stepNumber: "Bước 3",
        title: "Vô hiệu hóa tài khoản bị chiếm & Thu hồi phiên Active Directory",
        detail:
          "Với tài khoản nội bộ bị brute force hoặc leo quyền (như `nv.ketoan`), chạy `Disable-ADAccount` và `Set-ADAccountPassword -Reset` trên Domain Controller, đồng thời buộc đăng xuất toàn bộ phiên hiện hành bằng cách thu hồi Kerberos ticket.",
        uiHint: "Active Directory PowerShell (DC01)",
        expectedResult: "Kẻ tấn công mất hoàn toàn quyền duy trì bằng tài khoản hợp pháp."
      },
      {
        stepNumber: "Bước 4",
        title: "Điều phối trên TheHive & Hoàn thiện Báo cáo sự cố 7 phần",
        detail:
          "Cập nhật toàn bộ Observables (IP, hash, tên webshell) thành IOC trên TheHive, hoàn tất các Tasks, ghi Task Log kèm dấu thời gian, xuất Playbook từ Playbook Builder và lập báo cáo 7 phần (Thông tin chung, Timeline, Phạm vi, IOC, Nguyên nhân, Biện pháp, Đề xuất) trước khi Close Case.",
        uiHint: "TheHive Case Management & Playbook Builder",
        expectedResult: "Hồ sơ sự cố đạt chuẩn kiểm toán NIST 6 bước sẵn sàng nộp Ban tổ chức (White Team)."
      }
    ],
    snippets: [
      {
        label: "Lệnh chặn IP (ufw, iptables, PowerShell) & Khóa tài khoản Active Directory",
        language: "bash",
        code: `# Chặn IP tấn công — Linux (ufw & iptables)
sudo ufw deny from 203.0.113.45
sudo iptables -A INPUT -s 203.0.113.45 -j DROP

# Chặn IP tấn công — Windows (PowerShell)
New-NetFirewallRule -DisplayName "Block-Attacker" -Direction Inbound -RemoteAddress 203.0.113.45 -Action Block

# Khóa & đặt lại mật khẩu tài khoản bị chiếm (Active Directory PowerShell)
Disable-ADAccount -Identity nv.ketoan
Set-ADAccountPassword -Identity nv.ketoan -Reset`
      },
      {
        label: "Khung kiểm tra nhanh Báo Cáo Sự Cố 7 Phần (Chuẩn nộp diễn tập)",
        language: "markdown",
        code: `1. Thông tin chung: Tên đội, thời gian phát hiện, người lập báo cáo.
2. Diễn biến theo thời gian: Bảng Giờ | Hành động kẻ tấn công | Phản ứng Blue Team.
3. Phạm vi ảnh hưởng: Máy chủ (WEB01/DC01/FS01), dịch vụ, dữ liệu bị tác động.
4. Bằng chứng (IOC): IP nguồn, SHA-256 hash, tên file (vd avatar.php), tài khoản.
5. Nguyên nhân gốc: Lỗ hổng bị khai thác (SQLi thiếu prepared statement, upload lỏng lẻo...).
6. Biện pháp đã thực hiện: Cô lập -> Thu RAM -> Chặn IP/Khóa TK -> Xóa & Vá -> Khôi phục backup.
7. Đề xuất phòng ngừa: Prepared statement, cấm PHP thư mục upload, khóa TK sau 5 lần sai.`
      }
    ],
    proTips: [
      "Luôn kiểm tra kỹ IP trước khi đưa vào `ufw`/`iptables`/`pfSense` — chặn nhầm IP máy chủ DNS, Gateway hoặc máy chủ White Team sẽ làm mất điểm SLA dịch vụ.",
      "Trong CyberLab AI, bạn có thể dùng ngay Playbook Builder (Công cụ SOC → Playbook) để sinh quy trình NIST/MITRE kèm SLA và xuất ra Markdown làm sườn cho báo cáo."
    ],
    troubleshooting: [
      {
        issue: "Đã đổi mật khẩu tài khoản AD nhưng kẻ tấn công vẫn truy cập được phiên đang mở",
        resolution:
          "Cần chạy `Disable-ADAccount` và thu hồi toàn bộ TGT/Kerberos ticket hoặc ngắt phiên SMB/RDP đang hoạt động, vì phiên đã xác thực trước đó có thể vẫn còn hiệu lực cho tới khi ticket hết hạn."
      }
    ]
  },
  {
    id: "chapter-wireshark-lab7",
    number: "15",
    title: "Wireshark Lab 7 — Bắt Gói Tin (Npcap/TShark), Display/Capture Filter & 6 Giao Thức",
    shortName: "Wireshark Lab 7",
    category: "tools",
    summary:
      "Hướng dẫn thực hành Wireshark từ A–Z theo chuẩn Lab 7: cài Npcap/TShark, phân biệt Capture Filter (BPF) và Display Filter, bóc tách 6 giao thức (ARP, ICMP, DNS, TCP 3-way, HTTP vs HTTPS, FTP/Telnet), dùng 8 công cụ thống kê nâng cao và bắt 7 dấu hiệu tấn công Blue Team.",
    goal: "Tự bắt và lưu tệp `.pcapng`, đọc chính xác từng trường phân tầng (Frame → Ethernet → IP → TCP/UDP → Application), chứng minh rủi ro lộ mật khẩu dạng rõ và nhận diện nhanh quét cổng, giả mạo ARP hay DNS tunneling.",
    prerequisites: "Quyền Administrator (Windows + Npcap) hoặc thuộc nhóm `wireshark` trên Linux; chỉ bắt gói trên mạng Lab được cho phép.",
    requiredPermission: "tools:access",
    mechanismTitle: "Kiến Trúc 6 Vùng Giao Diện, Cú Pháp Capture (BPF) vs Display Filter & Quy Tắc Seq/Ack TCP",
    mechanismExplanation:
      "Wireshark giải mã lưu lượng theo 3 khung liên động: Packet List (tô màu mặc định: tím nhạt = TCP, xanh nhạt = UDP/DNS, xanh lá = HTTP, đen chữ đỏ = lỗi retransmission/RST) → Packet Details (cây phân tầng, chuột phải chọn `Apply as Filter → Selected`) → Packet Bytes (Hex + ASCII). Lưu ý phân biệt rạch ròi **Capture Filter** cú pháp BPF nhập *trước khi bắt* (`host 192.168.1.10`, `port 80 or port 443`, `udp port 53`) với **Display Filter** nhập *sau khi bắt* (`ip.addr == 192.168.1.10`, ô nền xanh = đúng cú pháp, đỏ = sai). Trong TCP, `SYN` và `FIN` mỗi gói tiêu tốn 1 số thứ tự nên `Ack` phía nhận luôn bằng `Seq` phía gửi `+ 1`.",
    targetView: "tools",
    targetTool: "terminal",
    shortcutHint: "Ctrl+E (Bắt/Dừng) · Ctrl+F (Tìm) · Ctrl+G (Tới gói) · Ctrl+Alt+Shift+T (Follow Stream)",
    imageKey: "guideDfirForensics",
    referenceTableTitle: "8 Công Cụ Phân Tích Nâng Cao Trong Wireshark & Phân Biệt Bộ Lọc Lab 7",
    referenceColumns: ["Công Cụ / Giao Thức", "Đường Dẫn hoặc Bộ Lọc Chuẩn", "Tác Dụng & Trường Cần Đọc (Lab 7)"],
    referenceRows: [
      {
        item: "Follow TCP Stream & Export Objects",
        specification: "Analyze → Follow → TCP Stream | File → Export Objects → HTTP",
        meaning: "Đọc toàn bộ hội thoại 2 chiều (đỏ = client, xanh = server) và trích tệp/ảnh đã tải qua HTTP."
      },
      {
        item: "Protocol Hierarchy & Conversations",
        specification: "Statistics → Protocol Hierarchy / Conversations / Endpoints",
        meaning: "Đánh giá tỷ lệ % giao thức, tìm cặp máy trao đổi nhiều byte nhất và kiểm kê IP/MAC."
      },
      {
        item: "I/O Graphs, Flow Graph & Expert Info",
        specification: "Statistics → I/O Graphs / Flow Graph | Analyze → Expert Information",
        meaning: "Phát hiện đỉnh lưu lượng DoS, vẽ sơ đồ bắt tay 3 bước TCP và tổng hợp lỗi retransmission/RST."
      },
      {
        item: "ARP & ICMP (Bài 1–2)",
        specification: "arp | icmp | icmp.type == 11 (tracert TTL exceeded)",
        meaning: "ARP Opcode 1 (Request broadcast `ff:ff:ff:ff:ff:ff`) → Opcode 2 (Reply unicast); ICMP Type 8/0, RTT, TTL."
      },
      {
        item: "DNS & TCP 3-Way (Bài 3–4)",
        specification: "dns | tcp.port == 80 | tcp.flags.fin == 1 | tcp.analysis.flags",
        meaning: "Đối chiếu Transaction ID query/response, bản ghi A/AAAA; kiểm tra SYN → SYN,ACK → ACK và Window size."
      },
      {
        item: "HTTP vs TLS & FTP/Telnet (Bài 5–6)",
        specification: "http.request.method == \"POST\" | tls | ftp | ftp.response.code == 530 | telnet",
        meaning: "Chứng minh HTTP/FTP/Telnet lộ `uname`/`pass`/`USER`/`PASS` rõ, còn HTTPS (443) và SSH (22) đã mã hóa."
      }
    ],
    steps: [
      {
        stepNumber: "Bước 1",
        title: "Cài đặt Npcap / TShark & Kiểm tra Card mạng sẵn sàng bắt gói",
        detail:
          "Trên Windows: cài Wireshark kèm **Npcap** (tích thêm *Support raw 802.11 traffic* nếu bắt Wi-Fi). Trên Linux: `sudo apt install wireshark -y` (chọn Yes cho non-superusers) và chạy `sudo usermod -aG wireshark $USER`. Chọn card mạng có đường sóng lưu lượng nhấp nhô (hoặc đặt Capture Filter BPF trước khi bấm Start / `Ctrl+E`).",
        uiHint: "Màn hình chào & Capture → Options → Capture Filter",
        expectedResult: "Wireshark hiển thị card mạng hoạt động và ghi nhận gói tin trực tiếp lưu được thành `.pcapng` (`Ctrl+S`)."
      },
      {
        stepNumber: "Bước 2",
        title: "Thực hành Bài 1–3: Bóc tách ARP, ICMP (Ping/Tracert) & DNS",
        detail:
          "Tạo lưu lượng bằng `arp -d *` rồi `ping` gateway (lọc `arp` xem Request broadcast vs Reply unicast); chạy `ping 8.8.8.8 -n 4` & `tracert 8.8.8.8` (lọc `icmp` và `icmp.type == 11` đo RTT, TTL); chạy `ipconfig /flushdns` + `nslookup` (lọc `dns` kiểm tra UDP 53, Transaction ID và bản ghi Answers).",
        uiHint: "Display Filter Bar (nền xanh = hợp lệ)",
        expectedResult: "Nắm chắc cơ chế phân giải MAC, đo độ trễ RTT/TTL và phân giải tên miền IPv4/IPv6."
      },
      {
        stepNumber: "Bước 3",
        title: "Thực hành Bài 4–6: Kiểm chứng TCP 3-Way, Lộ Mật Khẩu HTTP/FTP/Telnet",
        detail:
          "Lọc `tcp.port == 80` quan sát chuỗi `[SYN] → [SYN, ACK] → [ACK]` và vẽ bằng *Statistics → Flow Graph*; lọc `http.request.method == \"POST\"` mở *HTML Form URL Encoded* / Packet Bytes thấy rõ `uname`/`pass` (so sánh với `tls` chỉ hiện dữ liệu mã hóa); kiểm tra `ftp` (`USER`/`PASS`, `ftp-data`) và `telnet` qua *Follow → TCP Stream* (`Ctrl+Alt+Shift+T`).",
        uiHint: "Packet Details → HTML Form URL Encoded & Follow TCP Stream",
        expectedResult: "Chứng minh trực quan rủi ro của giao thức không mã hóa và đề xuất chuyển sang HTTPS, SFTP/FTPS, SSH."
      },
      {
        stepNumber: "Bước 4",
        title: "Áp dụng 8 công cụ thống kê & Săn 7 dấu hiệu tấn công Blue Team",
        detail:
          "Khi nhận file `.pcap` lạ, chạy tuần tự: *Protocol Hierarchy* → *Conversations* (sắp theo Bytes) → lọc IP nghi vấn → *Follow Stream* → *Export Objects* → ghi lại số thứ tự gói (`No.`). Sử dụng các bộ lọc Blue Team bắt quét cổng SYN (`tcp.flags.syn == 1 && tcp.flags.ack == 0`), giả mạo ARP (`arp.duplicate-address-detected`), dò mật khẩu (`ftp.response.code == 530`), SYN flood (`I/O Graph`), DNS tunneling (`dns && frame.len > 200`) và tải file `.exe`.",
        uiHint: "Statistics Menu, Analyze → Expert Info & File → Export Objects",
        expectedResult: "Khoanh vùng chính xác IP tấn công, số gói bằng chứng và xuất báo cáo CSV/chụp Packet Details hoàn chỉnh."
      }
    ],
    snippets: [
      {
        label: "Lệnh TShark bắt gói tự động & Bộ lệnh tạo lưu lượng Lab 7",
        language: "bash",
        code: `# Tự động bắt gói bằng TShark CLI
tshark -D                                    # Liệt kê danh sách card mạng
tshark -i 1 -a duration:120 -w lab7.pcapng   # Bắt card số 1 trong 120 giây

# Tạo lưu lượng thực hành ARP / ICMP / DNS trên Windows & Linux
arp -d * && ping 192.168.1.1                 # Bài 1: ARP Request/Reply
ping -c 4 8.8.8.8                            # Bài 2: ICMP (Windows: ping 8.8.8.8 -n 4)
ipconfig /flushdns && nslookup vnexpress.net # Bài 3: DNS query/response`
      },
      {
        label: "So sánh Capture Filter (BPF) vs Display Filter & Lọc Tấn Công Blue Team",
        language: "text",
        code: `[CAPTURE FILTER — Cú pháp BPF nhập TRƯỚC khi bắt]
host 192.168.1.10 | net 192.168.1.0/24 | port 80 or port 443 | udp port 53 | not host 192.168.1.5 | arp

[DISPLAY FILTER — Nhập SAU khi bắt (tô xanh = đúng, đỏ = sai)]
!(arp || dns)                                # Ẩn nhiễu ARP/DNS
ip.addr == 192.168.1.10 && http              # Kết hợp IP và giao thức
tcp.flags.syn == 1 && tcp.flags.ack == 0     # Bắt quét cổng SYN / SYN Flood
arp.duplicate-address-detected               # Phát hiện ARP Spoofing / MITM
ftp.response.code == 530                     # Bắt Brute Force đăng nhập FTP
dns && frame.len > 200                       # Nghi DNS Tunneling / Rò rỉ dữ liệu
http.request.uri contains ".exe"             # Bắt hành vi tải tệp thực thi qua HTTP`
      }
    ],
    proTips: [
      "Lỗi hay gặp nhất của người mới là gõ cú pháp Capture Filter (`host 1.2.3.4`) vào ô Display Filter khiến ô báo đỏ — hãy nhớ Display Filter luôn dùng `ip.addr == 1.2.3.4`.",
      "Bấm biểu tượng dải ru-băng bên trái ô lọc để lưu bộ lọc hay dùng (*Save this filter*) hoặc dấu `+` bên phải để tạo nút lọc nhanh 1 chạm khi diễn tập Blue Team."
    ],
    troubleshooting: [
      {
        issue: "Mở Wireshark trên Windows không thấy danh sách card mạng nào",
        resolution:
          "Do thiếu trình điều khiển Npcap hoặc chưa chạy đủ quyền. Cài lại Npcap từ trang chính thức của Wireshark (tích chọn WinPcap API-compatible nếu cần) và khởi chạy Wireshark bằng quyền Administrator."
      },
      {
        issue: "Trang web HTTPS không đọc được mật khẩu khi dùng Follow TCP Stream",
        resolution:
          "Đó là cơ chế bảo mật đúng của TLS 1.3 (dữ liệu đã mã hóa). Để phân tích HTTP bên trong trên máy Lab tự kiểm soát, cần cấu hình biến môi trường `SSLKEYLOGFILE` trước khi mở trình duyệt như hướng dẫn ở Chương 12."
      }
    ]
  }
];

export const ONBOARDING_CHECKLIST: OnboardingTask[] = [
  {
    id: "task-scan-4color",
    title: "Khởi chạy Real-time Threat Scanner & phân tích mẫu Critical (Đỏ)",
    description: "Mở Threat Scanner, chạy quét và bấm vào một tệp mức Critical để xem Deep Inspection.",
    targetView: "tools",
    targetTool: "scanner",
    estimatedMinutes: 2
  },
  {
    id: "task-solve-challenge",
    title: "Mở chi tiết 1 thử thách HSCD & xem hướng dẫn từng bước",
    description: "Lọc theo danh mục hoặc nhấn phím R để chọn bài và khám phá 6 tab chuyên sâu.",
    targetView: "challenges",
    estimatedMinutes: 3
  },
  {
    id: "task-run-sandbox",
    title: "Chạy script giải mã Python trong Exploit Sandbox (Pyodide WASM)",
    description: "Thực thi mẫu XOR & Base64 Flag Hunter trực tiếp trên trình duyệt không cần cài đặt.",
    targetView: "tools",
    targetTool: "sandbox",
    estimatedMinutes: 2
  },
  {
    id: "task-evtx-hunt",
    title: "Truy vết Event ID 4688 / Sysmon ID 10 trên EVTX Log Hunter",
    description: "Lọc sự kiện bất thường trong log Windows và đối chiếu kỹ thuật MITRE ATT&CK.",
    targetView: "tools",
    targetTool: "evtx",
    estimatedMinutes: 3
  },
  {
    id: "task-ai-malware",
    title: "Phân tích 1 mẫu mã độc bằng AI Malware Analyzer",
    description: "Nạp mẫu WannaCry AES hoặc Telegram Stealer để trích xuất IOC và rule YARA/Sigma.",
    targetView: "ai_center",
    estimatedMinutes: 2
  },
  {
    id: "task-defcon-sim",
    title: "Kích hoạt 1 kịch bản mô phỏng tấn công tại Phòng Thủ DEFCON 1",
    description: "Chạy mô phỏng Phá Mã Lượng Tử hoặc Ransomware Entropy để xem tự động đánh chặn.",
    targetView: "defense",
    estimatedMinutes: 2
  },
  {
    id: "task-killchain",
    title: "Đối chiếu chuỗi Red Team vs Blue Team trên Ma Trận Kill-Chain",
    description: "Kiểm tra pha tấn công và biện pháp đánh chặn tương ứng qua 7 giai đoạn.",
    targetView: "killchain",
    estimatedMinutes: 2
  },
  {
    id: "task-dock-log",
    title: "Bật chế độ Neo Nhật Ký Tác Chiến (Phím L + D) & kiểm tra Phím tắt (?)",
    description: "Tối ưu bố cục SOC đa cột và làm chủ thao tác bàn phím tốc độ cao.",
    targetView: "radar",
    estimatedMinutes: 1
  },
  {
    id: "task-wireshark-vol-wazuh",
    title: "Tra cứu bộ lọc Wireshark, truy vấn KQL Wazuh & lệnh Volatility 3 (SIFT)",
    description: "Mở Terminal (Alt+T) hoặc Sổ tay Chương 11–12 để thực hành quy trình 5 bước PCAP và phân tích ảnh RAM.",
    targetView: "tools",
    targetTool: "terminal",
    estimatedMinutes: 3
  },
  {
    id: "task-ir-playbook-thehive",
    title: "Xây dựng quy trình cô lập, săn webshell & báo cáo 7 phần chuẩn TheHive",
    description: "Thiết kế Playbook ứng phó sự cố chuẩn NIST 6 bước và đối chiếu bảng dấu vết Red-to-Blue.",
    targetView: "tools",
    targetTool: "playbook",
    estimatedMinutes: 3
  },
  {
    id: "task-wireshark-lab7-pcap",
    title: "Thực hành bắt gói Lab 7 (ARP/ICMP/DNS/TCP/HTTP) & lọc 7 tấn công Wireshark",
    description: "Phân biệt Capture BPF vs Display Filter, kiểm chứng Follow TCP Stream và tra cứu 7 dấu hiệu Blue Team trong Chương 15.",
    targetView: "tools",
    targetTool: "terminal",
    estimatedMinutes: 4
  }
];

export const DRILL_TOOL_CATALOG: DrillToolEntry[] = [
  // Nhóm Hạ tầng
  {
    id: "tool-proxmox-esxi",
    name: "Proxmox VE & VMware ESXi",
    group: "Hạ tầng",
    teamRole: "Green",
    officialSource: "proxmox.com",
    purpose: "Ảo hóa toàn bộ hạ tầng Cyber Range cô lập (vùng DMZ, nội bộ DC/File/DB, Red/Blue/White VM) và snapshot giữ hiện trạng điều tra.",
    installOrCommand: "Tạo VLAN tách biệt Internet · Snapshot máy ảo trước khi khôi phục"
  },
  {
    id: "tool-pfsense",
    name: "pfSense (+ pfBlockerNG)",
    group: "Hạ tầng",
    teamRole: "Blue",
    officialSource: "pfsense.org",
    purpose: "Tường lửa vành đai, tách VLAN/LAN cô lập máy nhiễm và chặn IP nguồn tấn công tại interface WAN hoặc theo danh sách IP độc hại.",
    installOrCommand: "Firewall → Rules → WAN Block IP nguồn · Tách VLAN cô lập host nhiễm",
    cyberLabEquivalent: { label: "DEFCON 1 / Microseg", targetView: "defense" }
  },
  {
    id: "tool-guacamole",
    name: "Apache Guacamole",
    group: "Hạ tầng",
    teamRole: "White",
    officialSource: "guacamole.apache.org",
    purpose: "Cổng truy cập từ xa không cần client (Clientless Remote Desktop Gateway) giúp White Team điều hành và theo dõi thao tác các đội qua trình duyệt.",
    installOrCommand: "Triển khai gateway qua Docker · Hỗ trợ RDP / SSH / VNC trên trình duyệt"
  },
  {
    id: "tool-kali-linux",
    name: "Kali Linux",
    group: "Hạ tầng",
    teamRole: "Red",
    officialSource: "kali.org",
    purpose: "Hệ điều hành chuyên dụng của đội Red Team (do ban tổ chức vận hành trong mạng cô lập theo luật tham chiến ROE).",
    installOrCommand: "Chứa sẵn Nmap, Burp Suite, sqlmap, Hydra, Metasploit",
    cyberLabEquivalent: { label: "Kali Terminal (Alt+T)", targetView: "tools", targetTool: "terminal" }
  },
  // Nhóm Diễn tập & Điều hành
  {
    id: "tool-ctfd",
    name: "CTFd Platform",
    group: "Diễn tập & Điều hành",
    teamRole: "Multi",
    officialSource: "github.com/CTFd/CTFd",
    purpose: "Nền tảng mã nguồn mở ra đề Jeopardy, nộp flag SNV{...}, kiểm soát rate-limit và tổng hợp bảng xếp hạng chung cho cả hai giai đoạn.",
    installOrCommand: "git clone https://github.com/CTFd/CTFd.git && head -c 64 /dev/urandom > .ctfd_secret_key && docker compose up -d",
    cyberLabEquivalent: { label: "Thử Thách HSCD", targetView: "challenges" }
  },
  {
    id: "tool-uptime-kuma",
    name: "Uptime Kuma",
    group: "Diễn tập & Điều hành",
    teamRole: "White",
    officialSource: "uptime.kuma.pet",
    purpose: "Giám sát SLA và trạng thái sống/sập của các dịch vụ web, mail, DNS của các đội Blue Team trong suốt buổi diễn tập.",
    installOrCommand: "docker run -d --restart=always -p 3001:3001 louislam/uptime-kuma"
  },
  {
    id: "tool-obs-studio",
    name: "OBS Studio",
    group: "Diễn tập & Điều hành",
    teamRole: "White",
    officialSource: "obsproject.com",
    purpose: "Ghi hình toàn bộ quá trình diễn tập phục vụ đối chiếu bằng chứng, giải quyết khiếu nại và làm tư liệu rút kinh nghiệm.",
    installOrCommand: "Ghi màn hình điều hành & luồng Guacamole theo mốc thời gian"
  },
  // Nhóm Giám sát SIEM & NIDS
  {
    id: "tool-wazuh-kibana",
    name: "Wazuh & Kibana Dashboard",
    group: "Giám sát SIEM & NIDS",
    teamRole: "Blue",
    officialSource: "wazuh.com",
    purpose: "SIEM + HIDS/FIM thu thập log qua agent, chấm rule.level (0–15), phát hiện SQLi/Brute Force/FIM webshell (/uploads/*.php) và ánh xạ MITRE ATT&CK.",
    installOrCommand: "curl -sO https://packages.wazuh.com/4.x/wazuh-install.sh && sudo bash wazuh-install.sh -a",
    cyberLabEquivalent: { label: "EVTX & Log Hunter", targetView: "tools", targetTool: "evtx" }
  },
  {
    id: "tool-suricata",
    name: "Suricata NIDS",
    group: "Giám sát SIEM & NIDS",
    teamRole: "Blue",
    officialSource: "suricata.io",
    purpose: "Hệ thống phát hiện xâm nhập mạng (NIDS) bắt sớm hành vi port scan (Nmap), dò tìm lỗ hổng web và payload SQL Injection (ET SQLi).",
    installOrCommand: "suricata -c /etc/suricata/suricata.yaml -i eth0",
    cyberLabEquivalent: { label: "Threat Radar", targetView: "radar" }
  },
  {
    id: "tool-security-onion-zeek",
    name: "Security Onion & Zeek",
    group: "Giám sát SIEM & NIDS",
    teamRole: "Blue",
    officialSource: "securityonionsolutions.com",
    purpose: "Nền tảng giám sát an ninh mạng (NSM) kết hợp Zeek phân tích siêu dữ liệu giao thức, săn kết nối bất thường và beaconing C2.",
    installOrCommand: "zeek -r capture.pcap (xuất conn.log, http.log, dns.log)",
    cyberLabEquivalent: { label: "Zeek Sensor Terminal", targetView: "tools", targetTool: "terminal" }
  },
  // Nhóm Điều tra Mạng & DFIR
  {
    id: "tool-wireshark",
    name: "Wireshark GUI (Lab 7 Packet Analyzer)",
    group: "Điều tra Mạng & DFIR",
    teamRole: "Blue",
    officialSource: "wireshark.org",
    purpose: "Bắt và giải mã gói tin (.pcapng) qua 6 vùng UI & 6 giao thức Lab 7 (ARP, ICMP, DNS, TCP 3-way, HTTP/HTTPS, FTP/Telnet); hỗ trợ phím tắt Ctrl+E/F/G/S và giải mã TLS qua SSLKEYLOGFILE.",
    installOrCommand: "tcp.flags.syn==1 && tcp.flags.ack==0 | http.request.method==\"POST\" | !(arp || dns)",
    cyberLabEquivalent: { label: "Zeek & TShark Terminal", targetView: "tools", targetTool: "terminal" }
  },
  {
    id: "tool-tshark-npcap",
    name: "TShark CLI & Npcap Capture Driver",
    group: "Điều tra Mạng & DFIR",
    teamRole: "Blue",
    officialSource: "wireshark.org / npcap.com",
    purpose: "Npcap cấp quyền bắt gói tầng link trên Windows (hỗ trợ raw 802.11 Wi-Fi); TShark CLI tự động hóa bắt gói theo card mạng & thời lượng, dùng Capture Filter cú pháp BPF.",
    installOrCommand: "tshark -D && tshark -i 1 -a duration:120 -w lab7.pcapng (BPF: host / net / port)",
    cyberLabEquivalent: { label: "Zeek & TShark Terminal", targetView: "tools", targetTool: "terminal" }
  },
  {
    id: "tool-wireshark-statistics",
    name: "Wireshark 8 Công Cụ Nâng Cao (Flow Graph, Export, Expert)",
    group: "Điều tra Mạng & DFIR",
    teamRole: "Blue",
    officialSource: "wireshark.org/docs/wsug_html_chunked",
    purpose: "Follow TCP/HTTP Stream (Ctrl+Alt+Shift+T), Protocol Hierarchy, Conversations, Endpoints, I/O Graphs (DoS), Flow Graph (TCP 3-way), Export Objects (trích tệp HTTP) & Expert Information.",
    installOrCommand: "Statistics → Protocol Hierarchy → Conversations → Follow Stream → File → Export Objects → HTTP"
  },
  {
    id: "tool-network-triage-cli",
    name: "Network Lab CLI (arp, ping, tracert, nslookup, ipconfig/ip)",
    group: "Điều tra Mạng & DFIR",
    teamRole: "Multi",
    officialSource: "learn.microsoft.com / iputils",
    purpose: "Tạo và kiểm chứng lưu lượng chuẩn Lab 7: xóa/xem bảng ARP (arp -d *, arp -a), kiểm tra TTL/ICMP (ping, tracert), làm mới/truy vấn DNS (ipconfig /flushdns, nslookup) và xem IP card mạng.",
    installOrCommand: "arp -d * && ping 192.168.1.1 && ipconfig /flushdns && nslookup vnexpress.net"
  },
  {
    id: "tool-sysinternals-sysmon",
    name: "Sysinternals Suite & Sysmon",
    group: "Điều tra Mạng & DFIR",
    teamRole: "Blue",
    officialSource: "learn.microsoft.com/sysinternals",
    purpose: "Process Explorer (Verify Signature, Suspend+Dump trước khi Kill), Autoruns (ẩn chữ ký Microsoft tìm persistence), TCPView và Sysmon (ID 1, 3, 10, 11, 22).",
    installOrCommand: "sysmon64.exe -accepteula -i sysmonconfig.xml",
    cyberLabEquivalent: { label: "EVTX & Sysmon Hunter", targetView: "tools", targetTool: "evtx" }
  },
  {
    id: "tool-event-viewer",
    name: "Windows Event Viewer",
    group: "Điều tra Mạng & DFIR",
    teamRole: "Blue",
    officialSource: "learn.microsoft.com",
    purpose: "Phân tích Security Log Windows: 4624 (Logon Type 3), 4625 (Brute force), 4672 (Đặc quyền), 4720/4728 (Tạo TK/Admin), 7045 (Dịch vụ mới), 1102 (Xóa log).",
    installOrCommand: "Get-WinEvent -Path .\\Security.evtx -FilterXPath \"*[System[(EventID=4625 or EventID=4624 or EventID=4720)]]\"",
    cyberLabEquivalent: { label: "EVTX Hunter (Alt+E)", targetView: "tools", targetTool: "evtx" }
  },
  {
    id: "tool-volatility3",
    name: "Volatility 3 (+ WinPMEM / DumpIt)",
    group: "Điều tra Mạng & DFIR",
    teamRole: "Blue",
    officialSource: "github.com/volatilityfoundation/volatility3",
    purpose: "Điều tra ảnh RAM thu được trước khi tắt nguồn: dựng cây tiến trình, dòng lệnh, kết nối mạng C2, mã tiêm nhiễm, quét YARA trong RAM và timeliner.",
    installOrCommand: "python3 -m pip install volatility3 && vol -f mem.raw windows.pstree",
    cyberLabEquivalent: { label: "SANS SIFT Terminal", targetView: "tools", targetTool: "terminal" }
  },
  {
    id: "tool-autopsy",
    name: "Autopsy Digital Forensics",
    group: "Điều tra Mạng & DFIR",
    teamRole: "Blue",
    officialSource: "autopsy.com",
    purpose: "Điều tra ảnh đĩa (.E01/.dd): chạy Ingest Modules, phục hồi Deleted Files, phân tích Web History, Recent Documents, Timeline và xuất báo cáo HTML/Excel.",
    installOrCommand: "New Case → Add Data Source (.E01/.dd) → Ingest Modules → Generate Report"
  },
  {
    id: "tool-cyberchef",
    name: "CyberChef (Offline & Magic)",
    group: "Điều tra Mạng & DFIR",
    teamRole: "Blue",
    officialSource: "github.com/gchq/CyberChef",
    purpose: "Giải mã chuỗi nhiều lớp (Base64, Hex, URL Decode, ROT13/Caesar, Unescape Unicode) qua 4 vùng Operations/Recipe/Input/Output hoặc tính năng Magic tự dò.",
    installOrCommand: "Giải nén bản offline CyberChef_vX.html mở trực tiếp bằng trình duyệt",
    cyberLabEquivalent: { label: "Decoder Studio (Alt+B)", targetView: "tools", targetTool: "decoder" }
  },
  {
    id: "tool-linux-file-cli",
    name: "Linux IR & Binary Forensics CLI",
    group: "Điều tra Mạng & DFIR",
    teamRole: "Blue",
    officialSource: "gnu.org / exiftool.org",
    purpose: "Bộ lệnh triage Linux (auth.log, access.log, ss -tunap, ps, crontab, /etc/passwd) và giám định tệp/giấu tin (file, exiftool, strings -n 6, binwalk -e, sha256sum).",
    installOrCommand: "file bi_an.bin && exiftool anh.jpg && strings -n 6 mau.bin && binwalk -e anh.jpg && sha256sum mau.bin",
    cyberLabEquivalent: { label: "SOC IR Terminal", targetView: "tools", targetTool: "terminal" }
  },
  // Nhóm Kiểm thử Web & Mã nguồn
  {
    id: "tool-burpsuite",
    name: "Burp Suite",
    group: "Kiểm thử Web & Mã nguồn",
    teamRole: "Multi",
    officialSource: "portswigger.net",
    purpose: "Proxy chặn bắt HTTP/HTTPS, ghi bản đồ Target Site map, thử thủ công payload SQLi/XSS qua Repeater và kiểm thử tham số bằng Intruder trong phạm vi cho phép.",
    installOrCommand: "Burp's Browser → Target Site map → Send to Repeater → Lưu request.txt"
  },
  {
    id: "tool-owasp-zap",
    name: "OWASP ZAP",
    group: "Kiểm thử Web & Mã nguồn",
    teamRole: "Multi",
    officialSource: "zaproxy.org",
    purpose: "Công cụ kiểm thử bảo mật ứng dụng web mã nguồn mở hỗ trợ spidering, quét thụ động/chủ động phát hiện lỗi trước khi đưa vào vận hành.",
    installOrCommand: "Quick Start → Automated Scan / Manual Explore trên môi trường staging"
  },
  {
    id: "tool-sqlmap",
    name: "sqlmap",
    group: "Kiểm thử Web & Mã nguồn",
    teamRole: "Red",
    officialSource: "github.com/sqlmapproject/sqlmap",
    purpose: "Kiểm chứng tự động lỗ hổng SQL Injection từ URL hoặc tệp request.txt của Burp. Blue Team nhận diện qua User-Agent 'sqlmap', chuỗi union select và Suricata ET SQLi.",
    installOrCommand: "sqlmap -r request.txt --batch --dbs"
  },
  {
    id: "tool-webshell-hunter",
    name: "Bộ Săn & Vá Gốc Webshell (find/grep/.htaccess/Nginx)",
    group: "Kiểm thử Web & Mã nguồn",
    teamRole: "Blue",
    officialSource: "httpd.apache.org / nginx.org",
    purpose: "Truy tìm file .php lạ trong /uploads/, quét hàm eval/system/shell_exec/base64_decode/gzinflate và cấu hình cấm thực thi PHP trong thư mục upload.",
    installOrCommand: "find /var/www -path \"*/uploads/*\" -name \"*.php\" -ls && grep -rlE \"eval\\(|system\\(|shell_exec\" /var/www",
    cyberLabEquivalent: { label: "AI Malware Analyzer", targetView: "ai_center" }
  },
  // Nhóm Ngăn chặn & Ứng cứu IR
  {
    id: "tool-host-firewall-ad",
    name: "ufw, iptables, New-NetFirewallRule & AD PowerShell",
    group: "Ngăn chặn & Ứng cứu IR",
    teamRole: "Blue",
    officialSource: "learn.microsoft.com / netfilter.org",
    purpose: "Chặn IP tấn công tức thì ở tầng Host Linux/Windows, khóa tài khoản Active Directory bị chiếm (Disable-ADAccount), đặt lại mật khẩu và thu hồi phiên Kerberos.",
    installOrCommand: "sudo ufw deny from <IP> | sudo iptables -A INPUT -s <IP> -j DROP | Disable-ADAccount -Identity <user>",
    cyberLabEquivalent: { label: "Playbook Builder", targetView: "tools", targetTool: "playbook" }
  },
  {
    id: "tool-thehive",
    name: "TheHive Incident Response Platform",
    group: "Ngăn chặn & Ứng cứu IR",
    teamRole: "Blue",
    officialSource: "strangebee.com",
    purpose: "Quản lý vòng đời sự cố có cấu trúc: mở Case → phân chia Tasks → đính kèm Observables/IOC (IP, hash, filename) → ghi Task Log theo giờ → Close Case & báo cáo 7 phần.",
    installOrCommand: "Case → Tasks → Observables (IOC) → Task Log → Close Case",
    cyberLabEquivalent: { label: "Playbook Builder", targetView: "tools", targetTool: "playbook" }
  },
  // Nhóm Phân tích Mã độc & Red Trace
  {
    id: "tool-remnux-flarevm",
    name: "REMnux & FLARE-VM",
    group: "Phân tích Mã độc & Red Trace",
    teamRole: "Blue",
    officialSource: "remnux.org / github.com/mandiant/flare-vm",
    purpose: "Hai bộ máy ảo chuyên dụng (Linux & Windows) cài sẵn công cụ dịch ngược, gỡ rối (debugger) và bóc tách mã độc an toàn trong sandbox cô lập.",
    installOrCommand: "Cài sẵn trước diễn tập · Chạy trong mạng cô lập hoàn toàn không Internet",
    cyberLabEquivalent: { label: "Exploit Sandbox WASM", targetView: "tools", targetTool: "sandbox" }
  },
  {
    id: "tool-red-recon-trace",
    name: "Nmap, masscan, gobuster, nikto (Nhận diện dấu vết)",
    group: "Phân tích Mã độc & Red Trace",
    teamRole: "Red",
    officialSource: "nmap.org",
    purpose: "Công cụ trinh sát cổng và dò thư mục ẩn. Để lại dấu vết SYN flood đa cổng và hàng trăm mã HTTP 404 từ 1 IP giúp Blue Team bắt tại Suricata/access.log.",
    installOrCommand: "Blue Detect: tcp.flags.syn==1 and tcp.flags.ack==0 | grep ' 404 ' access.log",
    cyberLabEquivalent: { label: "Ma Trận Kill-Chain", targetView: "killchain" }
  },
  {
    id: "tool-red-exploit-trace",
    name: "Hydra, Medusa, Metasploit, mimikatz (Nhận diện dấu vết)",
    group: "Phân tích Mã độc & Red Trace",
    teamRole: "Red",
    officialSource: "kali.org/tools",
    purpose: "Công cụ brute force, reverse shell và trích xuất credential. Để lại dấu vết Event 4625, kết nối cổng lạ (4444) và truy cập lsass.exe (Sysmon ID 10).",
    installOrCommand: "Blue Detect: Wazuh authentication_failed | Volatility netscan | Sysmon ID 10 (lsass.exe)",
    cyberLabEquivalent: { label: "Ma Trận Kill-Chain", targetView: "killchain" }
  }
];

export const RED_BLUE_TRACE_MATRIX: RedBlueTraceEntry[] = [
  {
    tool: "Nmap, masscan",
    purpose: "Quét cổng, dò dịch vụ đang mở",
    traceLeft: "Nhiều gói TCP SYN tới hàng loạt cổng từ cùng một IP trong thời gian ngắn",
    blueDetection: "Suricata rule port scan, Wireshark (`tcp.flags.syn==1 and tcp.flags.ack==0`)",
    mitigationHint: "Ghi nhận IP nguồn, theo dõi hành vi tiếp theo và chặn ở pfSense/ufw nếu vượt ngưỡng."
  },
  {
    tool: "gobuster, nikto",
    purpose: "Dò thư mục, tệp cấu hình/backup ẩn trên web",
    traceLeft: "Hàng trăm mã phản hồi HTTP 404 liên tiếp từ một địa chỉ IP",
    blueDetection: "`grep` / `awk` đếm mã 404 trong `access.log`, cảnh báo web scanner trên Wazuh",
    mitigationHint: "Loại bỏ file backup thừa khỏi webroot, cấu hình rate-limit và chặn IP quét."
  },
  {
    tool: "sqlmap, Burp Suite",
    purpose: "Tìm & khai thác lỗ hổng SQL Injection / XSS",
    traceLeft: "Chuỗi `union select`, `%27`, `information_schema`, User-Agent `sqlmap`",
    blueDetection: "`grep` access log, luật Suricata ET SQLi, cảnh báo Wazuh level >= 12",
    mitigationHint: "Chặn IP tấn công tức thì và vá gốc bằng Prepared Statement (PDO / parameterized query)."
  },
  {
    tool: "Hydra, Medusa",
    purpose: "Dò mật khẩu tự động (SSH, RDP, Web Login)",
    traceLeft: "Hàng chục/hàng trăm Event `4625` hoặc dòng `Failed password` trong `auth.log`",
    blueDetection: "Wazuh rule group `authentication_failed`, theo dõi `4625` nối tiếp `4624` thành công",
    mitigationHint: "Bật chính sách khóa tài khoản sau 5 lần nhập sai, tắt đăng nhập mật khẩu SSH (dùng key)."
  },
  {
    tool: "Metasploit",
    purpose: "Khai thác lỗ hổng & mở kênh điều khiển (C2)",
    traceLeft: "Kết nối ngược (reverse shell) tới IP/cổng lạ (ví dụ cổng 4444)",
    blueDetection: "Sysinternals TCPView, `ss -tunap`, `Volatility 3 windows.netscan` / `malfind`",
    mitigationHint: "Cô lập mạng host, chụp RAM trước khi tắt, Suspend tiến trình rồi tạo dump phân tích."
  },
  {
    tool: "mimikatz",
    purpose: "Trích xuất thông tin đăng nhập từ bộ nhớ Windows",
    traceLeft: "Hành vi tiến trình lạ mở handle truy cập vào tiến trình hệ thống `lsass.exe`",
    blueDetection: "Sysmon Event ID 10 (ProcessAccess → `TargetImage: lsass.exe`) & luật `local_rules.xml`",
    mitigationHint: "Kích hoạt Credential Guard/LSA Protection, khóa tài khoản liên quan và đổi mật khẩu toàn diện."
  }
];

export const WIRESHARK_BLUE_SIGNATURES: WiresharkSignatureEntry[] = [
  {
    attackType: "Quét cổng SYN (Nmap -sS)",
    displayFilter: "tcp.flags.syn == 1 && tcp.flags.ack == 0",
    indicator: "Một IP gửi SYN tới hàng trăm cổng trong vài giây (<1ms); nhiều gói RST, ACK trả về cho cổng đóng.",
    responseAction: "Chặn IP nguồn trên tường lửa (pfSense/ufw) và rà lại các cổng trả SYN, ACK (đang mở)."
  },
  {
    attackType: "Quét Ping / ARP (Host Discovery)",
    displayFilter: "icmp.type == 8 || arp",
    indicator: "Một IP gửi Echo Request hoặc ARP Request lần lượt quét cả dải .1 → .254.",
    responseAction: "Ghi nhận IP nguồn vào danh sách theo dõi cảnh báo sớm trên SIEM/Wazuh."
  },
  {
    attackType: "Giả mạo ARP (ARP Spoofing / MITM)",
    displayFilter: "arp.duplicate-address-detected || arp.opcode == 2",
    indicator: "Một IP gateway ánh xạ tới 2 địa chỉ MAC khác nhau; xuất hiện nhiều ARP Reply dù không ai hỏi.",
    responseAction: "Gán bảng ARP tĩnh cho gateway và kích hoạt Dynamic ARP Inspection (DAI) trên switch."
  },
  {
    attackType: "Dò mật khẩu (Brute Force FTP/Web/SSH)",
    displayFilter: "ftp.response.code == 530 || http.request.method == \"POST\" || tcp.port == 22",
    indicator: "Hàng chục lần đăng nhập thất bại (FTP 530 / POST lặp lại) liên tiếp từ cùng một IP nguồn.",
    responseAction: "Bật chính sách khóa tài khoản sau N lần sai, chặn IP tấn công và chuyển sang SFTP/SSH key."
  },
  {
    attackType: "SYN Flood (DoS)",
    displayFilter: "tcp.flags.syn == 1 && tcp.flags.ack == 0",
    indicator: "Biểu đồ Statistics → I/O Graph tăng vọt bất thường, hàng nghìn gói SYN không có ACK hoàn tất bắt tay.",
    responseAction: "Kích hoạt SYN cookies trên hệ điều hành/firewall và giới hạn tốc độ kết nối (rate limit)."
  },
  {
    attackType: "DNS Tunneling / Rò rỉ dữ liệu",
    displayFilter: "dns && frame.len > 200",
    indicator: "Truy vấn DNS có độ dài gói lớn, tên miền con mã hóa dài bất thường gửi liên tục tới một miền lạ.",
    responseAction: "Chặn tên miền đích tại DNS/Firewall và rà soát tiến trình phát sinh trên máy nguồn."
  },
  {
    attackType: "Tải tệp thực thi nghi mã độc qua HTTP",
    displayFilter: "http.request.uri contains \".exe\"",
    indicator: "Tải tệp .exe/.zip qua HTTP từ IP không rõ nguồn gốc hoặc không có tên miền tin cậy.",
    responseAction: "Dùng File → Export Objects → HTTP để trích mẫu, băm SHA-256/quét virus và cô lập máy đích."
  }
];

export const ROLE_PERMISSION_REFERENCE = [
  {
    role: "Super Admin / Admin",
    scope: "Toàn quyền hệ thống",
    capabilities: "Truy cập tất cả 7 phân hệ, cấu hình thông báo điều hành, tạo/duyệt tài khoản, chỉnh sửa ma trận RBAC và xuất Audit Log."
  },
  {
    role: "SOC Lead (Trưởng ca)",
    scope: "Vận hành & Điều phối",
    capabilities: "Giải đề, xem lời giải & rule Sigma/YARA, dùng toàn bộ AI & Công cụ SOC, truy cập DEFCON 1 và xem báo cáo tổng hợp."
  },
  {
    role: "Analyst (Chuyên viên)",
    scope: "Tác chiến thực hành",
    capabilities: "Giải thử thách, sử dụng Threat Scanner, Exploit Sandbox, Decoder, EVTX, CCCD, Terminal và AI Copilot."
  },
  {
    role: "Viewer (Quan sát)",
    scope: "Chỉ xem / Kiểm toán",
    capabilities: "Xem danh sách thử thách, biểu đồ Radar và đọc Sổ tay hướng dẫn; các thao tác thay đổi trạng thái hoặc nộp cờ bị khóa."
  }
];

export function generateFullManualMarkdown(): string {
  const lines: string[] = [
    "# SỔ TAY VẬN HÀNH & HƯỚNG DẪN SỬ DỤNG CHI TIẾT — CYBERLAB AI",
    "",
    `Tài liệu hướng dẫn chuyên sâu toàn bộ ${GUIDE_CHAPTERS.length} chuyên đề tác chiến, danh mục công cụ diễn tập Cyber Range & CTFd, thông số kỹ thuật, quy trình từng bước (SOP) và xử lý sự cố.`,
    ""
  ];

  GUIDE_CHAPTERS.forEach(ch => {
    lines.push(`## Chương ${ch.number}: ${ch.title}`);
    lines.push(`- **Mục tiêu:** ${ch.goal}`);
    lines.push(`- **Điều kiện & Quyền:** ${ch.prerequisites} (${ch.requiredPermission})`);
    lines.push(`- **Phím tắt:** ${ch.shortcutHint}`);
    lines.push("");
    lines.push(`### Cơ chế kỹ thuật: ${ch.mechanismTitle}`);
    lines.push(ch.mechanismExplanation);
    lines.push("");
    lines.push(`### ${ch.referenceTableTitle}`);
    lines.push(`| ${ch.referenceColumns[0]} | ${ch.referenceColumns[1]} | ${ch.referenceColumns[2]} |`);
    lines.push("| --- | --- | --- |");
    ch.referenceRows.forEach(r => {
      lines.push(`| ${r.item} | ${r.specification} | ${r.meaning} |`);
    });
    lines.push("");
    lines.push("### Quy trình thao tác chuẩn từng bước (SOP)");
    ch.steps.forEach(s => {
      lines.push(`1. **${s.stepNumber} — ${s.title}**`);
      lines.push(`   - Thao tác: ${s.detail}`);
      lines.push(`   - Kết quả kỳ vọng: ${s.expectedResult}`);
    });
    lines.push("");
    if (ch.snippets.length > 0) {
      lines.push("### Lệnh mẫu & Kịch bản thực hành");
      ch.snippets.forEach(sn => {
        lines.push(`**${sn.label}**`);
        lines.push("```" + sn.language);
        lines.push(sn.code);
        lines.push("```");
      });
      lines.push("");
    }
    lines.push("### Kinh nghiệm chuyên gia");
    ch.proTips.forEach((tip, i) => lines.push(`- ${i + 1}. ${tip}`));
    lines.push("");
    lines.push("### Xử lý tình huống thường gặp");
    ch.troubleshooting.forEach(tr => {
      lines.push(`- **Vấn đề:** ${tr.issue}`);
      lines.push(`  - **Cách khắc phục:** ${tr.resolution}`);
    });
    lines.push("\n---\n");
  });

  lines.push("## Phụ Lục A: Danh Mục Công Cụ Diễn Tập Cyber Range & CTFd Theo Nguồn Chính Thức");
  lines.push("");
  lines.push("| Công cụ | Nhóm | Đội | Nguồn chính thức | Mục đích & Lệnh/Thao tác chuẩn |");
  lines.push("| --- | --- | --- | --- | --- |");
  DRILL_TOOL_CATALOG.forEach(t => {
    lines.push(
      `| ${t.name} | ${t.group} | ${t.teamRole} | ${t.officialSource} | ${t.purpose} (${t.installOrCommand}) |`
    );
  });
  lines.push("");

  lines.push("## Phụ Lục B: Ma Trận Dấu Vết Công Cụ Red Team & Cách Blue Team Phát Hiện");
  lines.push("");
  lines.push("| Công cụ Red Team | Mục đích | Dấu vết để lại | Blue Team phát hiện | Biện pháp xử lý |");
  lines.push("| --- | --- | --- | --- | --- |");
  RED_BLUE_TRACE_MATRIX.forEach(r => {
    lines.push(
      `| ${r.tool} | ${r.purpose} | ${r.traceLeft} | ${r.blueDetection} | ${r.mitigationHint} |`
    );
  });
  lines.push("");

  lines.push("## Phụ Lục C: Bảng Bộ Lọc Wireshark & 7 Dấu Hiệu Phát Hiện Tấn Công Mạng (Lab 7)");
  lines.push("");
  lines.push("| Dạng tấn công | Display Filter Wireshark | Dấu hiệu nhận biết | Xử lý đề xuất |");
  lines.push("| --- | --- | --- | --- |");
  WIRESHARK_BLUE_SIGNATURES.forEach(w => {
    lines.push(
      `| ${w.attackType} | \`${w.displayFilter}\` | ${w.indicator} | ${w.responseAction} |`
    );
  });
  lines.push("");

  return lines.join("\n");
}
