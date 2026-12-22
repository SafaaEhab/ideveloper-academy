// @vitest-environment jsdom
import { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import Grade10QuestionCard from "@/components/Grade10QuestionCard";
import { allGrade10Questions } from "@/data/grade10Curriculum";
import type { Grade10Question } from "@/data/grade10Questions";
import {
  grade10ProgressStorageKey,
  type Grade10ProgressState,
} from "@/lib/grade10Progress";
import { useGrade10Progress } from "@/hooks/useGrade10Progress";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const QUESTION = allGrade10Questions.find(question => question.order === 56)!;
const STORAGE_KEY = grade10ProgressStorageKey("IDA-TEST-PROGRESS");

function Harness({
  accessCode = "IDA-TEST-PROGRESS",
  question = QUESTION,
}: {
  accessCode?: string;
  question?: Grade10Question;
}) {
  const { state, recordAttempt } = useGrade10Progress(accessCode);
  return (
    <Grade10QuestionCard
      question={question}
      record={state.records[question.id]}
      onConfirm={selectedIndex =>
        recordAttempt(question.id, selectedIndex, selectedIndex === question.answer)
      }
    />
  );
}

describe("Grade10QuestionCard answer experience", () => {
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

  const optionButton = (index: number, question = QUESTION) => {
    const buttons = [
      ...container.querySelectorAll<HTMLButtonElement>("button[aria-pressed]"),
    ];
    return buttons.find(button =>
      button.textContent?.includes(question.options[index]!),
    )!;
  };
  const findButton = (text: string) =>
    [...container.querySelectorAll<HTMLButtonElement>("button")].find(
      button => button.textContent?.trim() === text,
    )!;

  function mount(accessCode = "IDA-TEST-PROGRESS", question = QUESTION) {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => root.render(<Harness accessCode={accessCode} question={question} />));
  }

  beforeEach(() => {
    store.clear();
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: storage,
    });
    mount();
  });

  afterEach(() => {
    if (root) act(() => root.unmount());
    if (container) container.remove();
    document.body.innerHTML = "";
  });

  it("does not reveal the answer, explanation or styling before confirming", () => {
    expect(container.querySelector('[role="status"]')).toBeNull();
    expect(container.textContent).not.toContain("إجابة صحيحة");
    expect(container.textContent).not.toContain("إجابة غير صحيحة");
    expect(container.textContent).not.toContain("ليه دي الصح");
    expect(container.textContent).toContain("تأكيد الإجابة");
    expect(container.querySelector(".border-emerald-500")).toBeNull();
    expect(container.querySelector(".border-rose-500")).toBeNull();
    expect(findButton("تأكيد الإجابة").disabled).toBe(true);
  });

  it("marks a wrong answer red, shows the correct answer and reason, then keeps that attempt fixed", () => {
    const wrongIndex = (QUESTION.answer + 1) % QUESTION.options.length;
    const wrongButton = optionButton(wrongIndex);
    expect(wrongButton.disabled).toBe(false);
    act(() => wrongButton.click());
    act(() => findButton("تأكيد الإجابة").click());

    const status = container.querySelector('[role="status"]');
    expect(status).not.toBeNull();
    expect(status!.textContent).toContain("إجابة غير صحيحة");
    expect(status!.textContent).toContain("الإجابة الصحيحة:");
    expect(status!.textContent).toContain(QUESTION.answerText);
    expect(status!.textContent).toContain("ليه دي الصح؟");
    expect(status!.textContent).toContain(QUESTION.explanation);
    expect(status!.textContent).toContain(QUESTION.reference);

    const correctButton = optionButton(QUESTION.answer);
    const attemptedButton = optionButton(wrongIndex);
    expect(attemptedButton.className).toContain("border-rose-500");
    expect(correctButton.className).toContain("border-emerald-500");
    expect(attemptedButton.disabled).toBe(true);
    expect(correctButton.disabled).toBe(true);
    expect(findButton("تأكيد الإجابة")).toBeUndefined();
    expect(container.textContent).toContain("المحاولات المسجلة: 1");

    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY)!) as Grade10ProgressState;
    expect(stored.records[QUESTION.id]!.attempts).toHaveLength(1);
    expect(stored.records[QUESTION.id]!.attempts[0]).toMatchObject({
      selectedIndex: wrongIndex,
      correct: false,
    });
  });

  it("resets on try-again without deleting the attempt history and records a second attempt", () => {
    const wrongIndex = (QUESTION.answer + 1) % QUESTION.options.length;
    act(() => optionButton(wrongIndex).click());
    act(() => findButton("تأكيد الإجابة").click());
    act(() => findButton("حاول مرة أخرى").click());

    // During a retry the previous feedback (and its correct answer) is hidden.
    expect(container.querySelector('[role="status"]')).toBeNull();
    expect(container.textContent).not.toContain("إجابة صحيحة");
    expect(container.textContent).not.toContain("إجابة غير صحيحة");
    expect(container.textContent).not.toContain("ليه دي الصح");
    expect(container.textContent).toContain("المحاولات المسجلة: 1");
    expect(optionButton(QUESTION.answer).disabled).toBe(false);

    let stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY)!) as Grade10ProgressState;
    expect(stored.records[QUESTION.id]!.attempts).toHaveLength(1);

    act(() => optionButton(QUESTION.answer).click());
    act(() => findButton("تأكيد الإجابة").click());
    const status = container.querySelector('[role="status"]')!;
    expect(status.textContent).toContain("إجابة صحيحة");
    expect(status.textContent).toContain("التعليل/الإجابة:");
    expect(status.textContent).toContain(QUESTION.explanation);
    expect(optionButton(QUESTION.answer).className).toContain("border-emerald-500");
    expect(container.textContent).toContain("المحاولات المسجلة: 2");

    stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY)!) as Grade10ProgressState;
    expect(stored.records[QUESTION.id]!.attempts.map(item => item.selectedIndex)).toEqual([
      wrongIndex,
      QUESTION.answer,
    ]);
    expect(stored.records[QUESTION.id]!.attempts.map(item => item.correct)).toEqual([
      false,
      true,
    ]);
  });

  it("shows the booklet explanation and reference for true/false questions on wrong and correct feedback", () => {
    const trueFalse = allGrade10Questions.find(
      question => question.id === "w01-p01-q01",
    )!;
    expect(trueFalse.kind).toBe("truefalse");
    expect(trueFalse.explanation).toBe("✓");
    act(() => root.unmount());
    container.remove();
    document.body.innerHTML = "";
    mount("IDA-TEST-PROGRESS", trueFalse);

    const wrongIndex = (trueFalse.answer + 1) % trueFalse.options.length;
    act(() => optionButton(wrongIndex, trueFalse).click());
    act(() => findButton("تأكيد الإجابة").click());

    let status = container.querySelector('[role="status"]')!;
    expect(status.textContent).toContain("إجابة غير صحيحة");
    expect(status.textContent).toContain("ليه دي الصح؟");
    expect(status.textContent).toContain("البيانات (Data): حقائق خام");
    expect(status.textContent).toContain(trueFalse.reference);
    expect(status.textContent).not.toMatch(/ليه دي الصح؟\s*✓/);

    act(() => findButton("حاول مرة أخرى").click());
    act(() => optionButton(trueFalse.answer, trueFalse).click());
    act(() => findButton("تأكيد الإجابة").click());

    status = container.querySelector('[role="status"]')!;
    expect(status.textContent).toContain("إجابة صحيحة");
    expect(status.textContent).toContain("التعليل/الإجابة:");
    expect(status.textContent).toContain("البيانات (Data): حقائق خام");
    expect(status.textContent).toContain(trueFalse.reference);
  });

  it("hides internal source references from question text, options, explanation and reference", () => {
    const dirtyQuestion: Grade10Question = {
      ...QUESTION,
      question: `${QUESTION.question} (ملزمة صفاء ص8)`,
      options: QUESTION.options.map((option, index) =>
        index === 0 ? `${option} (ملزمة الزميل)` : option,
      ),
      explanation: `${QUESTION.explanation} (ملزمة ص...)`,
      lessonTitle: `${QUESTION.lessonTitle} - ملزمة الزميل`,
      reference: `${QUESTION.reference} (ملزمة صفاء ص8)`,
    };
    act(() => root.unmount());
    container.remove();
    document.body.innerHTML = "";
    mount("IDA-TEST-PROGRESS", dirtyQuestion);

    const correctOption = optionButton(QUESTION.answer);
    expect(container.textContent).toContain(QUESTION.question);
    expect(container.textContent).not.toMatch(/ملزمة\s+(?:صفاء|الزميل|ص)/u);
    expect(container.textContent).not.toContain("ملزمة صفاء");
    expect(container.textContent).not.toContain("ملزمة الزميل");
    expect(container.textContent).not.toContain("ملزمة ص");

    act(() => correctOption.click());
    act(() => findButton("تأكيد الإجابة").click());
    const status = container.querySelector('[role="status"]')!;
    expect(status.textContent).toContain("إجابة صحيحة");
    expect(status.textContent).toContain(QUESTION.explanation);
    expect(status.textContent).toContain(QUESTION.reference);
    expect(status.textContent).not.toMatch(/ملزمة\s+(?:صفاء|الزميل|ص)/u);
  });

  it("restores the recorded result and attempt count after remounting for the same student", () => {
    act(() => optionButton(QUESTION.answer).click());
    act(() => findButton("تأكيد الإجابة").click());
    act(() => root.unmount());
    container.remove();
    document.body.innerHTML = "";

    mount();
    expect(container.querySelector('[role="status"]')?.textContent).toContain(
      "إجابة صحيحة",
    );
    expect(container.textContent).toContain("المحاولات المسجلة: 1");
    expect(optionButton(QUESTION.answer).className).toContain("border-emerald-500");
  });
});
