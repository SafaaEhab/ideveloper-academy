import { describe, expect, it } from "vitest";
import {
  GRADE11_ESSAY_QUESTION_COUNT,
  GRADE11_LESSON_COUNT,
  GRADE11_OBJECTIVE_QUESTION_COUNT,
  GRADE11_PLATFORM_TOTAL_LESSON_COUNT,
  GRADE11_PLATFORM_TOTAL_QUESTION_COUNT,
  GRADE11_QUESTION_BANK_PHASE,
  GRADE11_QUESTION_COUNT,
  GRADE11_QUESTIONS_PER_LESSON,
  allGrade11Lessons,
  allGrade11Questions,
  areAllGrade11LessonsComplete,
  completedGrade11LessonCount,
  completedGrade11PlatformTotalLessonCount,
  grade11Chapters,
  grade11EssayQuestions,
  grade11ObjectiveQuestions,
  grade11Phases,
  grade11QuestionCountForLesson,
  grade11QuestionGroups,
} from "./grade11Curriculum";
import {
  GRADE11_PLATFORM_LESSON_COUNT,
  GRADE11_PLATFORM_OBJECTIVE_QUESTION_COUNT,
  GRADE11_PLATFORM_QUESTION_COUNT,
  GRADE11_PLATFORM_QUESTION_COUNTS,
  GRADE11_PLATFORM_WRITTEN_QUESTION_COUNT,
  allGrade11PlatformLessons,
  allGrade11PlatformQuestions,
  areAllGrade11PlatformLessonsComplete,
  completedGrade11PlatformLessonCount,
  grade11PlatformObjectiveQuestions,
  grade11PlatformQuestionGroups,
  grade11PlatformWrittenQuestions,
} from "./grade11PlatformCurriculum";
import {
  GRADE11_PYTHON_LESSON_COUNT,
  GRADE11_PYTHON_OBJECTIVE_QUESTION_COUNT,
  GRADE11_PYTHON_QUESTION_COUNT,
  GRADE11_PYTHON_WRITTEN_QUESTION_COUNT,
  allGrade11PlatformPythonLessons,
  allGrade11PlatformPythonQuestions,
  areAllGrade11PythonLessonsComplete,
  completedGrade11PythonLessonCount,
  grade11PlatformPythonObjectiveQuestions,
  grade11PlatformPythonQuestionGroups,
  grade11PlatformPythonWrittenQuestions,
} from "./grade11PlatformPythonCurriculum";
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

