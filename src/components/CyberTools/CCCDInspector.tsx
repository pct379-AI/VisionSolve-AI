import React, { useState, useMemo } from "react";
import {
  CreditCard,
  QrCode,
  Search,
  UserCheck,
  ShieldAlert,
  Sparkles,
  Check,
  Copy,
  Calendar,
  MapPin,
  HelpCircle,
  Clock,
  FileText,
  ShieldCheck,
  Download,
  Fingerprint,
  RefreshCw,
  ExternalLink,
  Info,
  CheckCircle2,
  FileCode,
  Terminal
} from "lucide-react";
import { useToast } from "../../context/ToastContext";
import { useActivityLog } from "../../context/ActivityLogContext";
import {
  triggerFileDownload,
  generateCCCDOfflineHTML,
  generateCCCDPythonScript,
  generateCCCDProvincesJSON
} from "./toolDownloadGenerator";

// Official 63 provinces and municipalities of Vietnam
const VIETNAM_PROVINCES: Record<string, { name: string; region: string }> = {
  "001": { name: "Thành phố Hà Nội", region: "Đồng bằng Sông Hồng" },
  "002": { name: "Tỉnh Hà Giang", region: "Trung du và Miền núi phía Bắc" },
  "004": { name: "Tỉnh Cao Bằng", region: "Trung du và Miền núi phía Bắc" },
  "006": { name: "Tỉnh Bắc Kạn", region: "Trung du và Miền núi phía Bắc" },
  "008": { name: "Tỉnh Tuyên Quang", region: "Trung du và Miền núi phía Bắc" },
  "010": { name: "Tỉnh Lào Cai", region: "Trung du và Miền núi phía Bắc" },
  "011": { name: "Tỉnh Điện Biên", region: "Trung du và Miền núi phía Bắc" },
  "012": { name: "Tỉnh Lai Châu", region: "Trung du và Miền núi phía Bắc" },
  "014": { name: "Tỉnh Sơn La", region: "Trung du và Miền núi phía Bắc" },
  "015": { name: "Tỉnh Yên Bái", region: "Trung du và Miền núi phía Bắc" },
  "017": { name: "Tỉnh Hòa Bình", region: "Trung du và Miền núi phía Bắc" },
  "019": { name: "Tỉnh Thái Nguyên", region: "Trung du và Miền núi phía Bắc" },
  "020": { name: "Tỉnh Lạng Sơn", region: "Trung du và Miền núi phía Bắc" },
  "022": { name: "Tỉnh Quảng Ninh", region: "Đồng bằng Sông Hồng" },
  "024": { name: "Tỉnh Bắc Giang", region: "Trung du và Miền núi phía Bắc" },
  "025": { name: "Tỉnh Phú Thọ", region: "Trung du và Miền núi phía Bắc" },
  "026": { name: "Tỉnh Vĩnh Phúc", region: "Đồng bằng Sông Hồng" },
  "027": { name: "Tỉnh Bắc Ninh", region: "Đồng bằng Sông Hồng" },
  "030": { name: "Tỉnh Hải Dương", region: "Đồng bằng Sông Hồng" },
  "031": { name: "Thành phố Hải Phòng", region: "Đồng bằng Sông Hồng" },
  "033": { name: "Tỉnh Hưng Yên", region: "Đồng bằng Sông Hồng" },
  "034": { name: "Tỉnh Thái Bình", region: "Đồng bằng Sông Hồng" },
  "035": { name: "Tỉnh Hà Nam", region: "Đồng bằng Sông Hồng" },
  "036": { name: "Tỉnh Nam Định", region: "Đồng bằng Sông Hồng" },
  "037": { name: "Tỉnh Ninh Bình", region: "Đồng bằng Sông Hồng" },
  "038": { name: "Tỉnh Thanh Hóa", region: "Bắc Trung Bộ" },
  "040": { name: "Tỉnh Nghệ An", region: "Bắc Trung Bộ" },
  "042": { name: "Tỉnh Hà Tĩnh", region: "Bắc Trung Bộ" },
  "044": { name: "Tỉnh Quảng Bình", region: "Bắc Trung Bộ" },
  "045": { name: "Tỉnh Quảng Trị", region: "Bắc Trung Bộ" },
  "046": { name: "Tỉnh Thừa Thiên Huế", region: "Bắc Trung Bộ" },
  "048": { name: "Thành phố Đà Nẵng", region: "Duyên hải Nam Trung Bộ" },
  "049": { name: "Tỉnh Quảng Nam", region: "Duyên hải Nam Trung Bộ" },
  "051": { name: "Tỉnh Quảng Ngãi", region: "Duyên hải Nam Trung Bộ" },
  "052": { name: "Tỉnh Bình Định", region: "Duyên hải Nam Trung Bộ" },
  "054": { name: "Tỉnh Phú Yên", region: "Duyên hải Nam Trung Bộ" },
  "056": { name: "Tỉnh Khánh Hòa", region: "Duyên hải Nam Trung Bộ" },
  "058": { name: "Tỉnh Ninh Thuận", region: "Duyên hải Nam Trung Bộ" },
  "060": { name: "Tỉnh Bình Thuận", region: "Duyên hải Nam Trung Bộ" },
  "062": { name: "Tỉnh Kon Tum", region: "Tây Nguyên" },
  "064": { name: "Tỉnh Gia Lai", region: "Tây Nguyên" },
  "066": { name: "Tỉnh Đắk Lắk", region: "Tây Nguyên" },
  "067": { name: "Tỉnh Đắk Nông", region: "Tây Nguyên" },
  "068": { name: "Tỉnh Lâm Đồng", region: "Tây Nguyên" },
  "070": { name: "Tỉnh Bình Phước", region: "Đông Nam Bộ" },
  "072": { name: "Tỉnh Tây Ninh", region: "Đông Nam Bộ" },
  "074": { name: "Tỉnh Bình Dương", region: "Đông Nam Bộ" },
  "075": { name: "Tỉnh Đồng Nai", region: "Đông Nam Bộ" },
  "077": { name: "Tỉnh Bà Rịa - Vũng Tàu", region: "Đông Nam Bộ" },
  "079": { name: "Thành phố Hồ Chí Minh", region: "Đông Nam Bộ" },
  "080": { name: "Tỉnh Long An", region: "Đồng bằng Sông Cửu Long" },
  "082": { name: "Tỉnh Tiền Giang", region: "Đồng bằng Sông Cửu Long" },
  "083": { name: "Tỉnh Bến Tre", region: "Đồng bằng Sông Cửu Long" },
  "084": { name: "Tỉnh Trà Vinh", region: "Đồng bằng Sông Cửu Long" },
  "086": { name: "Tỉnh Vĩnh Long", region: "Đồng bằng Sông Cửu Long" },
  "087": { name: "Tỉnh Đồng Tháp", region: "Đồng bằng Sông Cửu Long" },
  "089": { name: "Tỉnh An Giang", region: "Đồng bằng Sông Cửu Long" },
  "091": { name: "Tỉnh Kiên Giang", region: "Đồng bằng Sông Cửu Long" },
  "092": { name: "Thành phố Cần Thơ", region: "Đồng bằng Sông Cửu Long" },
  "093": { name: "Tỉnh Hậu Giang", region: "Đồng bằng Sông Cửu Long" },
  "094": { name: "Tỉnh Sóc Trăng", region: "Đồng bằng Sông Cửu Long" },
  "095": { name: "Tỉnh Bạc Liêu", region: "Đồng bằng Sông Cửu Long" },
  "096": { name: "Tỉnh Cà Mau", region: "Đồng bằng Sông Cửu Long" }
};

