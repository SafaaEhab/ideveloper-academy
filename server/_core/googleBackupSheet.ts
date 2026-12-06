/**
 * Live Google Sheets copy of the academy database.
 *
 * `excelBackup.ts` already reads every table after each successful admin write.
 * This module receives that same data and mirrors it into one spreadsheet: a
 * "Backup info" tab plus one tab per table. Each sync overwrites the tabs, so
 * the sheet matches the database a few seconds after a change. The database
 * stays the source of truth; nothing is read back from the sheet.
 *
 * It uses the service account the registration sync already has. The only new
 * setting is GOOGLE_SHEETS_BACKUP_SPREADSHEET_ID, and that spreadsheet must be
 * shared with the service account as an editor.
 */
import { createHash } from "node:crypto";
import {
  GoogleSheetsError,
  serviceAccountFromEnv,
  sheetsRequest,
  type ServiceAccount,
} from "../googleSheets";

export type BackupSheetTable = {
  name: string;
  columns: string[];
  rows: unknown[][];
};

export type GoogleBackupSheetStatus = {
  configured: boolean;
  missing: string[];
  spreadsheetUrl: string | null;
  lastSyncedAt: string | null;
  lastAttemptAt: string | null;
  lastError: string | null;
  lastTables: number;
  lastRows: number;
  syncing: boolean;
};

type SheetConfig = { account: ServiceAccount; spreadsheetId: string };
type CellValue = string | number | boolean;
type Tab = { title: string; values: CellValue[][] };
type SheetProperties = {
  sheetId: number;
  title: string;
  gridProperties?: { rowCount?: number; columnCount?: number };
};
type Job = { tables: BackupSheetTable[]; reason: string; force: boolean };

/** Password hashes stay in MySQL, never in Sheets or downloadable snapshots. */
const EXCLUDED_TABLES = new Set(["user_credentials"]);
const INFO_TAB = "Backup info";
const MIN_INTERVAL_MS = 20_000;
const RETRY_BASE_MS = 30_000;
const MAX_FAILED_ATTEMPTS = 5;
const MAX_ROWS_PER_BLOCK = 5_000;
const MAX_CELLS_PER_REQUEST = 150_000;

const state = {
  lastSyncedAt: null as string | null,
  lastAttemptAt: null as string | null,
  lastError: null as string | null,
  lastTables: 0,
  lastRows: 0,
  syncing: false,
};

let pending: Job | null = null;
let timer: NodeJS.Timeout | null = null;
let timerDueAt = 0;
let lastStartedAt = 0;
let lastSyncedHash: string | null = null;
let failedAttempts = 0;
let retryAfterMs: number | null = null;

function log(message: string, error?: unknown) {
  if (error) console.error(`[GoogleBackupSheet] ${message}`, error);
  else console.log(`[GoogleBackupSheet] ${message}`);
}

function backupSpreadsheetId(): string {
  return (process.env.GOOGLE_SHEETS_BACKUP_SPREADSHEET_ID ?? "").trim();
}

function sheetConfig(): SheetConfig | null {
  const account = serviceAccountFromEnv();
  const spreadsheetId = backupSpreadsheetId();
  return account && spreadsheetId ? { account, spreadsheetId } : null;
}

export function googleBackupSheetStatus(): GoogleBackupSheetStatus {
  const account = serviceAccountFromEnv();
  const spreadsheetId = backupSpreadsheetId();
  const missing: string[] = [];
  if (!account) missing.push("GOOGLE_SHEETS_SERVICE_ACCOUNT_EMAIL", "GOOGLE_SHEETS_PRIVATE_KEY");
  if (!spreadsheetId) missing.push("GOOGLE_SHEETS_BACKUP_SPREADSHEET_ID");
  return {
    configured: missing.length === 0,
    missing,
    spreadsheetUrl: spreadsheetId
      ? `https://docs.google.com/spreadsheets/d/${encodeURIComponent(spreadsheetId)}/edit`
      : null,
    ...state,
  };
}

export type GoogleBackupSheetVerification = {
  ok: boolean;
  title: string | null;
  sheetCount: number;
  lastSyncedAt: string | null;
  tables: number;
  rows: number;
  error: string | null;
};

let verificationCache: { at: number; value: GoogleBackupSheetVerification } | null = null;
const VERIFICATION_TTL_MS = 60_000;

function infoNumber(values: unknown[][], key: string): number {
  const row = values.find(candidate => String(candidate[0] ?? "").trim() === key);
  const parsed = Number(row?.[1]);
  return Number.isFinite(parsed) ? parsed : 0;
}

