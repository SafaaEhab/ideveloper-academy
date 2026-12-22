import { describe, expect, it } from "vitest";
import { allPythonLessons } from "../client/src/data/pythonCurriculum";
import { allWebLessons } from "../client/src/data/webCurriculum";
import { gradeQuiz, findCourseLesson } from "./curriculum";

describe("server-side quiz scoring", () => {
  it("calculates the score from the server answer key", () => {
    const lesson = allPythonLessons.find(item => item.quiz.length > 0);
    expect(lesson).toBeTruthy();
    const answers = lesson!.quiz.map(item => item.answer);
    expect(gradeQuiz("Python", lesson!.id, answers)).toMatchObject({
      score: lesson!.quiz.length,
      total: lesson!.quiz.length,
    });
  });

  it("counts unanswered and wrong options as incorrect", () => {
    const lesson = allPythonLessons.find(item => item.quiz.length > 1);
    expect(lesson).toBeTruthy();
    const answers = lesson!.quiz.map(() => 50);
    expect(gradeQuiz("Python", lesson!.id, answers)).toMatchObject({
      score: 0,
      total: lesson!.quiz.length,
    });
  });

  it("scores Web quizzes too", () => {
    const lesson = allWebLessons.find(item => item.quiz.length > 0);
    expect(lesson).toBeTruthy();
    const answers = lesson!.quiz.map(item => item.answer);
    expect(gradeQuiz("Web", lesson!.id, answers)?.score).toBe(lesson!.quiz.length);
  });

  it("does not invent a quiz for an unknown lesson", () => {
    expect(gradeQuiz("Python", "not-a-lesson", [])).toBeNull();
    expect(findCourseLesson("Python", "not-a-lesson")).toBeNull();
  });

  it("accepts the platform Grade10 lesson ids for account-backed completion while keeping school lessons", () => {
    expect(findCourseLesson("Grade10", "g10-1")).toMatchObject({
      id: "g10-1",
      number: 1,
    });
    expect(findCourseLesson("Grade10", "g10p-1")).toMatchObject({
      id: "g10p-1",
      number: 1,
      subtitle: expect.any(String),
      quiz: [],
    });
    expect(findCourseLesson("Grade10", "g10p-8")).toMatchObject({
      id: "g10p-8",
      number: 8,
    });
    expect(findCourseLesson("Grade10", "g10p-9")).toBeNull();
    expect(findCourseLesson("Python", "g10p-1")).toBeNull();
    expect(gradeQuiz("Grade10", "g10p-1", [])).toMatchObject({
      score: 0,
      total: 0,
    });
  });
});
