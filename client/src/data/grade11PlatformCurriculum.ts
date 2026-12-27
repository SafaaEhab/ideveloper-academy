// منهج المنصة — تانية بكالوريا — جافا سكريبت (Grade 11, JavaScript)
//
// Independent JavaScript branch for Grade 11. It no longer reuses the Grade 10
// platform content: the 14 lessons and 27 exercises come from the JavaScript
// section of the Grade 11 source, with their own `g11js-*` ids so progress can
// never collide with Grade 10, the Grade 11 school track or the Python branch.

import {
  allGrade11PlatformJavaScriptLessons,
  type Grade11PlatformJavaScriptLesson,
  type Grade11PlatformJavaScriptLessonBlock,
  type Grade11PlatformJavaScriptLessonSection,
} from "./grade11PlatformJavaScriptLessons";
import {
  allGrade11PlatformJavaScriptQuestions,
  grade11PlatformJavaScriptQuestionGroups,
  grade11PlatformJavaScriptObjectiveQuestions,
  grade11PlatformJavaScriptWrittenQuestions,
  GRADE11_JAVASCRIPT_OBJECTIVE_QUESTION_COUNT,
  GRADE11_JAVASCRIPT_WRITTEN_QUESTION_COUNT,
  type Grade11JavaScriptQuestion,
  type Grade11JavaScriptQuestionGroup,
  type Grade11JavaScriptObjectiveQuestion,
  type Grade11JavaScriptWrittenQuestion,
} from "./grade11PlatformJavaScriptQuestions";

export type Grade11PlatformLesson = Grade11PlatformJavaScriptLesson;
export type Grade11PlatformLessonBlock = Grade11PlatformJavaScriptLessonBlock;
export type Grade11PlatformLessonSection =
  Grade11PlatformJavaScriptLessonSection;
export type Grade11PlatformQuestion = Grade11JavaScriptQuestion;
export type Grade11PlatformQuestionGroup = Grade11JavaScriptQuestionGroup;
export type Grade11PlatformObjectiveQuestion = Grade11JavaScriptObjectiveQuestion;
export type Grade11PlatformWrittenQuestion = Grade11JavaScriptWrittenQuestion;

/** Fourteen ordered JavaScript lessons for the Grade 11 platform track. */
export const allGrade11PlatformLessons: Grade11PlatformLesson[] =
  allGrade11PlatformJavaScriptLessons;

export const grade11PlatformLessons: Grade11PlatformLesson[] =
  allGrade11PlatformLessons;

/** 27 JavaScript exercises: 5 objective + 22 written. */
export const allGrade11PlatformQuestions: Grade11PlatformQuestion[] =
  allGrade11PlatformJavaScriptQuestions;

export const grade11PlatformQuestionGroups: Grade11PlatformQuestionGroup[] =
  grade11PlatformJavaScriptQuestionGroups;

export const grade11PlatformObjectiveQuestions: Grade11PlatformObjectiveQuestion[] =
  grade11PlatformJavaScriptObjectiveQuestions;

export const grade11PlatformWrittenQuestions: Grade11PlatformWrittenQuestion[] =
  grade11PlatformJavaScriptWrittenQuestions;

/** Lesson-level exercise counts (one written exercise per lesson). */
export const GRADE11_PLATFORM_QUESTION_COUNTS =
  allGrade11PlatformLessons.map(lesson =>
    allGrade11PlatformQuestions.filter(
      question => question.lessonId === lesson.id,
    ).length,
  );

export const GRADE11_PLATFORM_QUESTION_COUNT =
  allGrade11PlatformQuestions.length;
export const GRADE11_PLATFORM_LESSON_COUNT =
  allGrade11PlatformLessons.length;
export const GRADE11_PLATFORM_OBJECTIVE_QUESTION_COUNT =
  GRADE11_JAVASCRIPT_OBJECTIVE_QUESTION_COUNT;
export const GRADE11_PLATFORM_WRITTEN_QUESTION_COUNT =
  GRADE11_JAVASCRIPT_WRITTEN_QUESTION_COUNT;

/**
 * Legacy helper retained for parity/tests only. The question bank has no
 * completion gate and stays open from first entry.
 */
export function areAllGrade11PlatformLessonsComplete(
  completedLessonIds: readonly string[],
): boolean {
  const completed = new Set(completedLessonIds);
  return allGrade11PlatformLessons.every(lesson => completed.has(lesson.id));
}

export function completedGrade11PlatformLessonCount(
  completedLessonIds: readonly string[],
): number {
  const completed = new Set(completedLessonIds);
  return allGrade11PlatformLessons.filter(lesson => completed.has(lesson.id))
    .length;
}
