import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Grade10PlatformLessonContent from "@/components/Grade10PlatformLessonContent";
import Grade11PlatformPythonPortal from "@/components/Grade11PlatformPythonPortal";
import Grade11PythonQuestionCard from "@/components/Grade11PythonQuestionCard";
import {
  GRADE11_PYTHON_LESSON_COUNT,
  GRADE11_PYTHON_QUESTION_COUNT,
  allGrade11PlatformPythonLessons,
  allGrade11PlatformPythonQuestions,
} from "@/data/grade11PlatformPythonCurriculum";

const FORBIDDEN_INTERNAL =
  /الملزمة|صفحات\s*PDF|python-javascript-summary|OpenCode|موضوعات\s*لاحقة/i;

const noop = () => {};

describe("Grade 11 Python platform content", () => {
  it("renders every Python lesson with LTR code and no internal source labels", () => {
    expect(allGrade11PlatformPythonLessons).toHaveLength(
      GRADE11_PYTHON_LESSON_COUNT,
    );
    for (const lesson of allGrade11PlatformPythonLessons) {
      const html = renderToStaticMarkup(
        <Grade10PlatformLessonContent lesson={lesson} />,
      );
      expect(html, lesson.id).toContain('data-platform-lesson-content');
      expect(html, lesson.id).toContain('dir="rtl"');
      expect(html, lesson.id).toContain('data-platform-code-block');
      expect(html, lesson.id).toContain('<pre dir="ltr"');
      expect(html, lesson.id).toContain('data-platform-code-output');
      expect(html, lesson.id).toContain('font-mono');
      expect(html, lesson.id).not.toContain("data-question-id");
      expect(html, lesson.id).not.toContain("تأكيد الإجابة");
      expect(html, lesson.id).not.toMatch(FORBIDDEN_INTERNAL);
      expect(html, lesson.id).not.toMatch(/\*\*(?:الفكرة|مثال|الناتج|خطأ)/);
    }
  });

  it("shows the Python portal with 12 lessons and an enabled 25-question bank at zero progress", () => {
    const html = renderToStaticMarkup(
      <Grade11PlatformPythonPortal
        accessCode="IDA-PYTHON-PORTAL"
        completedLessonIds={[]}
        onToggleLessonComplete={noop}
      />,
    );
    expect(html).toContain("data-grade11-python-portal");
    expect(html).toContain("بايثون — منهج المنصة");
    expect(html).toContain(`${GRADE11_PYTHON_LESSON_COUNT} درسًا`);
    expect(html).toContain(`${GRADE11_PYTHON_QUESTION_COUNT} سؤالًا`);
    expect(html.match(/data-grade11-python-lesson-button="g11py-/g) ?? []).toHaveLength(
      GRADE11_PYTHON_LESSON_COUNT,
    );
    expect(html).not.toContain('data-grade11-python-lesson-button="g11p-');
    expect(html).toContain("data-grade11-python-question-gate");
    expect(html).toContain("data-grade11-python-open-questions");
    expect(html).toContain("افتح بنك الأسئلة");
    expect(html).not.toContain("مقفلة");
    expect(html).not.toContain("أكمل الدروس");
    expect(html).toContain("data-platform-lesson-content");
    expect(html).toContain('<pre dir="ltr"');
    expect(html).not.toContain("data-question-id");
    expect(html).not.toContain("شهادة");
    expect(html).not.toMatch(FORBIDDEN_INTERNAL);
  });

  it("keeps model answers and explanations out of the initial Python question HTML", () => {
    expect(allGrade11PlatformPythonQuestions).toHaveLength(
      GRADE11_PYTHON_QUESTION_COUNT,
    );
    for (const question of allGrade11PlatformPythonQuestions) {
      const html = renderToStaticMarkup(
        <Grade11PythonQuestionCard
          question={question}
          headingIndex={1}
          onConfirmObjective={noop}
          onUpdateWritten={noop}
        />,
      );
      expect(html, question.id).toContain(`data-question-id="${question.id}"`);
      expect(html, question.id).toContain("تأكيد الإجابة");
      expect(html, question.id).toContain("dir=\"ltr\"");
      expect(html, question.id).toContain("font-mono");
      expect(html, question.id).not.toMatch(FORBIDDEN_INTERNAL);
      if (question.kind === "written") {
        expect(html, question.id).toContain("تدريب كتابي");
        expect(html, question.id).toContain("data-python-written-attempt");
        expect(html, question.id).toContain("data-python-written-confirm");
        expect(html, question.id).toMatch(
          /data-python-written-confirm[^>]*disabled/,
        );
        expect(html, question.id).not.toContain(
          "data-python-written-model-panel",
        );
        expect(html, question.id).not.toContain(
          "data-python-written-model-answer",
        );
        expect(html, question.id).not.toContain("data-python-written-explanation");
        expect(html, question.id).not.toContain(question.explanation);
      } else {
        expect(html, question.id).toContain("اختيار من متعدد");
        expect(html, question.id).not.toContain('role="status"');
        expect(html, question.id).not.toContain("إجابة صحيحة");
        expect(html, question.id).not.toContain(question.explanation);
        expect(html, question.id).toContain(
          '<code dir="ltr" lang="en"',
        );
      }
    }
  });
});
