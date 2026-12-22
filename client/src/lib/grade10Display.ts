/**
 * Student-facing display helpers for Grade10 content.
 *
 * The booklet source occasionally mentions internal companion notes
 * («ملزمة صفاء», «ملزمة الزميل», «ملزمة ص...»). Those are production references,
 * not lesson content, so they are removed only while rendering. The stored
 * lesson/question data stays untouched. Legitimate uses of the word «ملزمة»
 * (for example «ملزمة قانونيًا») are preserved.
 */

const SOURCE_REPLACEMENTS: Array<[RegExp, string]> = [
  [
    /طريقة مباشرة وردت في (?:ال)?ملزمة\s+الزميل\s*[:：]\s*/gu,
    "طريقة مباشرة: ",
  ],
  [/تشبيه (?:ال)?ملزمة\s+الزميل\s*[:：]\s*/gu, "تشبيه: "],
  [/تمييز (?:ال)?ملزمة\s+الزميل\s+بينهما/gu, "التمييز بينهما"],
];

const INTERNAL_SOURCE_PATTERNS: RegExp[] = [
  /(?:ال)?ملزمة\s+صفاء(?:\s+ص\s*[0-9٠-٩]+(?:\s*[-–]\s*[0-9٠-٩]+)?)?(?:\s*[:：]\s*)?/gu,
  /(?:ال)?ملزمة\s+الزميل(?:\s+ص\s*[0-9٠-٩]+(?:\s*[-–]\s*[0-9٠-٩]+)?)?(?:\s*[:：]\s*)?/gu,
  /(?:ال)?ملزمة\s+ص(?:\s*[0-9٠-٩]+(?:\s*[-–]\s*[0-9٠-٩]+)?|\.{2,}|…|[^\s،.:؛)）]*)(?:\s+ص\s*[0-9٠-٩]+(?:\s*[-–]\s*[0-9٠-٩]+)?)?(?:\s*[:：]\s*)?/gu,
  // Week headings sometimes include internal PDF page ranges.
  /\s*[\(（]\s*صفحات\s*PDF[^)）]*[\)）]/giu,
  /\s*صفحات\s*PDF(?:\s*[0-9٠-٩]+(?:\s*[-–—]\s*[0-9٠-٩]+)?)?/giu,
  // Remaining internal source phrases: «من الملزمة»، «الملزمة النهائية»،
  // «في الملزمة» and any residual «الملزمة» mention.
  /\s*من\s+الملزمة(?:\s+النهائية)?/gu,
  /\s*في\s+الملزمة/gu,
  /الملزمة(?:\s+النهائية)?/gu,
];

function cleanupRemovedSourceRefs(text: string): string {
  return text
    .replace(/\(\s*\)/g, "")
    .replace(/（\s*）/g, "")
    .replace(/\[\s*\]/g, "")
    .replace(/[ \t]+([:،؛.])/g, "$1")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/ +$/gm, "")
    .trim();
}

export function sanitizeGrade10DisplayText(text: string): string {
  if (!text) return text;
  let result = text;
  let changed = false;

  for (const [pattern, replacement] of SOURCE_REPLACEMENTS) {
    const next = result.replace(pattern, replacement);
    if (next !== result) {
      result = next;
      changed = true;
    }
  }
  for (const pattern of INTERNAL_SOURCE_PATTERNS) {
    const next = result.replace(pattern, "");
    if (next !== result) {
      result = next;
      changed = true;
    }
  }
  return changed ? cleanupRemovedSourceRefs(result) : text;
}

export type Grade10EmbeddedTable = {
  prefix: string;
  headers: string[];
  rows: string[][];
  suffix: string;
};

const TABLE_SEPARATOR_CELL = /^:?-{3,}:?$/;

/**
 * Some booklet examples embed a Markdown table in one note/paragraph line.
 * The Grade10 note "كلمة Hello" is one such block. Parse it for rendering as
 * the same responsive table/card component used by regular lesson tables,
 * without editing the stored text.
 */
