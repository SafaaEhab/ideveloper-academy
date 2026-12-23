// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import Grade10LessonContent, {
  Grade10Table,
} from "@/components/Grade10LessonContent";
import Grade10QuestionCard from "@/components/Grade10QuestionCard";
import {
  allGrade10SchoolEnglishLessons,
  allGrade10SchoolEnglishQuestions,
} from "@/data/grade10SchoolEnglishCurriculum";
import { useGrade10Progress } from "@/hooks/useGrade10Progress";
import type { Grade10Question } from "@/data/grade10Questions";
import {
  grade10EnglishProgressStorageKey,
  grade10ProgressStorageKey,
  type Grade10ProgressState,
} from "@/lib/grade10Progress";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const ARABIC_RE = /[\u0600-\u06FF]/;

describe("English school-curriculum rendered content is fully LTR", () => {
  it("renders all 18 English lessons with ltr/en, English section titles, tables and no raw markup", () => {
    let renderedTables = 0;
    for (const lesson of allGrade10SchoolEnglishLessons) {
      const html = renderToStaticMarkup(
        <Grade10LessonContent lesson={lesson} locale="en" />,
      );
      expect(html, lesson.id).toContain('dir="ltr"');
      expect(html, lesson.id).toContain('lang="en"');
      expect(html, lesson.id).toContain('data-grade10-lesson-locale="en"');
      expect(html, lesson.id).not.toContain('dir="rtl"');
      expect(html, lesson.id).not.toContain('lang="ar"');
      expect(html, lesson.id).not.toMatch(ARABIC_RE);
      expect(html, lesson.id).not.toContain("**");
      expect(html, lesson.id).not.toContain("`");
      expect(html, lesson.id).not.toContain("|---");
      expect(html, lesson.id).not.toContain("min-w-max");
      expect(html, lesson.id).not.toContain("overflow-x-auto");
      if (html.includes("data-grade10-table-block")) {
        expect(html, lesson.id).toContain("<table");
        expect(html, lesson.id).toContain("data-grade10-mobile-cards");
      }
      for (const [tableIndex, table] of lesson.tables.entries()) {
        const tableHtml = renderToStaticMarkup(
          <div dir="ltr" lang="en">
            <Grade10Table
              headers={table.headers}
              rows={table.rows}
              tableKey={`${lesson.id}-test-table-${tableIndex}`}
            />
          </div>,
        );
        expect(tableHtml, `${lesson.id} table ${tableIndex}`).toContain(
          "data-grade10-table-block",
        );
        expect(tableHtml, `${lesson.id} table ${tableIndex}`).toContain("<table");
        expect(tableHtml, `${lesson.id} table ${tableIndex}`).toContain(
          "data-grade10-mobile-cards",
        );
        expect(
          tableHtml.match(/data-grade10-mobile-card="true"/g) ?? [],
          `${lesson.id} table ${tableIndex}`,
        ).toHaveLength(table.rows.length);
        expect(tableHtml, `${lesson.id} table ${tableIndex}`).not.toMatch(
          ARABIC_RE,
        );
        renderedTables += 1;
      }
    }
    expect(renderedTables).toBeGreaterThan(15);

    const firstHtml = renderToStaticMarkup(
      <Grade10LessonContent
        lesson={allGrade10SchoolEnglishLessons[0]!}
        locale="en"
      />,
    );
    expect(firstHtml).toContain("First: Data, Information, and Knowledge");
    expect(firstHtml).toContain("Definitions and Key Points to Memorize (as in the Textbook)");
    expect(firstHtml).toContain("Mistake Warnings");
    expect(firstHtml).not.toContain("الشرح المبسّط");
    // Default locale remains Arabic RTL for the two Arabic tracks.
    const arabicDefault = renderToStaticMarkup(
      <Grade10LessonContent lesson={allGrade10SchoolEnglishLessons[0]!} />,
    );
    // Default locale stays RTL/Arabic for the two Arabic tracks.
    expect(arabicDefault).toContain('dir="rtl"');
    expect(arabicDefault).toContain('lang="ar"');
  });

  it("renders every English question card LTR with English labels and truth tables instead of pipes", () => {
    let tableQuestions = 0;
    for (const question of allGrade10SchoolEnglishQuestions) {
      const html = renderToStaticMarkup(
        <Grade10QuestionCard
          question={question}
          onConfirm={() => {}}
          locale="en"
        />,
      );
      expect(html, question.id).toContain('dir="ltr"');
      expect(html, question.id).toContain('lang="en"');
      expect(html, question.id).toContain('data-question-locale="en"');
      expect(html, question.id).not.toContain('dir="rtl"');
      expect(html, question.id).not.toContain('lang="ar"');
      expect(html, question.id).not.toMatch(ARABIC_RE);
      expect(html, question.id).not.toContain("**");
      expect(html, question.id).not.toContain("|---");
      if (question.options.some(option => option.includes("|"))) {
        tableQuestions += 1;
        expect(html, question.id).toContain("data-grade10-table-block");
        expect(html, question.id).toContain("<table");
      }
    }
    expect(tableQuestions).toBeGreaterThanOrEqual(3);

    const trueFalseHtml = renderToStaticMarkup(
      <Grade10QuestionCard
        question={
          allGrade10SchoolEnglishQuestions.find(
            question => question.id === "eng-w01-p01-q01",
          )!
        }
        headingIndex={1}
        onConfirm={() => {}}
        locale="en"
      />,
    );
    expect(trueFalseHtml).toContain("True / False");
    expect(trueFalseHtml).toContain("Unit 1");
    expect(trueFalseHtml).toContain("Lesson 1: Information and Media");
    expect(trueFalseHtml).toContain("Book reference: Unit 1, Lesson 1, p. 4");
    expect(trueFalseHtml).toContain("Confirm answer");
    expect(trueFalseHtml).toContain(">T</span>");
    expect(trueFalseHtml).toContain(">F</span>");

    const mcqHtml = renderToStaticMarkup(
      <Grade10QuestionCard
        question={
          allGrade10SchoolEnglishQuestions.find(
            question => question.id === "eng-w01-p01-q04",
          )!
        }
        onConfirm={() => {}}
        locale="en"
      />,
    );
    expect(mcqHtml).toContain("Multiple choice");
    expect(mcqHtml).not.toContain('dir="rtl"');
  });
});

