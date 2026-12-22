// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import Grade10QuestionCard from "@/components/Grade10QuestionCard";
import { allGrade10Questions } from "@/data/grade10Curriculum";
import type { Grade10Question } from "@/data/grade10Questions";
import { parseGrade10DisplaySegments } from "@/lib/grade10Display";
import { useGrade10Progress } from "@/hooks/useGrade10Progress";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function Harness({ question }: { question: Grade10Question }) {
  const { state, recordAttempt } = useGrade10Progress("IDA-TABLE-TEST");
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

const findQuestion = (id: string) => allGrade10Questions.find(q => q.id === id)!;

describe("Grade10 question cards render truth tables instead of raw pipes", () => {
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

  const mount = (question: Grade10Question) => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => root.render(<Harness question={question} />));
  };

  const buttonsWith = (selector: string) =>
    [...container.querySelectorAll<HTMLButtonElement>(selector)];
  const confirmButton = () =>
    buttonsWith("button").find(
      button => button.textContent?.trim() === "تأكيد الإجابة",
    )!;

  beforeEach(() => {
    store.clear();
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: storage,
    });
  });

  afterEach(() => {
    if (root) act(() => root.unmount());
    if (container) container.remove();
    document.body.innerHTML = "";
  });

  it("renders the markdown truth table option in week 10 and week 11 as a responsive table", () => {
    for (const id of ["w10-p02-q01", "w11-p01-q02"]) {
      if (root) act(() => root.unmount());
      if (container) container.remove();
      document.body.innerHTML = "";
      const question = findQuestion(id);
      mount(question);
      const optionButton = buttonsWith("button[aria-pressed]").find(button =>
        button.querySelector("[data-grade10-table-block]"),
      )!;
      expect(optionButton, id).toBeTruthy();
      expect(optionButton.querySelector("table")).not.toBeNull();
      expect(optionButton.querySelector("[data-grade10-mobile-cards]")).not.toBeNull();
      expect(optionButton.querySelectorAll("[data-grade10-mobile-card]")).toHaveLength(4);
      expect(optionButton.textContent).toContain("A");
      expect(optionButton.textContent).toContain("0");
      expect(optionButton.textContent).toContain("1");
      expect(optionButton.textContent).not.toContain("|");
      expect(optionButton.textContent).not.toContain("---");
      expect(container.textContent).not.toContain("|---");
      expect(container.textContent).not.toContain("| A |");
      expect(container.innerHTML).not.toContain("min-w-max");
      expect(container.innerHTML).not.toContain("overflow-x-auto");
    }
  });

  it("renders plain pipe truth tables in options, correct answer and explanation without changing values", () => {
    const question = findQuestion("w10-p03-q01");
    expect(question.answer).toBe(3);
    mount(question);

    const optionButtons = buttonsWith("button[aria-pressed]");
    expect(optionButtons).toHaveLength(4);
    for (const [index, button] of optionButtons.entries()) {
      expect(button.querySelector("[data-grade10-table-block]")).not.toBeNull();
      expect(button.textContent).not.toContain("|");
      const segments = parseGrade10DisplaySegments(question.options[index]!);
      expect(segments[0]?.kind).toBe("table");
      if (segments[0]?.kind === "table") {
        const expectedCells = [
          ...segments[0].headers,
          ...segments[0].rows.flat(),
        ];
        const renderedCells = [
          ...button.querySelectorAll("table th, table td"),
        ].map(cell => cell.textContent?.trim());
        expect(renderedCells).toEqual(expectedCells);
      }
    }

    // Choose a wrong option, confirm, and verify the correct table answer and
    // explanation table render without raw pipes or separators.
    act(() => optionButtons[0]!.click());
    act(() => confirmButton().click());
    const status = container.querySelector('[role="status"]')!;
    expect(status.textContent).toContain("إجابة غير صحيحة");
    expect(status.textContent).toContain("الإجابة الصحيحة:");
    expect(status.querySelectorAll("[data-grade10-table-block]").length).toBeGreaterThanOrEqual(2);
    expect(status.querySelectorAll("[data-grade10-mobile-card]").length).toBeGreaterThanOrEqual(8);
    expect(status.textContent).not.toContain("|");
    expect(status.textContent).not.toContain("---");
    expect(status.textContent).toContain("ليه دي الصح؟");
    expect(status.textContent).not.toContain("من الملزمة");
    expect(status.textContent).not.toContain("الملزمة");
    expect(status.textContent).toContain("مرجع الكتاب: الوحدة 7، الدرس 3، ص 103");
    expect(status.textContent).toContain("0");
    expect(status.textContent).toContain("1");
  });

  it("renders a prose line after a plain pipe truth table and keeps the selected correct table answer", () => {
    const question = findQuestion("w10-p04-q02");
    expect(question.answer).toBe(0);
    mount(question);
    const optionButtons = buttonsWith("button[aria-pressed]");
    const firstOption = optionButtons[0]!;
    expect(firstOption.querySelector("[data-grade10-table-block]")).not.toBeNull();
    expect(firstOption.querySelectorAll("[data-grade10-mobile-card]")).toHaveLength(2);
    expect(firstOption.textContent).toContain(
      "سُميت عاكسة لأنها تُخرج النتيجة المعاكسة للمدخل دائمًا.",
    );
    expect(firstOption.textContent).not.toContain("|");

    act(() => firstOption.click());
    act(() => confirmButton().click());
    const status = container.querySelector('[role="status"]')!;
    expect(status.textContent).toContain("إجابة صحيحة");
    expect(status.textContent).toContain("التعليل/الإجابة:");
    expect(status.querySelector("[data-grade10-table-block]")).not.toBeNull();
    expect(status.textContent).toContain(
      "سُميت عاكسة لأنها تُخرج النتيجة المعاكسة للمدخل دائمًا.",
    );
    expect(status.textContent).not.toContain("|");
  });
});
