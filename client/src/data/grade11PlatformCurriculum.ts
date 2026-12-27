// منهج المنصة — تانية بكالوريا (Grade 11, JavaScript)
//
// The platform track reuses the existing Grade 10 platform JavaScript
// curriculum content verbatim instead of duplicating it: the same eight
// booklet lessons and the same 184 questions with their answers and
// explanations. Only the stable ids are namespaced (`g11p-…`) so Grade 11
// progress never collides with Grade 10 or any other track.

import {
  allGrade10PlatformLessons,
  type Grade10PlatformLesson,
  type Grade10PlatformLessonBlock,
  type Grade10PlatformLessonSection,
} from "./grade10PlatformLessons";
import {
  allGrade10PlatformQuestions,
  type Grade10PlatformQuestion,
  type Grade10PlatformQuestionGroup,
} from "./grade10PlatformQuestions";
import { GRADE10_PLATFORM_QUESTION_COUNTS } from "./grade10PlatformCurriculum";

export type Grade11PlatformLesson = Grade10PlatformLesson;
export type Grade11PlatformLessonBlock = Grade10PlatformLessonBlock;
export type Grade11PlatformLessonSection = Grade10PlatformLessonSection;
export type Grade11PlatformQuestion = Grade10PlatformQuestion;
export type Grade11PlatformQuestionGroup = Grade10PlatformQuestionGroup;

const GRADE10_PLATFORM_PREFIX = "g10p-";
const GRADE11_PLATFORM_PREFIX = "g11p-";

function grade11PlatformId(id: string): string {
  return id.startsWith(GRADE10_PLATFORM_PREFIX)
    ? `${GRADE11_PLATFORM_PREFIX}${id.slice(GRADE10_PLATFORM_PREFIX.length)}`
    : id;
}

function mapIds(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(mapIds);
  if (value && typeof value === "object") {
    const output: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      if (key === "id" || key === "lessonId" || key === "sectionId") {
        output[key] = typeof item === "string" ? grade11PlatformId(item) : item;
      } else {
        output[key] = mapIds(item);
      }
    }
    return output;
  }
  return value;
}

/** Same eight lessons and content, with Grade 11 namespaced ids. */
export const allGrade11PlatformLessons: Grade11PlatformLesson[] =
  allGrade10PlatformLessons.map(lesson => {
    const mapped = mapIds(lesson) as Grade10PlatformLesson;
    return {
      ...mapped,
      id: grade11PlatformId(lesson.id),
    };
  });

export const grade11PlatformLessons: Grade11PlatformLesson[] =
  allGrade11PlatformLessons;

/** Same 184 questions, with Grade 11 namespaced ids and lesson ids. */
export const allGrade11PlatformQuestions: Grade11PlatformQuestion[] =
  allGrade10PlatformQuestions.map(question => ({
    ...question,
    id: grade11PlatformId(question.id),
    lessonId: grade11PlatformId(question.lessonId),
  }));

export const grade11PlatformQuestionGroups: Grade11PlatformQuestionGroup[] =
  allGrade11PlatformLessons.map(lesson => ({
    lessonId: lesson.id,
    lessonNumber: lesson.number,
    lessonTitle: lesson.title,
    questions: allGrade11PlatformQuestions.filter(
      question => question.lessonId === lesson.id,
    ),
  }));

/** 24 questions for each of lessons 1–7 and 16 for lesson 8 → 184 total. */
export const GRADE11_PLATFORM_QUESTION_COUNTS =
  GRADE10_PLATFORM_QUESTION_COUNTS;
export const GRADE11_PLATFORM_QUESTION_COUNT =
  allGrade11PlatformQuestions.length;
export const GRADE11_PLATFORM_LESSON_COUNT =
  allGrade11PlatformLessons.length;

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