function infoDate(values: unknown[][], key: string): string | null {
  const row = values.find(candidate => String(candidate[0] ?? "").trim() === key);
  const raw = String(row?.[1] ?? "").trim();
  if (!raw) return null;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

/**
 * Reads the spreadsheet itself, not just the relay's in-memory counters. A
 * cold-started server must not report "synced" from a previous process, and a
 * link that opens in a browser is not proof that the service account can still
 * read the data. Both the metadata call and the "Backup info" tab are required;
 * anything less returns ok:false with the real error.
 */
export async function verifyGoogleBackupSheet(options: {
  fetchImpl?: typeof fetch;
  force?: boolean;
} = {}): Promise<GoogleBackupSheetVerification> {
  if (!options.force && verificationCache && Date.now() - verificationCache.at < VERIFICATION_TTL_MS) {
    return verificationCache.value;
  }
  const config = sheetConfig();
  if (!config) {
    const value: GoogleBackupSheetVerification = {
      ok: false,
      title: null,
      sheetCount: 0,
      lastSyncedAt: null,
      tables: 0,
      rows: 0,
      error: "Google Sheets backup is not configured.",
    };
    verificationCache = { at: Date.now(), value };
    return value;
  }
  try {
    const meta = await sheetsRequest(
      config,
      "?fields=properties.title,sheets.properties.title",
      { method: "GET", signal: AbortSignal.timeout(8_000) },
      options.fetchImpl ?? fetch,
    );
    const metaJson = meta.json as {
      properties?: { title?: string };
      sheets?: Array<{ properties?: { title?: string } }>;
    } | null;
    const info = await sheetsRequest(
      config,
      `/values/${encodeURIComponent(`${quoteTitle(INFO_TAB)}!A1:B12`)}?valueRenderOption=UNFORMATTED_VALUE`,
      { method: "GET", signal: AbortSignal.timeout(8_000) },
      options.fetchImpl ?? fetch,
    );
    const values = ((info.json as { values?: unknown[][] } | null)?.values ?? []) as unknown[][];
    const value: GoogleBackupSheetVerification = {
      ok: true,
      title: metaJson?.properties?.title ?? null,
      sheetCount: metaJson?.sheets?.length ?? 0,
      lastSyncedAt: infoDate(values, "Last synced (UTC)"),
      tables: infoNumber(values, "Tables"),
      rows: infoNumber(values, "Rows"),
      error: null,
    };
    verificationCache = { at: Date.now(), value };
    return value;
  } catch (error) {
    const value: GoogleBackupSheetVerification = {
      ok: false,
      title: null,
      sheetCount: 0,
      lastSyncedAt: null,
      tables: 0,
      rows: 0,
      error: error instanceof Error ? error.message : String(error),
    };
    verificationCache = { at: Date.now(), value };
    return value;
  }
}

/**
 * Status for the admin page. When configured, the timestamp and counters come
 * from the spreadsheet's own "Backup info" tab, so a restarted server cannot
 * claim a sync it did not just perform, and an unreadable sheet reports its real
 * error instead of a success badge.
 */
export async function googleBackupSheetStatusVerified(options: {
  fetchImpl?: typeof fetch;
  force?: boolean;
} = {}): Promise<GoogleBackupSheetStatus> {
  const status = googleBackupSheetStatus();
  if (!status.configured) return status;
  const verified = await verifyGoogleBackupSheet(options);
  if (verified.ok) {
    return {
      ...status,
      lastSyncedAt: verified.lastSyncedAt ?? status.lastSyncedAt,
      lastTables: verified.tables || status.lastTables,
      lastRows: verified.rows || status.lastRows,
      lastError: null,
    };
  }
  return { ...status, lastError: verified.error ?? status.lastError };
}

export function tablesForSheet(tables: BackupSheetTable[]): BackupSheetTable[] {
  return tables.filter(table => !EXCLUDED_TABLES.has(table.name));
}

/**
 * Queues the newest snapshot. Only the latest one is kept, so a burst of edits
 * becomes one sync. Manual runs skip the wait and the unchanged-data check.
 */
export function queueGoogleBackupSync(tables: BackupSheetTable[], reason: string): void {
  if (!sheetConfig()) return;
  const force = reason.startsWith("manual");
  pending = {
    tables: tablesForSheet(tables),
    reason,
    force: force || pending?.force === true,
  };
  schedule(force ? 0 : undefined);
}

function schedule(delayMs?: number): void {
  if (state.syncing) return;
  const wait = Math.max(0, delayMs ?? lastStartedAt + MIN_INTERVAL_MS - Date.now());
  const dueAt = Date.now() + wait;
  if (timer && timerDueAt <= dueAt) return;
  if (timer) clearTimeout(timer);
  timerDueAt = dueAt;
  timer = setTimeout(() => {
    timer = null;
    void drain();
  }, wait);
  timer.unref?.();
}

async function drain(): Promise<void> {
  if (state.syncing || !pending) return;
  const job = pending;
  pending = null;
  lastStartedAt = Date.now();
  state.syncing = true;
  try {
    await runJob(job);
  } finally {
    state.syncing = false;
    const delay = retryAfterMs ?? undefined;
    retryAfterMs = null;
    if (pending) schedule(delay);
  }
}

async function runJob(job: Job): Promise<void> {
  const startedAt = new Date();
  state.lastAttemptAt = startedAt.toISOString();
  const hash = createHash("sha256").update(JSON.stringify(job.tables)).digest("hex");
  if (!job.force && hash === lastSyncedHash) return;

  const config = sheetConfig();
  if (!config) {
    state.lastError = "Google Sheets backup is not configured.";
    return;
  }
  try {
    const result = await writeTablesToSheet(config, job.tables, {
      reason: job.reason,
      generatedAt: startedAt,
    });
    lastSyncedHash = hash;
    failedAttempts = 0;
    state.lastSyncedAt = new Date().toISOString();
    state.lastError = null;
    state.lastTables = result.tables;
    state.lastRows = result.rows;
    log(`Synced ${result.tables} tables and ${result.rows} rows (${job.reason}).`);
  } catch (error) {
    // The sheet may be half-written, so the next attempt must not be skipped.
    lastSyncedHash = null;
    failedAttempts += 1;
    state.lastError = error instanceof Error ? error.message : String(error);
    log(`Sync failed (${job.reason}).`, error);
    if (failedAttempts < MAX_FAILED_ATTEMPTS) {
      pending = pending ?? job;
      retryAfterMs = RETRY_BASE_MS * failedAttempts;
    }
  }
}

async function withRetries<T>(baseMs: number, action: () => Promise<T>): Promise<T> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await action();
    } catch (error) {
      const status = error instanceof GoogleSheetsError ? error.status : 0;
      const retryable = status === 0 || status === 429 || status >= 500;
      if (!retryable || attempt >= 3) throw error;
      await new Promise(resolve => setTimeout(resolve, baseMs * 2 ** (attempt - 1)));
    }
  }
}

