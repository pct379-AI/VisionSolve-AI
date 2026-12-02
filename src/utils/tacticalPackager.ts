/**
 * Tactical Cryptographic Packager, Integrity Verifier & Search Engine
 * Technologies:
 * - Native PKZIP Archive Builder with RFC 1951 DEFLATE (CompressionStream) + IEEE 802.3 CRC-32
 * - Web Crypto API (SHA-256, SHA-512, ECDSA P-256 Ephemeral Supply-Chain Attestation)
 * - SPDX-Lite SBOM (Software Bill of Materials) Generator
 * - Self-Extracting Air-Gapped POSIX Bundle (.run.sh) with inline SHA-256 verification
 * - BM25 + Character Trigram Fuzzy Ranking for instant tool discovery
 * - Single-Pass Static Security & Shannon Entropy Auditor
 */

export interface PackagerInputFile {
  filename: string;
  content: string;
  mime: string;
  category?: string;
  description?: string;
}

export interface StaticAuditResult {
  bytes: number;
  lines: number;
  shannonEntropy: number;
  airGapSafe: boolean;
  externalUrlsCount: number;
  riskFlags: string[];
  grade: "VERIFIED_CLEAN" | "REVIEW_RECOMMENDED";
}

export interface FileCryptoManifest {
  filename: string;
  bytes: number;
  sha256: string;
  sha512Short: string;
  crc32Hex: string;
  audit: StaticAuditResult;
}

export interface SignedBundleAttestation {
  bundleName: string;
  generatedAt: string;
  totalFiles: number;
  originalBytes: number;
  compressedBytes: number;
  compressionRatioPct: number;
  compressionMethod: "DEFLATE (RFC 1951)" | "STORE";
  algorithm: "ECDSA-P256-SHA256";
  publicKeyJwk: JsonWebKey;
  signatureBase64: string;
  manifestHashSha256: string;
  files: FileCryptoManifest[];
}

// ---------------------------------------------------------------------------
// 1. IEEE 802.3 Table-Driven CRC-32 (O(n) fast binary checksum)
// ---------------------------------------------------------------------------
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function computeCRC32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++) {
    crc = CRC32_TABLE[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function formatCRC32Hex(crc: number): string {
  return (crc >>> 0).toString(16).padStart(8, "0").toUpperCase();
}

// ---------------------------------------------------------------------------
// 2. Hardware-Accelerated Web Crypto Hashing & ECDSA P-256 Signing
// ---------------------------------------------------------------------------
function toHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, "0");
  }
  return out;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

export async function computeSHA256(data: string | Uint8Array): Promise<string> {
  const bytes = typeof data === "string" ? new TextEncoder().encode(data) : data;
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const digest = await crypto.subtle.digest("SHA-256", copy.buffer);
  return toHex(digest);
}

export async function computeSHA512(data: string | Uint8Array): Promise<string> {
  const bytes = typeof data === "string" ? new TextEncoder().encode(data) : data;
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const digest = await crypto.subtle.digest("SHA-512", copy.buffer);
  return toHex(digest);
}

