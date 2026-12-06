import { generateKeyPairSync } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { GoogleSheetsError } from "../googleSheets";
import {
  googleBackupSheetStatus,
  tablesForSheet,
  verifyGoogleBackupSheet,
  writeTablesToSheet,
  type BackupSheetTable,
} from "./googleBackupSheet";

const { privateKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
  publicKeyEncoding: { type: "spki", format: "pem" },
  privateKeyEncoding: { type: "pkcs8", format: "pem" },
});

const account = {
  clientEmail: "backup-service@example.iam.gserviceaccount.com",
  privateKey,
};

const config = { account, spreadsheetId: "backup-test-sheet" };

const tables: BackupSheetTable[] = [
  {
    name: "academy_students",
    columns: ["id", "name", "phone"],
    rows: [
      [1, "Lina", "01012345678"],
      [2, '=HYPERLINK("https://example.com")', null],
    ],
  },
  {
    name: "user_credentials",
    columns: ["id", "email", "passwordHash", "salt"],
    rows: [[1, "owner@example.com", "secret-hash", "secret-salt"]],
  },
  { name: "academy_achievements", columns: ["id", "title"], rows: [] },
];

type Call = { url: string; method: string; body: any };

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function fakeSheets(options: { valueWriteStatuses?: number[]; clearStatus?: number } = {}) {
  const calls: Call[] = [];
  let valueWrites = 0;
  const fetchImpl = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = (init?.method ?? "GET").toUpperCase();
    const isToken = url.includes("oauth2.googleapis.com");
    const body = !isToken && typeof init?.body === "string" ? JSON.parse(init.body) : null;
    calls.push({ url, method, body });

    if (isToken) return jsonResponse({ access_token: "backup-token", expires_in: 3600 });
    if (method === "GET") {
      return jsonResponse({
        sheets: [
          {
            properties: {
              sheetId: 0,
              title: "Sheet1",
              gridProperties: { rowCount: 1000, columnCount: 26 },
            },
          },
        ],
      });
    }
    if (url.includes("/values:batchClear")) {
      return options.clearStatus
        ? jsonResponse({ error: { message: "The caller does not have permission" } }, options.clearStatus)
        : jsonResponse({});
    }
    if (url.includes("/values:batchUpdate")) {
      valueWrites += 1;
      const status = options.valueWriteStatuses?.[valueWrites - 1] ?? 200;
      return status === 200
        ? jsonResponse({})
        : jsonResponse({ error: { message: "Quota exceeded" } }, status);
    }
    if (url.endsWith(":batchUpdate")) {
      const requests = (body?.requests ?? []) as Array<Record<string, any>>;
      return jsonResponse({
        replies: requests.map((request, index) =>
          request.addSheet
            ? {
                addSheet: {
                  properties: {
                    sheetId: 100 + index,
                    title: request.addSheet.properties.title,
                    gridProperties: request.addSheet.properties.gridProperties,
                  },
                },
              }
            : {},
        ),
      });
    }
    return jsonResponse({ error: { message: `Unexpected ${method} ${url}` } }, 404);
  });
  return { fetchImpl, calls, valueWrites: () => valueWrites };
}

function writeOptions(fetchImpl: ReturnType<typeof fakeSheets>["fetchImpl"]) {
  return {
    reason: "test",
    generatedAt: new Date("2026-11-15T12:00:00.000Z"),
    fetchImpl: fetchImpl as unknown as typeof fetch,
    retryBaseMs: 0,
  };
}

