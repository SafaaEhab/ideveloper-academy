// تانية بكالوريا — البرمجة والذكاء الاصطناعي (Grade 11, Semester 1)
//
// Thin assembly module for the two independent Grade 11 tracks:
//  - «منهج المدرسة»: 14 lessons in 4 chapters + 559 questions
//    (280 objective + 279 essay) from the school revision source;
//  - «منهج المنصة»: 8 JavaScript lessons + 184 questions reusing the existing
//    Grade 10 platform content verbatim with Grade 11 namespaced ids.

import type { CurriculumPhase } from "./curriculum";
import { grade11Lessons, allGrade11Lessons } from "./grade11Lessons";
import {
  allGrade11Questions,
  grade11QuestionGroups,
  grade11ObjectiveQuestions,
  grade11EssayQuestions,
  GRADE11_QUESTION_COUNT,
  GRADE11_OBJECTIVE_QUESTION_COUNT,
  GRADE11_ESSAY_QUESTION_COUNT,
  GRADE11_LESSON_COUNT,
  GRADE11_QUESTIONS_PER_LESSON,
  grade11QuestionCountForLesson,
} from "./grade11Questions";
import { allGrade11PlatformLessons } from "./grade11PlatformCurriculum";

export type { CurriculumLesson, CurriculumPhase } from "./curriculum";
export type {
  Grade11CodeBlock,
  Grade11InlineBlock,
  Grade11Lesson,
  Grade11ListBlock,
} from "./grade11Lessons";
export type {
  Grade11EssayQuestion,
  Grade11ObjectiveQuestion,
  Grade11Question,
  Grade11QuestionGroup,
  Grade11QuestionKind,
  Grade11QuestionPart,
} from "./grade11Questions";
export type {
  Grade11PlatformLesson,
  Grade11PlatformLessonBlock,
  Grade11PlatformLessonSection,
  Grade11PlatformQuestion,
  Grade11PlatformQuestionGroup,
} from "./grade11PlatformCurriculum";

export {
  allGrade11Lessons,
  grade11Lessons,
  allGrade11Questions,
  grade11QuestionGroups,
  grade11ObjectiveQuestions,
  grade11EssayQuestions,
  GRADE11_QUESTION_COUNT,
  GRADE11_OBJECTIVE_QUESTION_COUNT,
  GRADE11_ESSAY_QUESTION_COUNT,
  GRADE11_LESSON_COUNT,
  GRADE11_QUESTIONS_PER_LESSON,
  grade11QuestionCountForLesson,
};
export {
  GRADE11_PLATFORM_LESSON_COUNT,
  GRADE11_PLATFORM_QUESTION_COUNT,
  GRADE11_PLATFORM_QUESTION_COUNTS,
  allGrade11PlatformLessons,
  allGrade11PlatformQuestions,
  areAllGrade11PlatformLessonsComplete,
  completedGrade11PlatformLessonCount,
  grade11PlatformLessons,
  grade11PlatformQuestionGroups,
} from "./grade11PlatformCurriculum";

/** Four textbook chapters, each mapped to one roadmap phase. */
export const grade11Chapters: CurriculumPhase[] = [
  {
    id: 1,
    month: 1,
    en: "تكنولوجيا المعلومات والمجتمع",
    meta: "الفصل الأول · 4 دروس · 159 سؤالًا",
    color: "from-sky-300 to-blue-400",
    textbookUnit: 1,
  },
  {
    id: 2,
    month: 2,
    en: "الأمن السيبراني",
    meta: "الفصل الثاني · 3 دروس · 120 سؤالًا",
    color: "from-emerald-300 to-green-400",
    textbookUnit: 2,
  },
  {
    id: 3,
    month: 3,
    en: "تطبيقات الويب",
    meta: "الفصل الثالث · 3 دروس · 120 سؤالًا",
    color: "from-violet-300 to-purple-400",
    textbookUnit: 3,
  },
  {
    id: 4,
    month: 4,
    en: "تصميم الويب والوسائط",
    meta: "الفصل الرابع · 4 دروس · 160 سؤالًا",
    color: "from-amber-300 to-orange-400",
    textbookUnit: 4,
  },
];

/** The separate question-bank entry: 559 interactive items, always open. */
export const GRADE11_QUESTION_BANK_PHASE: CurriculumPhase = {
  id: 5,
  month: 5,
  en: "بنك الأسئلة",
  meta: "559 سؤالًا: 280 موضوعيًا + 279 مقاليًا",
  color: "from-slate-300 to-gray-400",
};

export const grade11Phases: CurriculumPhase[] = [
  ...grade11Chapters,
  GRADE11_QUESTION_BANK_PHASE,
];

/** Retained for progress summaries/tests only; the bank has no completion gate. */
export function areAllGrade11LessonsComplete(
  completedLessonIds: readonly string[],
): boolean {
  const completed = new Set(completedLessonIds);
  return allGrade11Lessons.every(lesson => completed.has(lesson.id));
}

export function completedGrade11LessonCount(
  completedLessonIds: readonly string[],
): number {
  const completed = new Set(completedLessonIds);
  return allGrade11Lessons.filter(lesson => completed.has(lesson.id)).length;
}
