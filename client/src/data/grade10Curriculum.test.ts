import { describe, expect, it } from "vitest";
import {
  allGrade10Lessons,
  allGrade10Questions,
  areAllGrade10LessonsComplete,
  curriculumPhases,
  QUESTION_BANK_PHASE,
  questionBank,
  quickTrainingQuestions,
  type Grade10Lesson,
  type Grade10Question,
} from "./grade10Curriculum";

/**
 * Numeric/content contract for the final Grade10 booklet Markdown:
 * 18 lessons, 271 questions (253 weekly + 18 quick training), every question
 * answered, explained, referenced and linked to its lesson.
 */

const ALLOWED_COORDS = new Set([
  "1-1", "1-2",
  "2-1", "2-2", "2-3",
  "3-1", "3-2", "3-3",
  "6-2", "6-3", "6-4", "6-5", "6-6", "6-8", "6-10",
  "7-1", "7-2", "7-3",
]);

const PHASE_BY_UNIT: Record<number, number> = { 1: 1, 2: 2, 3: 3, 6: 4, 7: 5 };

const weeklyQuestions = questionBank.flatMap(group =>
  group.parts.flatMap(part => part.questions),
);
const allQuestions = [...weeklyQuestions, ...quickTrainingQuestions];

function questionsForLesson(lesson: Grade10Lesson) {
  return allQuestions.filter(question => question.lessonId === lesson.id);
}

describe("Grade10 booklet lessons", () => {
  it("publishes exactly the booklet's 18 lessons in roadmap order", () => {
    expect(allGrade10Lessons).toHaveLength(18);
    expect(allGrade10Lessons.map(lesson => lesson.id)).toEqual(
      Array.from({ length: 18 }, (_, index) => `g10-${index + 1}`),
    );
    expect(allGrade10Lessons.map(lesson => lesson.number)).toEqual(
      Array.from({ length: 18 }, (_, index) => index + 1),
    );
  });

  it("covers only the allowed textbook units and lessons", () => {
    const coords = allGrade10Lessons.map(
      lesson => `${lesson.textbookUnit}-${lesson.textbookLesson}`,
    );
    expect(new Set(coords)).toEqual(ALLOWED_COORDS);
    expect(coords).toHaveLength(ALLOWED_COORDS.size);
    expect(allGrade10Lessons.map(lesson => lesson.textbookUnit)).not.toContain(4);
    expect(allGrade10Lessons.map(lesson => lesson.textbookUnit)).not.toContain(5);
    for (const lesson of allGrade10Lessons) {
      expect(lesson.phase).toBe(PHASE_BY_UNIT[lesson.textbookUnit]);
      expect(lesson.month).toBe(lesson.phase);
    }
  });

  it("keeps the existing five-phase roadmap and the question-bank phase", () => {
    expect(curriculumPhases).toHaveLength(5);
    expect(curriculumPhases.map(phase => phase.month)).toEqual([1, 2, 3, 4, 5]);
    expect(curriculumPhases.map(phase => phase.textbookUnit)).toEqual([1, 2, 3, 6, 7]);
    expect(QUESTION_BANK_PHASE.id).toBe(6);
    expect(QUESTION_BANK_PHASE.en).toBe("الأسئلة");
    expect(curriculumPhases.map(phase => phase.id)).not.toContain(
      QUESTION_BANK_PHASE.id,
    );
    expect(allGrade10Lessons.filter(lesson => lesson.phase === 6)).toHaveLength(0);
  });

  it("unlocks the question bank only after all 18 lessons are complete", () => {
    const allIds = allGrade10Lessons.map(lesson => lesson.id);
    expect(areAllGrade10LessonsComplete([])).toBe(false);
    expect(areAllGrade10LessonsComplete(allIds.slice(0, -1))).toBe(false);
    expect(
      areAllGrade10LessonsComplete(["unknown-lesson", ...allIds.slice(1)]),
    ).toBe(false);
    expect(areAllGrade10LessonsComplete(allIds)).toBe(true);
    expect(areAllGrade10LessonsComplete([...allIds, "extra-id"])).toBe(true);
  });

  it("stores each lesson's Arabic explanation, reference, tables and alerts", () => {
    let totalTables = 0;
    for (const lesson of allGrade10Lessons) {
      expect(lesson.reference, `${lesson.id} reference`).toMatch(/ص\s*\d/);
      expect(lesson.explanationBlocks.length, `${lesson.id} explanation`).toBeGreaterThan(0);
      expect(lesson.unitHeading).toContain("الوحدة");
      expect(lesson.title.length).toBeGreaterThan(2);
      totalTables += lesson.tables.length;
    }
    // Units 1–3 (first 8 lessons) carry the explicit booklet sections.
    for (const lesson of allGrade10Lessons.slice(0, 8)) {
      expect(lesson.idea, `${lesson.id} idea`).toBeTruthy();
      expect(lesson.definitions.length, `${lesson.id} definitions`).toBeGreaterThan(0);
      expect(lesson.warnings.length, `${lesson.id} warnings`).toBeGreaterThan(0);
    }
    // Unit 6 lessons 3+ and Unit 7 keep their memory-points headings inline.
    for (const lesson of allGrade10Lessons.slice(8)) {
      const text = JSON.stringify(lesson.explanationBlocks);
      expect(text, `${lesson.id} memory points`).toContain("نقاط الحفظ");
    }
    expect(totalTables).toBeGreaterThanOrEqual(18);
    // The first lesson's three tables are present with their exact headers.
    const lesson1 = allGrade10Lessons[0]!;
    expect(lesson1.tables.map(table => table.headers[0])).toEqual([
      "الخاصية",
      "وجه المقارنة",
      "النوع",
    ]);
    expect(lesson1.reference).toContain("الوحدة الأولى");
  });

  it("never includes JavaScript or excluded units/lessons in the entered content", () => {
    const content = JSON.stringify({
      lessons: allGrade10Lessons,
      questions: allQuestions,
    });
    expect(content).not.toMatch(/JavaScript/i);
    for (const lesson of allGrade10Lessons) {
      const coord = `${lesson.textbookUnit}-${lesson.textbookLesson}`;
      expect(ALLOWED_COORDS.has(coord), `${lesson.id} excluded ${coord}`).toBe(true);
    }
    // No question points at an excluded textbook coordinate.
    for (const question of allQuestions) {
      const refMatch = question.reference.match(/الوحدة\s+(\d+)،\s+الدرس\s+(\d+)/);
      expect(refMatch, `${question.id} reference`).toBeTruthy();
      if (refMatch) {
        const coord = `${refMatch[1]}-${refMatch[2]}`;
        // Multi-reference items always lead with an allowed coordinate.
        expect(ALLOWED_COORDS.has(coord), `${question.id} points to ${coord}`).toBe(true);
      }
    }
  });
});

