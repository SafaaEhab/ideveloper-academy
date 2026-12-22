import { describe, expect, it } from "vitest";
import {
  containsEnvVariableName,
  publicErrorMessage,
} from "./publicErrorMessage";

describe("publicErrorMessage", () => {
  it("detects server environment variable names", () => {
    expect(
      containsEnvVariableName(
        "Google Sheets غير مهيأ. المتغيرات الناقصة: GOOGLE_SHEETS_SERVICE_ACCOUNT_EMAIL, GOOGLE_SHEETS_PRIVATE_KEY, GOOGLE_SHEETS_SPREADSHEET_ID",
      ),
    ).toBe(true);
    expect(containsEnvVariableName("تعذر الوصول إلى Google Sheets")).toBe(false);
  });

  it("replaces messages containing env names with a safe fallback", () => {
    expect(
      publicErrorMessage(
        "Google Sheets غير مهيأ — GOOGLE_SHEETS_PRIVATE_KEY",
        "Google Sheet غير مهيأ بعد.",
      ),
    ).toBe("Google Sheet غير مهيأ بعد.");
    expect(
      publicErrorMessage("تعذر الوصول مؤقتًا", "Google Sheet غير مهيأ بعد."),
    ).toBe("تعذر الوصول مؤقتًا");
    expect(publicErrorMessage("", "Google Sheet غير مهيأ بعد.")).toBe(
      "Google Sheet غير مهيأ بعد.",
    );
  });
});