function cell(value: unknown): CellValue {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? "" : value.toISOString();
  if (typeof value === "number") return Number.isFinite(value) ? value : String(value);
  if (typeof value === "boolean" || typeof value === "string") return value;
  if (typeof value === "bigint") return value.toString();
  return String(JSON.stringify(value));
}

function quoteTitle(title: string): string {
  return `'${title.replace(/'/g, "''")}'`;
}

function gridFor(values: CellValue[][]): { rowCount: number; columnCount: number } {
  const columns = values.reduce((max, row) => Math.max(max, row.length), 0);
  return {
    rowCount: Math.max(1000, values.length + 100),
    columnCount: Math.max(26, columns + 2),
  };
}

function infoValues(tables: BackupSheetTable[], generatedAt: Date, reason: string): CellValue[][] {
  const totalRows = tables.reduce((sum, table) => sum + table.rows.length, 0);
  return [
    ["Field", "Value"],
    ["Last synced (UTC)", generatedAt.toISOString()],
    ["Reason", reason],
    ["Tables", String(tables.length)],
    ["Rows", String(totalRows)],
    ["Read-only copy", "Overwritten on every sync. Change the academy data in the admin panel, not in this sheet."],
    ["Not copied", "Password hashes stay in MySQL and in the local Excel backup only."],
    ["", ""],
    ["Table", "Rows"],
    ...tables.map(table => [table.name, String(table.rows.length)]),
  ];
}

/**
 * Writes every included table into the spreadsheet. Tabs are created when
 * missing, cleared, and refilled in a few batched requests, which keeps the
 * sync well inside the Sheets API write quota.
 */
