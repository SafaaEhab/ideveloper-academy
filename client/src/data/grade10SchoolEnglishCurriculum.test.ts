import { describe, expect, it } from "vitest";
import {
  GRADE10_ENGLISH_QUESTION_BANK_PHASE,
  GRADE10_ENGLISH_LESSON_COUNT,
  GRADE10_ENGLISH_QUESTION_COUNT,
  GRADE10_ENGLISH_QUESTION_COUNTS,
  allGrade10SchoolEnglishLessons,
  allGrade10SchoolEnglishQuestions,
  areAllGrade10SchoolEnglishLessonsComplete,
  completedEnglishLessonCount,
  grade10EnglishPhases,
  schoolEnglishQuestionBank,
  schoolEnglishQuickQuestions,
} from "./grade10SchoolEnglishCurriculum";
import {
  allGrade10Lessons,
  allGrade10Questions,
  questionBank as arabicQuestionBank,
  quickTrainingQuestions as arabicQuickQuestions,
} from "./grade10Curriculum";
import type { Grade10InlineBlock } from "./grade10Lessons";

const ARABIC_RE = /[\u0600-\u06FF]/;
const FORBIDDEN_TEXT_RE =
  /\[U\d|\*\*|\(✓\/✗\)|\(Multiple choice\)|(?:^|\n)\s*#{1,6}\s|(?:^|\n)\s*>\s|\bAnswer:/;
const REFERENCE_RE =
  /^Unit \d+, Lesson \d+(?:, pp?\. [^;]+)?(?:; Unit \d+, Lesson \d+(?:, pp?\. [^;]+)?)*$/;
const RAW_REFERENCE_RE =
  /^U\d+\/L\d+(?:, pp?\.\s*[^;]+)?(?:; U\d+\/L\d+(?:, pp?\.\s*[^;]+)?)*$/;

function validateBlocks(blocks: Grade10InlineBlock[], label: string) {
  for (const [index, block] of blocks.entries()) {
    const where = `${label} block ${index}`;
    if (block.kind === "table") {
      expect(block.headers.length, where).toBeGreaterThanOrEqual(2);
      expect(block.rows.length, where).toBeGreaterThan(0);
      for (const row of block.rows) {
        expect(row.length, where).toBe(block.headers.length);
        // Blank cells are preserved verbatim when the source table leaves one empty.
        for (const cell of row) {
          expect(cell, where).not.toMatch(ARABIC_RE);
        }
      }
    } else if (block.kind === "list") {
      expect(block.items.length, where).toBeGreaterThan(0);
      for (const item of block.items) {
        expect(item.trim(), where).not.toBe("");
        expect(item, where).not.toMatch(ARABIC_RE);
      }
    } else {
      expect(block.text.trim(), where).not.toBe("");
      expect(block.text, where).not.toMatch(ARABIC_RE);
    }
  }
}

describe("Grade10 School Curriculum — English data", () => {
  it("has exactly 18 lessons mapped to the same textbook units/lessons as the source", () => {
    expect(GRADE10_ENGLISH_LESSON_COUNT).toBe(18);
    expect(allGrade10SchoolEnglishLessons).toHaveLength(18);
    expect(allGrade10SchoolEnglishLessons.map(lesson => lesson.id)).toEqual(
      Array.from({ length: 18 }, (_, index) => `g10e-${index + 1}`),
    );
    expect(
      allGrade10SchoolEnglishLessons.map(lesson => [
        lesson.number,
        lesson.textbookUnit,
        lesson.textbookLesson,
      ]),
    ).toEqual([
      [1, 1, 1],
      [2, 1, 2],
      [3, 2, 1],
      [4, 2, 2],
      [5, 2, 3],
      [6, 3, 1],
      [7, 3, 2],
      [8, 3, 3],
      [9, 6, 2],
      [10, 6, 3],
      [11, 6, 4],
      [12, 6, 5],
      [13, 6, 6],
      [14, 6, 8],
      [15, 6, 10],
      [16, 7, 1],
      [17, 7, 2],
      [18, 7, 3],
    ]);
    expect(
      allGrade10SchoolEnglishLessons.map(lesson => lesson.unitTitle),
    ).toEqual([
      "What is Information?",
      "What is Information?",
      "Regulations and Rights in the Information Society",
      "Regulations and Rights in the Information Society",
      "Regulations and Rights in the Information Society",
      "Information Security",
      "Information Security",
      "Information Security",
      "Information Design",
      "Information Design",
      "Information Design",
      "Information Design",
      "Information Design",
      "Information Design",
      "Information Design",
      "Computers",
      "Computers",
      "Computers",
    ]);
    expect(
      allGrade10SchoolEnglishLessons.map(lesson => lesson.title),
    ).toEqual([
      "Information and Media",
      "Information Ethics",
      "Personal Information",
      "Intellectual Property Rights",
      "Utilization and Disclosure of Information",
      "Threats and Countermeasures in Information Security (1)",
      "Threats and Countermeasures in Information Security (2)",
      "Threats and Countermeasures in Information Security (3)",
      "Binary and Amount of Information",
      "Hexadecimal",
      "Digital Representation of Characters",
      "Numerical Calculations (1)",
      "Numerical Calculations (2)",
      "Digitization of Images",
      "Information Design",
      "Computer Configuration",
      "Computer Software",
      "Logic Circuits",
    ]);
    expect(
      allGrade10SchoolEnglishLessons.every(
        lesson =>
          lesson.reference.startsWith("Chapter ") &&
          lesson.subtitle === lesson.reference &&
          lesson.heroImage === "/curriculum/grade10/hero-bac-ai.jpg" &&
          lesson.kind === "core" &&
          lesson.sections.length === 0 &&
          lesson.quiz.length === 0,
      ),
    ).toBe(true);
    expect(JSON.stringify(allGrade10SchoolEnglishLessons)).not.toMatch(ARABIC_RE);
  });

  it("keeps every lesson section, definition, warning and table complete and clean", () => {
    for (const lesson of allGrade10SchoolEnglishLessons) {
      expect(lesson.explanationBlocks.length, lesson.id).toBeGreaterThan(0);
      validateBlocks(lesson.explanationBlocks, `${lesson.id} explanation`);
      validateBlocks(lesson.definitions, `${lesson.id} definitions`);
      validateBlocks(lesson.warnings, `${lesson.id} warnings`);
      expect(
        lesson.tables,
        lesson.id,
      ).toEqual(
        lesson.explanationBlocks.filter(block => block.kind === "table"),
      );
      const isEarlyUnit = lesson.textbookUnit >= 1 && lesson.textbookUnit <= 3;
      if (isEarlyUnit) {
        expect(lesson.idea, lesson.id).toBeTruthy();
        expect(lesson.idea, lesson.id).not.toMatch(ARABIC_RE);
        expect(lesson.definitions.length, lesson.id).toBeGreaterThan(0);
        expect(lesson.warnings.length, lesson.id).toBeGreaterThan(0);
      } else {
        // Later units keep their memorization points inline as booklet sections.
        expect(lesson.idea, lesson.id).toBeNull();
        expect(lesson.definitions, lesson.id).toEqual([]);
        expect(lesson.warnings, lesson.id).toEqual([]);
        expect(
          lesson.explanationBlocks.some(
            block =>
              block.kind === "heading" &&
              /points to memorize/i.test(block.text),
          ),
          lesson.id,
        ).toBe(true);
      }
    }
    // Key content anchors from the attached source are present.
    const first = allGrade10SchoolEnglishLessons[0]!;
    expect(first.explanationBlocks.some(block => block.kind === "table")).toBe(true);
    expect(JSON.stringify(first)).toContain("Data, Information, and Knowledge");
    expect(JSON.stringify(allGrade10SchoolEnglishLessons)).toContain(
      "Cloud storage is a recording medium",
    );
    expect(JSON.stringify(allGrade10SchoolEnglishLessons)).toContain(
      "the Internet is a propagation/transmission medium",
    );
    expect(JSON.stringify(allGrade10SchoolEnglishLessons)).toContain(
      "Half Adder Circuit and Full Adder Circuit",
    );
  });

  it("mirrors the Arabic 271-question structure: 253 weekly + 18 quick in the same order", () => {
    expect(GRADE10_ENGLISH_QUESTION_COUNT).toBe(271);
    expect(GRADE10_ENGLISH_QUESTION_COUNTS).toEqual({ weekly: 253, quick: 18 });
    expect(schoolEnglishQuestionBank).toHaveLength(12);
    expect(schoolEnglishQuickQuestions).toHaveLength(18);
    expect(allGrade10SchoolEnglishQuestions).toHaveLength(271);
    expect(
      schoolEnglishQuestionBank.reduce(
        (total, group) =>
          total +
          group.parts.reduce((sum, part) => sum + part.questions.length, 0),
        0,
      ),
    ).toBe(253);

    expect(schoolEnglishQuestionBank.map(group => group.id)).toEqual(
      arabicQuestionBank.map(group => group.id),
    );
    expect(
      schoolEnglishQuestionBank.map(group =>
        group.parts.map(part => [part.id, part.questions.length]),
      ),
    ).toEqual(
      arabicQuestionBank.map(group =>
        group.parts.map(part => [part.id, part.questions.length]),
      ),
    );

    const englishQuestions = [
      ...schoolEnglishQuestionBank.flatMap(group =>
        group.parts.flatMap(part => part.questions),
      ),
      ...schoolEnglishQuickQuestions,
    ];
    expect(englishQuestions.map(question => question.id)).toEqual(
      allGrade10SchoolEnglishQuestions.map(question => question.id),
    );
    expect(englishQuestions.map(question => question.order)).toEqual(
      Array.from({ length: 271 }, (_, index) => index + 1),
    );
    expect(englishQuestions.map(question => question.originalType)).toEqual(
      allGrade10Questions.map(question => question.originalType),
    );
    expect(englishQuestions.map(question => question.lessonNumber)).toEqual(
      allGrade10Questions.map(question => question.lessonNumber),
    );
    expect(englishQuestions.map(question => question.lessonId)).toEqual(
      allGrade10Questions.map(question =>
        question.lessonId.replace(/^g10-/, "g10e-"),
      ),
    );
    expect(englishQuestions.map(question => question.unitId)).toEqual(
      allGrade10Questions.map(question => question.unitId),
    );
    expect(englishQuestions.map(question => question.kind)).toEqual(
      allGrade10Questions.map(question => question.kind),
    );
    expect(schoolEnglishQuickQuestions.map(question => question.partQuestionIndex)).toEqual(
      Array.from({ length: 18 }, (_, index) => index + 1),
    );
    expect(schoolEnglishQuickQuestions.map(question => question.partId)).toEqual(
      Array.from({ length: 18 }, () => "quick"),
    );
    expect(
      schoolEnglishQuestionBank.every(group =>
        group.parts.every((part, partIndex) =>
          part.questions.every(
            (question, questionIndex) =>
              question.partQuestionIndex === questionIndex + 1 &&
              question.weekId === group.id &&
              question.partId === part.id &&
              question.partTitle === part.title &&
              part.id ===
                `w${String(group.id).padStart(2, "0")}-p${String(partIndex + 1).padStart(2, "0")}`,
          ),
        ),
      ),
    ).toBe(true);
  });

  it("satisfies the English question invariants and contains no source markup or Arabic", () => {
    const counts = { truefalse: 0, mcq: 0, essay: 0 };
    const lessonById = new Map(
      allGrade10SchoolEnglishLessons.map(lesson => [lesson.id, lesson]),
    );
    for (const question of allGrade10SchoolEnglishQuestions) {
      counts[question.originalType] += 1;
      expect(question.kind, question.id).toBe(
        question.originalType === "truefalse" ? "truefalse" : "mcq",
      );
      const expectedOptions = question.originalType === "truefalse" ? 2 : 4;
      expect(question.options, question.id).toHaveLength(expectedOptions);
      expect(new Set(question.options), question.id).toHaveProperty(
        "size",
        expectedOptions,
      );
      expect(question.answer, question.id).toBeGreaterThanOrEqual(0);
      expect(question.answer, question.id).toBeLessThan(expectedOptions);
      expect(question.options[question.answer], question.id).toBe(
        question.answerText,
      );
      expect(question.answerText.trim(), question.id).not.toBe("");
      expect(question.explanation.trim(), question.id).not.toBe("");
      expect(question.answerText, question.id).not.toMatch(ARABIC_RE);
      expect(question.explanation, question.id).not.toMatch(ARABIC_RE);
      for (const option of question.options) {
        expect(option.trim(), question.id).not.toBe("");
        expect(option, `${question.id} option`).not.toMatch(ARABIC_RE);
        expect(option, `${question.id} option`).not.toMatch(FORBIDDEN_TEXT_RE);
        if (option.includes("|")) {
          // Only truth-table answers/options may contain pipe syntax, with a valid separator row.
          expect(option, question.id).toMatch(/\|\s*-{3,}/);
        }
      }
      expect(question.question, question.id).not.toMatch(ARABIC_RE);
      expect(question.question, question.id).not.toMatch(FORBIDDEN_TEXT_RE);
      expect(question.question, question.id).not.toContain("|");
      expect(question.explanation, question.id).not.toMatch(FORBIDDEN_TEXT_RE);
      if (question.explanation.includes("|")) {
        expect(question.explanation, question.id).toMatch(/\|\s*-{3,}/);
      }
      expect(question.reference, question.id).toMatch(REFERENCE_RE);
      expect(question.referenceRaw, question.id).toMatch(RAW_REFERENCE_RE);
      expect(question.reference, question.id).not.toMatch(ARABIC_RE);
      expect(question.lessonTitle, question.id).not.toMatch(ARABIC_RE);
      expect(question.weekTitle, question.id).not.toMatch(ARABIC_RE);
      expect(question.partTitle, question.id).not.toMatch(ARABIC_RE);
      expect(question.numberLabel, question.id).not.toMatch(ARABIC_RE);
      expect(question.numberLabel, question.id).toMatch(/^(?:\d+|Choice \d+|True\/False)$/);
      expect(question.weekTitle, question.id).not.toMatch(/\bWeek 0\b/);
      if (question.source === "quick") {
        expect(question.weekId, question.id).toBe(0);
        expect(question.weekTitle, question.id).toBe(
          "Quick extra practice — one question per lesson",
        );
        expect(question.partTitle, question.id).toBe("Quick training");
      } else {
        expect(question.weekId, question.id).toBeGreaterThanOrEqual(1);
        expect(question.weekId, question.id).toBeLessThanOrEqual(12);
      }
      const lesson = lessonById.get(question.lessonId);
      expect(lesson, question.id).toBeDefined();
      expect(question.lessonNumber, question.id).toBe(lesson!.number);
      expect(question.lessonTitle, question.id).toBe(lesson!.title);
      expect(question.unitId, question.id).toBe(lesson!.textbookUnit);
      expect(lesson!.reference, question.id).toContain("Chapter ");
    }
    expect(counts).toEqual({ truefalse: 49, mcq: 67, essay: 155 });
    expect(
      new Set(allGrade10SchoolEnglishQuestions.map(question => question.id)).size,
    ).toBe(271);
  });

  it("defines English phase metadata and progress helpers independently of the Arabic track", () => {
    expect(grade10EnglishPhases.map(phase => [phase.id, phase.textbookUnit])).toEqual([
      [1, 1],
      [2, 2],
      [3, 3],
      [4, 6],
      [5, 7],
    ]);
    for (const phase of [...grade10EnglishPhases, GRADE10_ENGLISH_QUESTION_BANK_PHASE]) {
      expect(phase.en).not.toMatch(ARABIC_RE);
      expect(phase.meta).not.toMatch(ARABIC_RE);
    }
    expect(GRADE10_ENGLISH_QUESTION_BANK_PHASE.id).toBe(6);
    expect(GRADE10_ENGLISH_QUESTION_BANK_PHASE.en).toBe("Question Bank");
    expect(allGrade10Lessons).toHaveLength(18); // Arabic track counts stay unchanged.
    expect(arabicQuickQuestions).toHaveLength(18);

    const allIds = allGrade10SchoolEnglishLessons.map(lesson => lesson.id);
    expect(areAllGrade10SchoolEnglishLessonsComplete([])).toBe(false);
    expect(areAllGrade10SchoolEnglishLessonsComplete(allIds.slice(0, -1))).toBe(false);
    expect(areAllGrade10SchoolEnglishLessonsComplete(allIds)).toBe(true);
    expect(completedEnglishLessonCount([])).toBe(0);
    expect(completedEnglishLessonCount(["g10e-1", "unknown", "g10e-18"])).toBe(2);
    expect(completedEnglishLessonCount(allIds)).toBe(18);
  });
});
