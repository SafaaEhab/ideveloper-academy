import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Grade10PlatformLessonContent from "@/components/Grade10PlatformLessonContent";
import {
  allGrade10PlatformLessons,
  allGrade10PlatformQuestions,
} from "@/data/grade10PlatformCurriculum";

const INTERNAL_SOURCE_REF = /ملزمة\s+(?:صفاء|الزميل|ص)/u;

describe("Grade10PlatformLessonContent", () => {
  it("renders collapsible RTL sections with literal code, results and no questions", () => {
    const lesson = allGrade10PlatformLessons[0]!;
    const html = renderToStaticMarkup(
      <Grade10PlatformLessonContent lesson={lesson} />,
    );
    expect(html).toContain('dir="rtl"');
    expect(html).toContain("data-platform-lesson-content");
    expect(html).toContain('data-platform-lesson-id="g10p-1"');
    expect(html.match(/aria-expanded="true"/g) ?? []).toHaveLength(3);
    expect(html.match(/aria-expanded="false"/g) ?? []).toHaveLength(5);
    expect(html).toContain('aria-controls="g10p-1-section-1-panel"');
    // Literal booklet headings and explanation.
    expect(html).toContain("البرمجة إيه؟");
    expect(html).toContain("كام لغة برمجة في الدنيا؟");
    expect(html).toContain("المحرر ووحدة التحكم");
    expect(html).toContain("في العالم أكتر من ١٠٠ لغة برمجة");
    // Callout tone boxes.
    expect(html).toContain('data-platform-callout-tone="info"');
    expect(html).toContain('data-platform-callout-tone="success"');
    // Code is LTR monospace and preserves results.
    expect(html).toContain('data-platform-code-block');
    expect(html).toContain('<pre dir="ltr"');
    expect(html).toContain('font-mono');
    expect(html).toContain("console.log(");
    expect(html).toContain("Hello");
    expect(html).toContain('data-platform-code-output');
    expect(html).toContain('data-platform-output-label');
    // No question cards or answer controls live inside a platform lesson.
    expect(html).not.toContain("data-question-id");
    expect(html).not.toContain("تأكيد الإجابة");
    expect(html).not.toContain("حاول مرة أخرى");
    expect(html).not.toMatch(INTERNAL_SOURCE_REF);
  });

  it("renders responsive tables as stacked mobile cards without horizontal overflow classes", () => {
    const lesson1 = allGrade10PlatformLessons[0]!;
    const html1 = renderToStaticMarkup(
      <Grade10PlatformLessonContent lesson={lesson1} />,
    );
    expect(html1).toContain("<table");
    expect(html1).toContain("table-fixed");
    expect(html1).toContain("md:block");
    expect(html1).toContain("md:hidden");
    expect(html1).toContain("data-grade10-mobile-cards");
    expect(html1.match(/data-grade10-mobile-card="true"/g) ?? []).toHaveLength(1);
    expect(html1).toContain("<dt");
    expect(html1).toContain("<dd");
    expect(html1).toContain("break-words");
    expect(html1).not.toContain("min-w-max");
    expect(html1).not.toContain("overflow-x-auto");
    for (const value of [
      "JavaScript",
      "HTML",
      "السلوك",
      "الهيكل",
    ]) {
      expect(html1).toContain(value);
    }

    // Lesson 2 section 3 has the 4-row operations table rendered open.
    const lesson2 = allGrade10PlatformLessons[1]!;
    const html2 = renderToStaticMarkup(
      <Grade10PlatformLessonContent lesson={lesson2} />,
    );
    expect(html2.match(/data-grade10-mobile-card="true"/g) ?? []).toHaveLength(4);
    for (const header of ["العملية", "الرمز", "مثال", "الناتج"]) {
      expect(html2).toContain(header);
    }
    for (const value of ["console.log(432+345);", "777", "جمع", "قسمة"]) {
      expect(html2).toContain(value);
    }
  });

  it("renders every platform lesson without internal source references", () => {
    for (const lesson of allGrade10PlatformLessons) {
      const html = renderToStaticMarkup(
        <Grade10PlatformLessonContent lesson={lesson} />,
      );
      expect(html, lesson.id).not.toMatch(INTERNAL_SOURCE_REF);
      expect(html, lesson.id).not.toContain("تأكيد الإجابة");
      for (const section of lesson.sections) {
        const renderedTitle = section.title
          .replaceAll("&", "&amp;")
          .replaceAll("<", "&lt;")
          .replaceAll(">", "&gt;");
        expect(html, `${lesson.id} ${section.title}`).toContain(renderedTitle);
      }
      expect(html, `${lesson.id} code direction`).toContain('<pre dir="ltr"');
      expect(html, `${lesson.id} monospace`).toContain("font-mono");
      // Keep the school track untouched and distinct: platform ids only.
      expect(html, lesson.id).toContain(`data-platform-lesson-id="${lesson.id}"`);
    }
    const allQuestionText = allGrade10PlatformQuestions
      .map(question => question.question)
      .filter(Boolean);
    expect(allQuestionText.length).toBe(184);
  });
});
