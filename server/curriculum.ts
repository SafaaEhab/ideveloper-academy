import { allPythonLessons } from "../client/src/data/pythonCurriculum";
import { allScratchLessons } from "../client/src/data/scratchCurriculum";
import { allWebLessons } from "../client/src/data/webCurriculum";
import { allGrade10Lessons } from "../client/src/data/grade10Curriculum";
import { allGrade10PlatformLessons } from "../client/src/data/grade10PlatformCurriculum";
import { allGrade11Lessons } from "../client/src/data/grade11Curriculum";
import { allGrade11PlatformLessons } from "../client/src/data/grade11PlatformCurriculum";
import { allGrade11PlatformPythonLessons } from "../client/src/data/grade11PlatformPythonLessons";

/**
 * Server-side view of the curriculum.
 *
 * The quiz answer key lives in the same static files the client renders, but the
 * score is always recalculated here. A browser can choose answers; it cannot
 * choose its score.
 */

export type ServerCourse =
  | "Scratch"
  | "Robotics"
  | "Web"
  | "Python"
  | "Grade10"
  | "Grade11";

type LessonLike = {
  id: string;
  number: number;
  month: number;
  phase: number;
  kind: string;
  title: string;
  subtitle?: string;
  quiz: { question: string; options: string[]; answer: number }[];
};

const LESSONS: Record<Exclude<ServerCourse, "Robotics">, LessonLike[]> = {
  Python: allPythonLessons as LessonLike[],
  Scratch: allScratchLessons as LessonLike[],
  Web: allWebLessons as LessonLike[],
  Grade10: allGrade10Lessons as LessonLike[],
  Grade11: allGrade11Lessons as LessonLike[],
};

// Platform-track lessons live beside the unchanged school lessons. They carry
// no lesson quiz (questions are interactive cards), so accepting their ids here
// lets portal.setLessonComplete store account-backed completion records for the
// platform tracks as well. Grade 11 uses `g11js-*` for JavaScript and `g11py-*`
// for Python so progress can never collide with Grade 10 or another branch.
const GRADE10_PLATFORM_LESSONS: LessonLike[] = allGrade10PlatformLessons.map(
  lesson => ({
    id: lesson.id,
    number: lesson.number,
    month: lesson.month,
    phase: lesson.phase,
    kind: lesson.kind,
    title: lesson.title,
    subtitle: lesson.subtitle,
    quiz: [],
  }),
);

const GRADE11_PLATFORM_LESSONS: LessonLike[] = allGrade11PlatformLessons.map(
  lesson => ({
    id: lesson.id,
    number: lesson.number,
    month: lesson.month,
    phase: lesson.phase,
    kind: lesson.kind,
    title: lesson.title,
    subtitle: lesson.subtitle,
    quiz: [],
  }),
);

const GRADE11_PYTHON_PLATFORM_LESSONS: LessonLike[] =
  allGrade11PlatformPythonLessons.map(lesson => ({
    id: lesson.id,
    number: lesson.number,
    month: lesson.month,
    phase: lesson.phase,
    kind: lesson.kind,
    title: lesson.title,
    subtitle: lesson.subtitle,
    quiz: [],
  }));

export function lessonsForCourse(course: ServerCourse): LessonLike[] {
  if (course === "Robotics") return [];
  return LESSONS[course] ?? [];
}

export function findCourseLesson(
  course: ServerCourse,
  lessonId: string,
): LessonLike | null {
  if (course === "Grade10") {
    const platformLesson = GRADE10_PLATFORM_LESSONS.find(
      lesson => lesson.id === lessonId,
    );
    if (platformLesson) return platformLesson;
  }
  if (course === "Grade11") {
    const platformLesson =
      GRADE11_PLATFORM_LESSONS.find(lesson => lesson.id === lessonId) ??
      GRADE11_PYTHON_PLATFORM_LESSONS.find(lesson => lesson.id === lessonId);
    if (platformLesson) return platformLesson;
  }
  return lessonsForCourse(course).find(lesson => lesson.id === lessonId) ?? null;
}

export function gradeQuiz(
  course: ServerCourse,
  lessonId: string,
  answers: number[],
): { score: number; total: number; lesson: LessonLike } | null {
  const lesson = findCourseLesson(course, lessonId);
  if (!lesson) return null;
  const total = lesson.quiz.length;
  const score = lesson.quiz.reduce(
    (sum, question, index) =>
      sum + (answers[index] === question.answer ? 1 : 0),
    0,
  );
  return { score, total, lesson };
}

/** The curriculum description used when the DB row has to be created lazily. */
export function displayNameForCourse(course: ServerCourse): string {
  switch (course) {
    case "Python":
      return "Python Programming";
    case "Scratch":
      return "Scratch Blocks";
    case "Web":
      return "Web Development";
    case "Grade10":
      // The Arabic display name of the Baccalaureate IT revision course.
      return "أولى بكالوريا — البرمجة والذكاء الاصطناعي";
    case "Grade11":
      return "تانية بكالوريا — البرمجة والذكاء الاصطناعي";
    default:
      return course;
  }
}
