// منهج المنصة — تانية بكالوريا — بايثون (Grade 11, Python)
//
// The Python branch lives beside JavaScript inside the Grade 11 platform track.
// It has its own lesson ids (`g11py-1`…`g11py-12`), question ids and progress
// keys so neither JavaScript nor any other track is affected.

import {
  allGrade11PlatformPythonLessons,
  type Grade11PlatformPythonLesson,
  type Grade11PlatformPythonLessonSection,
  type Grade11PlatformPythonLessonBlock,
  type Grade11PlatformPythonCalloutTone,
} from "./grade11PlatformPythonLessons";
import {
  allGrade11PlatformPythonQuestions,
  grade11PlatformPythonQuestionGroups,
  grade11PlatformPythonObjectiveQuestions,
  grade11PlatformPythonWrittenQuestions,
  GRADE11_PYTHON_QUESTION_COUNT,
  GRADE11_PYTHON_OBJECTIVE_QUESTION_COUNT,
  GRADE11_PYTHON_WRITTEN_QUESTION_COUNT,
  type Grade11PythonQuestion,
  type Grade11PythonQuestionGroup,
  type Grade11PythonObjectiveQuestion,
  type Grade11PythonWrittenQuestion,
  type Grade11PythonQuestionKind,
} from "./grade11PlatformPythonQuestions";

export type {
  Grade11PlatformPythonLesson,
  Grade11PlatformPythonLessonSection,
  Grade11PlatformPythonLessonBlock,
  Grade11PlatformPythonCalloutTone,
};
export type {
  Grade11PythonQuestion,
  Grade11PythonQuestionGroup,
  Grade11PythonObjectiveQuestion,
  Grade11PythonWrittenQuestion,
  Grade11PythonQuestionKind,
};

export {
  allGrade11PlatformPythonLessons,
  allGrade11PlatformPythonQuestions,
  grade11PlatformPythonQuestionGroups,
  grade11PlatformPythonObjectiveQuestions,
  grade11PlatformPythonWrittenQuestions,
  GRADE11_PYTHON_QUESTION_COUNT,
  GRADE11_PYTHON_OBJECTIVE_QUESTION_COUNT,
  GRADE11_PYTHON_WRITTEN_QUESTION_COUNT,
};

export const grade11PlatformPythonLessons: Grade11PlatformPythonLesson[] =
  allGrade11PlatformPythonLessons;

export const GRADE11_PYTHON_LESSON_COUNT =
  allGrade11PlatformPythonLessons.length;

/** Legacy-style helper retained for tests; the bank has no completion gate. */
export function areAllGrade11PythonLessonsComplete(
  completedLessonIds: readonly string[],
): boolean {
  const completed = new Set(completedLessonIds);
  return allGrade11PlatformPythonLessons.every(lesson =>
    completed.has(lesson.id),
  );
}

export function completedGrade11PythonLessonCount(
  completedLessonIds: readonly string[],
): number {
  const completed = new Set(completedLessonIds);
  return allGrade11PlatformPythonLessons.filter(lesson =>
    completed.has(lesson.id),
  ).length;
}
