import { describe, expect, it } from "vitest";
import { arabicPhaseMeta, formatArabicDateKey } from "./arabicFormat";

describe("arabicFormat", () => {
  it("translates session-range month metadata into Arabic", () => {
    expect(arabicPhaseMeta("Sessions 1-4")).toBe("الجلسات 1–4");
    expect(arabicPhaseMeta("Sessions 5–8")).toBe("الجلسات 5–8");
    expect(arabicPhaseMeta("Sessions 17-20")).toBe("الجلسات 17–20");
    expect(arabicPhaseMeta("Month 1")).toBe("الشهر 1");
  });

  it("keeps already-Arabic metadata untouched", () => {
    expect(arabicPhaseMeta("المرحلة الأولى")).toBe("المرحلة الأولى");
  });

  it("formats ISO date keys in Arabic without returning raw ISO text", () => {
    const formatted = formatArabicDateKey("2026-06-18");
    expect(formatted).toContain("18");
    expect(formatted).toContain("يونيو");
    expect(formatted).toContain("2026");
    expect(formatted).not.toContain("2026-06-18");
  });
});
