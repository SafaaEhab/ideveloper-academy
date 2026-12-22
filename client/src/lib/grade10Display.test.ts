import { describe, expect, it } from "vitest";
import {
  allGrade10Lessons,
  allGrade10Questions,
  questionBank,
} from "@/data/grade10Curriculum";
import {
  parseGrade10DisplaySegments,
  sanitizeGrade10DisplayText,
  splitGrade10EmbeddedTable,
} from "./grade10Display";

const FORBIDDEN_INTERNAL_SOURCE =
  /ملزمة\s+(?:صفاء|الزميل|ص)/u;

function allStrings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(allStrings);
  if (value && typeof value === "object") {
    return Object.values(value as Record<string, unknown>).flatMap(allStrings);
  }
  return [];
}

describe("grade10Display", () => {
  it("removes internal source references while preserving the lesson and question content", () => {
    expect(
      sanitizeGrade10DisplayText("**جمع (ملزمة صفاء ص22):** 1011₂ + 0110₂ = **10001₂**"),
    ).toBe("**جمع:** 1011₂ + 0110₂ = **10001₂**");
    expect(sanitizeGrade10DisplayText("**طرح (ملزمة صفاء ص22):** 1000₂")).toBe(
      "**طرح:** 1000₂",
    );
    expect(sanitizeGrade10DisplayText("عشري (ملزمة الزميل)")).toBe("عشري");
    expect(
      sanitizeGrade10DisplayText("مثال (ملزمة الزميل: مكتبة مدرسية)"),
    ).toBe("مثال (مكتبة مدرسية)");
    expect(
      sanitizeGrade10DisplayText(
        "طريقة مباشرة وردت في ملزمة الزميل: C6₁₆ = 198. نفس الناتج.",
      ),
    ).toBe("طريقة مباشرة: C6₁₆ = 198. نفس الناتج.");
    expect(
      sanitizeGrade10DisplayText("اختبار 1 (ملزمة صفاء ص12)"),
    ).toBe("اختبار 1");
    expect(sanitizeGrade10DisplayText("اختبار (ملزمة ص...)")).toBe("اختبار");
    expect(
      sanitizeGrade10DisplayText(
        "فالكتاب عرّفهما تعريفًا واحدًا (انظر التعارضات بشأن تمييز ملزمة الزميل بينهما).",
      ),
    ).toContain("التمييز بينهما");
  });

  it("does not remove the legitimate word ملزمة when it is not an internal source reference", () => {
    const legal = "«مواقع الويب ملزمة قانونيًا بتقديم معلومات دقيقة دائمًا»";
    expect(sanitizeGrade10DisplayText(legal)).toBe(legal);
  });

  it("removes remaining source labels and PDF page ranges from student-facing text", () => {
    expect(sanitizeGrade10DisplayText("التعليل/الإجابة من الملزمة:")).toBe(
      "التعليل/الإجابة:",
    );
    expect(
      sanitizeGrade10DisplayText(
        "الأسئلة والإجابات من الملزمة النهائية للفصل الدراسي الأول",
      ),
    ).toBe("الأسئلة والإجابات للفصل الدراسي الأول");
    expect(sanitizeGrade10DisplayText("الأسبوع 4 (صفحات PDF 48–52)")).toBe(
      "الأسبوع 4",
    );
    expect(
      sanitizeGrade10DisplayText("والقاعدة في الملزمة أن نضعها في آخر كل أمر"),
    ).toBe("والقاعدة أن نضعها في آخر كل أمر");
    expect(
      sanitizeGrade10DisplayText(
        "وهو ما تسميه الملزمة «تعليقًا خارج البرنامج»",
      ),
    ).toBe("وهو ما تسميه «تعليقًا خارج البرنامج»");
  });

  it("leaves no internal source reference in any Grade10 lesson or question field", () => {
    const rawLessonStrings = allStrings(allGrade10Lessons);
    const rawQuestionStrings = allStrings(allGrade10Questions);
    expect(rawLessonStrings.some(text => FORBIDDEN_INTERNAL_SOURCE.test(text))).toBe(
      true,
    );
    expect(
      rawQuestionStrings.some(text => FORBIDDEN_INTERNAL_SOURCE.test(text)),
    ).toBe(false);
    const rawWeekTitles = questionBank.map(group => group.title);
    expect(rawWeekTitles.some(title => title.includes("صفحات PDF"))).toBe(true);
    for (const text of [
      ...rawLessonStrings,
      ...rawQuestionStrings,
      ...rawWeekTitles,
    ]) {
      const clean = sanitizeGrade10DisplayText(text);
      expect(clean, text).not.toMatch(FORBIDDEN_INTERNAL_SOURCE);
      expect(clean).not.toContain("ملزمة صفاء");
      expect(clean).not.toContain("ملزمة الزميل");
      expect(clean).not.toContain("ملزمة ص");
      expect(clean, text).not.toContain("الملزمة");
      expect(clean, text).not.toContain("صفحات PDF");
    }
    for (const group of questionBank) {
      expect(sanitizeGrade10DisplayText(group.title)).not.toContain(
        "صفحات PDF",
      );
    }
  });

  it("parses markdown and plain pipe truth tables without changing any value or answer", () => {
    const markdownQuestion = allGrade10Questions.find(
      question => question.id === "w10-p02-q01",
    )!;
    const markdownSegments = parseGrade10DisplaySegments(
      markdownQuestion.options[2]!,
    );
    expect(markdownSegments).toHaveLength(1);
    expect(markdownSegments[0]).toEqual({
      kind: "table",
      headers: ["A", "B", "S", "C"],
      rows: [
        ["0", "0", "0", "0"],
        ["0", "1", "1", "0"],
        ["1", "0", "1", "0"],
        ["1", "1", "0", "1"],
      ],
    });

    const plainQuestion = allGrade10Questions.find(
      question => question.id === "w10-p03-q01",
    )!;
    expect(plainQuestion.answer).toBe(3);
    expect(plainQuestion.answerText).toContain("A | B | X");
    expect(parseGrade10DisplaySegments(plainQuestion.options[0]!)).toEqual([
      {
        kind: "table",
        headers: ["A", "B", "X"],
        rows: [
          ["0", "0", "1"],
          ["0", "1", "1"],
          ["1", "0", "1"],
          ["1", "1", "1"],
        ],
      },
    ]);
    expect(parseGrade10DisplaySegments(plainQuestion.explanation)).toEqual([
      {
        kind: "table",
        headers: ["A", "B", "X"],
        rows: [
          ["0", "0", "0"],
          ["0", "1", "1"],
          ["1", "0", "1"],
          ["1", "1", "1"],
        ],
      },
    ]);

    const proseAfterTableQuestion = allGrade10Questions.find(
      question => question.id === "w10-p04-q02",
    )!;
    const mixedSegments = parseGrade10DisplaySegments(
      proseAfterTableQuestion.options[0]!,
    );
    expect(mixedSegments[0]).toEqual({
      kind: "table",
      headers: ["A", "X"],
      rows: [
        ["0", "1"],
        ["1", "0"],
      ],
    });
    expect(mixedSegments[1]).toEqual({
      kind: "text",
      text: "سُميت عاكسة لأنها تُخرج النتيجة المعاكسة للمدخل دائمًا.",
    });
    expect(proseAfterTableQuestion.answer).toBe(0);
    expect(proseAfterTableQuestion.options[0]).toBe(
      proseAfterTableQuestion.answerText,
    );
    expect(proseAfterTableQuestion.explanation).toBe(
      proseAfterTableQuestion.answerText,
    );

    const w11Question = allGrade10Questions.find(
      question => question.id === "w11-p03-q01",
    )!;
    expect(w11Question.answer).toBe(2);
    expect(parseGrade10DisplaySegments(w11Question.options[0]!)[0]).toMatchObject({
      kind: "table",
      headers: ["A", "B", "S", "C"],
    });
  });

  it("parses the embedded Hello table note without changing any value", () => {
    const lesson = allGrade10Lessons.find(item => item.id === "g10-11")!;
    const note = lesson.explanationBlocks.find(
      block => block.kind === "note" && block.text.includes("كلمة Hello"),
    )!;
    const parsed = splitGrade10EmbeddedTable(note.text);
    expect(parsed).not.toBeNull();
    expect(parsed!.prefix).toContain("كلمة Hello:");
    expect(parsed!.headers).toEqual(["الحرف", "H", "e", "l", "l", "o"]);
    expect(parsed!.rows).toEqual([
      ["ثنائي", "01001000", "01100101", "01101100", "01101100", "01101111"],
      ["سادس عشر", "48", "65", "6C", "6C", "6F"],
      ["عشري (ملزمة الزميل)", "72", "101", "108", "108", "111"],
    ]);
    expect(parsed!.suffix).toBe("");
  });

  it("returns null for ordinary text without an embedded table", () => {
    expect(splitGrade10EmbeddedTable("نص عادي بدون جدول")).toBeNull();
  });
});