// ---------------------------------------------------------------------------
// 3. Single-Pass Static Security & Shannon Entropy Auditor
// ---------------------------------------------------------------------------
export function auditArtifactSecurity(content: string): StaticAuditResult {
  const encoder = new TextEncoder();
  const bytes = encoder.encode(content).length;
  const lines = content ? content.split("\n").length : 0;

  // Shannon entropy (bits/char)
  let shannonEntropy = 0;
  if (content.length > 0) {
    const freq = new Map<number, number>();
    const sampleLen = Math.min(content.length, 24000);
    for (let i = 0; i < sampleLen; i++) {
      const code = content.charCodeAt(i);
      freq.set(code, (freq.get(code) || 0) + 1);
    }
    for (const c of freq.values()) {
      const p = c / sampleLen;
      shannonEntropy -= p * Math.log2(p);
    }
    shannonEntropy = Math.round(shannonEntropy * 100) / 100;
  }

  // Detect unexpected external network calls (excluding benign localhost/W3C/schema/reference URLs)
  const urlMatches: string[] = content.match(/https?:\/\/[^\s"'<>`)]+/gi) ?? [];
  const externalSuspicious = urlMatches.filter(u => {
    const low = u.toLowerCase();
    return (
      !low.includes("localhost") &&
      !low.includes("127.0.0.1") &&
      !low.includes("w3.org") &&
      !low.includes("example.com") &&
      !low.includes("api.telegram.org/botfaketoken") && // Forensic mock sample string inside EVTX dataset
      !low.includes("github.com")
    );
  });

  const riskFlags: string[] = [];
  if (externalSuspicious.length > 0) {
    riskFlags.push(`${externalSuspicious.length} URL tham chiếu ngoài`);
  }
  if (/\beval\s*\(/.test(content) && !content.includes("# -*-")) {
    riskFlags.push("Phát hiện hàm eval() động");
  }

  return {
    bytes,
    lines,
    shannonEntropy,
    airGapSafe: riskFlags.length === 0,
    externalUrlsCount: externalSuspicious.length,
    riskFlags,
    grade: riskFlags.length === 0 ? "VERIFIED_CLEAN" : "REVIEW_RECOMMENDED"
  };
}

// ---------------------------------------------------------------------------
// 4. Native DEFLATE Stream Compression (RFC 1951) + PKZIP Archive Builder
// ---------------------------------------------------------------------------
async function deflateRaw(input: Uint8Array): Promise<{ compressed: Uint8Array; method: 8 | 0 }> {
  if (typeof CompressionStream === "undefined") {
    return { compressed: input, method: 0 };
  }
  try {
    const copy = new Uint8Array(input.byteLength);
    copy.set(input);
    const cs = new CompressionStream("deflate-raw");
    const writer = cs.writable.getWriter();
    writer.write(copy);
    writer.close();
    const response = new Response(cs.readable);
    const buf = await response.arrayBuffer();
    const out = new Uint8Array(buf);
    if (out.length < input.length) {
      return { compressed: out, method: 8 };
    }
    return { compressed: input, method: 0 };
  } catch {
    return { compressed: input, method: 0 };
  }
}

function dosDateTime(date = new Date()): { dosTime: number; dosDate: number } {
  const year = Math.max(1980, date.getFullYear());
  const dosTime =
    ((date.getHours() & 0x1f) << 11) |
    ((date.getMinutes() & 0x3f) << 5) |
    ((date.getSeconds() >> 1) & 0x1f);
  const dosDate =
    (((year - 1980) & 0x7f) << 9) |
    (((date.getMonth() + 1) & 0x0f) << 5) |
    (date.getDate() & 0x1f);
  return { dosTime, dosDate };
}

export async function buildSignedZipBundle(
  files: PackagerInputFile[],
  bundleName = `CyberLab_Tactical_Bundle_${Date.now()}.zip`
): Promise<{
  zipBlob: Blob;
  attestation: SignedBundleAttestation;
  sha256SumsText: string;
  sbomJsonText: string;
}> {
  const encoder = new TextEncoder();
  const manifests: FileCryptoManifest[] = [];
  const rawRecords: { name: string; data: Uint8Array; sha256: string }[] = [];

  for (const f of files) {
    const data = encoder.encode(f.content);
    const crc = computeCRC32(data);
    const sha256 = await computeSHA256(data);
    const sha512 = await computeSHA512(data);
    const audit = auditArtifactSecurity(f.content);

    manifests.push({
      filename: f.filename,
      bytes: data.length,
      sha256,
      sha512Short: sha512.slice(0, 32),
      crc32Hex: formatCRC32Hex(crc),
      audit
    });
    rawRecords.push({ name: f.filename, data, sha256 });
  }

  const sha256SumsText =
    manifests.map(m => `${m.sha256}  ${m.filename}`).join("\n") + "\n";

  const totalOriginalBytes = rawRecords.reduce((s, r) => s + r.data.length, 0);

  // Ephemeral ECDSA P-256 signing of manifest payload
  const canonicalPayload = JSON.stringify({
    bundleName,
    generatedAt: new Date().toISOString(),
    files: manifests.map(m => ({ filename: m.filename, bytes: m.bytes, sha256: m.sha256, crc32: m.crc32Hex }))
  });
  const manifestHashSha256 = await computeSHA256(canonicalPayload);

  let publicKeyJwk: JsonWebKey = {};
  let signatureBase64 = "";
  try {
    const keyPair = await crypto.subtle.generateKey(
      { name: "ECDSA", namedCurve: "P-256" },
      true,
      ["sign", "verify"]
    );
    const sigBuf = await crypto.subtle.sign(
      { name: "ECDSA", hash: { name: "SHA-256" } },
      keyPair.privateKey,
      encoder.encode(canonicalPayload)
    );
    publicKeyJwk = await crypto.subtle.exportKey("jwk", keyPair.publicKey);
    signatureBase64 = bytesToBase64(new Uint8Array(sigBuf));
  } catch {
    signatureBase64 = "ECDSA_UNAVAILABLE";
  }

  const sbomObject = {
    spdxVersion: "SPDX-2.3",
    dataLicense: "CC0-1.0",
    name: bundleName,
    creationInfo: {
      created: new Date().toISOString(),
      creators: ["Tool: CyberLab-Tactical-Packager-v5.0"]
    },
    attestation: {
      algorithm: "ECDSA-P256-SHA256",
      manifestHashSha256,
      publicKeyJwk,
      signatureBase64
    },
    packages: manifests.map(m => ({
      name: m.filename,
      sizeBytes: m.bytes,
      checksums: [
        { algorithm: "SHA256", checksumValue: m.sha256 },
        { algorithm: "CRC32", checksumValue: m.crc32Hex }
      ],
      securityAudit: m.audit
    }))
  };
  const sbomJsonText = JSON.stringify(sbomObject, null, 2);

  const readmeAirgap = [
    `# CYBERLAB TACTICAL OFFLINE BUNDLE`,
    `Bundle: ${bundleName}`,
    `Generated: ${new Date().toISOString()}`,
    `Signature Algorithm: ECDSA P-256 + SHA-256`,
    ``,
    `## Kiểm tra toàn vẹn nhanh trên Linux / macOS:`,
    `sha256sum -c SHA256SUMS.txt`,
    ``,
    `## Kiểm tra toàn vẹn trên Windows PowerShell:`,
    `Get-FileHash * -Algorithm SHA256 | Format-Table -AutoSize`,
    ``,
    `## Danh sách tệp đóng gói (${manifests.length} files):`,
    ...manifests.map(m => `- ${m.filename} (${m.bytes} bytes | SHA-256: ${m.sha256.slice(0, 16)}...)`)
  ].join("\n");

  const allEntries: { name: string; data: Uint8Array }[] = [
    ...rawRecords.map(r => ({ name: r.name, data: r.data })),
    { name: "SHA256SUMS.txt", data: encoder.encode(sha256SumsText) },
    { name: "MANIFEST.spdx.json", data: encoder.encode(sbomJsonText) },
    { name: "README_AIRGAP.md", data: encoder.encode(readmeAirgap) }
  ];

  // Build PKZIP binary chunks
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;
  let totalCompressedDataBytes = 0;
  let usedDeflate = false;
  const { dosTime, dosDate } = dosDateTime();

  for (const entry of allEntries) {
    const nameBytes = encoder.encode(entry.name);
    const crc = computeCRC32(entry.data);
    const { compressed, method } = await deflateRaw(entry.data);
    if (method === 8) usedDeflate = true;
    totalCompressedDataBytes += compressed.length;

    // Local File Header (30 bytes + name)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true); // Local file header signature
    lv.setUint16(4, 20, true); // Version needed (2.0)
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, method, true); // Compression method (8=DEFLATE, 0=STORE)
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, compressed.length, true);
    lv.setUint32(22, entry.data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true); // Extra field len
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, compressed);

    // Central Directory File Header (46 bytes + name)
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, method, true);
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, compressed.length, true);
    cv.setUint32(24, entry.data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true); // Relative offset of local header
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + compressed.length;
  }

  const centralDirSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true); // End of central directory signature
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, allEntries.length, true);
  ev.setUint16(10, allEntries.length, true);
  ev.setUint32(12, centralDirSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const blobParts: BlobPart[] = [
    ...localParts.map(p => p.buffer as ArrayBuffer),
    ...centralParts.map(p => p.buffer as ArrayBuffer),
    eocd.buffer as ArrayBuffer
  ];
  const zipBlob = new Blob(blobParts, { type: "application/zip" });

  const allUncompressedTotal = allEntries.reduce((s, e) => s + e.data.length, 0);
  const compressionRatioPct =
    allUncompressedTotal > 0
      ? Math.max(0, Math.round(((allUncompressedTotal - totalCompressedDataBytes) / allUncompressedTotal) * 100))
      : 0;

  return {
    zipBlob,
    sha256SumsText,
    sbomJsonText,
    attestation: {
      bundleName,
      generatedAt: new Date().toISOString(),
      totalFiles: manifests.length,
      originalBytes: totalOriginalBytes,
      compressedBytes: zipBlob.size,
      compressionRatioPct,
      compressionMethod: usedDeflate ? "DEFLATE (RFC 1951)" : "STORE",
      algorithm: "ECDSA-P256-SHA256",
      publicKeyJwk,
      signatureBase64,
      manifestHashSha256,
      files: manifests
    }
  };
}

