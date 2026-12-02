import { jsPDF } from "jspdf";
import { ActivityItem } from "../types/activity";
import { Challenge } from "../types/cyber";

export interface ReportOperatorInfo {
  fullName?: string;
  username?: string;
  role?: string;
  unit?: string;
  points?: number;
}

export interface ToolUsageStat {
  toolName: string;
  count: number;
  lastUsedAt: number;
  sampleBadges: string[];
  recentDescriptions: string[];
}

export interface TacticalReportOptions {
  includeChallenges?: boolean;
  includeTools?: boolean;
  includeTimeline?: boolean;
}

export interface TacticalReportData {
  generatedAt: number;
  operator: {
    fullName: string;
    username: string;
    role: string;
    unit: string;
    points: number;
  };
  solvedChallenges: Array<Challenge & { solvedAt?: number }>;
  totalChallengesCount: number;
  completionRate: number;
  totalSolvedPoints: number;
  toolsUsed: ToolUsageStat[];
  activities: ActivityItem[];
}

const TOOL_TYPE_LABELS: Record<string, string> = {
  use_decoder: "Decoder Studio (Giải mã đa cấp)",
  filter_evtx: "EVTX & Sysmon Hunter",
  inspect_cccd: "OSINT CCCD Inspector",
  run_terminal: "Terminal SIFT & Kali Simulator",
  build_playbook: "Playbook Builder (MITRE IR)",
  simulate_playbook: "Playbook Simulation Engine",
  ai_interaction: "AI Center & Cyber Copilot",
  download_tool: "Trung Tâm Tải Công Cụ Offline"
};

export function resolveToolNameFromActivity(act: ActivityItem): string | null {
  if (act.metadata?.toolName && act.metadata.toolName.trim()) {
    return act.metadata.toolName.trim();
  }
  if (TOOL_TYPE_LABELS[act.type]) {
    return TOOL_TYPE_LABELS[act.type];
  }
  if (act.category === "tool" || act.category === "ai") {
    return act.title || "Công cụ Tác chiến SOC";
  }
  return null;
}

export function buildTacticalReportData(params: {
  activities: ActivityItem[];
  allChallenges: Challenge[];
  solvedIds: number[];
  solveTimestamps?: Record<number, number>;
  operator?: ReportOperatorInfo;
}): TacticalReportData {
  const { activities, allChallenges, solvedIds, solveTimestamps = {}, operator } = params;

  const solvedSet = new Set(solvedIds);
  const solvedChallenges = allChallenges
    .filter((c) => solvedSet.has(c.id))
    .map((c) => ({
      ...c,
      solvedAt: solveTimestamps[c.id]
    }))
    .sort((a, b) => (b.solvedAt || 0) - (a.solvedAt || 0) || a.id - b.id);

  const totalSolvedPoints = solvedChallenges.reduce((sum, c) => sum + (c.points || 0), 0);
  const totalChallengesCount = allChallenges.length || 1;
  const completionRate = Math.round((solvedChallenges.length / totalChallengesCount) * 100);

  // Aggregate tools used from activity stream
  const toolsMap = new Map<string, ToolUsageStat>();
  for (const act of activities) {
    const resolvedName = resolveToolNameFromActivity(act);
    if (!resolvedName) continue;

    const existing = toolsMap.get(resolvedName);
    if (!existing) {
      toolsMap.set(resolvedName, {
        toolName: resolvedName,
        count: 1,
        lastUsedAt: act.timestamp,
        sampleBadges: act.metadata?.badge ? [act.metadata.badge] : [],
        recentDescriptions: act.description ? [act.description] : []
      });
    } else {
      existing.count += 1;
      if (act.timestamp > existing.lastUsedAt) {
        existing.lastUsedAt = act.timestamp;
      }
      if (act.metadata?.badge && !existing.sampleBadges.includes(act.metadata.badge)) {
        existing.sampleBadges.push(act.metadata.badge);
      }
      if (act.description && existing.recentDescriptions.length < 3 && !existing.recentDescriptions.includes(act.description)) {
        existing.recentDescriptions.push(act.description);
      }
    }
  }

  const toolsUsed = Array.from(toolsMap.values()).sort((a, b) => b.count - a.count || b.lastUsedAt - a.lastUsedAt);

  return {
    generatedAt: Date.now(),
    operator: {
      fullName: operator?.fullName || "Chuyên viên SOC CyberLab",
      username: operator?.username || "soc_operator",
      role: operator?.role || "analyst",
      unit: operator?.unit || "Trung tâm Giám sát An toàn Thông tin",
      points: operator?.points ?? totalSolvedPoints
    },
    solvedChallenges,
    totalChallengesCount: allChallenges.length,
    completionRate,
    totalSolvedPoints,
    toolsUsed,
    activities
  };
}