export function splitGrade10EmbeddedTable(
  text: string,
): Grade10EmbeddedTable | null {
  const firstPipe = text.indexOf("|");
  const lastPipe = text.lastIndexOf("|");
  if (firstPipe < 0 || lastPipe <= firstPipe) return null;

  const tableChunk = text.slice(firstPipe, lastPipe + 1);
  const cells = tableChunk
    .split("|")
    .slice(1, -1)
    .map(cell => cell.trim());

  const sepStart = cells.findIndex(cell => TABLE_SEPARATOR_CELL.test(cell));
  if (sepStart < 0) return null;
  let colCount = 0;
  while (
    sepStart + colCount < cells.length &&
    TABLE_SEPARATOR_CELL.test(cells[sepStart + colCount]!)
  ) {
    colCount += 1;
  }
  if (colCount === 0) return null;

  let headerEnd = sepStart;
  if (headerEnd > 0 && cells[headerEnd - 1] === "") headerEnd -= 1;
  const headerStart = headerEnd - colCount;
  if (headerStart < 0) return null;
  const headers = cells.slice(headerStart, headerEnd);
  if (headers.length !== colCount || headers.some(header => !header)) {
    return null;
  }

  const rows: string[][] = [];
  let index = sepStart + colCount;
  while (index < cells.length) {
    if (cells[index] === "") {
      index += 1;
      continue;
    }
    if (index + colCount > cells.length) return null;
    rows.push(cells.slice(index, index + colCount));
    index += colCount;
  }
  if (rows.length === 0) return null;

  return {
    prefix: text.slice(0, firstPipe).trimEnd(),
    headers,
    rows,
    suffix: text.slice(lastPipe + 1).trimStart(),
  };
}

export type Grade10DisplaySegment =
  | { kind: "text"; text: string }
  | { kind: "table"; headers: string[]; rows: string[][] };

const MARKDOWN_SEPARATOR_ROW =
  /\|\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|/g;

function parseMarkdownTableAt(
  text: string,
  cursor: number,
  separatorMatch: RegExpExecArray,
): {
  start: number;
  end: number;
  headers: string[];
  rows: string[][];
} | null {
  const sepStart = separatorMatch.index;
  const sepEnd = sepStart + separatorMatch[0].length;
  const separatorCells = separatorMatch[0].split("|").slice(1, -1);
  const colCount = separatorCells.length;
  if (colCount < 2) return null;

  let headerEnd = sepStart;
  while (headerEnd > cursor && /\s/.test(text[headerEnd - 1]!)) {
    headerEnd -= 1;
  }
  if (headerEnd <= cursor || text[headerEnd - 1] !== "|") return null;

  let pos = headerEnd - 1;
  for (let i = 0; i < colCount; i += 1) {
    const prev = text.lastIndexOf("|", pos - 1);
    if (prev < cursor) return null;
    pos = prev;
  }
  const headerStart = pos;
  const headerRaw = text.slice(headerStart, headerEnd);
  const headerCells = headerRaw
    .split("|")
    .slice(1, -1)
    .map(cell => cell.trim());
  if (
    headerCells.length !== colCount ||
    headerCells.some(cell => cell.length === 0)
  ) {
    return null;
  }

  const rows: string[][] = [];
  let idx = sepEnd;
  while (idx < text.length) {
    let ws = idx;
    while (ws < text.length && /\s/.test(text[ws]!)) ws += 1;
    if (ws >= text.length || text[ws] !== "|") break;
    let pipePos = ws;
    let ok = true;
    for (let i = 0; i < colCount; i += 1) {
      const next = text.indexOf("|", pipePos + 1);
      if (next < 0) {
        ok = false;
        break;
      }
      pipePos = next;
    }
    if (!ok) break;
    const rowRaw = text.slice(ws, pipePos + 1);
    const cells = rowRaw
      .split("|")
      .slice(1, -1)
      .map(cell => cell.trim());
    if (cells.length !== colCount) break;
    rows.push(cells);
    idx = pipePos + 1;
  }
  if (rows.length === 0) return null;
  return { start: headerStart, end: idx, headers: headerCells, rows };
}

