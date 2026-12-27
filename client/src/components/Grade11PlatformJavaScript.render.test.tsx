import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Grade10PlatformLessonContent from "@/components/Grade10PlatformLessonContent";
import Grade11JavaScriptPlatformPortal from "@/components/Grade11JavaScriptPlatformPortal";
import Grade11PlatformQuestionCard from "@/components/Grade11PlatformQuestionCard";
import {
  GRADE11_PLATFORM_LESSON_COUNT,
  GRADE11_PLATFORM_QUESTION_COUNT,
  allGrade11PlatformLessons,
  allGrade11PlatformQuestions,
} from "@/data/grade11PlatformCurriculum";

const FORBIDDEN_INTERNAL =
  /Qureo|الملزمة|صفحات\s*PDF|python-javascript-summary|OpenCode|موضوعات\s*لاحقة/i;

const noop = () => {};

describe("Grade 11 JavaScript platform content", () => {
  it("renders every JavaScript lesson with LTR code and no internal source labels", () => {
    expect(allGrade11PlatformLessons).toHaveLength(
      GRADE11_PLATFORM_LESSON_COUNT,
    );
    for (const lesson of allGrade11PlatformLessons) {
      const html = renderToStaticMarkup(
        <Grade10PlatformLessonContent lesson={lesson} />,
      );
      expect(html, lesson.id).toContain("data-platform-lesson-content");
      expect(html, lesson.id).toContain('dir="rtl"');
      expect(html, lesson.id).toContain("data-platform-code-block");
      expect(html, lesson.id).toContain('<pre dir="ltr"');
      expect(html, lesson.id).toContain("data-platform-code-output");
      expect(html, lesson.id).toContain("font-mono");
      expect(html, lesson.id).not.toContain("data-question-id");
      expect(html, lesson.id).not.toContain("تأكيد الإجابة");
      expect(html, lesson.id).not.toMatch(FORBIDDEN_INTERNAL);
      expect(html, lesson.id).not.toMatch(/\*\*(?:الفكرة|مثال|الناتج|خطأ)/);
    }
  });

  it("shows the JavaScript portal with 14 lessons and an enabled 27-question bank at zero progress", () => {
    const html = renderToStaticMarkup(
      <Grade11JavaScriptPlatformPortal
        accessCode="IDA-JS-PORTAL"
        completedLessonIds={[]}
        onToggleLessonComplete={noop}
      />,
    );
    expect(html).toContain("data-grade11-javascript-portal");
    expect(html).toContain("جافا سكريبت — منهج المنصة");
    expect(html).toContain(`${GRADE11_PLATFORM_LESSON_COUNT} درسًا`);
    expect(html).toContain(`${GRADE11_PLATFORM_QUESTION_COUNT} سؤالًا`);
    expect(
      html.match(/data-grade11-platform-lesson-button="g11js-/g) ?? [],
    ).toHaveLength(GRADE11_PLATFORM_LESSON_COUNT);
    expect(html).not.toContain('data-grade11-platform-lesson-button="g10p-');
    expect(html).not.toContain('data-grade11-platform-lesson-button="g11py-');
    expect(html).toContain("data-grade11-platform-question-gate");
    expect(html).toContain("data-grade11-platform-open-questions");
    expect(html).toContain("افتح بنك الأسئلة");
    expect(html).not.toContain("مقفلة");
    expect(html).not.toContain("أكمل الدروس");
    expect(html).toContain("data-platform-lesson-content");
    expect(html).toContain('<pre dir="ltr"');
    expect(html).not.toContain("data-question-id");
    expect(html).not.toContain("شهادة");
    expect(html).not.toMatch(FORBIDDEN_INTERNAL);
    expect(html).not.toContain("184");
  });

  it("keeps model answers and explanations out of the initial JavaScript question HTML", () => {
    expect(allGrade11PlatformQuestions).toHaveLength(
      GRADE11_PLATFORM_QUESTION_COUNT,
    );
    for (const question of allGrade11PlatformQuestions) {
      const html = renderToStaticMarkup(
        <Grade11PlatformQuestionCard
          question={question}
          dataPrefix="javascript"
          headingIndex={1}
          onConfirmObjective={noop}
          onUpdateWritten={noop}
        />,
      );
      expect(html, question.id).toContain(`data-question-id="${question.id}"`);
      expect(html, question.id).toContain("تأكيد الإجابة");
      expect(html, question.id).toContain('dir="ltr"');
      expect(html, question.id).toContain("font-mono");
      expect(html, question.id).not.toMatch(FORBIDDEN_INTERNAL);
      if (question.kind === "written") {
        expect(html, question.id).toContain("تدريب كتابي");
        expect(html, question.id).toContain(
          `data-javascript-written-question-id="${question.id}"`,
        );
        expect(html, question.id).toContain(
          "data-javascript-written-attempt",
        );
        expect(html, question.id).toContain(
          "data-javascript-written-confirm",
        );
        expect(html, question.id).toMatch(
          /data-javascript-written-confirm[^>]*disabled/,
        );
        expect(html, question.id).not.toContain(
          "data-javascript-written-model-panel",
        );
        expect(html, question.id).not.toContain(
          "data-javascript-written-model-answer",
        );
        expect(html, question.id).not.toContain(
          "data-javascript-written-explanation",
        );
        expect(html, question.id).not.toContain(question.explanation);
      } else {
        expect(html, question.id).toContain("اختيار من متعدد");
        expect(html, question.id).toContain(
          `data-javascript-objective-question-id="${question.id}"`,
        );
        expect(html, question.id).not.toContain('role="status"');
        expect(html, question.id).not.toContain("إجابة صحيحة");
        expect(html, question.id).not.toContain(question.explanation);
        expect(html, question.id).toContain('<code dir="ltr" lang="en"');
      }
    }
  });
});
