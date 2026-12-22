// منهج المنصة — أولى بكالوريا (Grade 10, JavaScript)
//
// The platform track is independent from the existing «منهج المدرسة» track:
// 8 JavaScript lessons from the booklet + 184 interactive questions grouped by
// lesson (24 each for lessons 1–7, 16 for lesson 8). The existing school data
// files and counts (18 lessons / 271 questions) stay untouched.

import {
  allGrade10PlatformLessons,
  grade10PlatformLessons,
  type Grade10PlatformLesson,
} from "./grade10PlatformLessons";
import {
  allGrade10PlatformQuestions,
  grade10PlatformQuestionGroups,
  type Grade10PlatformQuestion,
  type Grade10PlatformQuestionGroup,
} from "./grade10PlatformQuestions";

export type {
  Grade10PlatformCalloutTone,
  Grade10PlatformLesson,
  Grade10PlatformLessonBlock,
  Grade10PlatformLessonSection,
} from "./grade10PlatformLessons";
export type {
  Grade10PlatformQuestion,
  Grade10PlatformQuestionGroup,
} from "./grade10PlatformQuestions";

export {
  allGrade10PlatformLessons,
  grade10PlatformLessons,
} from "./grade10PlatformLessons";
export {
  allGrade10PlatformQuestions,
  grade10PlatformQuestionGroups,
} from "./grade10PlatformQuestions";

/** 24 questions for each of lessons 1–7 and 16 for lesson 8 → 184 total. */
export const GRADE10_PLATFORM_QUESTION_COUNTS = grade10PlatformQuestionGroups.map(
  group => group.questions.length,
);

export const GRADE10_PLATFORM_QUESTION_COUNT =
  allGrade10PlatformQuestions.length;

/**
 * The platform question bank opens separately only after every one of the 8
 * platform lessons is completed. Completed ids come from the account/local
 * progress union, so school lesson ids never unlock the platform bank early and
 * platform ids never count toward the school bank gate.
 */
export function areAllGrade10PlatformLessonsComplete(
  completedLessonIds: readonly string[],
): boolean {
  const completed = new Set(completedLessonIds);
  return allGrade10PlatformLessons.every(lesson => completed.has(lesson.id));
}

export function completedPlatformLessonCount(
  completedLessonIds: readonly string[],
): number {
  const completed = new Set(completedLessonIds);
  return allGrade10PlatformLessons.filter(lesson => completed.has(lesson.id))
    .length;
}
