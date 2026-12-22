import { describe, expect, it } from "vitest";
import {
  allGrade10Lessons,
  allGrade10Questions,
  areAllGrade10LessonsComplete,
} from "./grade10Curriculum";
import {
  GRADE10_PLATFORM_QUESTION_COUNTS,
  allGrade10PlatformLessons,
  allGrade10PlatformQuestions,
  areAllGrade10PlatformLessonsComplete,
  completedPlatformLessonCount,
  grade10PlatformLessons,
  grade10PlatformQuestionGroups,
} from "./grade10PlatformCurriculum";

const EXPECTED_TITLES = [
  "مقدمة",
  "الحسابات والنصوص",
  "المتغيرات",
  "الشروط",
  "المنطق والتكرار",
  "الدوال",
  "الأنواع والمصفوفة",
  "باقي المنهج — HTML وCSS",
];
const EXPECTED_SECTION_COUNTS = [8, 8, 6, 7, 6, 5, 7, 2];
const EXPECTED_BLOCK_COUNTS = [22, 19, 20, 25, 19, 15, 22, 6];
const EXPECTED_QUESTION_COUNTS = [24, 24, 24, 24, 24, 24, 24, 16];
const INTERNAL_SOURCE_REF = /ملزمة\s+(?:صفاء|الزميل|ص)/u;

function allStrings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(allStrings);
  if (value && typeof value === "object") {
    return Object.values(value as Record<string, unknown>).flatMap(allStrings);
  }
  return [];
}

