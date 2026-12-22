import { randomUUID } from "node:crypto";

/**
 * Assignment upload validation.
 *
 * The browser sends a base64 payload and a claimed MIME type. Neither is
 * trusted: the decoded bytes are checked against the allowed signatures, the
 * size is recalculated, and the stored name is generated here. The original
 * name is kept for display only and is stripped of any path components.
 */

export const MAX_ASSIGNMENT_FILE_BYTES = 10 * 1024 * 1024;

const IMAGE_MIME = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);

const TEXT_CODE_MIME = new Set([
  "application/pdf",
  "text/plain",
  "text/x-python",
  "text/javascript",
  "application/javascript",
  "text/html",
  "text/css",
  "application/json",
  "text/xml",
  "application/xml",
  "text/markdown",
  "text/x-java-source",
  "text/x-c",
  "text/x-c++",
  "application/sql",
]);

const ALLOWED_MIME = new Set([
  ...IMAGE_MIME,
  ...TEXT_CODE_MIME,
]);

const EXTENSION_MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  pdf: "application/pdf",
  txt: "text/plain",
  py: "text/x-python",
  js: "text/javascript",
  mjs: "text/javascript",
  cjs: "text/javascript",
  ts: "text/plain",
  tsx: "text/plain",
  jsx: "text/javascript",
  html: "text/html",
  htm: "text/html",
  css: "text/css",
  json: "application/json",
  xml: "text/xml",
  md: "text/markdown",
  java: "text/x-java-source",
  c: "text/x-c",
  h: "text/x-c",
  cpp: "text/x-c++",
  cc: "text/x-c++",
  hpp: "text/x-c++",
  cs: "text/plain",
  sql: "application/sql",
  sh: "text/plain",
  yml: "text/plain",
  yaml: "text/plain",
};

const MIME_ALIASES: Record<string, string> = {
  "image/jpg": "image/jpeg",
  "text/csv": "text/plain",
  "application/x-python-code": "text/x-python",
  "application/x-python": "text/x-python",
  "text/x-python3": "text/x-python",
  "application/x-javascript": "text/javascript",
  "application/x-typescript": "text/plain",
  "application/octet-stream": "",
  "": "",
};

export type ValidatedAssignmentFile = {
  originalName: string;
  mimeType: string;
  size: number;
  dataBase64: string;
  storageKey: string;
};

function normalizeMime(value: string): string {
  const lower = value.trim().toLowerCase();
  return lower in MIME_ALIASES ? MIME_ALIASES[lower] : lower;
}

function safeDisplayName(value: string): string {
  const base = value.split(/[\\/]/).pop() ?? "attachment";
  const cleaned = base.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  return (cleaned || "attachment").slice(0, 255);
}

function extensionOf(name: string): string {
  const index = name.lastIndexOf(".");
  return index >= 0 ? name.slice(index + 1).toLowerCase() : "";
}

function detectMime(bytes: Buffer): string | null {
  if (
    bytes.length >= 8 &&
    bytes
      .subarray(0, 8)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return "image/png";
  }
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 12 &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }
  if (
    bytes.length >= 6 &&
    (bytes.toString("ascii", 0, 6) === "GIF87a" ||
      bytes.toString("ascii", 0, 6) === "GIF89a")
  ) {
    return "image/gif";
  }
  if (bytes.length >= 5 && bytes.toString("ascii", 0, 5) === "%PDF-") {
    return "application/pdf";
  }
  return null;
}

export class AssignmentFileError extends Error {}

export function validateAssignmentFile(input: {
  name: string;
  mimeType: string;
  dataBase64: string;
}): ValidatedAssignmentFile {
  const originalName = safeDisplayName(input.name);
  const ext = extensionOf(originalName);
  const inferred = EXTENSION_MIME[ext] ?? "";
  let mimeType = normalizeMime(input.mimeType);
  if (!mimeType) mimeType = inferred;
  if (
    !mimeType ||
    !ALLOWED_MIME.has(mimeType) ||
    (ext && !EXTENSION_MIME[ext])
  ) {
    throw new AssignmentFileError(
      "نوع الملف غير مسموح. المسموح: صور، PDF، أو ملفات كود.",
    );
  }
  if (EXTENSION_MIME[ext] && EXTENSION_MIME[ext] !== mimeType) {
    // Allow code/text extensions to use another accepted text/code MIME
    // (e.g. .ts served as text/plain) as long as both are text/code.
    const bothTextCode =
      TEXT_CODE_MIME.has(mimeType) &&
      TEXT_CODE_MIME.has(EXTENSION_MIME[ext]) &&
      mimeType !== "application/pdf" &&
      EXTENSION_MIME[ext] !== "application/pdf";
    if (!bothTextCode) {
      throw new AssignmentFileError(
        "نوع الملف غير مسموح. المسموح: صور، PDF، أو ملفات كود.",
      );
    }
  }
  const compact = input.dataBase64.replace(/\s+/g, "");
  if (!compact || !/^[A-Za-z0-9+/]+={0,2}$/.test(compact)) {
    throw new AssignmentFileError("تعذر قراءة الملف.");
  }
  const bytes = Buffer.from(compact, "base64");
  if (bytes.length === 0) {
    throw new AssignmentFileError("الملف فارغ.");
  }
  if (bytes.length > MAX_ASSIGNMENT_FILE_BYTES) {
    throw new AssignmentFileError("حجم الملف أكبر من 10MB.");
  }

  const detected = detectMime(bytes);
  const compatible =
    detected === null
      ? TEXT_CODE_MIME.has(mimeType) &&
        mimeType !== "application/pdf" &&
        !bytes.includes(0)
      : detected === mimeType;
  if (!compatible) {
    throw new AssignmentFileError("محتوى الملف لا يطابق نوعه.");
  }

  return {
    originalName,
    mimeType,
    size: bytes.length,
    // Canonical base64, so the stored value is exactly what was validated.
    dataBase64: bytes.toString("base64"),
    storageKey: randomUUID(),
  };
}
