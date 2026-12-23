/* AUTO-GENERATED from grade10-school-english-source.md. Source of truth only; no outside content. */
import type { CurriculumPhase } from "./curriculum";
import { allGrade10SchoolEnglishLessons } from "./grade10SchoolEnglishLessons";
import {
  allGrade10SchoolEnglishQuestions,
  schoolEnglishQuestionBank,
  schoolEnglishQuickQuestions,
} from "./grade10SchoolEnglishQuestions";

export type { Grade10Lesson, Grade10InlineBlock, Grade10ListBlock, Grade10TableBlock } from "./grade10Lessons";
export type { Grade10Question, QuestionBankGroup, QuestionBankPart } from "./grade10Questions";

export {
  allGrade10SchoolEnglishLessons,
  grade10SchoolEnglishLessons,
} from "./grade10SchoolEnglishLessons";
export {
  schoolEnglishQuestionBank,
  schoolEnglishQuickQuestions,
  allGrade10SchoolEnglishQuestions,
};

export const GRADE10_ENGLISH_LESSON_COUNT = allGrade10SchoolEnglishLessons.length;
export const GRADE10_ENGLISH_QUESTION_COUNT = allGrade10SchoolEnglishQuestions.length;
export const GRADE10_ENGLISH_QUESTION_COUNTS = {
  weekly: schoolEnglishQuestionBank.reduce((n, g) => n + g.parts.reduce((m, p) => m + p.questions.length, 0), 0),
  quick: schoolEnglishQuickQuestions.length,
} as const;

/** English school-curriculum phases mirroring the Arabic track's five units. */
export const grade10EnglishPhases: CurriculumPhase[] = [
  { id: 1, month: 1, en: "What is Information?", meta: "Chapter 1 · Lessons 1–2", color: "from-sky-300 to-blue-400", textbookUnit: 1 },
  { id: 2, month: 2, en: "Regulations and Rights in the Information Society", meta: "Chapter 2 · Lessons 1–3", color: "from-emerald-300 to-green-400", textbookUnit: 2 },
  { id: 3, month: 3, en: "Information Security", meta: "Chapter 3 · Lessons 1–3", color: "from-violet-300 to-purple-400", textbookUnit: 3 },
  { id: 4, month: 4, en: "Information Design", meta: "Chapter 6 · Lessons 2, 3, 4, 5, 6, 8, 10", color: "from-amber-300 to-orange-400", textbookUnit: 6 },
  { id: 5, month: 5, en: "Computers", meta: "Chapter 7 · Lessons 1–3", color: "from-red-300 to-rose-400", textbookUnit: 7 },
];

export const GRADE10_ENGLISH_QUESTION_BANK_PHASE: CurriculumPhase = {
  id: 6,
  month: 6,
  en: "Question Bank",
  meta: "Weekly assessment bank + quick training",
  color: "from-slate-300 to-gray-400",
};

/** Retained for progress summaries/tests; questions themselves stay open from first entry. */
export function areAllGrade10SchoolEnglishLessonsComplete(
  completedLessonIds: readonly string[],
): boolean {
  const completed = new Set(completedLessonIds);
  return allGrade10SchoolEnglishLessons.every(lesson => completed.has(lesson.id));
}

export function completedEnglishLessonCount(
  completedLessonIds: readonly string[],
): number {
  const completed = new Set(completedLessonIds);
  return allGrade10SchoolEnglishLessons.filter(lesson => completed.has(lesson.id)).length;
}
