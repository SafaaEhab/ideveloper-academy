import { describe, expect, it } from "vitest";
import {
  displayNameForCourse,
  findCourseLesson,
  lessonsForCourse,
} from "./curriculum";
import { COURSE_NAMES, DEFAULT_COURSE_STATUS } from "@shared/courseAvailability";

describe("Grade 11 server curriculum and course key", () => {
  it("recognises the independent Grade11 course and all lesson id families", () => {
    expect(COURSE_NAMES).toContain("Grade11");
    expect(COURSE_NAMES).toContain("Grade10");
    expect(DEFAULT_COURSE_STATUS.Grade11).toBe("coming_soon");
    expect(displayNameForCourse("Grade11")).toBe(
      "تانية بكالوريا — البرمجة والذكاء الاصطناعي",
    );
    expect(lessonsForCourse("Grade11")).toHaveLength(14);
    expect(lessonsForCourse("Grade11").map(lesson => lesson.id)).toEqual([
      "g11-1-1",
      "g11-1-2",
      "g11-1-3",
      "g11-1-4",
      "g11-2-1",
      "g11-2-2",
      "g11-2-3",
      "g11-3-1",
      "g11-3-2",
      "g11-3-3",
      "g11-4-1",
      "g11-4-2",
      "g11-4-3",
      "g11-4-4",
    ]);
    expect(findCourseLesson("Grade11", "g11-1-1")).toMatchObject({
      id: "g11-1-1",
      title: "تطور تكنولوجيا المعلومات والتحول الاجتماعي",
    });
    expect(findCourseLesson("Grade11", "g11-4-4")).not.toBeNull();
    expect(findCourseLesson("Grade11", "g11js-1")).toMatchObject({
      id: "g11js-1",
      title: "البداية وconsole.log",
    });
    expect(findCourseLesson("Grade11", "g11js-14")).toMatchObject({
      id: "g11js-14",
      title: "بناء موقع صغير خطوة بخطوة",
    });
    expect(findCourseLesson("Grade11", "g11p-1")).toBeNull();
    expect(findCourseLesson("Grade11", "g11py-1")).toMatchObject({
      id: "g11py-1",
      title: "البداية والطباعة",
    });
    expect(findCourseLesson("Grade11", "g11py-12")).toMatchObject({
      id: "g11py-12",
      title: "المخطط الانسيابي وخطة الحل",
    });
    expect(findCourseLesson("Grade11", "g10p-1")).toBeNull();
    expect(findCourseLesson("Grade11", "g10-1")).toBeNull();
  });

  it("keeps Grade 10 lessons and progress ids untouched and separate", () => {
    expect(lessonsForCourse("Grade10")).toHaveLength(18);
    expect(findCourseLesson("Grade10", "g10-1")).not.toBeNull();
    expect(findCourseLesson("Grade10", "g10p-1")).toMatchObject({
      id: "g10p-1",
    });
    expect(findCourseLesson("Grade10", "g11-1-1")).toBeNull();
    expect(findCourseLesson("Grade10", "g11p-1")).toBeNull();
    expect(findCourseLesson("Grade10", "g11js-1")).toBeNull();
    expect(findCourseLesson("Grade10", "g11py-1")).toBeNull();
  });
});