describe("Google Sheets backup mirror", () => {
  it("never mirrors the credentials table", () => {
    expect(tablesForSheet(tables).map(table => table.name)).toEqual([
      "academy_students",
      "academy_achievements",
    ]);
  });

  it("writes one tab per table as raw text and never sends password hashes", async () => {
    const sheets = fakeSheets();
    const result = await writeTablesToSheet(config, tables, writeOptions(sheets.fetchImpl));

    expect(result).toEqual({ tables: 2, rows: 2 });
    const added = sheets.calls
      .flatMap(call => call.body?.requests ?? [])
      .map((request: Record<string, any>) => request.addSheet?.properties.title)
      .filter(Boolean);
    expect(added).toEqual(["Backup info", "academy_students", "academy_achievements"]);

    const clear = sheets.calls.find(call => call.url.includes("/values:batchClear"));
    expect(clear?.body.ranges).toEqual([
      "'Backup info'!A:ZZ",
      "'academy_students'!A:ZZ",
      "'academy_achievements'!A:ZZ",
    ]);

    const write = sheets.calls.find(call => call.url.includes("/values:batchUpdate"));
    expect(write?.body.valueInputOption).toBe("RAW");
    expect(write?.body.data).toContainEqual({
      range: "'academy_students'!A1",
      values: [
        ["id", "name", "phone"],
        [1, "Lina", "01012345678"],
        [2, '=HYPERLINK("https://example.com")', ""],
      ],
    });

    const sent = JSON.stringify(sheets.calls.map(call => call.body));
    expect(sent).not.toContain("secret-hash");
    expect(sent).not.toContain("user_credentials");
  });

  it("retries a rate-limited write and then completes", async () => {
    const sheets = fakeSheets({ valueWriteStatuses: [429, 200] });
    await expect(
      writeTablesToSheet(config, tables, writeOptions(sheets.fetchImpl)),
    ).resolves.toEqual({ tables: 2, rows: 2 });
    expect(sheets.valueWrites()).toBe(2);
  });

  it("stops at a permanent error instead of retrying", async () => {
    const sheets = fakeSheets({ clearStatus: 403 });
    await expect(
      writeTablesToSheet(config, tables, writeOptions(sheets.fetchImpl)),
    ).rejects.toBeInstanceOf(GoogleSheetsError);
    expect(sheets.calls.filter(call => call.url.includes("/values:batchClear"))).toHaveLength(1);
  });

  it("verifies the spreadsheet by reading its own Backup info tab", async () => {
    const keys = [
      "GOOGLE_SHEETS_BACKUP_SPREADSHEET_ID",
      "GOOGLE_SHEETS_SERVICE_ACCOUNT_EMAIL",
      "GOOGLE_SHEETS_PRIVATE_KEY",
    ];
    const saved = Object.fromEntries(keys.map(key => [key, process.env[key]]));
    try {
      process.env.GOOGLE_SHEETS_BACKUP_SPREADSHEET_ID = "backup-test-sheet";
      process.env.GOOGLE_SHEETS_SERVICE_ACCOUNT_EMAIL = account.clientEmail;
      process.env.GOOGLE_SHEETS_PRIVATE_KEY = privateKey;

      const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("oauth2.googleapis.com")) {
          return jsonResponse({ access_token: "verify-token", expires_in: 3600 });
        }
        if (url.includes("?fields=properties.title")) {
          return jsonResponse({
            properties: { title: "iDeveloper Academy — Live Backup" },
            sheets: [
              { properties: { title: "Backup info" } },
              { properties: { title: "academy_students" } },
            ],
          });
        }
        if (url.includes("/values/")) {
          return jsonResponse({
            values: [
              ["Field", "Value"],
              ["Last synced (UTC)", "2026-11-18T14:18:00.000Z"],
              ["Tables", "41"],
              ["Rows", "60"],
            ],
          });
        }
        return jsonResponse({ error: { message: "Unexpected request" } }, 404);
      });

      await expect(
        verifyGoogleBackupSheet({ fetchImpl: fetchImpl as unknown as typeof fetch, force: true }),
      ).resolves.toEqual({
        ok: true,
        title: "iDeveloper Academy — Live Backup",
        sheetCount: 2,
        lastSyncedAt: "2026-11-18T14:18:00.000Z",
        tables: 41,
        rows: 60,
        error: null,
      });
    } finally {
      for (const key of keys) {
        if (saved[key] === undefined) delete process.env[key];
        else process.env[key] = saved[key];
      }
    }
  });

  it("reports an unreadable sheet instead of claiming a sync", async () => {
    const keys = [
      "GOOGLE_SHEETS_BACKUP_SPREADSHEET_ID",
      "GOOGLE_SHEETS_SERVICE_ACCOUNT_EMAIL",
      "GOOGLE_SHEETS_PRIVATE_KEY",
    ];
    const saved = Object.fromEntries(keys.map(key => [key, process.env[key]]));
    try {
      process.env.GOOGLE_SHEETS_BACKUP_SPREADSHEET_ID = "backup-test-sheet";
      process.env.GOOGLE_SHEETS_SERVICE_ACCOUNT_EMAIL = account.clientEmail;
      process.env.GOOGLE_SHEETS_PRIVATE_KEY = privateKey;

      const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("oauth2.googleapis.com")) {
          return jsonResponse({ access_token: "verify-token", expires_in: 3600 });
        }
        return jsonResponse(
          { error: { message: "The caller does not have permission" } },
          403,
        );
      });

      const result = await verifyGoogleBackupSheet({
        fetchImpl: fetchImpl as unknown as typeof fetch,
        force: true,
      });
      expect(result.ok).toBe(false);
      expect(result.lastSyncedAt).toBeNull();
      expect(result.error).toContain("permission");
    } finally {
      for (const key of keys) {
        if (saved[key] === undefined) delete process.env[key];
        else process.env[key] = saved[key];
      }
    }
  });

  it("reports the settings that are still missing", () => {
    const keys = [
      "GOOGLE_SHEETS_BACKUP_SPREADSHEET_ID",
      "GOOGLE_SHEETS_SERVICE_ACCOUNT_EMAIL",
      "GOOGLE_SHEETS_PRIVATE_KEY",
      "GOOGLE_SHEETS_CREDENTIALS_JSON",
      "GOOGLE_SERVICE_ACCOUNT_JSON",
      "GOOGLE_SHEETS_SERVICE_ACCOUNT_JSON",
    ];
    const saved = Object.fromEntries(keys.map(key => [key, process.env[key]]));
    try {
      for (const key of keys) delete process.env[key];
      expect(googleBackupSheetStatus()).toMatchObject({
        configured: false,
        missing: expect.arrayContaining(["GOOGLE_SHEETS_BACKUP_SPREADSHEET_ID"]),
      });

      process.env.GOOGLE_SHEETS_BACKUP_SPREADSHEET_ID = "backup-test-sheet";
      process.env.GOOGLE_SHEETS_SERVICE_ACCOUNT_EMAIL = account.clientEmail;
      process.env.GOOGLE_SHEETS_PRIVATE_KEY = privateKey;
      expect(googleBackupSheetStatus()).toMatchObject({
        configured: true,
        missing: [],
        spreadsheetUrl: "https://docs.google.com/spreadsheets/d/backup-test-sheet/edit",
      });
    } finally {
      for (const key of keys) {
        if (saved[key] === undefined) delete process.env[key];
        else process.env[key] = saved[key];
      }
    }
  });
});
