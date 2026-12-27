import { describe, expect, it } from "vitest";
import {
  GRADE11_ESSAY_QUESTION_COUNT,
  GRADE11_LESSON_COUNT,
  GRADE11_OBJECTIVE_QUESTION_COUNT,
  GRADE11_QUESTION_BANK_PHASE,
  GRADE11_QUESTION_COUNT,
  GRADE11_QUESTIONS_PER_LESSON,
  allGrade11Lessons,
  allGrade11Questions,
  areAllGrade11LessonsComplete,
  completedGrade11LessonCount,
  grade11Chapters,
  grade11EssayQuestions,
  grade11ObjectiveQuestions,
  grade11Phases,
  grade11QuestionCountForLesson,
  grade11QuestionGroups,
} from "./grade11Curriculum";
import {
  GRADE11_PLATFORM_LESSON_COUNT,
  GRADE11_PLATFORM_QUESTION_COUNT,
  GRADE11_PLATFORM_QUESTION_COUNTS,
  allGrade11PlatformLessons,
  allGrade11PlatformQuestions,
  areAllGrade11PlatformLessonsComplete,
  completedGrade11PlatformLessonCount,
  grade11PlatformQuestionGroups,
} from "./grade11PlatformCurriculum";
import {
  allGrade10PlatformLessons,
  allGrade10PlatformQuestions,
} from "./grade10PlatformCurriculum";
import { allGrade10Lessons, allGrade10Questions } from "./grade10Curriculum";

const EXPECTED_LESSONS = [
  ["1-1", 1, "تطور تكنولوجيا المعلومات والتحول الاجتماعي", 40],
  ["1-2", 1, "كيف يعمل الذكاء الاصطناعي", 39],
  ["1-3", 1, "الذكاء الاصطناعي في الحياة اليومية والصناعة", 40],
  ["1-4", 1, "القضايا الأخلاقية المتعلقة بالذكاء الاصطناعي", 40],
  ["2-1", 2, "تقنيات التشفير والمصادقة", 40],
  ["2-2", 2, "تصميم أمان الشبكات", 40],
  ["2-3", 2, "الاستجابة للحوادث وإدارة المخاطر", 40],
  ["3-1", 3, "البنية العامة لتطبيقات الويب", 40],
  ["3-2", 3, "طرق اتصال تطبيقات الويب", 40],
  ["3-3", 3, "أساسيات تقنية الواجهة الأمامية", 40],
  ["4-1", 4, "أنواع الوسائط وخصائصها", 40],
  ["4-2", 4, "تصميم المعلومات وتجربة المستخدم للمواقع الإلكترونية", 40],
  ["4-3", 4, "طرق تقييم المواقع الإلكترونية", 40],
  ["4-4", 4, "عملية التحسين التكراري للمواقع الإلكترونية", 40],
] as const;

const FORBIDDEN_TERMS = [/الملزمة/, /صفحات\s*PDF/i];

function allStrings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(allStrings);
  if (value && typeof value === "object") {
    return Object.values(value as Record<string, unknown>).flatMap(allStrings);
  }
  return [];
}