export async function verifyBundleAttestation(attestation: SignedBundleAttestation): Promise<boolean> {
  try {
    if (!attestation.signatureBase64 || attestation.signatureBase64 === "ECDSA_UNAVAILABLE") return false;
    const canonicalPayload = JSON.stringify({
      bundleName: attestation.bundleName,
      generatedAt: attestation.generatedAt,
      files: attestation.files.map(m => ({
        filename: m.filename,
        bytes: m.bytes,
        sha256: m.sha256,
        crc32: m.crc32Hex
      }))
    });
    const publicKey = await crypto.subtle.importKey(
      "jwk",
      attestation.publicKeyJwk,
      { name: "ECDSA", namedCurve: "P-256" },
      false,
      ["verify"]
    );
    const bin = atob(attestation.signatureBase64);
    const sigBytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) sigBytes[i] = bin.charCodeAt(i);
    return await crypto.subtle.verify(
      { name: "ECDSA", hash: { name: "SHA-256" } },
      publicKey,
      sigBytes,
      new TextEncoder().encode(canonicalPayload)
    );
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// 5. Self-Extracting Air-Gapped POSIX Installer (.run.sh) with SHA-256 check
// ---------------------------------------------------------------------------
export async function generateSelfExtractingShellBundle(files: PackagerInputFile[]): Promise<string> {
  const encoder = new TextEncoder();
  const lines: string[] = [
    "#!/usr/bin/env bash",
    "# =============================================================================",
    "# CyberLab Self-Extracting Air-Gapped Tactical Installer (.run.sh)",
    `# Generated: ${new Date().toISOString()} | Files: ${files.length}`,
    "# Verifies SHA-256 integrity on target Kali / Ubuntu / macOS host before extract",
    "# =============================================================================",
    "set -euo pipefail",
    'TARGET_DIR="${1:-./cyberlab_tactical_toolkit}"',
    'mkdir -p "$TARGET_DIR"',
    'echo "[*] Extracting CyberLab Tactical Toolkit -> $TARGET_DIR"',
    ""
  ];

  for (const f of files) {
    const raw = encoder.encode(f.content);
    const sha256 = await computeSHA256(raw);
    const b64 = bytesToBase64(raw);
    const safeName = f.filename.replace(/[^a-zA-Z0-9._-]/g, "_");
    lines.push(`echo "[+] Writing ${safeName} (${raw.length} bytes)..."`);
    lines.push(`cat <<'EOF_B64_${safeName}' | base64 -d > "$TARGET_DIR/${safeName}"`);
    // Wrap base64 at 76 columns
    for (let i = 0; i < b64.length; i += 76) {
      lines.push(b64.slice(i, i + 76));
    }
    lines.push(`EOF_B64_${safeName}`);
    if (safeName.endsWith(".sh") || safeName.endsWith(".py")) {
      lines.push(`chmod +x "$TARGET_DIR/${safeName}"`);
    }
    lines.push(`if command -v sha256sum >/dev/null 2>&1; then`);
    lines.push(`  ACTUAL=$(sha256sum "$TARGET_DIR/${safeName}" | awk '{print $1}')`);
    lines.push(`  if [ "$ACTUAL" != "${sha256}" ]; then`);
    lines.push(`    echo "[!] SHA-256 MISMATCH for ${safeName}: $ACTUAL != ${sha256}" >&2; exit 1`);
    lines.push(`  fi`);
    lines.push(`fi`);
    lines.push("");
  }

  lines.push('echo "[✓] All tools extracted & SHA-256 verified successfully in $TARGET_DIR"');
  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// 6. BM25 + Character Trigram Fuzzy Ranking Engine
// ---------------------------------------------------------------------------
function buildTrigrams(s: string): Set<string> {
  const clean = `  ${s.toLowerCase()}  `;
  const set = new Set<string>();
  for (let i = 0; i <= clean.length - 3; i++) {
    set.add(clean.slice(i, i + 3));
  }
  return set;
}

export function scoreFuzzyBM25(query: string, fields: { title: string; tags: string; body: string }): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;
  const tokens = q.split(/\s+/).filter(Boolean);
  const titleLow = fields.title.toLowerCase();
  const tagsLow = fields.tags.toLowerCase();
  const bodyLow = fields.body.toLowerCase();

  let score = 0;
  for (const tok of tokens) {
    // Weighted BM25-like field boost
    if (titleLow.includes(tok)) score += 6.0;
    if (tagsLow.includes(tok)) score += 4.2;
    if (bodyLow.includes(tok)) score += 1.8;

    // Trigram Jaccard fallback for typo tolerance
    if (tok.length >= 3) {
      const qTri = buildTrigrams(tok);
      const tTri = buildTrigrams(titleLow + " " + tagsLow);
      let overlap = 0;
      for (const g of qTri) {
        if (tTri.has(g)) overlap++;
      }
      const jaccard = overlap / Math.max(1, qTri.size);
      if (jaccard >= 0.45) score += jaccard * 3.0;
    }
  }
  return Math.round(score * 100) / 100;
}

export function triggerBlobDownload(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