function parseMarkdownTables(text: string): Grade10DisplaySegment[] {
  const segments: Grade10DisplaySegment[] = [];
  let cursor = 0;
  const matcher = new RegExp(MARKDOWN_SEPARATOR_ROW.source, "g");
  let match: RegExpExecArray | null;
  while ((match = matcher.exec(text)) !== null) {
    const sepEnd = match.index + match[0].length;
    const table = parseMarkdownTableAt(text, cursor, match);
    if (!table) {
      matcher.lastIndex = Math.max(matcher.lastIndex, sepEnd);
      continue;
    }
    if (table.start > cursor) {
      const before = text.slice(cursor, table.start).trim();
      if (before) segments.push({ kind: "text", text: before });
    }
    segments.push({ kind: "table", headers: table.headers, rows: table.rows });
    cursor = table.end;
    matcher.lastIndex = Math.max(matcher.lastIndex, cursor);
  }
  const rest = text.slice(cursor).trim();
  if (rest) segments.push({ kind: "text", text: rest });
  return segments;
}

function splitPlainPipeCells(line: string): string[] {
  let trimmed = line.trim();
  if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
  if (trimmed.endsWith("|")) trimmed = trimmed.slice(0, -1);
  return trimmed.split("|").map(cell => cell.trim());
}

/**
 * Some source truth tables are stored as pipe rows separated by newlines
 * (without a Markdown separator line), optionally followed by a prose line.
 * Detect those runs and render them as real responsive tables too.
 */
function parsePlainPipeTables(text: string): Grade10DisplaySegment[] {
  if (!text.includes("|")) {
    const clean = text.trim();
    return clean ? [{ kind: "text", text: clean }] : [];
  }
  const lines = text.split(/\r?\n/);
  const segments: Grade10DisplaySegment[] = [];
  const prose: string[] = [];
  const flushProse = () => {
    const clean = prose.join("\n").trim();
    if (clean) segments.push({ kind: "text", text: clean });
    prose.length = 0;
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    if (!line.includes("|")) {
      prose.push(line);
      i += 1;
      continue;
    }
    const cellsRun: string[][] = [];
    let j = i;
    while (j < lines.length) {
      const candidate = lines[j]!;
      if (!candidate.trim() || !candidate.includes("|")) break;
      const cells = splitPlainPipeCells(candidate);
      if (cells.length < 2) break;
      cellsRun.push(cells);
      j += 1;
    }
    const colCount = cellsRun[0]?.length ?? 0;
    const validRun =
      cellsRun.length >= 2 &&
      colCount >= 2 &&
      cellsRun.every(cells => cells.length === colCount) &&
      cellsRun[0]!.some(cell => cell.length > 0) &&
      cellsRun
        .slice(1)
        .some(row => row.some(cell => /^[0-9]+$/.test(cell)));
    if (validRun) {
      flushProse();
      segments.push({
        kind: "table",
        headers: cellsRun[0]!,
        rows: cellsRun.slice(1),
      });
      i = j;
      continue;
    }
    const next = Math.max(j, i + 1);
    prose.push(...lines.slice(i, next));
    i = next;
  }
  flushProse();
  return segments;
}

/**
 * General Grade10 display parser: extracts Markdown tables (with |---|)
 * and plain pipe truth tables from any question/option/explanation text while
 * leaving every value and answer untouched.
 */
export function parseGrade10DisplaySegments(
  text: string,
): Grade10DisplaySegment[] {
  if (!text) return [];
  const result: Grade10DisplaySegment[] = [];
  for (const segment of parseMarkdownTables(text)) {
    if (segment.kind === "text") {
      result.push(...parsePlainPipeTables(segment.text));
    } else {
      result.push(segment);
    }
  }
  return result;
}