describe("Grade10 interactive question bank", () => {
  it("contains exactly 253 weekly questions in 12 weeks plus 18 quick questions", () => {
    expect(questionBank.map(group => group.id)).toEqual(
      Array.from({ length: 12 }, (_, index) => index + 1),
    );
    expect(weeklyQuestions).toHaveLength(253);
    expect(quickTrainingQuestions).toHaveLength(18);
    expect(allQuestions).toHaveLength(271);
    expect(allGrade10Questions).toHaveLength(271);
    expect(allGrade10Questions.map(question => question.order)).toEqual(
      Array.from({ length: 271 }, (_, index) => index + 1),
    );
    expect(new Set(allGrade10Questions.map(question => question.id)).size).toBe(271);
    for (const group of questionBank) {
      expect(group.parts.length).toBeGreaterThan(0);
      for (const part of group.parts) {
        expect(part.questions.length).toBeGreaterThan(0);
        for (const question of part.questions) {
          expect(question.source).toBe("weekly");
          expect(question.weekId).toBe(group.id);
          expect(question.partId).toBe(part.id);
        }
      }
    }
    for (const question of quickTrainingQuestions) {
      expect(question.source).toBe("quick");
      expect(question.weekId).toBe(0);
      expect(question.partId).toBe("quick");
    }
  });

  it("turns every item into one answered MCQ with valid unique options", () => {
    const counts = { truefalse: 0, mcq: 0, originalEssay: 0, originalChoice: 0 };
    for (const question of allQuestions as Grade10Question[]) {
      expect(question.question.length, `${question.id} question`).toBeGreaterThan(5);
      expect(question.options.length, `${question.id} option count`).toBe(
        question.kind === "truefalse" ? 2 : 4,
      );
      if (question.kind === "truefalse") {
        expect(question.options).toEqual(["صح", "خطأ"]);
        expect([0, 1]).toContain(question.answer);
        counts.truefalse += 1;
      } else {
        expect(question.kind).toBe("mcq");
        expect(new Set(question.options).size, `${question.id} unique options`).toBe(4);
        counts.mcq += 1;
      }
      expect(question.answer, `${question.id} answer index`).toBeGreaterThanOrEqual(0);
      expect(question.answer, `${question.id} answer index`).toBeLessThan(
        question.options.length,
      );
      expect(question.options[question.answer], `${question.id} answer text`).toBe(
        question.answerText,
      );
      expect(question.explanation.trim().length, `${question.id} explanation`).toBeGreaterThan(0);
      expect(question.reference, `${question.id} reference`).toMatch(
        /الوحدة\s+\d+،\s+الدرس\s+\d+،\s+ص\s+\d/,
      );
      // Exactly one option is the recorded answer, and options are distinct.
      expect(question.options.filter(option => option === question.answerText)).toHaveLength(1);
      if (question.originalType === "essay") counts.originalEssay += 1;
      if (question.originalType === "mcq") counts.originalChoice += 1;
    }
    expect(counts).toEqual({
      truefalse: 49,
      mcq: 222,
      originalEssay: 155,
      originalChoice: 67,
    });
  });

  it("maps every question to one of the 18 lessons and preserves grouping", () => {
    const lessonIds = new Set(allGrade10Lessons.map(lesson => lesson.id));
    const byLesson = new Map<string, number>();
    for (const question of allQuestions) {
      expect(lessonIds.has(question.lessonId), `${question.id} lesson`).toBe(true);
      const lesson = allGrade10Lessons.find(item => item.id === question.lessonId)!;
      expect(question.unitId).toBe(lesson.textbookUnit);
      expect(question.lessonNumber).toBe(lesson.number);
      expect(question.lessonTitle).toBe(lesson.title);
      byLesson.set(question.lessonId, (byLesson.get(question.lessonId) ?? 0) + 1);
    }
    // Every lesson has at least its quick-training question (18 total).
    for (const lesson of allGrade10Lessons) {
      expect(byLesson.get(lesson.id), `${lesson.id} has questions`).toBeGreaterThan(0);
      expect(questionsForLesson(lesson).length).toBeGreaterThan(0);
    }
    // Stable regrouping reconstructs the exact 253+18 split.
    expect(questionBank.flatMap(group => group.parts).flatMap(part => part.questions)).toHaveLength(253);
    expect(quickTrainingQuestions).toHaveLength(18);
  });

  it("distributes the correct answer position across options", () => {
    const positions = [0, 0, 0, 0];
    for (const question of allQuestions) {
      if (question.kind === "mcq") positions[question.answer]! += 1;
    }
    for (const count of positions) expect(count).toBeGreaterThan(20);
  });
});
