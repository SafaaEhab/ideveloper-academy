import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Grade10RichText from "@/components/Grade10RichText";
import { renderGrade10PlatformQuestionContent } from "@/components/Grade10PlatformQuestionContent";
import Grade10LessonContent from "@/components/Grade10LessonContent";
import Grade10PlatformLessonContent from "@/components/Grade10PlatformLessonContent";
import {
  allGrade10Lessons,
  allGrade10Questions,
} from "@/data/grade10Curriculum";
import {
  allGrade10PlatformLessons,
  allGrade10PlatformQuestions,
} from "@/data/grade10PlatformCurriculum";
import { getGrade10QuestionExplanation } from "@/lib/grade10QuestionFeedback";

const FORBIDDEN_INTERNAL = ["الملزمة", "صفحات PDF", "|---"];

function expectCleanRenderedHtml(html: string, label: string) {
  for (const forbidden of FORBIDDEN_INTERNAL) {
    expect(html, `${label}: ${forbidden}`).not.toContain(forbidden);
  }
}

describe("Grade10 displayed content has no raw tables or internal source labels", () => {
  it("renders all school question texts, options and explanations with tables and zero internal source labels", () => {
    let tableRenderedFields = 0;
    for (const question of allGrade10Questions) {
      const fields: Array<[string, string, "question" | "option" | "explanation"]> = [
        ["question", question.question, "question"],
        ...question.options.map(
          (option, index) =>
            [`option-${index}`, option, "option"] as [
              string,
              string,
              "option",
            ],
        ),
        [
          "explanation",
          getGrade10QuestionExplanation(question),
          "explanation",
        ],
      ];
      for (const [field, text, variant] of fields) {
        const html = renderToStaticMarkup(
          <Grade10RichText
            text={text}
            tableKey={`${question.id}-${field}`}
          />,
        );
        expectCleanRenderedHtml(html, `${question.id} ${field}`);
        if (text.includes("|")) {
          tableRenderedFields += 1;
          expect(html, `${question.id} ${field} table`).toContain(
            "data-grade10-table-block",
          );
          expect(html).toContain("data-grade10-mobile-cards");
          expect(html).toContain("data-grade10-mobile-card");
          expect(html).toContain("<table");
        }
      }
    }
    expect(tableRenderedFields).toBe(17);
  });

  it("renders all school and platform lessons with zero internal source labels or raw table markdown", () => {
    for (const lesson of allGrade10Lessons) {
      const html = renderToStaticMarkup(
        <Grade10LessonContent lesson={lesson} />,
      );
      expectCleanRenderedHtml(html, lesson.id);
    }
    for (const lesson of allGrade10PlatformLessons) {
      const html = renderToStaticMarkup(
        <Grade10PlatformLessonContent lesson={lesson} />,
      );
      expectCleanRenderedHtml(html, lesson.id);
    }
  });

  it("renders all platform question fields cleanly and supports table markdown there too", () => {
    for (const question of allGrade10PlatformQuestions) {
      const fields: Array<[string, string, "question" | "option" | "explanation"]> = [
        ["question", question.question, "question"],
        ...question.options.map(
          (option, index) =>
            [`option-${index}`, option, "option"] as [
              string,
              string,
              "option",
            ],
        ),
        ["explanation", question.explanation, "explanation"],
      ];
      for (const [field, text, variant] of fields) {
        const html = renderToStaticMarkup(
          <>
            {renderGrade10PlatformQuestionContent(text, variant)}
          </>,
        );
        expectCleanRenderedHtml(html, `${question.id} ${field}`);
      }
    }
    const tableHtml = renderToStaticMarkup(
      <>
        {renderGrade10PlatformQuestionContent(
          "| A | B | X |\n|---|---|---|\n| 0 | 0 | 1 |\n| 1 | 1 | 1 |",
          "explanation",
        )}
      </>,
    );
    expect(tableHtml).toContain("data-grade10-table-block");
    expect(tableHtml).toContain("<table");
    expect(tableHtml).not.toContain("|---");
    expect(tableHtml).toContain("A");
    expect(tableHtml).toContain("1");
  });

  it("sanitizes platform explanations that mention the source", () => {
    for (const id of ["g10p-1-q09", "g10p-1-q11"]) {
      const question = allGrade10PlatformQuestions.find(q => q.id === id)!;
      expect(question.explanation).toContain("الملزمة");
      const html = renderToStaticMarkup(
        <>
          {renderGrade10PlatformQuestionContent(
            question.explanation,
            "explanation",
          )}
        </>,
      );
      expect(html).not.toContain("الملزمة");
    }
  });
});
