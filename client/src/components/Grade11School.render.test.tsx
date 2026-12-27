// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import Grade10LessonContent, { Grade10Table } from "@/components/Grade10LessonContent";
import Grade10QuestionCard from "@/components/Grade10QuestionCard";
import Grade11EssayQuestionCard from "@/components/Grade11EssayQuestionCard";
import {
  allGrade11Lessons,
  allGrade11Questions,
  grade11EssayQuestions,
  grade11ObjectiveQuestions,
  type Grade11EssayQuestion,
} from "@/data/grade11Curriculum";
import { useGrade11Progress } from "@/hooks/useGrade11Progress";
import {
  grade11SchoolProgressStorageKey,
  type Grade11ProgressState,
} from "@/lib/grade11Progress";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const FORBIDDEN_INTERNAL = [/الملزمة/, /صفحات\s*PDF/i];

describe("Grade 11 school lessons render RTL with mobile table cards and LTR code", () => {
  it("renders every lesson without raw Markdown or internal source labels", () => {
    for (const lesson of allGrade11Lessons) {
      const html = renderToStaticMarkup(<Grade10LessonContent lesson={lesson} />);
      expect(html, lesson.id).toContain('dir="rtl"');
      expect(html, lesson.id).toContain('lang="ar"');
      expect(html, lesson.id).toContain('data-grade10-lesson-locale="ar"');
      expect(html, lesson.id).not.toContain("**");
      expect(html, lesson.id).not.toContain("`");
      expect(html, lesson.id).not.toContain("|---");
      for (const forbidden of FORBIDDEN_INTERNAL) {
        expect(html, lesson.id).not.toMatch(forbidden);
      }
    }
    let renderedTables = 0;
    for (const lesson of allGrade11Lessons) {
      for (const [tableIndex, table] of lesson.tables.entries()) {
        const html = renderToStaticMarkup(
          <Grade10Table
            headers={table.headers}
            rows={table.rows}
            tableKey={`${lesson.id}-table-${tableIndex}`}
          />,
        );
        expect(html).toContain("data-grade10-table-block");
        expect(html).toContain("<table");
        expect(html).toContain("data-grade10-mobile-cards");
        expect(html.match(/data-grade10-mobile-card="true"/g) ?? []).toHaveLength(
          table.rows.length,
        );
        renderedTables += 1;
      }
    }
    expect(renderedTables).toBe(30);
  });

  it("renders the JSON code sample LTR with clear inline code after opening the lesson sections", () => {
    const lesson32 = allGrade11Lessons.find(lesson => lesson.lessonCode === "3-2")!;
    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);
    act(() => root.render(<Grade10LessonContent lesson={lesson32} />));
    // Open the remaining sections so the code sample and definitions render.
    for (const button of [...container.querySelectorAll<HTMLButtonElement>('button[aria-expanded="false"]')]) {
      act(() => button.click());
    }
    const html = container.innerHTML;
    expect(html).toContain("data-grade10-code-block");
    expect(html).toContain("data-grade10-code-content");
    expect(html).toContain('dir="ltr"');
    expect(html).toContain('"city": "Cairo"');
    expect(html).toContain('"temperature": 31');
    expect(html).toContain('<code dir="ltr"');
    expect(html).toContain("HTTP");
    expect(html).not.toContain("`");
    expect(container.innerHTML).not.toContain("```");
    expect(html).toContain("data-grade10-mobile-cards");
    act(() => root.unmount());
    container.remove();
  });
});

describe("Grade 11 question cards", () => {
  it("renders all 280 objective questions as MCQ cards without raw Markdown", () => {
    for (const question of grade11ObjectiveQuestions) {
      const html = renderToStaticMarkup(
        <Grade10QuestionCard
          question={{
            id: question.id,
            question: question.question,
            options: question.options,
            answer: question.answer,
            explanation: question.explanation,
            lessonNumber: question.lessonNumber,
            lessonTitle: question.lessonTitle,
            reference: question.reference,
          }}
          headingIndex={question.questionNumber}
          onConfirm={() => {}}
        />,
      );
      expect(html, question.id).toContain("data-question-id");
      expect(html, question.id).toContain("اختيار من متعدد");
      expect(html, question.id).toContain("تأكيد الإجابة");
      expect(html, question.id).not.toContain("**");
      expect(html, question.id).not.toContain("|---");
      expect(html, question.id).not.toMatch(/الملزمة/);
    }
  });

  it("renders all 279 essay questions as essay cards with no multiple-choice options", () => {
    for (const question of grade11EssayQuestions) {
      const html = renderToStaticMarkup(
        <Grade11EssayQuestionCard question={question} onUpdate={() => {}} />,
      );
      expect(html, question.id).toContain("data-essay-question-id");
      expect(html, question.id).toContain("data-question-kind=\"essay\"");
      expect(html, question.id).toContain("سؤال مقالي");
      expect(html, question.id).toContain("data-grade11-essay-attempt");
      expect(html, question.id).toContain("عرض الإجابة النموذجية");
      expect(html, question.id).not.toContain("اختيار من متعدد");
      expect(html, question.id).not.toContain("تأكيد الإجابة");
      expect(html, question.id).not.toContain("**");
      expect(html, question.id).not.toContain("|---");
      expect(html, question.id).not.toMatch(/الملزمة/);
    }
    expect(
      allGrade11Questions.filter(
        question => question.kind === "essay" && "options" in question,
      ),
    ).toHaveLength(0);
  });
});

