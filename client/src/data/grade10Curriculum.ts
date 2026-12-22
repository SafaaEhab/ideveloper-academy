// أولى بكالوريا — البرمجة والذكاء الاصطناعي (Grade 10, Semester 1)
//
// Thin assembly module kept at the existing import path. The lesson content
// lives in `grade10Lessons.ts` (transcribed from the final booklet Markdown)
// and the 271 interactive questions live in `grade10Questions.ts`.
//
// The five roadmap phases and fixed lesson ids (`g10-1` … `g10-18`) are the
// stable keys used by the existing idempotent curriculum upsert and by every
// student's saved progress, so changing booklet wording never duplicates rows
// or resets progress.

import type { CurriculumPhase } from "./curriculum";
import { allGrade10Lessons } from "./grade10Lessons";

export type {
  CurriculumLesson,
  CurriculumPhase,
  CurriculumSection,
  QuizQuestion,
} from "./curriculum";

export type {
  Grade10InlineBlock,
  Grade10Lesson,
  Grade10ListBlock,
  Grade10TableBlock,
} from "./grade10Lessons";
export { allGrade10Lessons, grade10Lessons } from "./grade10Lessons";

export type {
  Grade10Question,
  Grade10QuestionKind,
  Grade10QuestionSource,
  QuestionBankGroup,
  QuestionBankPart,
} from "./grade10Questions";
export {
  allGrade10Questions,
  questionBank,
  quickTrainingQuestions,
} from "./grade10Questions";

/** Five teaching phases matching textbook units 1, 2, 3, 6 and 7. */
export const curriculumPhases: CurriculumPhase[] = [
  {
    id: 1,
    month: 1,
    en: "ما هي المعلومات؟",
    meta: "الوحدة 1 · الدرسان 1–2",
    color: "from-sky-300 to-blue-400",
    textbookUnit: 1,
  },
  {
    id: 2,
    month: 2,
    en: "القوانين والحقوق في مجتمع المعلومات",
    meta: "الوحدة 2 · الدروس 1–3",
    color: "from-emerald-300 to-green-400",
    textbookUnit: 2,
  },
  {
    id: 3,
    month: 3,
    en: "أمن المعلومات",
    meta: "الوحدة 3 · الدروس 1–3",
    color: "from-violet-300 to-purple-400",
    textbookUnit: 3,
  },
  {
    id: 4,
    month: 4,
    en: "تصميم المعلومات",
    meta: "الوحدة 6 · الدروس 2، 3، 4، 5، 6، 8، 10",
    color: "from-amber-300 to-orange-400",
    textbookUnit: 6,
  },
  {
    id: 5,
    month: 5,
    en: "الكمبيوترات",
    meta: "الوحدة 7 · الدروس 1–3",
    color: "from-red-300 to-rose-400",
    textbookUnit: 7,
  },
];

/**
 * The sixth roadmap entry: the booklet's weekly assessment bank plus the
 * quick-training set, now interactive and scored per question in the UI.
 */
export const QUESTION_BANK_PHASE: CurriculumPhase = {
  id: 6,
  month: 6,
  en: "الأسئلة",
  meta: "بنك التقييمات الأسبوعية + التدريب السريع",
  color: "from-slate-300 to-gray-400",
};

/**
 * The separate question bank stays locked until the student has completed
 * every Grade10 lesson. Saved lesson ids come from the account/local progress,
 * so extras never unlock it early and any missing lesson keeps it closed.
 */
export function areAllGrade10LessonsComplete(
  completedLessonIds: readonly string[],
): boolean {
  const completed = new Set(completedLessonIds);
  return allGrade10Lessons.every(lesson => completed.has(lesson.id));
}
