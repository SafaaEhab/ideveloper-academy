import { describe, expect, it } from "vitest";
import {
  GOOGLE_SHEETS_NOT_CONFIGURED_ACTIVITY_NOTE,
  containsEnvironmentVariableName,
  sanitizeLeadActivityNote,
} from "./leads";

describe("lead activity notes", () => {
  it("replaces historical Google Sheets environment variable names with generic wording", () => {
    const legacy =
      "لم تُنسخ إلى Google Sheets. السبب: Google Sheets غير مهيأ — GOOGLE_SHEETS_SERVICE_ACCOUNT_EMAIL, GOOGLE_SHEETS_PRIVATE_KEY, GOOGLE_SHEETS_SPREADSHEET_ID";

    const sanitized = sanitizeLeadActivityNote(legacy, "sheet_sync_failed");
    expect(sanitized).toBe(GOOGLE_SHEETS_NOT_CONFIGURED_ACTIVITY_NOTE);
    expect(sanitized).not.toMatch(/GOOGLE_|_KEY|_EMAIL|_ID/);
    expect(containsEnvironmentVariableName(sanitized)).toBe(false);
  });

  it("keeps clean and new sync notes unchanged", () => {
    const clean =
      "لم تُنسخ إلى Google Sheets. السبب: Google Sheets غير مهيأ بعد.";
    expect(sanitizeLeadActivityNote(clean, "sheet_sync_failed")).toBe(clean);
    expect(sanitizeLeadActivityNote("", "sheet_sync_failed")).toBe("");
    expect(sanitizeLeadActivityNote(null, "sheet_sync_failed")).toBeNull();
  });

  it("removes environment variable names from other activity notes without deleting them", () => {
    const custom = "فشل الاتصال بسبب GOOGLE_SHEETS_PRIVATE_KEY";
    const sanitized = sanitizeLeadActivityNote(custom, "note_added");
    expect(sanitized).toBe("فشل الاتصال بسبب إعدادات السيرفر");
    expect(containsEnvironmentVariableName(sanitized)).toBe(false);
  });
});