describe("Grade10 platform track data", () => {
  it("keeps the school track untouched and separate: 18 lessons / 271 questions", () => {
    expect(allGrade10Lessons).toHaveLength(18);
    expect(allGrade10Questions).toHaveLength(271);
    expect(allGrade10Lessons.every(lesson => lesson.id.startsWith("g10-"))).toBe(
      true,
    );
    expect(
      allGrade10PlatformLessons.every(lesson => lesson.id.startsWith("g10p-")),
    ).toBe(true);
    expect(
      allGrade10PlatformLessons.some(lesson =>
        allGrade10Lessons.some(school => school.id === lesson.id),
      ),
    ).toBe(false);
  });

  it("publishes the booklet's 8 platform lessons in order with literal content", () => {
    expect(grade10PlatformLessons).toHaveLength(8);
    expect(allGrade10PlatformLessons.map(lesson => lesson.id)).toEqual(
      Array.from({ length: 8 }, (_, index) => `g10p-${index + 1}`),
    );
    expect(allGrade10PlatformLessons.map(lesson => lesson.number)).toEqual(
      [1, 2, 3, 4, 5, 6, 7, 8],
    );
    expect(allGrade10PlatformLessons.map(lesson => lesson.title)).toEqual(
      EXPECTED_TITLES,
    );
    expect(
      allGrade10PlatformLessons.map(lesson => lesson.sections.length),
    ).toEqual(EXPECTED_SECTION_COUNTS);
    expect(
      allGrade10PlatformLessons.map(lesson =>
        lesson.sections.reduce((sum, section) => sum + section.blocks.length, 0),
      ),
    ).toEqual(EXPECTED_BLOCK_COUNTS);

    const allBlockIds = allGrade10PlatformLessons.flatMap(lesson =>
      lesson.sections.flatMap(section => section.blocks.map(block => block.id)),
    );
    expect(new Set(allBlockIds).size).toBe(allBlockIds.length);

    for (const lesson of allGrade10PlatformLessons) {
      expect(Object.keys(lesson)).not.toContain("quiz");
      for (const section of lesson.sections) {
        expect(section.title.trim().length).toBeGreaterThan(1);
        expect(section.blocks.length).toBeGreaterThan(0);
        for (const block of section.blocks) {
          expect(["paragraph", "callout", "code", "table"]).toContain(
            block.kind,
          );
          expect(
            Object.keys(block as unknown as Record<string, unknown>),
          ).not.toContain("options");
          expect(
            Object.keys(block as unknown as Record<string, unknown>),
          ).not.toContain("answer");
          if (block.kind === "code") {
            expect(block.code.trim().length).toBeGreaterThan(0);
            if (block.outputLabel) {
              expect(["الناتج", "خطأ"]).toContain(block.outputLabel);
            }
          }
        }
      }
    }
    const lessonText = JSON.stringify(allGrade10PlatformLessons);
    expect(lessonText).not.toContain("تأكيد الإجابة");
    expect(lessonText).not.toMatch(INTERNAL_SOURCE_REF);
  });

  it("preserves the literal booklet wording, inline code, examples and results", () => {
    const lesson1 = allGrade10PlatformLessons[0]!;
    const lesson1Blocks = lesson1.sections.flatMap(section => section.blocks);
    expect(lesson1.sections[2]!.title).toBe("المحرر ووحدة التحكم");
    const helloCode = lesson1Blocks.find(
      block => block.kind === "code" && block.code.includes('console.log("Hello");'),
    );
    expect(helloCode).toMatchObject({
      kind: "code",
      code: 'console.log("Hello");',
      output: "Hello",
      outputLabel: "الناتج",
    });
    expect(
      lesson1Blocks.some(
        block =>
          block.kind === "callout" &&
          block.text.includes('لازم تكتبها بلغة البرمجة: `console.log("Hello");`'),
      ),
    ).toBe(true);

    const lesson2 = allGrade10PlatformLessons[1]!;
    expect(lesson2.sections[0]!.title).toBe("الكمبيوتر بيحسب بدالك");
    const warning2 = lesson2.sections[4]!.blocks.find(
      block => block.kind === "callout" && block.tone === "warning",
    );
    expect(warning2).toMatchObject({
      kind: "callout",
      tone: "warning",
      text: 'أشهر غلطة: نسيان الأقواس حوالين الصيغة الحسابية. الصح `"..." + (250 * 2) + "..."` مش `"..." + 250 * 2 + "..."`',
    });
    const table2 = lesson2.sections[6]!.blocks.find(
      block => block.kind === "table",
    );
    expect(table2).toMatchObject({
      kind: "table",
      headers: ["الكود", "الناتج", "ليه"],
    });
    if (table2?.kind === "table") {
      expect(table2.rows).toHaveLength(6);
      expect(table2.rows[0]).toEqual([
        "console.log(5+5);",
        "10",
        "حساب لأن مفيش تنصيص",
      ]);
    }

    const lesson4 = allGrade10PlatformLessons[3]!;
    const warning4 = lesson4.sections[0]!.blocks.find(
      block => block.kind === "callout" && block.tone === "warning",
    );
    expect(warning4).toMatchObject({
      kind: "callout",
      tone: "warning",
      text: "الفرق: `if` لوحدها = «لو الشرط صح اعمل كذا». `if-else` = «لو الشرط صح اعمل كذا، وإلا اعمل كذا».",
    });
    const lesson4Table = lesson4.sections[2]!.blocks.find(
      block => block.kind === "table",
    );
    expect(lesson4Table).toMatchObject({
      kind: "table",
      headers: ["المعامل", "معناه", "مثال شرط", "بيتحقق امتى"],
    });
    if (lesson4Table?.kind === "table") {
      expect(lesson4Table.rows).toEqual([
        ["==", "يساوي", "math == 50", "لو القيمة 50 بالظبط"],
        ["<=", "أصغر من أو يساوي", "math <= 50", "لو 50 أو أقل"],
        [">=", "أكبر من أو يساوي", "word >= 70", "لو 70 أو أكثر"],
      ]);
    }

    const lesson5 = allGrade10PlatformLessons[4]!;
    expect(lesson5.sections[1]!.title).toBe("شرط أو شرط: ||");
    expect(lesson5.sections[3]!.title).toBe(
      "بدل ما تكرر السطر ١٠ مرات",
    );
    expect(lesson5.sections[4]!.title).toBe(
      "count = count + 1 بدل count++",
    );
    const silk = lesson5.sections[3]!.blocks.find(
      block => block.kind === "code" && block.output.includes("silk"),
    );
    expect(silk).toMatchObject({
      kind: "code",
      code: 'for (let count = 0; count < 10; count = count + 1)\n{\n    console.log("silk");\n}',
      output: "silk\nsilk\n(١٠ مرات...)",
      outputLabel: "الناتج",
    });
    const info5 = lesson5.sections[5]!.blocks.find(
      block => block.kind === "callout" && block.tone === "info",
    );
    expect(info5?.kind === "callout" ? info5.text : "").toContain(
      "`i < 3` بتكرر ٣ مرات (٠، ١، ٢). `i < 100` بتكرر ١٠٠ مرة.",
    );

    const lesson6 = allGrade10PlatformLessons[5]!;
    expect(lesson6.sections[3]!.title).toBe("اقطع الكسر: Math.floor");
    expect(lesson6.sections[4]!.title).toBe("قيمة عشوائية: Math.random");
    expect(
      lesson6.sections[4]!.blocks.find(block => block.kind === "code"),
    ).toMatchObject({
      kind: "code",
      output: "Lucky today / Unlucky today (عشوائي)",
      outputLabel: "الناتج",
    });

    const lesson7 = allGrade10PlatformLessons[6]!;
    expect(lesson7.sections[1]!.title).toBe("أعرف النوع: typeof");
    expect(lesson7.sections[5]!.blocks.find(block => block.kind === "table")).toMatchObject({
      kind: "table",
      headers: ["القيمة", "36", "36", "26", "27", "28", "33", "36"],
      rows: [["رقمها", "0", "1", "2", "3", "4", "5", "6"]],
    });

    const lesson8 = allGrade10PlatformLessons[7]!;
    expect(lesson8.sections.map(section => section.title)).toEqual([
      "هيكل الصفحة: HTML",
      "شكل الصفحة: CSS",
    ]);
    const htmlCode = lesson8.sections[0]!.blocks.find(
      block => block.kind === "code",
    );
    expect(htmlCode).toMatchObject({
      kind: "code",
      output: "عنوان كبير + عنوان أصغر + 3 سطور",
    });
    if (htmlCode?.kind === "code") {
      expect(htmlCode.code).toContain("<h1>Cody's Notepad</h1>");
      expect(htmlCode.code).toContain("   Ham<br>");
    }
    const cssCode = lesson8.sections[1]!.blocks.find(
      block => block.kind === "code",
    );
    expect(cssCode).toMatchObject({
      kind: "code",
      code: "h1 {\n    color: red;\n}\np {\n    font-weight: bold;\n}",
      output: "العنوان أحمر • الفقرة عريضة",
    });
  });

  it("contains 184 platform questions grouped by lesson (24×7 + 16)", () => {
    expect(grade10PlatformQuestionGroups).toHaveLength(8);
    expect(GRADE10_PLATFORM_QUESTION_COUNTS).toEqual(EXPECTED_QUESTION_COUNTS);
    expect(grade10PlatformQuestionGroups.map(group => group.questions.length)).toEqual(
      EXPECTED_QUESTION_COUNTS,
    );
    expect(allGrade10PlatformQuestions).toHaveLength(184);
    expect(allGrade10PlatformQuestions.map(question => question.order)).toEqual(
      Array.from({ length: 184 }, (_, index) => index + 1),
    );
    expect(new Set(allGrade10PlatformQuestions.map(question => question.id)).size).toBe(
      184,
    );
    const schoolQuestionIds = new Set(allGrade10Questions.map(question => question.id));
    for (const group of grade10PlatformQuestionGroups) {
      expect(group.lessonId).toBe(`g10p-${group.lessonNumber}`);
      expect(group.lessonTitle).toBe(
        allGrade10PlatformLessons[group.lessonNumber - 1]!.title,
      );
      expect(group.questions.map(question => question.questionNumber)).toEqual(
        Array.from({ length: group.questions.length }, (_, index) => index + 1),
      );
      for (const question of group.questions) {
        expect(question.id).toBe(
          `g10p-${group.lessonNumber}-q${String(question.questionNumber).padStart(2, "0")}`,
        );
        expect(question.lessonId).toBe(group.lessonId);
        expect(question.lessonNumber).toBe(group.lessonNumber);
        expect(question.lessonTitle).toBe(group.lessonTitle);
        expect(schoolQuestionIds.has(question.id)).toBe(false);
      }
    }
  });

  it("gives every platform question 4 distinct options, a valid answer and its source explanation", () => {
    const answerPositions = [0, 0, 0, 0];
    let fencedQuestions = 0;
    let multilineOptionQuestions = 0;
    for (const question of allGrade10PlatformQuestions) {
      expect(question.question.trim().length, `${question.id} question`).toBeGreaterThan(5);
      expect(question.options, `${question.id} options`).toHaveLength(4);
      expect(new Set(question.options).size, `${question.id} unique options`).toBe(4);
      expect(question.answer, `${question.id} answer index`).toBeGreaterThanOrEqual(0);
      expect(question.answer, `${question.id} answer index`).toBeLessThan(4);
      expect(question.options[question.answer]).toBe(question.answerText);
      expect(question.explanation.trim().length, `${question.id} explanation`).toBeGreaterThan(8);
      expect(question.explanation).not.toMatch(/^(?:✓|✗|صح|خطأ)$/u);
      expect(question.explanation).not.toMatch(INTERNAL_SOURCE_REF);
      answerPositions[question.answer]! += 1;
      if (question.question.includes("```")) fencedQuestions += 1;
      if (question.options.some(option => option.includes("\n"))) {
        multilineOptionQuestions += 1;
      }
    }
    expect(answerPositions.every(count => count > 0)).toBe(true);
    expect(fencedQuestions).toBe(125);
    expect(multilineOptionQuestions).toBe(10);
    expect(allGrade10PlatformQuestions[0]).toMatchObject({
      id: "g10p-1-q01",
      question: "ما المقصود بالبرمجة؟",
      answer: 1,
      answerText: "إعطاء تعليمات للكمبيوتر بلغة يفهمها",
      explanation:
        "البرمجة هي إعطاء تعليمات للكمبيوتر بكلمات ورموز من لغة برمجة، مثل أوامر تحريك الروبوت.",
    });
  });

  it("unlocks platform questions only after all 8 platform lessons are complete", () => {
    const platformIds = allGrade10PlatformLessons.map(lesson => lesson.id);
    const schoolIds = allGrade10Lessons.map(lesson => lesson.id);
    expect(areAllGrade10PlatformLessonsComplete([])).toBe(false);
    expect(areAllGrade10PlatformLessonsComplete(schoolIds)).toBe(false);
    expect(areAllGrade10PlatformLessonsComplete(platformIds.slice(0, -1))).toBe(false);
    expect(
      areAllGrade10PlatformLessonsComplete([
        ...platformIds.slice(1),
        "unknown-lesson",
      ]),
    ).toBe(false);
    expect(areAllGrade10PlatformLessonsComplete(platformIds)).toBe(true);
    expect(
      areAllGrade10PlatformLessonsComplete([...platformIds, "extra-id"]),
    ).toBe(true);
    expect(areAllGrade10PlatformLessonsComplete([...platformIds, ...schoolIds])).toBe(
      true,
    );
    expect(completedPlatformLessonCount([])).toBe(0);
    expect(completedPlatformLessonCount([...platformIds.slice(0, 3), ...schoolIds])).toBe(3);
    expect(completedPlatformLessonCount(platformIds)).toBe(8);
    // School bank stays gated on the 18 school ids only.
    expect(areAllGrade10LessonsComplete(platformIds)).toBe(false);
    expect(areAllGrade10LessonsComplete([...schoolIds, ...platformIds])).toBe(true);
  });

  it("keeps internal source references out of all platform lesson and question strings", () => {
    const strings = [
      ...allStrings(allGrade10PlatformLessons),
      ...allStrings(allGrade10PlatformQuestions),
    ];
    for (const text of strings) {
      expect(text, text).not.toMatch(INTERNAL_SOURCE_REF);
    }
  });
});