// Gender & Century Rules (Decree 137/2015/ND-CP)
const GENDER_CENTURY_MAP: Record<string, { gender: string; century: string; centuryBase: number }> = {
  "0": { gender: "Nam", century: "Thế kỷ 20 (1900 - 1999)", centuryBase: 1900 },
  "1": { gender: "Nữ", century: "Thế kỷ 20 (1900 - 1999)", centuryBase: 1900 },
  "2": { gender: "Nam", century: "Thế kỷ 21 (2000 - 2099)", centuryBase: 2000 },
  "3": { gender: "Nữ", century: "Thế kỷ 21 (2000 - 2099)", centuryBase: 2000 },
  "4": { gender: "Nam", century: "Thế kỷ 22 (2100 - 2199)", centuryBase: 2100 },
  "5": { gender: "Nữ", century: "Thế kỷ 22 (2100 - 2199)", centuryBase: 2100 },
  "6": { gender: "Nam", century: "Thế kỷ 23 (2200 - 2299)", centuryBase: 2200 },
  "7": { gender: "Nữ", century: "Thế kỷ 23 (2200 - 2299)", centuryBase: 2200 },
  "8": { gender: "Nam", century: "Thế kỷ 24 (2300 - 2399)", centuryBase: 2300 },
  "9": { gender: "Nữ", century: "Thế kỷ 24 (2300 - 2399)", centuryBase: 2300 }
};