describe("Grade 11 essay card interaction", () => {
  let container: HTMLDivElement;
  let root: Root;
  const store = new Map<string, string>();
  const storage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
    key: (index: number) => [...store.keys()][index] ?? null,
    get length() {
      return store.size;
    },
  } as Storage;

  const QUESTION = grade11EssayQuestions.find(
    question => question.id === "g11-1-1-q01",
  )!;

  function Harness({ question }: { question: Grade11EssayQuestion }) {
    const { state, updateEssay } = useGrade11Progress("IDA-G11-ESSAY", "school");
    return (
      <Grade11EssayQuestionCard
        question={question}
        record={state.essay[question.id]}
        onUpdate={patch => updateEssay(question.id, patch)}
      />
    );
  }

  const findByText = (selector: string, text: string) =>
    [...container.querySelectorAll<HTMLElement>(selector)].find(
      element => element.textContent?.trim() === text,
    );

  const typeAttempt = (value: string) => {
    const textarea = container.querySelector<HTMLTextAreaElement>(
      "[data-grade11-essay-attempt]",
    )!;
    const setter = Object.getOwnPropertyDescriptor(
      HTMLTextAreaElement.prototype,
      "value",
    )!.set!;
    act(() => {
      setter.call(textarea, value);
      textarea.dispatchEvent(new Event("input", { bubbles: true }));
    });
  };

  beforeEach(() => {
    store.clear();
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: storage,
    });
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => root.render(<Harness question={QUESTION} />));
  });

  afterEach(() => {
    if (root) act(() => root.unmount());
    if (container) container.remove();
    document.body.innerHTML = "";
  });

  it("requires an attempt first, reveals the model answer, then records the student's own status", () => {
    const reveal = container.querySelector<HTMLButtonElement>(
      "[data-grade11-essay-reveal]",
    )!;
    expect(reveal.disabled).toBe(true);
    expect(container.querySelector("[data-grade11-essay-model-answer]")).toBeNull();
    expect(
      container.querySelectorAll("[data-grade11-essay-status]"),
    ).toHaveLength(0);

    typeAttempt("محاولة الطالب في الإجابة");
    expect(reveal.disabled).toBe(false);
    act(() => reveal.click());

    const answer = container.querySelector<HTMLElement>(
      "[data-grade11-essay-model-answer]",
    )!;
    expect(answer).not.toBeNull();
    expect(answer.textContent).toContain(QUESTION.modelAnswer);
    expect(answer.textContent).toContain(QUESTION.reference);
    expect(container.textContent).not.toContain("إجابة صحيحة");
    expect(container.textContent).not.toContain("إجابة غير صحيحة");
    expect(container.textContent).toContain("لا يُصحَّح تلقائيًا");

    const mastered = container.querySelector<HTMLButtonElement>(
      '[data-grade11-essay-status="mastered"]',
    )!;
    const review = container.querySelector<HTMLButtonElement>(
      '[data-grade11-essay-status="review"]',
    )!;
    expect(mastered.textContent).toContain("أتقنتها");
    expect(review.textContent).toContain("أراجعها تاني");

    act(() => mastered.click());
    let stored = JSON.parse(
      store.get(grade11SchoolProgressStorageKey("IDA-G11-ESSAY"))!,
    ) as Grade11ProgressState;
    expect(stored.essay[QUESTION.id]).toMatchObject({
      attempt: "محاولة الطالب في الإجابة",
      revealed: true,
      status: "mastered",
    });
    expect(container.textContent).toContain("حالتك: أتقنتها");

    act(() => review.click());
    stored = JSON.parse(
      store.get(grade11SchoolProgressStorageKey("IDA-G11-ESSAY"))!,
    ) as Grade11ProgressState;
    expect(stored.essay[QUESTION.id]!.status).toBe("review");
    expect(container.textContent).toContain("حالتك: أراجعها تاني");
    expect(store.has("idev-grade10-questions-v1:IDA-G11-ESSAY")).toBe(false);
  });
});