describe("Grade 11 school track data", () => {
  it("publishes 14 lessons in 4 chapters in textbook order", () => {
    expect(allGrade11Lessons).toHaveLength(14);
    expect(GRADE11_LESSON_COUNT).toBe(14);
    expect(grade11Chapters).toHaveLength(4);
    expect(grade11Phases).toHaveLength(5);
    expect(GRADE11_QUESTION_BANK_PHASE.id).toBe(5);
    expect(allGrade11Lessons.map(lesson => lesson.lessonCode)).toEqual(
      EXPECTED_LESSONS.map(([code]) => code),
    );
    expect(allGrade11Lessons.map(lesson => lesson.chapter)).toEqual(
      EXPECTED_LESSONS.map(([, chapter]) => chapter),
    );
    expect(allGrade11Lessons.map(lesson => lesson.title)).toEqual(
      EXPECTED_LESSONS.map(([, , title]) => title),
    );
    expect(allGrade11Lessons.map(lesson => lesson.id)).toEqual(
      EXPECTED_LESSONS.map(([code]) => `g11-${code}`),
    );
    expect(allGrade11Lessons.map(lesson => lesson.number)).toEqual(
      Array.from({ length: 14 }, (_, index) => index + 1),
    );
    expect(
      allGrade11Lessons.map(lesson =>
        lesson.sections.reduce((sum, section) => sum + section.blocks.length, 0),
      ).every(count => count === 0),
    ).toBe(true);
    expect(
      allGrade11Lessons.every(
        lesson =>
          lesson.explanationBlocks.length > 0 &&
          lesson.definitions.length > 0 &&
          lesson.warnings.length > 0 &&
          Boolean(lesson.reference) &&
          Boolean(lesson.idea),
      ),
    ).toBe(true);
    expect(
      allGrade11Lessons.some(lesson =>
        allGrade10Lessons.some(school => school.id === lesson.id),
      ),
    ).toBe(false);
    expect(
      allGrade11Lessons.every(lesson =>
        allGrade10Lessons.every(school => school.id !== lesson.id),
      ),
    ).toBe(true);
    expect(grade11Chapters.map(chapter => chapter.en)).toEqual([
      "تكنولوجيا المعلومات والمجتمع",
      "الأمن السيبراني",
      "تطبيقات الويب",
      "تصميم الويب والوسائط",
    ]);
  });

  it("keeps the 559 source questions: 280 objective + 279 essay across 14 lessons", () => {
    expect(allGrade11Questions).toHaveLength(559);
    expect(GRADE11_QUESTION_COUNT).toBe(559);
    expect(grade11ObjectiveQuestions).toHaveLength(280);
    expect(GRADE11_OBJECTIVE_QUESTION_COUNT).toBe(280);
    expect(grade11EssayQuestions).toHaveLength(279);
    expect(GRADE11_ESSAY_QUESTION_COUNT).toBe(279);
    expect(grade11QuestionCountForLesson("g11-1-2")).toBe(39);
    expect(grade11QuestionCountForLesson("g11-1-1")).toBe(40);
    expect(GRADE11_QUESTIONS_PER_LESSON).toEqual([
      40, 39, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40,
    ]);

    expect(grade11QuestionGroups).toHaveLength(14);
    expect(grade11QuestionGroups.map(group => group.lessonCode)).toEqual(
      EXPECTED_LESSONS.map(([code]) => code),
    );
    expect(grade11QuestionGroups.map(group => group.questions.length)).toEqual(
      EXPECTED_LESSONS.map(([, , , questionCount]) => questionCount),
    );
    expect(allGrade11Questions.map(question => question.order)).toEqual(
      Array.from({ length: 559 }, (_, index) => index + 1),
    );
    expect(new Set(allGrade11Questions.map(question => question.id)).size).toBe(
      559,
    );
    expect(
      allGrade11Questions.every(question => question.id.startsWith("g11-")),
    ).toBe(true);

    const grade10QuestionIds = new Set(
      allGrade10Questions.map(question => question.id),
    );
    let totalParts = 0;
    for (const group of grade11QuestionGroups) {
      const lesson = allGrade11Lessons.find(
        item => item.id === group.lessonId,
      )!;
      expect(group.lessonTitle).toBe(lesson.title);
      expect(group.lessonNumber).toBe(lesson.number);
      expect(group.chapter).toBe(lesson.chapter);
      expect(group.parts.reduce((sum, part) => sum + part.questions.length, 0)).toBe(
        group.questions.length,
      );
      expect(new Set(group.parts.flatMap(part => part.questions.map(q => q.id))).size).toBe(
        group.questions.length,
      );
      expect(group.questions.map(question => question.questionNumber)).toEqual(
        Array.from({ length: group.questions.length }, (_, index) => index + 1),
      );
      for (const part of group.parts) {
        expect(part.title.trim().length).toBeGreaterThan(2);
        expect(part.questions.length).toBeGreaterThan(0);
      }
      totalParts += group.parts.length;
      for (const question of group.questions) {
        expect(question.lessonId).toBe(lesson.id);
        expect(question.lessonCode).toBe(lesson.lessonCode);
        expect(question.numberLabel).toBe(
          `${lesson.lessonCode}/${question.questionNumber}`,
        );
        expect(question.id).toBe(
          `g11-${lesson.lessonCode}-q${String(question.questionNumber).padStart(2, "0")}`,
        );
        expect(question.reference).toMatch(/^الدرس \d+-\d+، ص/);
        expect(grade10QuestionIds.has(question.id)).toBe(false);
        expect(question.question.trim().length).toBeGreaterThan(2);
      }
    }
    expect(totalParts).toBeGreaterThan(14);
  });

  it("keeps every objective question as 4-option MCQ with its answer and explanation", () => {
    for (const question of grade11ObjectiveQuestions) {
      expect(question.kind, question.id).toBe("objective");
      expect(question.options, question.id).toHaveLength(4);
      expect(new Set(question.options).size, question.id).toBe(4);
      expect(question.options.every(option => !/^[أ-د]\s*\./.test(option))).toBe(
        true,
      );
      expect(question.answer, question.id).toBeGreaterThanOrEqual(0);
      expect(question.answer, question.id).toBeLessThan(4);
      expect(question.options[question.answer]).toBe(question.answerText);
      expect(question.answerText.trim().length).toBeGreaterThan(0);
      expect(question.explanation.trim().length).toBeGreaterThan(3);
      expect(question.explanation).not.toMatch(/^\*\*/);
    }
    const first = allGrade11Questions.find(
      question => question.id === "g11-1-1-q03",
    )!;
    expect(first).toMatchObject({
      kind: "objective",
      options: [
        "ظهور الهواتف الذكية",
        "انتشار الحواسيب الشخصية (PCs)",
        "انتشار الحوسبة السحابية",
        "إتاحة الإنترنت للاستخدام التجاري وظهور الويب",
      ],
      answer: 1,
      answerText: "انتشار الحواسيب الشخصية (PCs)",
      explanation:
        "لأن هذه الفترة شهدت انتشار الحواسب الشخصية وبداية استخدام الأفراد للحاسب.",
      reference: "الدرس 1-1، ص 6",
    });
    // Chapter 3 answers wrap the letter/body in Markdown bold in the source.
    const ch3 = allGrade11Questions.find(
      question => question.id === "g11-3-1-q03",
    )!;
    expect(ch3).toMatchObject({
      kind: "objective",
      answer: 0,
      answerText: "ثلاث طبقات.",
      explanation:
        "في النموذج التعليمي المبسط يُقسم تطبيق الويب إلى واجهة أمامية وواجهة خلفية وطبقة بيانات.",
    });
  });

  it("keeps every essay question as essay with its model answer and no automatic grading", () => {
    for (const question of grade11EssayQuestions) {
      expect(question.kind, question.id).toBe("essay");
      expect("options" in question, question.id).toBe(false);
      expect("answer" in question, question.id).toBe(false);
      expect(question.modelAnswer.trim().length, question.id).toBeGreaterThan(3);
      expect(question.modelAnswer, question.id).not.toMatch(/\[الدرس/);
    }
    const first = allGrade11Questions.find(
      question => question.id === "g11-1-1-q01",
    )!;
    expect(first).toMatchObject({
      kind: "essay",
      question:
        "اشرح تطور تكنولوجيا المعلومات في الفترة الممتدة من الأربعينيات إلى الستينيات موضحًا استخدامها الأساسي في تلك الفترة؟",
      modelAnswer:
        "ظهرت الحواسيب الإلكترونية (ومنها ENIAC) باستخدام الصمامات المفرغة، وكانت الحواسيب الأولى تملأ غرفة بأكملها؛ واستُخدمت أساسًا للأغراض العسكرية والحسابات العلمية.",
      reference: "الدرس 1-1، ص 5–6",
    });
  });

  it("preserves lessons' tables and the JSON code sample without internal source mentions", () => {
    const lessonTables = allGrade11Lessons.flatMap(lesson => lesson.tables);
    expect(lessonTables.length).toBe(30);
    for (const table of lessonTables) {
      expect(table.headers.length).toBeGreaterThan(1);
      expect(table.rows.length).toBeGreaterThan(0);
      for (const row of table.rows) {
        expect(row).toHaveLength(table.headers.length);
      }
    }
    const lesson32 = allGrade11Lessons.find(lesson => lesson.lessonCode === "3-2")!;
    const codeBlock = lesson32.explanationBlocks.find(block => block.kind === "code");
    expect(codeBlock).toMatchObject({ kind: "code", language: "json" });
    if (codeBlock?.kind === "code") {
      expect(codeBlock.code).toContain('"city": "Cairo"');
      expect(codeBlock.code).toContain('"temperature": 31');
    }
    const lesson32Text = allStrings(lesson32.explanationBlocks).join("\n");
    expect(lesson32Text).toContain("`HTTP`");
    expect(lesson32Text).toContain("`HTTPS`");

    const strings = [
      ...allStrings(allGrade11Lessons),
      ...allStrings(allGrade11Questions),
    ];
    for (const value of strings) {
      for (const forbidden of FORBIDDEN_TERMS) {
        expect(value, value).not.toMatch(forbidden);
      }
    }
  });

  it("keeps the question bank open from first entry and helpers independent from Grade 10", () => {
    const schoolIds = allGrade11Lessons.map(lesson => lesson.id);
    expect(areAllGrade11LessonsComplete([])).toBe(false);
    expect(areAllGrade11LessonsComplete(schoolIds.slice(0, -1))).toBe(false);
    expect(areAllGrade11LessonsComplete(schoolIds)).toBe(true);
    expect(completedGrade11LessonCount([])).toBe(0);
    expect(completedGrade11LessonCount(schoolIds)).toBe(14);
    expect(completedGrade11LessonCount(allGrade10Lessons.map(item => item.id))).toBe(0);
  });
});

describe("Grade 11 platform track data reuses Grade 10 content", () => {
  it("derives 8 lessons and 184 questions with independent g11p ids and identical content", () => {
    expect(allGrade11PlatformLessons).toHaveLength(8);
    expect(GRADE11_PLATFORM_LESSON_COUNT).toBe(8);
    expect(allGrade11PlatformQuestions).toHaveLength(184);
    expect(GRADE11_PLATFORM_QUESTION_COUNT).toBe(184);
    expect(GRADE11_PLATFORM_QUESTION_COUNTS).toEqual([
      24, 24, 24, 24, 24, 24, 24, 16,
    ]);
    expect(grade11PlatformQuestionGroups.map(group => group.questions.length)).toEqual([
      24, 24, 24, 24, 24, 24, 24, 16,
    ]);
    expect(
      allGrade11PlatformLessons.every(lesson => lesson.id.startsWith("g11p-")),
    ).toBe(true);
    expect(
      allGrade11PlatformQuestions.every(question => question.id.startsWith("g11p-")),
    ).toBe(true);
    expect(
      allGrade11PlatformQuestions.every(question =>
        question.lessonId.startsWith("g11p-"),
      ),
    ).toBe(true);

    const grade10LessonIds = new Set(allGrade10PlatformLessons.map(lesson => lesson.id));
    const grade10QuestionIds = new Set(allGrade10PlatformQuestions.map(question => question.id));
    expect(
      allGrade11PlatformLessons.some(lesson => grade10LessonIds.has(lesson.id)),
    ).toBe(false);
    expect(
      allGrade11PlatformQuestions.some(question => grade10QuestionIds.has(question.id)),
    ).toBe(false);

    expect(
      JSON.parse(
        JSON.stringify(allGrade11PlatformLessons).replaceAll("g11p-", "g10p-"),
      ),
    ).toEqual(JSON.parse(JSON.stringify(allGrade10PlatformLessons)));
    expect(
      JSON.parse(
        JSON.stringify(allGrade11PlatformQuestions).replaceAll("g11p-", "g10p-"),
      ),
    ).toEqual(JSON.parse(JSON.stringify(allGrade10PlatformQuestions)));

    expect(areAllGrade11PlatformLessonsComplete([])).toBe(false);
    expect(
      areAllGrade11PlatformLessonsComplete(
        allGrade11PlatformLessons.map(lesson => lesson.id),
      ),
    ).toBe(true);
    expect(
      completedGrade11PlatformLessonCount(
        allGrade11PlatformLessons.slice(0, 3).map(lesson => lesson.id),
      ),
    ).toBe(3);
    expect(
      completedGrade11PlatformLessonCount(
        allGrade10PlatformLessons.map(lesson => lesson.id),
      ),
    ).toBe(0);
  });
});