function formatDateTimeVN(ts?: number): string {
  if (!ts) return "Trong phiên trước";
  try {
    return new Date(ts).toLocaleString("vi-VN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return String(ts);
  }
}

function escapeMarkdownCell(val: string): string {
  return String(val || "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
}

export function generateTacticalMarkdownReport(
  data: TacticalReportData,
  options: TacticalReportOptions = { includeChallenges: true, includeTools: true, includeTimeline: true }
): string {
  const includeChallenges = options.includeChallenges ?? true;
  const includeTools = options.includeTools ?? true;
  const includeTimeline = options.includeTimeline ?? true;

  const lines: string[] = [];
  lines.push("# BÁO CÁO TÁC CHIẾN AN TOÀN THÔNG TIN — CYBERLAB AI SOC");
  lines.push("");
  lines.push(`- **Thời gian xuất báo cáo:** ${formatDateTimeVN(data.generatedAt)}`);
  lines.push(`- **Cán bộ thực hiện:** ${data.operator.fullName} (\`${data.operator.username}\`)`);
  lines.push(`- **Vai trò / Đơn vị:** ${data.operator.role.toUpperCase()} — ${data.operator.unit}`);
  lines.push("");
  lines.push("## 1. Tóm Tắt Hiệu Suất Tác Chiến");
  lines.push("");
  lines.push("| Chỉ số tác chiến | Giá trị |");
  lines.push("| --- | --- |");
  lines.push(`| Thử thách đã hoàn thành | **${data.solvedChallenges.length} / ${data.totalChallengesCount}** (${data.completionRate}%) |`);
  lines.push(`| Tổng điểm tích lũy | **${data.totalSolvedPoints.toLocaleString("vi-VN")} PTS** |`);
  lines.push(`| Công cụ SOC đã vận hành | **${data.toolsUsed.length} công cụ** |`);
  lines.push(`| Tổng sự kiện nhật ký | **${data.activities.length} bản ghi** |`);
  lines.push("");

  if (includeChallenges) {
    lines.push("## 2. Danh Sách Thử Thách Đã Hoàn Thành");
    lines.push("");
    if (data.solvedChallenges.length === 0) {
      lines.push("_Chưa có thử thách nào được hoàn thành trong phiên làm việc hiện tại._");
      lines.push("");
    } else {
      lines.push("| #ID | Tên thử thách | Phân hệ | Độ khó | MITRE ATT&CK | Điểm | Thời gian |");
      lines.push("| --- | --- | --- | --- | --- | --- | --- |");
      for (const ch of data.solvedChallenges) {
        const mitre = ch.mitreTechnique ? `${ch.mitreTechnique.id} (${ch.mitreTechnique.tactic})` : "N/A";
        lines.push(
          `| #${ch.id} | ${escapeMarkdownCell(ch.title)} | ${escapeMarkdownCell(ch.category)} | ${escapeMarkdownCell(ch.difficulty)} | ${escapeMarkdownCell(mitre)} | +${ch.points} | ${formatDateTimeVN(ch.solvedAt)} |`
        );
      }
      lines.push("");
    }
  }

  if (includeTools) {
    lines.push("## 3. Thống Kê Công Cụ Tác Chiến Đã Sử Dụng");
    lines.push("");
    if (data.toolsUsed.length === 0) {
      lines.push("_Chưa ghi nhận lượt sử dụng công cụ nào trong nhật ký hoạt động._");
      lines.push("");
    } else {
      lines.push("| Công cụ SOC | Số lượt | Thẻ / Chế độ | Sử dụng gần nhất | Tóm tắt thao tác |");
      lines.push("| --- | --- | --- | --- | --- |");
      for (const tool of data.toolsUsed) {
        const badges = tool.sampleBadges.length > 0 ? tool.sampleBadges.join(", ") : "Standard";
        const summary = tool.recentDescriptions[0] || "Thực thi tác vụ phân tích";
        lines.push(
          `| **${escapeMarkdownCell(tool.toolName)}** | ${tool.count} | ${escapeMarkdownCell(badges)} | ${formatDateTimeVN(tool.lastUsedAt)} | ${escapeMarkdownCell(summary)} |`
        );
      }
      lines.push("");
    }
  }

  if (includeTimeline) {
    lines.push("## 4. Nhật Ký Hoạt Động Chi Tiết (Gần Nhất)");
    lines.push("");
    if (data.activities.length === 0) {
      lines.push("_Không có sự kiện hoạt động nào được ghi nhận._");
      lines.push("");
    } else {
      for (const act of data.activities.slice(0, 25)) {
        const badgeStr = act.metadata?.badge ? ` \`[${act.metadata.badge}]\`` : "";
        lines.push(`- **[${formatDateTimeVN(act.timestamp)}]** ${act.title}${badgeStr} — ${act.description}`);
      }
      lines.push("");
    }
  }

  lines.push("---");
  lines.push("_Báo cáo được kết xuất tự động từ hệ thống CyberLab AI SOC Workbench._");
  return lines.join("\n");
}

export function downloadTacticalMarkdownReport(
  data: TacticalReportData,
  options?: TacticalReportOptions
): string {
  const md = generateTacticalMarkdownReport(data, options);
  const dateStr = new Date(data.generatedAt).toISOString().slice(0, 10);
  const filename = `Bao_Cao_Tac_Chien_CyberLab_${dateStr}.md`;

  const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return filename;
}

/**
 * High-DPI Canvas-to-PDF renderer for guaranteed crisp Vietnamese UTF-8 rendering
 * across multi-page A4 executive PDF exports without window.open popups.
 */
export function downloadTacticalPdfReport(
  data: TacticalReportData,
  options: TacticalReportOptions = { includeChallenges: true, includeTools: true, includeTimeline: true }
): string {
  const includeChallenges = options.includeChallenges ?? true;
  const includeTools = options.includeTools ?? true;
  const includeTimeline = options.includeTimeline ?? true;

  // A4 at ~150 DPI for crisp typography and light file size
  const PAGE_W = 1240;
  const PAGE_H = 1754;
  const MARGIN_X = 64;
  const CONTENT_W = PAGE_W - MARGIN_X * 2;
  const BOTTOM_LIMIT = PAGE_H - 90;

  const pages: HTMLCanvasElement[] = [];

  const createNewPage = () => {
    const canvas = document.createElement("canvas");
    canvas.width = PAGE_W;
    canvas.height = PAGE_H;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);
    pages.push(canvas);
    return { canvas, ctx };
  };

  let { ctx } = createNewPage();
  let y = 56;

  const wrapText = (text: string, maxWidth: number, font: string): string[] => {
    ctx.font = font;
    const words = String(text || "").split(/\s+/);
    const lines: string[] = [];
    let current = "";
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines.length > 0 ? lines : [""];
  };

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > BOTTOM_LIMIT) {
      ({ ctx } = createNewPage());
      y = 64;
    }
  };

  // Top Header Banner
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(MARGIN_X, y, CONTENT_W, 132);
  ctx.fillStyle = "#10b981";
  ctx.fillRect(MARGIN_X, y, 8, 132);

  ctx.fillStyle = "#34d399";
  ctx.font = "bold 18px 'JetBrains Mono', monospace";
  ctx.fillText("CYBERLAB AI · BÁO CÁO TÁC CHIẾN AN TOÀN THÔNG TIN", MARGIN_X + 28, y + 36);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 30px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("TỔNG KẾT NHIỆM VỤ & HOẠT ĐỘNG SOC", MARGIN_X + 28, y + 78);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "16px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(
    `Cán bộ: ${data.operator.fullName} (${data.operator.username})  |  Đơn vị: ${data.operator.unit}  |  Xuất lúc: ${formatDateTimeVN(data.generatedAt)}`,
    MARGIN_X + 28,
    y + 110
  );
  y += 156;

  // 4 KPI Summary Cards
  const kpis = [
    { label: "THỬ THÁCH HOÀN THÀNH", value: `${data.solvedChallenges.length} / ${data.totalChallengesCount}`, sub: `Tiến độ ${data.completionRate}%`, color: "#059669" },
    { label: "TỔNG ĐIỂM TÍCH LŨY", value: `${data.totalSolvedPoints.toLocaleString("vi-VN")}`, sub: "Điểm thưởng CTF", color: "#d97706" },
    { label: "CÔNG CỤ ĐÃ SỬ DỤNG", value: `${data.toolsUsed.length}`, sub: "Công cụ phân tích SOC", color: "#0284c7" },
    { label: "SỰ KIỆN NHẬT KÝ", value: `${data.activities.length}`, sub: "Bản ghi thời gian thực", color: "#7c3aed" }
  ];

  const cardGap = 16;
  const cardW = (CONTENT_W - cardGap * 3) / 4;
  kpis.forEach((k, idx) => {
    const cx = MARGIN_X + idx * (cardW + cardGap);
    ctx.fillStyle = "#f8fafc";
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.5;
    ctx.fillRect(cx, y, cardW, 96);
    ctx.strokeRect(cx, y, cardW, 96);

    ctx.fillStyle = k.color;
    ctx.fillRect(cx, y, cardW, 4);

    ctx.fillStyle = "#475569";
    ctx.font = "bold 12px 'JetBrains Mono', monospace";
    ctx.fillText(k.label, cx + 14, y + 26);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 28px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText(k.value, cx + 14, y + 60);

    ctx.fillStyle = "#64748b";
    ctx.font = "13px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText(k.sub, cx + 14, y + 83);
  });
  y += 124;

  const drawSectionTitle = (title: string, badge: string) => {
    ensureSpace(56);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 22px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText(title, MARGIN_X, y + 22);

    ctx.fillStyle = "#059669";
    ctx.font = "bold 13px 'JetBrains Mono', monospace";
    const titleW = ctx.measureText(title).width;
    ctx.fillText(badge, MARGIN_X + titleW + 14, y + 21);

    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(MARGIN_X, y + 34, CONTENT_W, 2);
    y += 50;
  };

  // Section 1: Completed Challenges
  if (includeChallenges) {
    drawSectionTitle("1. Tóm Tắt Thử Thách Đã Hoàn Thành", `[${data.solvedChallenges.length} BÀI]`);

    if (data.solvedChallenges.length === 0) {
      ensureSpace(40);
      ctx.fillStyle = "#64748b";
      ctx.font = "italic 16px 'Plus Jakarta Sans', system-ui, sans-serif";
      ctx.fillText("Chưa ghi nhận thử thách nào đã hoàn thành.", MARGIN_X, y + 20);
      y += 44;
    } else {
      const colWidths = [70, 390, 175, 190, 95, 192];
      const headers = ["ID", "Tên thử thách", "Phân hệ", "MITRE ATT&CK", "Điểm", "Thời gian"];

      const drawTableHeader = () => {
        ensureSpace(42);
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(MARGIN_X, y, CONTENT_W, 36);
        ctx.fillStyle = "#f8fafc";
        ctx.font = "bold 14px 'Plus Jakarta Sans', system-ui, sans-serif";
        let hx = MARGIN_X + 10;
        headers.forEach((h, i) => {
          ctx.fillText(h, hx, y + 23);
          hx += colWidths[i];
        });
        y += 36;
      };

      drawTableHeader();

      data.solvedChallenges.forEach((ch, idx) => {
        const titleLines = wrapText(ch.title, colWidths[1] - 18, "bold 14px 'Plus Jakarta Sans', system-ui, sans-serif");
        const mitreText = ch.mitreTechnique ? `${ch.mitreTechnique.id}` : "N/A";
        const rowH = Math.max(38, titleLines.length * 20 + 18);

        if (y + rowH > BOTTOM_LIMIT) {
          ({ ctx } = createNewPage());
          y = 64;
          drawTableHeader();
        }

        ctx.fillStyle = idx % 2 === 0 ? "#ffffff" : "#f8fafc";
        ctx.fillRect(MARGIN_X, y, CONTENT_W, rowH);
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 1;
        ctx.strokeRect(MARGIN_X, y, CONTENT_W, rowH);

        let rx = MARGIN_X + 10;
        ctx.fillStyle = "#059669";
        ctx.font = "bold 14px 'JetBrains Mono', monospace";
        ctx.fillText(`#${ch.id}`, rx, y + 23);
        rx += colWidths[0];

        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 14px 'Plus Jakarta Sans', system-ui, sans-serif";
        titleLines.forEach((ln, li) => ctx.fillText(ln, rx, y + 23 + li * 20));
        rx += colWidths[1];

        ctx.fillStyle = "#334155";
        ctx.font = "14px 'Plus Jakarta Sans', system-ui, sans-serif";
        ctx.fillText(ch.category.slice(0, 20), rx, y + 23);
        rx += colWidths[2];

        ctx.fillStyle = "#6d28d9";
        ctx.font = "13px 'JetBrains Mono', monospace";
        ctx.fillText(mitreText.slice(0, 22), rx, y + 23);
        rx += colWidths[3];

        ctx.fillStyle = "#b45309";
        ctx.font = "bold 14px 'JetBrains Mono', monospace";
        ctx.fillText(`+${ch.points}`, rx, y + 23);
        rx += colWidths[4];

        ctx.fillStyle = "#475569";
        ctx.font = "13px 'Plus Jakarta Sans', system-ui, sans-serif";
        ctx.fillText(formatDateTimeVN(ch.solvedAt), rx, y + 23);

        y += rowH;
      });
      y += 26;
    }
  }

  // Section 2: Tools Used
  if (includeTools) {
    drawSectionTitle("2. Công Cụ Tác Chiến SOC Đã Sử Dụng", `[${data.toolsUsed.length} CÔNG CỤ]`);

    if (data.toolsUsed.length === 0) {
      ensureSpace(40);
      ctx.fillStyle = "#64748b";
      ctx.font = "italic 16px 'Plus Jakarta Sans', system-ui, sans-serif";
      ctx.fillText("Chưa có dữ liệu sử dụng công cụ trong nhật ký.", MARGIN_X, y + 20);
      y += 44;
    } else {
      const colWidths = [320, 95, 220, 477];
      const headers = ["Tên công cụ", "Số lượt", "Gần nhất", "Hoạt động tiêu biểu"];

      const drawToolsHeader = () => {
        ensureSpace(42);
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(MARGIN_X, y, CONTENT_W, 36);
        ctx.fillStyle = "#f8fafc";
        ctx.font = "bold 14px 'Plus Jakarta Sans', system-ui, sans-serif";
        let hx = MARGIN_X + 10;
        headers.forEach((h, i) => {
          ctx.fillText(h, hx, y + 23);
          hx += colWidths[i];
        });
        y += 36;
      };

      drawToolsHeader();

      data.toolsUsed.forEach((tool, idx) => {
        const descText = tool.recentDescriptions[0] || "Thực thi phân tích an toàn thông tin";
        const descLines = wrapText(descText, colWidths[3] - 18, "13px 'Plus Jakarta Sans', system-ui, sans-serif").slice(0, 3);
        const nameLines = wrapText(tool.toolName, colWidths[0] - 18, "bold 14px 'Plus Jakarta Sans', system-ui, sans-serif").slice(0, 2);
        const rowH = Math.max(40, Math.max(descLines.length, nameLines.length) * 19 + 18);

        if (y + rowH > BOTTOM_LIMIT) {
          ({ ctx } = createNewPage());
          y = 64;
          drawToolsHeader();
        }

        ctx.fillStyle = idx % 2 === 0 ? "#ffffff" : "#f8fafc";
        ctx.fillRect(MARGIN_X, y, CONTENT_W, rowH);
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 1;
        ctx.strokeRect(MARGIN_X, y, CONTENT_W, rowH);

        let rx = MARGIN_X + 10;
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 14px 'Plus Jakarta Sans', system-ui, sans-serif";
        nameLines.forEach((ln, li) => ctx.fillText(ln, rx, y + 23 + li * 19));
        rx += colWidths[0];

        ctx.fillStyle = "#0284c7";
        ctx.font = "bold 15px 'JetBrains Mono', monospace";
        ctx.fillText(`${tool.count}x`, rx, y + 23);
        rx += colWidths[1];

        ctx.fillStyle = "#475569";
        ctx.font = "13px 'Plus Jakarta Sans', system-ui, sans-serif";
        ctx.fillText(formatDateTimeVN(tool.lastUsedAt), rx, y + 23);
        rx += colWidths[2];

        ctx.fillStyle = "#334155";
        ctx.font = "13px 'Plus Jakarta Sans', system-ui, sans-serif";
        descLines.forEach((ln, li) => ctx.fillText(ln, rx, y + 23 + li * 19));

        y += rowH;
      });
      y += 26;
    }
  }

  // Section 3: Recent Timeline Events
  if (includeTimeline && data.activities.length > 0) {
    drawSectionTitle("3. Nhật Ký Hoạt Động Gần Nhất", `[${Math.min(18, data.activities.length)} MỤC]`);
    data.activities.slice(0, 18).forEach((act) => {
      const descLines = wrapText(
        `${act.title} — ${act.description}`,
        CONTENT_W - 210,
        "14px 'Plus Jakarta Sans', system-ui, sans-serif"
      ).slice(0, 2);
      const itemH = Math.max(36, descLines.length * 20 + 14);
      ensureSpace(itemH + 6);

      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(MARGIN_X, y, CONTENT_W, itemH);
      ctx.fillStyle = "#10b981";
      ctx.fillRect(MARGIN_X, y, 4, itemH);

      ctx.fillStyle = "#475569";
      ctx.font = "13px 'JetBrains Mono', monospace";
      ctx.fillText(formatDateTimeVN(act.timestamp), MARGIN_X + 14, y + 23);

      ctx.fillStyle = "#0f172a";
      ctx.font = "14px 'Plus Jakarta Sans', system-ui, sans-serif";
      descLines.forEach((ln, li) => ctx.fillText(ln, MARGIN_X + 195, y + 23 + li * 20));

      y += itemH + 6;
    });
  }

  // Stamp page numbers in footer
  const totalPages = pages.length;
  pages.forEach((canvas, idx) => {
    const pCtx = canvas.getContext("2d")!;
    pCtx.fillStyle = "#e2e8f0";
    pCtx.fillRect(MARGIN_X, PAGE_H - 64, CONTENT_W, 1);
    pCtx.fillStyle = "#64748b";
    pCtx.font = "13px 'JetBrains Mono', monospace";
    pCtx.fillText("CyberLab AI SOC Workbench · Tài liệu tác chiến lưu hành nội bộ", MARGIN_X, PAGE_H - 36);
    const pageLabel = `Trang ${idx + 1} / ${totalPages}`;
    const labelW = pCtx.measureText(pageLabel).width;
    pCtx.fillText(pageLabel, MARGIN_X + CONTENT_W - labelW, PAGE_H - 36);
  });

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4"
  });

  pages.forEach((canvas, idx) => {
    if (idx > 0) pdf.addPage();
    const imgData = canvas.toDataURL("image/png");
    pdf.addImage(imgData, "PNG", 0, 0, 210, 297, undefined, "FAST");
  });

  const dateStr = new Date(data.generatedAt).toISOString().slice(0, 10);
  const filename = `Bao_Cao_Tac_Chien_CyberLab_${dateStr}.pdf`;
  pdf.save(filename);
  return filename;
}
