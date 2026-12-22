import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import LessonArt, { type LessonArtLesson } from "@/components/LessonArt";
import { allGrade10Lessons } from "@/data/grade10Curriculum";

describe("LessonArt", () => {
  it("shows the real textbook unit in the inner unit chip for Grade10 units 6 and 7", () => {
    for (const lesson of allGrade10Lessons.filter(
      item => item.textbookUnit === 6 || item.textbookUnit === 7,
    )) {
      const html = renderToStaticMarkup(
        <LessonArt
          lesson={lesson}
          unitNumber={lesson.textbookUnit}
          total={allGrade10Lessons.length}
          phaseNames={{}}
          logo="/curriculum/grade10/hero-bac-ai.jpg"
          labels={{ session: "الدرس", month: "الوحدة", phase: "المرحلة" }}
        />,
      );
      expect(html).toContain(
        `الوحدة <bdi dir="ltr">${lesson.textbookUnit}</bdi>`,
      );
      expect(html).not.toContain(
        `الوحدة <bdi dir="ltr">${lesson.month}</bdi>`,
      );
    }
  });

  it("keeps the existing month chip fallback for other courses", () => {
    const lesson: LessonArtLesson = {
      id: "python-1",
      number: 1,
      month: 3,
      phase: 1,
      kind: "core",
      title: "Python lesson",
      subtitle: "Subtitle",
    };
    const html = renderToStaticMarkup(
      <LessonArt lesson={lesson} total={20} phaseNames={{}} logo="/python.jpg" />,
    );
    expect(html).toContain('الشهر <bdi dir="ltr">3</bdi>');
  });
});
