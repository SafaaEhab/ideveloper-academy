import { describe, expect, it } from "vitest";
import { stripSectionNumberPrefix } from "./sectionTitle";

describe("stripSectionNumberPrefix", () => {
  it("removes the leading number and dash from section titles", () => {
    expect(stripSectionNumberPrefix("1 — What You Will Learn Today")).toBe(
      "What You Will Learn Today",
    );
    expect(stripSectionNumberPrefix("12 – Lists and Functions")).toBe(
      "Lists and Functions",
    );
    expect(stripSectionNumberPrefix("٣ — البيانات والمعلومات")).toBe(
      "البيانات والمعلومات",
    );
  });

  it("keeps titles that do not start with a numbered prefix", () => {
    expect(stripSectionNumberPrefix("Problem 1: Difference")).toBe(
      "Problem 1: Difference",
    );
  });
});