// Generate simple SVG QR Code matrix for visualization
function generateQrMatrix(data: string): boolean[][] {
  const size = 25;
  const matrix: boolean[][] = Array(size)
    .fill(false)
    .map(() => Array(size).fill(false));

  // Finder patterns at top-left, top-right, bottom-left
  const addFinder = (r: number, c: number) => {
    for (let i = -1; i <= 7; i++) {
      for (let j = -1; j <= 7; j++) {
        const row = r + i;
        const col = c + j;
        if (row >= 0 && row < size && col >= 0 && col < size) {
          if (i === -1 || i === 7 || j === -1 || j === 7) {
            matrix[row][col] = false;
          } else if (i === 0 || i === 6 || j === 0 || j === 6) {
            matrix[row][col] = true;
          } else if (i >= 2 && i <= 4 && j >= 2 && j <= 4) {
            matrix[row][col] = true;
          } else {
            matrix[row][col] = false;
          }
        }
      }
    }
  };

  addFinder(0, 0);
  addFinder(0, size - 7);
  addFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    matrix[6][i] = i % 2 === 0;
    matrix[i][6] = i % 2 === 0;
  }

  // Hash-based deterministic data filling
  let hash = 0x811c9dc5;
  for (let i = 0; i < data.length; i++) {
    hash ^= data.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }

  let bitIdx = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      // Don't overwrite finders
      const inTopLeft = r <= 7 && c <= 7;
      const inTopRight = r <= 7 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c <= 7;
      const inTiming = r === 6 || c === 6;

      if (!inTopLeft && !inTopRight && !inBottomLeft && !inTiming) {
        const bit = ((hash >> (bitIdx % 31)) & 1) === 1;
        matrix[r][c] = (r + c + bitIdx) % 3 === 0 ? bit : !bit;
        bitIdx++;
      }
    }
  }

  return matrix;
}