describe("English question card interaction", () => {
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

  const QUESTION = allGrade10SchoolEnglishQuestions.find(
    question => question.id === "eng-w01-p01-q04",
  )!;

  function Harness({ question }: { question: Grade10Question }) {
    const { state, recordAttempt } = useGrade10Progress(
      "IDA-ENGLISH-TEST",
      "english",
    );
    return (
      <Grade10QuestionCard
        question={question}
        record={state.records[question.id]}
        locale="en"
        onConfirm={selectedIndex =>
          recordAttempt(
            question.id,
            selectedIndex,
            selectedIndex === question.answer,
          )
        }
      />
    );
  }

  const findButton = (text: string) =>
    [...container.querySelectorAll<HTMLButtonElement>("button")].find(
      button => button.textContent?.trim() === text,
    )!;
  const optionButton = (index: number) =>
    [...container.querySelectorAll<HTMLButtonElement>("button[aria-pressed]")].find(
      button => button.textContent?.includes(QUESTION.options[index]!),
    )!;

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

  it("confirms wrong/correct in English, shows explanation/reference and uses only the English progress key", () => {
    const wrongIndex = (QUESTION.answer + 1) % QUESTION.options.length;
    expect(container.querySelector('[role="status"]')).toBeNull();
    expect(findButton("Confirm answer").disabled).toBe(true);

    act(() => optionButton(wrongIndex).click());
    act(() => findButton("Confirm answer").click());
    let status = container.querySelector('[role="status"]')!;
    expect(status.textContent).toContain("Incorrect answer");
    expect(status.textContent).toContain("Correct answer:");
    expect(status.textContent).toContain("Why this is correct:");
    expect(status.textContent).toContain(QUESTION.answerText);
    expect(status.textContent).toContain(QUESTION.explanation);
    expect(status.textContent).toContain("Book reference: Unit 1, Lesson 1, p. 4");
    expect(container.textContent).not.toMatch(ARABIC_RE);
    expect(container.textContent).toContain("Recorded attempts: 1");

    const englishKey = grade10EnglishProgressStorageKey("IDA-ENGLISH-TEST");
    const schoolKey = grade10ProgressStorageKey("IDA-ENGLISH-TEST");
    let stored = JSON.parse(store.get(englishKey)!) as Grade10ProgressState;
    expect(stored.records[QUESTION.id]!.attempts).toHaveLength(1);
    expect(stored.records[QUESTION.id]!.attempts[0]).toMatchObject({
      selectedIndex: wrongIndex,
      correct: false,
    });
    expect(store.has(schoolKey)).toBe(false);

    act(() => findButton("Try again").click());
    expect(container.querySelector('[role="status"]')).toBeNull();
    expect(container.textContent).toContain("Recorded attempts: 1");

    act(() => optionButton(QUESTION.answer).click());
    act(() => findButton("Confirm answer").click());
    status = container.querySelector('[role="status"]')!;
    expect(status.textContent).toContain("Correct answer");
    expect(status.textContent).toContain("Explanation:");
    expect(status.textContent).not.toContain("Incorrect answer");
    expect(container.textContent).toContain("Recorded attempts: 2");
    expect(container.textContent).not.toMatch(ARABIC_RE);
    stored = JSON.parse(store.get(englishKey)!) as Grade10ProgressState;
    expect(stored.records[QUESTION.id]!.attempts.map(item => item.correct)).toEqual([
      false,
      true,
    ]);
    expect(store.has(schoolKey)).toBe(false);
  });

  it("renders a friendly English explanation for true/false questions without an Arabic fallback", () => {
    const tf = allGrade10SchoolEnglishQuestions.find(
      question => question.id === "eng-w01-p01-q01",
    )!;
    act(() => root.render(<Harness question={tf} />));
    const buttons = [
      ...container.querySelectorAll<HTMLButtonElement>("button[aria-pressed]"),
    ];
    act(() => buttons[1]!.click());
    act(() => findButton("Confirm answer").click());
    const status = container.querySelector('[role="status"]')!;
    expect(status.textContent).toContain("Correct answer: True");
    expect(status.textContent).toContain("Data: facts or matters represented using numbers, characters, or symbols.");
    expect(status.textContent).not.toMatch(ARABIC_RE);
    expect(status.textContent).toContain("Book reference: Unit 1, Lesson 1, p. 4");
  });
});