export async function writeTablesToSheet(
  config: SheetConfig,
  tables: BackupSheetTable[],
  options: {
    reason: string;
    generatedAt: Date;
    fetchImpl?: typeof fetch;
    retryBaseMs?: number;
  },
): Promise<{ tables: number; rows: number }> {
  const included = tablesForSheet(tables);
  const fetchImpl = options.fetchImpl ?? fetch;
  const retryBaseMs = options.retryBaseMs ?? 2_000;
  const call = (path: string, init: RequestInit) =>
    withRetries(retryBaseMs, () => sheetsRequest(config, path, init, fetchImpl));

  const tabs: Tab[] = [
    { title: INFO_TAB, values: infoValues(included, options.generatedAt, options.reason) },
    ...included.map(table => ({
      title: table.name,
      values: [table.columns, ...table.rows.map(row => row.map(cell))],
    })),
  ];

  const current = await call("?fields=sheets.properties", { method: "GET" });
  const sheets = new Map<string, SheetProperties>();
  for (const sheet of (current.json as { sheets?: Array<{ properties: SheetProperties }> } | null)?.sheets ?? []) {
    sheets.set(sheet.properties.title, sheet.properties);
  }

  const newTitles = new Set<string>();
  const addRequests = tabs
    .filter(tab => !sheets.has(tab.title))
    .map(tab => ({
      addSheet: { properties: { title: tab.title, gridProperties: gridFor(tab.values) } },
    }));
  if (addRequests.length > 0) {
    const added = await call(":batchUpdate", {
      method: "POST",
      body: JSON.stringify({ requests: addRequests }),
    });
    const replies =
      (added.json as { replies?: Array<{ addSheet?: { properties: SheetProperties } }> } | null)?.replies ?? [];
    for (const reply of replies) {
      if (!reply.addSheet) continue;
      sheets.set(reply.addSheet.properties.title, reply.addSheet.properties);
      newTitles.add(reply.addSheet.properties.title);
    }
  }

  const formatRequests: unknown[] = [];
  for (const tab of tabs) {
    const sheet = sheets.get(tab.title);
    if (!sheet) {
      throw new GoogleSheetsError(`Google Sheets did not create the tab "${tab.title}"`, 500);
    }
    if (newTitles.has(tab.title)) {
      formatRequests.push(
        {
          updateSheetProperties: {
            properties: { sheetId: sheet.sheetId, gridProperties: { frozenRowCount: 1 } },
            fields: "gridProperties.frozenRowCount",
          },
        },
        {
          repeatCell: {
            range: { sheetId: sheet.sheetId, startRowIndex: 0, endRowIndex: 1 },
            cell: { userEnteredFormat: { textFormat: { bold: true } } },
            fields: "userEnteredFormat.textFormat.bold",
          },
        },
      );
      continue;
    }
    const grid = gridFor(tab.values);
    const rowCount = sheet.gridProperties?.rowCount ?? 1000;
    const columnCount = sheet.gridProperties?.columnCount ?? 26;
    if (rowCount < grid.rowCount || columnCount < grid.columnCount) {
      formatRequests.push({
        updateSheetProperties: {
          properties: {
            sheetId: sheet.sheetId,
            gridProperties: {
              rowCount: Math.max(rowCount, grid.rowCount),
              columnCount: Math.max(columnCount, grid.columnCount),
            },
          },
          fields: "gridProperties.rowCount,gridProperties.columnCount",
        },
      });
    }
  }
  if (formatRequests.length > 0) {
    await call(":batchUpdate", {
      method: "POST",
      body: JSON.stringify({ requests: formatRequests }),
    });
  }

  await call("/values:batchClear", {
    method: "POST",
    body: JSON.stringify({ ranges: tabs.map(tab => `${quoteTitle(tab.title)}!A:ZZ`) }),
  });

  const blocks: Array<{ range: string; values: CellValue[][] }> = [];
  for (const tab of tabs) {
    for (let start = 0; start < tab.values.length; start += MAX_ROWS_PER_BLOCK) {
      blocks.push({
        range: `${quoteTitle(tab.title)}!A${start + 1}`,
        values: tab.values.slice(start, start + MAX_ROWS_PER_BLOCK),
      });
    }
  }
  const batches: Array<typeof blocks> = [];
  let batch: typeof blocks = [];
  let batchCells = 0;
  for (const block of blocks) {
    const cells = block.values.reduce((sum, row) => sum + row.length, 0);
    if (batch.length > 0 && batchCells + cells > MAX_CELLS_PER_REQUEST) {
      batches.push(batch);
      batch = [];
      batchCells = 0;
    }
    batch.push(block);
    batchCells += cells;
  }
  if (batch.length > 0) batches.push(batch);
  for (const data of batches) {
    await call("/values:batchUpdate", {
      method: "POST",
      body: JSON.stringify({ valueInputOption: "RAW", data }),
    });
  }

  return {
    tables: included.length,
    rows: included.reduce((sum, table) => sum + table.rows.length, 0),
  };
}