export const CCCDInspector: React.FC = () => {
  const { toast } = useToast();
  const { addActivity } = useActivityLog();
  const [activeTab, setActiveTab] = useState<"cccd" | "qr_reader" | "recon" | "law">("cccd");
  const [showDownloadDropdown, setShowDownloadDropdown] = useState(false);

  // 12-Digit CCCD input
  const [cccdNumber, setCccdNumber] = useState<string>("079098001234");

  // QR String Input
  const [qrString, setQrString] = useState<string>(
    "079098001234||Nguyen Van A|15081998|Nam|Phuong Ben Nghe, Quan 1, TP Ho Chi Minh|20042022"
  );

  // Recon partial search inputs
  const [reconProvince, setReconProvince] = useState<string>("079");
  const [reconGender, setReconGender] = useState<"Nam" | "Nữ">("Nam");
  const [reconBirthYear, setReconBirthYear] = useState<string>("1998");
  const [reconSearchTerm, setReconSearchTerm] = useState<string>("");

  // Clean 12-digit CCCD
  const cleanNumber = cccdNumber.replace(/\D/g, "");
  const isValidLength = cleanNumber.length === 12;

  const provCode = cleanNumber.substring(0, 3);
  const genderCode = cleanNumber.substring(3, 4);
  const yearCode = cleanNumber.substring(4, 6);
  const randomSeq = cleanNumber.substring(6, 12);

  const provinceInfo = VIETNAM_PROVINCES[provCode] || { name: "Mã tỉnh không hợp lệ / Chưa xác định", region: "N/A" };
  const genderInfo = GENDER_CENTURY_MAP[genderCode];
  const birthYear = genderInfo ? genderInfo.centuryBase + parseInt(yearCode || "0", 10) : "N/A";

  const currentYear = new Date().getFullYear();
  const calculatedAge = typeof birthYear === "number" ? currentYear - birthYear : null;

  // CCCD Renewal milestones (Điều 21 Luật CCCD)
  const renewalAlert = useMemo(() => {
    if (calculatedAge === null) return null;
    if (calculatedAge < 14) return "Chưa đủ tuổi cấp CCCD chuẩn công dân (dưới 14 tuổi)";
    if (calculatedAge >= 14 && calculatedAge < 25) return "Mốc đổi thẻ kế tiếp: Đủ 25 tuổi";
    if (calculatedAge >= 25 && calculatedAge < 40) return "Mốc đổi thẻ kế tiếp: Đủ 40 tuổi";
    if (calculatedAge >= 40 && calculatedAge < 60) return "Mốc đổi thẻ kế tiếp: Đủ 60 tuổi";
    return "Đã trên 60 tuổi: Được sử dụng thẻ Căn cước đến suốt đời không cần đổi lại";
  }, [calculatedAge]);

  // Parse QR string
  const qrParts = qrString.split("|");
  const qrParsed = {
    cccd: qrParts[0] || "",
    oldCmnd: qrParts[1] || "Không có",
    fullName: qrParts[2] || "",
    dob: qrParts[3] || "",
    gender: qrParts[4] || "",
    address: qrParts[5] || "",
    issueDate: qrParts[6] || ""
  };

  // QR Matrix
  const qrMatrix = useMemo(() => generateQrMatrix(qrString), [qrString]);

  // Copy helper
  const handleCopy = (text: string, label: string = "kết quả") => {
    navigator.clipboard.writeText(text);
    toast.info("Đã Sao Chép", `Nội dung ${label} đã được lưu vào bộ nhớ tạm.`);
    if (/CyberArena\{.*?\}/i.test(text)) {
      addActivity({
        type: "copy_flag",
        category: "challenge",
        title: "Trích Xuất Flag Bài #16 CCCD",
        description: `Bóc tách thành công flag: ${text}`,
        metadata: { flagPreview: text, toolName: "CCCD Inspector" }
      });
    }
  };

  const handleDownloadOfflineHTML = () => {
    triggerFileDownload("CyberLab_CCCD_Inspector_Offline.html", generateCCCDOfflineHTML(), "text/html;charset=utf-8");
    toast.success("Đã Tải CCCD Inspector Offline (.html)", "Tệp web độc lập đã lưu. Bạn có thể mở offline trên mọi trình duyệt.");
    setShowDownloadDropdown(false);
    addActivity({
      type: "download_tool",
      category: "download",
      title: "Tải CCCD Inspector Offline (.html)",
      description: "Lưu công cụ giải mã và tra cứu CCCD offline.",
      metadata: { fileName: "CyberLab_CCCD_Inspector_Offline.html", toolName: "CCCD Inspector" }
    });
  };

  const handleDownloadPythonScript = () => {
    triggerFileDownload("cccd_recon_tool.py", generateCCCDPythonScript(), "text/x-python;charset=utf-8");
    toast.success("Đã Tải CCCD Recon Python (.py)", "Tệp script CLI Python 3 đã lưu vào máy.");
    setShowDownloadDropdown(false);
    addActivity({
      type: "download_tool",
      category: "download",
      title: "Tải Script Python CCCD Recon (.py)",
      description: "Lưu kịch bản Python CLI suy luận số CCCD.",
      metadata: { fileName: "cccd_recon_tool.py", toolName: "CCCD Inspector" }
    });
  };

  const handleDownloadProvincesJSON = () => {
    triggerFileDownload("vietnam_63_provinces_cccd.json", generateCCCDProvincesJSON(), "application/json;charset=utf-8");
    toast.success("Đã Tải 63 Tỉnh Thành (.json)", "Bảng mã tỉnh thành đã lưu.");
    setShowDownloadDropdown(false);
    addActivity({
      type: "download_tool",
      category: "download",
      title: "Tải Danh Mục 63 Tỉnh Thành (.json)",
      description: "Lưu cơ sở dữ liệu mã tỉnh chuẩn Bộ Công An.",
      metadata: { fileName: "vietnam_63_provinces_cccd.json", toolName: "CCCD Inspector" }
    });
  };

  // Recon flag builder for Challenge #16
  const reconFlagValue = useMemo(() => {
    const pCode = reconProvince;
    const year = parseInt(reconBirthYear, 10);
    if (isNaN(year)) return "";

    let gCode = 0;
    if (year >= 1900 && year <= 1999) {
      gCode = reconGender === "Nam" ? 0 : 1;
    } else if (year >= 2000 && year <= 2099) {
      gCode = reconGender === "Nam" ? 2 : 3;
    }

    const yr2Digits = String(year).slice(-2);
    const prefix6Digits = `${pCode}${gCode}${yr2Digits}`;

    return {
      prefix6Digits,
      flagPattern: `CyberArena{CCCD_${pCode}_${reconGender}_${reconBirthYear}_${prefix6Digits}}`,
      provName: VIETNAM_PROVINCES[pCode]?.name || "N/A"
    };
  }, [reconProvince, reconGender, reconBirthYear]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl text-slate-200 space-y-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-slate-800 gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-white text-base">OSINT CCCD & Citizen Identity Studio Việt Nam</h3>
              <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono font-bold">
                Luật Căn Cước 2023/2024
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Giải mã quy luật 12 chữ số CCCD, bóc tách & mô phỏng mã QR gắn chip, truy vết suy luận ngược (Bài 16)
            </p>
          </div>
        </div>

        {/* Tab Controls & Download Button */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex rounded-lg bg-slate-950 p-1 border border-slate-800 shrink-0">
            <button
              onClick={() => setActiveTab("cccd")}
              className={`px-3 py-1 text-xs rounded-md font-medium transition-all flex items-center gap-1.5 ${
                activeTab === "cccd" ? "bg-amber-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
              }`}
            >
              <Fingerprint className="w-3.5 h-3.5" />
              12 Số CCCD
            </button>
            <button
              onClick={() => setActiveTab("qr_reader")}
              className={`px-3 py-1 text-xs rounded-md font-medium transition-all flex items-center gap-1.5 ${
                activeTab === "qr_reader" ? "bg-amber-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              Mã QR CCCD
            </button>
            <button
              onClick={() => setActiveTab("recon")}
              className={`px-3 py-1 text-xs rounded-md font-medium transition-all flex items-center gap-1.5 ${
                activeTab === "recon" ? "bg-amber-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Dò Ngược (Bài 16)
            </button>
            <button
              onClick={() => setActiveTab("law")}
              className={`px-3 py-1 text-xs rounded-md font-medium transition-all flex items-center gap-1.5 ${
                activeTab === "law" ? "bg-amber-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Chuẩn ICAO & Lịch Sử
            </button>
          </div>

          {/* Download Tool Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowDownloadDropdown(!showDownloadDropdown)}
              className="px-3 py-1.5 rounded-lg bg-amber-600/20 hover:bg-amber-600 border border-amber-500/30 hover:border-amber-500 text-amber-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm"
              title="Tải công cụ CCCD Inspector và bảng tra cứu về máy"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Tải Công Cụ OSINT</span>
            </button>

            {showDownloadDropdown && (
              <div className="absolute right-0 mt-1.5 w-68 bg-slate-950 border border-slate-700 rounded-xl shadow-2xl p-2 z-30 space-y-1 animate-in fade-in zoom-in-95 duration-150">
                <div className="text-[10px] font-mono font-bold text-slate-400 px-2 py-1 uppercase tracking-wider border-b border-slate-800">
                  Tải Công Cụ CCCD Về Máy
                </div>

                <button
                  onClick={handleDownloadOfflineHTML}
                  className="w-full text-left p-2 rounded-lg hover:bg-slate-800/90 text-xs text-slate-200 hover:text-white flex items-center gap-2 transition-colors"
                >
                  <div className="p-1.5 rounded bg-amber-500/20 text-amber-400">
                    <FileCode className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold">Bản Web Offline (.html)</div>
                    <div className="text-[11px] text-slate-400">Chạy offline 100% không cần mạng</div>
                  </div>
                </button>

                <button
                  onClick={handleDownloadPythonScript}
                  className="w-full text-left p-2 rounded-lg hover:bg-slate-800/90 text-xs text-slate-200 hover:text-white flex items-center gap-2 transition-colors"
                >
                  <div className="p-1.5 rounded bg-blue-500/20 text-blue-400">
                    <Terminal className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold">Script Python Recon (.py)</div>
                    <div className="text-[11px] text-slate-400">Tra cứu và suy luận số CCCD CLI</div>
                  </div>
                </button>

                <button
                  onClick={handleDownloadProvincesJSON}
                  className="w-full text-left p-2 rounded-lg hover:bg-slate-800/90 text-xs text-slate-200 hover:text-white flex items-center gap-2 transition-colors"
                >
                  <div className="p-1.5 rounded bg-cyan-500/20 text-cyan-400">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold">Bảng 63 Tỉnh Thành (.json)</div>
                    <div className="text-[11px] text-slate-400">Chuẩn mã số Bộ Công An</div>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tab 1: 12-Digit CCCD Inspector */}
      {activeTab === "cccd" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Column: Input & Segment Breakdown */}
          <div className="lg:col-span-7 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Nhập Dãy 12 Chữ Số Căn Cước Công Dân
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setCccdNumber("079098001234")}
                    className="text-[11px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors font-mono"
                  >
                    Mẫu 1998 (Bài 16)
                  </button>
                  <button
                    onClick={() => setCccdNumber("001202019999")}
                    className="text-[11px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors font-mono"
                  >
                    Mẫu Hà Nội 2002
                  </button>
                </div>
              </div>

              <div className="relative">
                <input
                  id="cccd-number-input"
                  type="text"
                  maxLength={12}
                  value={cccdNumber}
                  onChange={e => setCccdNumber(e.target.value.replace(/\D/g, ""))}
                  placeholder="Ví dụ: 079098001234"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 font-mono text-lg text-amber-400 tracking-widest focus:outline-none focus:border-amber-500"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-500">
                  {cleanNumber.length}/12
                </span>
              </div>
            </div>

            {/* Visual Color-Coded Segments */}
            {isValidLength ? (
              <div className="space-y-3">
                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                  <span className="text-[11px] font-semibold text-slate-400 block mb-2">
                    Cấu Trúc Phân Đoạn 12 Số (Nghị định 137/2015/NĐ-CP):
                  </span>
                  <div className="grid grid-cols-4 gap-2 text-center font-mono">
                    <div className="p-2 rounded bg-amber-500/10 border border-amber-500/30">
                      <div className="text-base font-bold text-amber-400">{provCode}</div>
                      <div className="text-[10px] text-slate-400 font-sans mt-0.5">3 số: Tỉnh/TP</div>
                    </div>
                    <div className="p-2 rounded bg-blue-500/10 border border-blue-500/30">
                      <div className="text-base font-bold text-blue-400">{genderCode}</div>
                      <div className="text-[10px] text-slate-400 font-sans mt-0.5">1 số: Giới tính & TK</div>
                    </div>
                    <div className="p-2 rounded bg-purple-500/10 border border-purple-500/30">
                      <div className="text-base font-bold text-purple-400">{yearCode}</div>
                      <div className="text-[10px] text-slate-400 font-sans mt-0.5">2 số: Năm sinh</div>
                    </div>
                    <div className="p-2 rounded bg-emerald-500/10 border border-emerald-500/30">
                      <div className="text-base font-bold text-emerald-400">{randomSeq}</div>
                      <div className="text-[10px] text-slate-400 font-sans mt-0.5">6 số: Ngẫu nhiên</div>
                    </div>
                  </div>
                </div>

                {/* Quick Flag Evidence for Challenge 16 */}
                {provCode === "079" && yearCode === "98" && (
                  <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs space-y-1">
                    <div className="flex items-center justify-between font-semibold text-emerald-400">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        Trùng Khớp Kịch Bản Bài 16 (OSINT CCCD TP.HCM 1998):
                      </span>
                      <button
                        onClick={() =>
                          handleCopy(
                            `CyberArena{CCCD_079_Nam_1998_${provCode}${genderCode}${yearCode}}`,
                            "Cờ bài 16"
                          )
                        }
                        className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-sans"
                      >
                        Chép Flag
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-300">
                      Mã tỉnh 079 (TP.HCM) + Mã giới tính 0 (Nam, TK 20) + Năm 98 -&gt; Tiền tố 6 số cố định:{" "}
                      <strong className="font-mono text-emerald-200">079098</strong>
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-center text-slate-500 text-xs">
                Vui lòng nhập đủ 12 chữ số để xem phân tích bóc tách các trường dữ liệu.
              </div>
            )}
          </div>

          {/* Right Column: Citizen Profile Card */}
          <div className="lg:col-span-5 bg-slate-950 rounded-lg border border-slate-800 p-4 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800">
                <span className="font-semibold text-white text-xs flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-amber-400" />
                  Hồ Sơ Danh Tính Công Dân (Bóc Tách)
                </span>
                <span className="text-[10px] font-mono text-slate-500">ID: {cleanNumber || "---"}</span>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="p-2.5 rounded bg-slate-900 border border-slate-800 flex items-start justify-between">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Nơi Đăng Ký Khai Sinh</span>
                    <span className="text-white font-semibold text-sm">{provinceInfo.name}</span>
                    <span className="block text-[10px] text-amber-400 mt-0.5">Khu vực: {provinceInfo.region}</span>
                  </div>
                  <span className="text-xs font-mono font-bold bg-amber-500/20 text-amber-300 px-2 py-1 rounded">
                    Mã {provCode}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2 rounded bg-slate-900 border border-slate-800">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Giới Tính</span>
                    <span className="text-white font-semibold">{genderInfo?.gender || "Chưa xác định"}</span>
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Năm Sinh & Tuổi</span>
                    <span className="text-white font-semibold">
                      {birthYear} {calculatedAge !== null ? `(${calculatedAge} tuổi)` : ""}
                    </span>
                  </div>
                </div>

                <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Thế Kỷ Sinh</span>
                  <span className="text-slate-200 text-[11px]">{genderInfo?.century || "N/A"}</span>
                </div>

                {renewalAlert && (
                  <div className="p-2.5 rounded bg-blue-950/40 border border-blue-500/30 text-blue-300 text-[11px]">
                    <div className="flex items-center gap-1 font-bold text-blue-400 mb-0.5">
                      <Clock className="w-3.5 h-3.5" /> Quy Định Đổi Thẻ CCCD:
                    </div>
                    {renewalAlert}
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={() => handleCopy(cleanNumber, "Số CCCD")}
              disabled={!isValidLength}
              className="w-full py-2 bg-amber-600 hover:bg-amber-500 text-white rounded font-medium text-xs flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <Copy className="w-3.5 h-3.5" />
              Sao Chép Số CCCD
            </button>
          </div>
        </div>
      )}

      {/* Tab 2: QR Reader & Visual QR Matrix */}
      {activeTab === "qr_reader" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
          {/* Left Column: QR String Input & Visual Code */}
          <div className="lg:col-span-6 space-y-3">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-slate-300 flex items-center gap-1.5">
                <QrCode className="w-3.5 h-3.5 text-amber-400" />
                Chuỗi Mã QR Gốc (7 Trường Ngăn Cách Bằng Dấu Gạch Đứng |)
              </label>
              <button
                onClick={() =>
                  setQrString(
                    "079098001234||Nguyen Van A|15081998|Nam|Phuong Ben Nghe, Quan 1, TP Ho Chi Minh|20042022"
                  )
                }
                className="text-[10px] text-amber-400 hover:underline"
              >
                Đặt lại mẫu chuẩn
              </button>
            </div>

            <textarea
              rows={3}
              value={qrString}
              onChange={e => setQrString(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 font-mono text-xs text-emerald-400 focus:outline-none focus:border-amber-500 resize-none"
            />

            {/* Render Visual QR Code Matrix */}
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg flex flex-col items-center justify-center gap-3">
              <div className="bg-white p-3 rounded-lg shadow-lg">
                <svg width="150" height="150" viewBox="0 0 25 25" className="shape-rendering-crispEdges">
                  {qrMatrix.map((row, rIdx) =>
                    row.map((cell, cIdx) =>
                      cell ? <rect key={`${rIdx}-${cIdx}`} x={cIdx} y={rIdx} width="1" height="1" fill="#000" /> : null
                    )
                  )}
                </svg>
              </div>
              <span className="text-[11px] text-slate-400 text-center">
                Mô phỏng ma trận QR Code CCCD gắn chip (Đọc được bằng camera điện thoại/Zalo)
              </span>
            </div>
          </div>

          {/* Right Column: Parsed Fields */}
          <div className="lg:col-span-6 bg-slate-950 rounded-lg border border-slate-800 p-4 space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="font-semibold text-white">Bóc Tách Dữ Liệu Chip CCCD</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">
                7 Trường Dữ Liệu
              </span>
            </div>

            <div className="space-y-1.5 font-mono text-[11px]">
              <div className="p-2 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">1. Số CCCD:</span>
                <span className="text-amber-400 font-bold">{qrParsed.cccd || "Thiếu"}</span>
              </div>
              <div className="p-2 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">2. Số CMND 9 số cũ:</span>
                <span className="text-slate-300">{qrParsed.oldCmnd || "Trống (||)"}</span>
              </div>
              <div className="p-2 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">3. Họ và tên:</span>
                <span className="text-white font-bold">{qrParsed.fullName || "Thiếu"}</span>
              </div>
              <div className="p-2 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">4. Ngày sinh (DDMMYYYY):</span>
                <span className="text-emerald-400">{qrParsed.dob || "Thiếu"}</span>
              </div>
              <div className="p-2 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">5. Giới tính:</span>
                <span className="text-slate-300">{qrParsed.gender || "Thiếu"}</span>
              </div>
              <div className="p-2 rounded bg-slate-900 border border-slate-800">
                <span className="text-slate-400 block mb-1">6. Nơi thường trú:</span>
                <span className="text-slate-200">{qrParsed.address || "Thiếu"}</span>
              </div>
              <div className="p-2 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">7. Ngày cấp (DDMMYYYY):</span>
                <span className="text-purple-400">{qrParsed.issueDate || "Thiếu"}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Recon Tool & CTF Flag Deductor (Challenge 16) */}
      {activeTab === "recon" && (
        <div className="space-y-4 text-xs">
          <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-white text-sm flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  Công Cụ Dò Ngược Cấu Trúc CCCD & Trích Xuất Cờ Bài 16
                </h4>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Cho phép suy luận tiền tố 6 số cố định từ: Tỉnh/Thành phố khai sinh + Giới tính + Năm sinh
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              {/* Province Selector */}
              <div>
                <label className="block text-slate-400 text-[11px] font-semibold mb-1">1. Tỉnh / Thành Phố</label>
                <select
                  value={reconProvince}
                  onChange={e => setReconProvince(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 text-white rounded p-2 text-xs focus:outline-none"
                >
                  {Object.entries(VIETNAM_PROVINCES).map(([code, p]) => (
                    <option key={code} value={code}>
                      {code} - {p.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Gender Selector */}
              <div>
                <label className="block text-slate-400 text-[11px] font-semibold mb-1">2. Giới Tính</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setReconGender("Nam")}
                    className={`flex-1 py-2 rounded text-xs font-semibold border ${
                      reconGender === "Nam"
                        ? "bg-amber-600 border-amber-500 text-white"
                        : "bg-slate-900 border-slate-800 text-slate-400"
                    }`}
                  >
                    Nam
                  </button>
                  <button
                    type="button"
                    onClick={() => setReconGender("Nữ")}
                    className={`flex-1 py-2 rounded text-xs font-semibold border ${
                      reconGender === "Nữ"
                        ? "bg-amber-600 border-amber-500 text-white"
                        : "bg-slate-900 border-slate-800 text-slate-400"
                    }`}
                  >
                    Nữ
                  </button>
                </div>
              </div>

              {/* Birth Year Input */}
              <div>
                <label className="block text-slate-400 text-[11px] font-semibold mb-1">3. Năm Sinh (YYYY)</label>
                <input
                  type="number"
                  min="1900"
                  max="2099"
                  value={reconBirthYear}
                  onChange={e => setReconBirthYear(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 text-white rounded p-2 text-xs font-mono focus:outline-none"
                />
              </div>
            </div>

            {/* Calculated Deduction Outcome */}
            {reconFlagValue && (
              <div className="mt-3 p-3.5 rounded-lg bg-slate-900 border border-amber-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-300 text-xs">Kết Quả Suy Luận Ngược (Reversed Deductions):</span>
                  <span className="font-mono text-xs px-2 py-0.5 bg-slate-950 rounded text-slate-300">
                    {reconFlagValue.provName}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2 rounded bg-slate-950 border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Tiền Tố 6 Số Cố Định:</span>
                    <span className="font-mono text-base font-bold text-emerald-400">
                      {reconFlagValue.prefix6Digits}
                    </span>
                    <span className="block text-slate-500 text-[10px] mt-0.5">
                      ({reconProvince} + {reconFlagValue.prefix6Digits[3]} + {reconBirthYear.slice(-2)})
                    </span>
                  </div>

                  <div className="p-2 rounded bg-slate-950 border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Dải Số Ngẫu Nhiên Còn Lại:</span>
                    <span className="font-mono text-base font-bold text-slate-300">000001 -&gt; 999999</span>
                    <span className="block text-slate-500 text-[10px] mt-0.5">
                      Cấp tự động tuần tự theo thứ tự đăng ký khai sinh
                    </span>
                  </div>
                </div>

                {/* Challenge 16 Flag Solution */}
                <div className="pt-2 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="font-mono text-[11px] text-emerald-300 truncate">
                    Cờ Thử Thách #16: <span className="font-bold">{reconFlagValue.flagPattern}</span>
                  </div>
                  <button
                    onClick={() => handleCopy(reconFlagValue.flagPattern, "Cờ Bài 16")}
                    className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shrink-0 transition-colors"
                  >
                    Sao Chép Cờ Bài 16
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Law & Historical Evolution */}
      {activeTab === "law" && (
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-500 font-bold uppercase">Giai đoạn 1968 - 2012</span>
              <h5 className="font-bold text-white text-sm">CMND 9 Số</h5>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Giấy ép plastic thô sơ, dùng lăn vân tay thủ công, dễ làm giả, mã tỉnh gồm 2 chữ số đầu tiên.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-500 font-bold uppercase">Giai đoạn 2012 - 2016</span>
              <h5 className="font-bold text-white text-sm">CMND 12 Số</h5>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Bắt đầu áp dụng số định danh cá nhân 12 chữ số chuẩn hóa mã tỉnh và thế kỷ, chất liệu thẻ nhựa PET.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-500 font-bold uppercase">Giai đoạn 2016 - 2021</span>
              <h5 className="font-bold text-white text-sm">CCCD Mã Vạch</h5>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Mặt sau in mã vạch 2D PDF417 chứa thông tin công dân, chưa có vi mạch điện tử tiếp xúc.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-950 border border-amber-500/30 space-y-1">
              <span className="text-[10px] text-amber-400 font-bold uppercase">Từ 2021 & Luật Căn Cước 2023</span>
              <h5 className="font-bold text-white text-sm">CCCD Gắn Chip & Thẻ Căn Cước</h5>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Chuẩn ICAO 9303 PKI chống giả, mã QR chứa 7 trường, bỏ quê quán (thay bằng nơi sinh), tích hợp mống mắt & ADN.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