describe("Grade 11 platform JavaScript branch", () => {
  const JS_FORBIDDEN_TERMS = [
    /qureo/i,
    /الملزمة/,
    /صفحات\s*PDF/i,
    /موضوعات\s*لاحقة/,
    /python-javascript-summary/i,
    /opencode/i,
    /الملخص/,
  ];

  it("publishes 14 ordered JavaScript lessons with idea, example/output and common mistake", () => {
    expect(allGrade11PlatformLessons).toHaveLength(14);
    expect(GRADE11_PLATFORM_LESSON_COUNT).toBe(14);
    expect(allGrade11PlatformLessons.map(lesson => lesson.number)).toEqual(
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
    );
    expect(allGrade11PlatformLessons.map(lesson => lesson.id)).toEqual([
      "g11js-1",
      "g11js-2",
      "g11js-3",
      "g11js-4",
      "g11js-5",
      "g11js-6",
      "g11js-7",
      "g11js-8",
      "g11js-9",
      "g11js-10",
      "g11js-11",
      "g11js-12",
      "g11js-13",
      "g11js-14",
    ]);
    expect(allGrade11PlatformLessons.map(lesson => lesson.title)).toEqual([
      "البداية وconsole.log",
      "الحسابات والنصوص",
      "المتغيرات: let وconst",
      "أنواع البيانات والتحويل",
      "الشرط if وelse if وelse",
      "المقارنة والعوامل المنطقية",
      "switch وباقي القسمة",
      "التكرار: while وfor",
      "الدوال وإرجاع النتائج",
      "المصفوفات: إنشاء ووصول وطول",
      "عمليات المصفوفة وfor...of",
      "HTML وCSS وجافا سكريبت في صفحة",
      "شروط وتكرار متقدم والمخطط الانسيابي",
      "بناء موقع صغير خطوة بخطوة",
    ]);

    for (const lesson of allGrade11PlatformLessons) {
      expect(lesson.sections.map(section => section.title), lesson.id).toEqual([
        "الفكرة ببساطة",
        "مثال وناتج",
        "خطأ شائع",
      ]);
      const blocks = lesson.sections.flatMap(section => section.blocks);
      const paragraph = blocks.find(block => block.kind === "paragraph");
      expect(paragraph, lesson.id).toBeDefined();
      if (paragraph && paragraph.kind === "paragraph") {
        expect(paragraph.text.trim().length, lesson.id).toBeGreaterThan(0);
        expect(paragraph.text, lesson.id).not.toMatch(
          /\*\*(?:الفكرة|مثال|الناتج|خطأ)/,
        );
        expect(paragraph.text, lesson.id).not.toContain("`");
      }
      const code = blocks.find(block => block.kind === "code");
      expect(code, lesson.id).toBeDefined();
      if (code && code.kind === "code") {
        expect(code.code.trim().length, lesson.id).toBeGreaterThan(0);
        expect(code.output.trim().length, lesson.id).toBeGreaterThan(0);
        expect(code.code, lesson.id).toMatch(
          /console\.log|let |const |function |switch|for |while|if |<h1|<input|<button/,
        );
      }
      const mistake = blocks.find(
        block => block.kind === "callout" && block.tone === "warning",
      );
      expect(mistake, lesson.id).toBeDefined();
      if (mistake && mistake.kind === "callout") {
        expect(mistake.text.trim().length, lesson.id).toBeGreaterThan(0);
      }
    }

    const strings = allStrings(allGrade11PlatformLessons);
    for (const value of strings) {
      for (const forbidden of JS_FORBIDDEN_TERMS) {
        expect(value, value).not.toMatch(forbidden);
      }
    }
  });

  it("publishes 27 JavaScript exercises in a separate bank covering all requested exercise families", () => {
    expect(allGrade11PlatformQuestions).toHaveLength(27);
    expect(GRADE11_PLATFORM_QUESTION_COUNT).toBe(27);
    expect(GRADE11_PLATFORM_OBJECTIVE_QUESTION_COUNT).toBe(5);
    expect(GRADE11_PLATFORM_WRITTEN_QUESTION_COUNT).toBe(22);
    expect(grade11PlatformObjectiveQuestions).toHaveLength(5);
    expect(grade11PlatformWrittenQuestions).toHaveLength(22);
    expect(GRADE11_PLATFORM_QUESTION_COUNTS).toEqual(Array(14).fill(1));
    expect(
      allGrade11PlatformQuestions.map(question => question.order),
    ).toEqual(Array.from({ length: 27 }, (_, index) => index + 1));
    expect(
      new Set(allGrade11PlatformQuestions.map(question => question.id)).size,
    ).toBe(27);
    expect(
      allGrade11PlatformQuestions.every(question =>
        question.id.startsWith("g11js-"),
      ),
    ).toBe(true);
    expect(
      grade11PlatformQuestionGroups.map(group => group.questions.length),
    ).toEqual([...Array(14).fill(1), 5, 4, 4]);
    expect(grade11PlatformQuestionGroups).toHaveLength(17);

    expect(
      allGrade11PlatformQuestions.filter(question =>
        question.label.startsWith("جافا-"),
      ),
    ).toHaveLength(14);
    expect(
      allGrade11PlatformQuestions.filter(question =>
        question.label.startsWith("توقع-"),
      ),
    ).toHaveLength(5);
    expect(
      allGrade11PlatformQuestions.filter(question =>
        question.label.startsWith("تصحيح-"),
      ),
    ).toHaveLength(4);
    expect(
      allGrade11PlatformQuestions.filter(question =>
        question.label.startsWith("تطبيق-"),
      ),
    ).toHaveLength(4);

    const grade10LessonIds = new Set(
      allGrade10PlatformLessons.map(lesson => lesson.id),
    );
    const grade10QuestionIds = new Set(
      allGrade10PlatformQuestions.map(question => question.id),
    );
    const pythonQuestionIds = new Set(
      allGrade11PlatformPythonQuestions.map(question => question.id),
    );
    expect(
      allGrade11PlatformLessons.some(lesson => grade10LessonIds.has(lesson.id)),
    ).toBe(false);
    expect(
      allGrade11PlatformQuestions.some(
        question =>
          grade10QuestionIds.has(question.id) ||
          pythonQuestionIds.has(question.id),
      ),
    ).toBe(false);
    expect(allGrade10PlatformLessons).toHaveLength(8);
    expect(allGrade10PlatformQuestions).toHaveLength(184);

    for (const question of allGrade11PlatformQuestions) {
      expect(question.prompt.trim().length, question.id).toBeGreaterThan(0);
      expect(question.explanation.trim().length, question.id).toBeGreaterThan(0);
      if (question.kind === "objective") {
        expect(question.options.length, question.id).toBeGreaterThanOrEqual(2);
        expect(question.answer, question.id).toBeGreaterThanOrEqual(0);
        expect(question.answer, question.id).toBeLessThan(
          question.options.length,
        );
        expect(question.answerText, question.id).toBe(
          question.options[question.answer],
        );
      } else {
        expect(question.modelAnswerCode.trim().length, question.id).toBeGreaterThan(
          0,
        );
      }
    }

    const allText = allStrings([
      allGrade11PlatformLessons,
      allGrade11PlatformQuestions,
    ]).join("\n");
    for (const keyword of [
      "console.log",
      "let",
      "const",
      "else if",
      "switch",
      "while",
      "for...of",
      "function",
      "return",
      "HTML",
      "CSS",
      "querySelector",
      "onclick",
      "المخطط الانسيابي",
      "بناء موقع صغير",
    ]) {
      expect(allText, keyword).toContain(keyword);
    }

    for (const value of allStrings(allGrade11PlatformQuestions)) {
      for (const forbidden of JS_FORBIDDEN_TERMS) {
        expect(value, value).not.toMatch(forbidden);
      }
    }
  });

  it("keeps new JavaScript helpers independent from Grade 10 and Python", () => {
    const jsIds = allGrade11PlatformLessons.map(lesson => lesson.id);
    const pythonIds = allGrade11PlatformPythonLessons.map(lesson => lesson.id);
    expect(areAllGrade11PlatformLessonsComplete([])).toBe(false);
    expect(areAllGrade11PlatformLessonsComplete(jsIds.slice(0, -1))).toBe(false);
    expect(areAllGrade11PlatformLessonsComplete(jsIds)).toBe(true);
    expect(completedGrade11PlatformLessonCount(jsIds.slice(0, 3))).toBe(3);
    expect(completedGrade11PlatformLessonCount(pythonIds)).toBe(0);
    expect(
      completedGrade11PlatformLessonCount(
        allGrade10PlatformLessons.map(lesson => lesson.id),
      ),
    ).toBe(0);
  });
});

describe("Grade 11 platform Python branch", () => {
  const PYTHON_FORBIDDEN_TERMS = [
    /الملزمة/,
    /صفحات\s*PDF/i,
    /موضوعات\s*لاحقة/,
    /python-javascript-summary/i,
    /opencode/i,
    /الملخص/,
  ];

  it("publishes 12 ordered Python lessons with idea, example/output and common mistake", () => {
    expect(allGrade11PlatformPythonLessons).toHaveLength(12);
    expect(GRADE11_PYTHON_LESSON_COUNT).toBe(12);
    expect(allGrade11PlatformPythonLessons.map(lesson => lesson.number)).toEqual(
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    );
    expect(allGrade11PlatformPythonLessons.map(lesson => lesson.id)).toEqual([
      "g11py-1",
      "g11py-2",
      "g11py-3",
      "g11py-4",
      "g11py-5",
      "g11py-6",
      "g11py-7",
      "g11py-8",
      "g11py-9",
      "g11py-10",
      "g11py-11",
      "g11py-12",
    ]);
    expect(allGrade11PlatformPythonLessons.map(lesson => lesson.title)).toEqual([
      "البداية والطباعة",
      "الحسابات والنصوص",
      "المتغيرات وأنواع البيانات",
      "الشرط if",
      "if وelse وelif",
      "المقارنات والعوامل المنطقية وbool",
      "التكرار: while وfor",
      "الدوال: تعريف واستدعاء وإرجاع",
      "دوال متقدمة وإرجاع أكثر من قيمة",
      "القوائم: إنشاء ووصول وتعديل",
      "القوائم مع التكرار والحسابات",
      "المخطط الانسيابي وخطة الحل",
    ]);

    for (const lesson of allGrade11PlatformPythonLessons) {
      expect(lesson.sections.map(section => section.title), lesson.id).toEqual([
        "الفكرة ببساطة",
        "مثال وناتج",
        "خطأ شائع",
      ]);
      const blocks = lesson.sections.flatMap(section => section.blocks);
      const code = blocks.find(block => block.kind === "code");
      expect(code, lesson.id).toBeDefined();
      if (code && code.kind === "code") {
        expect(code.code.trim().length, lesson.id).toBeGreaterThan(0);
        expect(code.output.trim().length, lesson.id).toBeGreaterThan(0);
        expect(code.code, lesson.id).toMatch(/print|if |for |def |input|append|=/);
      }
      const mistake = blocks.find(
        block => block.kind === "callout" && block.tone === "warning",
      );
      expect(mistake, lesson.id).toBeDefined();
    }

    const strings = allStrings(allGrade11PlatformPythonLessons);
    for (const value of strings) {
      for (const forbidden of PYTHON_FORBIDDEN_TERMS) {
        expect(value, value).not.toMatch(forbidden);
      }
    }
  });

  it("publishes 25 exercises in a separate bank with answers and explanations", () => {
    expect(allGrade11PlatformPythonQuestions).toHaveLength(25);
    expect(GRADE11_PYTHON_QUESTION_COUNT).toBe(25);
    expect(GRADE11_PYTHON_OBJECTIVE_QUESTION_COUNT).toBe(5);
    expect(GRADE11_PYTHON_WRITTEN_QUESTION_COUNT).toBe(20);
    expect(grade11PlatformPythonObjectiveQuestions).toHaveLength(5);
    expect(grade11PlatformPythonWrittenQuestions).toHaveLength(20);
    expect(
      allGrade11PlatformPythonQuestions.map(question => question.order),
    ).toEqual(Array.from({ length: 25 }, (_, index) => index + 1));
    expect(
      new Set(allGrade11PlatformPythonQuestions.map(question => question.id))
        .size,
    ).toBe(25);
    expect(
      allGrade11PlatformPythonQuestions.every(question =>
        question.id.startsWith("g11py-"),
      ),
    ).toBe(true);

    const jsIds = new Set(allGrade11PlatformQuestions.map(question => question.id));
    const grade10Ids = new Set(
      allGrade10PlatformQuestions.map(question => question.id),
    );
    expect(
      allGrade11PlatformPythonQuestions.some(
        question => jsIds.has(question.id) || grade10Ids.has(question.id),
      ),
    ).toBe(false);

    expect(grade11PlatformPythonQuestionGroups).toHaveLength(15);
    expect(
      new Set(grade11PlatformPythonQuestionGroups.map(group => group.id)).size,
    ).toBe(15);
    expect(
      grade11PlatformPythonQuestionGroups.reduce(
        (total, group) => total + group.questions.length,
        0,
      ),
    ).toBe(25);

    for (const question of allGrade11PlatformPythonQuestions) {
      expect(question.prompt.trim().length, question.id).toBeGreaterThan(0);
      expect(question.explanation.trim().length, question.id).toBeGreaterThan(
        0,
      );
      if (question.kind === "objective") {
        expect(question.options.length, question.id).toBeGreaterThanOrEqual(2);
        expect(question.answer, question.id).toBeGreaterThanOrEqual(0);
        expect(question.answer, question.id).toBeLessThan(
          question.options.length,
        );
        expect(question.answerText, question.id).toBe(
          question.options[question.answer],
        );
      } else {
        expect(question.modelAnswerCode.trim().length, question.id).toBeGreaterThan(
          0,
        );
      }
    }

    for (const value of allStrings(allGrade11PlatformPythonQuestions)) {
      for (const forbidden of PYTHON_FORBIDDEN_TERMS) {
        expect(value, value).not.toMatch(forbidden);
      }
    }
  });

  it("keeps Python progress helpers and platform totals independent", () => {
    const pythonIds = allGrade11PlatformPythonLessons.map(lesson => lesson.id);
    const jsIds = allGrade11PlatformLessons.map(lesson => lesson.id);
    expect(areAllGrade11PythonLessonsComplete([])).toBe(false);
    expect(
      areAllGrade11PythonLessonsComplete(pythonIds.slice(0, -1)),
    ).toBe(false);
    expect(areAllGrade11PythonLessonsComplete(pythonIds)).toBe(true);
    expect(completedGrade11PythonLessonCount(pythonIds.slice(0, 4))).toBe(4);
    expect(completedGrade11PythonLessonCount(jsIds)).toBe(0);
    expect(completedGrade11PlatformLessonCount(pythonIds)).toBe(0);
    expect(GRADE11_PLATFORM_TOTAL_LESSON_COUNT).toBe(26);
    expect(GRADE11_PLATFORM_TOTAL_QUESTION_COUNT).toBe(52);
    expect(
      completedGrade11PlatformTotalLessonCount([
        ...jsIds.slice(0, 2),
        ...pythonIds.slice(0, 3),
      ]),
    ).toBe(5);
  });
});
