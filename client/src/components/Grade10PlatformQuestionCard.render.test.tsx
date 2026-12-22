// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import Grade10QuestionCard from "@/components/Grade10QuestionCard";
import { renderGrade10PlatformQuestionContent } from "@/components/Grade10PlatformQuestionContent";
import { allGrade10PlatformQuestions } from "@/data/grade10PlatformCurriculum";
import {
  GRADE10_PLATFORM_PROGRESS_STORAGE_PREFIX,
  GRADE10_PROGRESS_STORAGE_PREFIX,
  grade10PlatformProgressStorageKey,
  grade10ProgressStorageKey,
  type Grade10ProgressState,
} from "@/lib/grade10Progress";
import { useGrade10Progress } from "@/hooks/useGrade10Progress";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const ACCESS_CODE = "IDA-TEST-PLATFORM";
const PLATFORM_KEY = grade10PlatformProgressStorageKey(ACCESS_CODE);
const SCHOOL_KEY = grade10ProgressStorageKey(ACCESS_CODE);
// Lesson 1 question 6 has a fenced code question.
const QUESTION = allGrade10PlatformQuestions.find(
  question => question.id === "g10p-1-q06",
)!;

function Harness({
  accessCode = ACCESS_CODE,
  question = QUESTION,
}: {
  accessCode?: string;
  question?: typeof QUESTION;
}) {
  const { state, recordAttempt } = useGrade10Progress(accessCode, "platform");
  return (
    <Grade10QuestionCard
      question={question}
      record={state.records[question.id]}
      onConfirm={selectedIndex =>
        recordAttempt(question.id, selectedIndex, selectedIndex === question.answer)
      }
      showSourceMetadata={false}
      wrongExplanationLabel="دي ليه صح: "
      correctExplanationLabel="التعليل: "
      renderContent={renderGrade10PlatformQuestionContent}
    />
  );
}

describe("Platform Grade10 question card", () => {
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

  const optionButton = (index: number) => {
    const buttons = [
      ...container.querySelectorAll<HTMLButtonElement>("button[aria-pressed]"),
    ];
    return buttons.find(button =>
      button.textContent?.includes(QUESTION.options[index]!.slice(0, 18)),
    )!;
  };
  const findButton = (text: string) =>
    [...container.querySelectorAll<HTMLButtonElement>("button")].find(
      button => button.textContent?.trim() === text,
    );

  function mount(accessCode = ACCESS_CODE, question = QUESTION) {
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

  it("renders fenced question code LTR monospace and hides source metadata", () => {
    expect(container.querySelector('[role="status"]')).toBeNull();
    expect(container.textContent).not.toContain("مرجع الكتاب");
    expect(container.textContent).not.toContain("```");
    const code = container.querySelector<HTMLElement>("h4 code[dir='ltr']");
    expect(code).not.toBeNull();
    expect(code!.className).toContain("font-mono");
    expect(code!.textContent).toContain('console.log("Good morning");');
    expect(container.textContent).toContain("اختيار من متعدد");
    expect(container.textContent).toContain("الدرس 1: مقدمة");
    expect(findButton("تأكيد الإجابة")!.disabled).toBe(true);
  });

  it("shows the correct answer, «دي ليه صح» and the source explanation on a wrong attempt, persisted in the platform-only key", () => {
    const wrongIndex = (QUESTION.answer + 1) % 4;
    act(() => optionButton(wrongIndex).click());
    act(() => findButton("تأكيد الإجابة")!.click());

    const status = container.querySelector('[role="status"]')!;
    expect(status.textContent).toContain("إجابة غير صحيحة");
    expect(status.textContent).toContain("الإجابة الصحيحة:");
    expect(status.textContent).toContain(QUESTION.answerText);
    expect(status.textContent).toContain("دي ليه صح:");
    expect(status.textContent).toContain(QUESTION.explanation);
    expect(status.textContent).not.toContain("مرجع الكتاب");
    expect(status.textContent).not.toContain("ليه دي الصح");
    expect(container.textContent).toContain("المحاولات المسجلة: 1");

    const platformRaw = window.localStorage.getItem(PLATFORM_KEY);
    expect(platformRaw).not.toBeNull();
    const stored = JSON.parse(platformRaw!) as Grade10ProgressState;
    expect(stored.records[QUESTION.id]!.attempts).toHaveLength(1);
    expect(stored.records[QUESTION.id]!.attempts[0]).toMatchObject({
      selectedIndex: wrongIndex,
      correct: false,
    });
    // School attempts live under their own namespace and remain untouched.
    expect(PLATFORM_KEY.startsWith(GRADE10_PLATFORM_PROGRESS_STORAGE_PREFIX)).toBe(true);
    expect(SCHOOL_KEY.startsWith(GRADE10_PROGRESS_STORAGE_PREFIX)).toBe(true);
    expect(PLATFORM_KEY).not.toBe(SCHOOL_KEY);
    expect(window.localStorage.getItem(SCHOOL_KEY)).toBeNull();
  });

  it("retries without deleting attempts and restores the recorded result after remount", () => {
    const wrongIndex = (QUESTION.answer + 1) % 4;
    act(() => optionButton(wrongIndex).click());
    act(() => findButton("تأكيد الإجابة")!.click());
    act(() => findButton("حاول مرة أخرى")!.click());

    expect(container.querySelector('[role="status"]')).toBeNull();
    expect(container.textContent).toContain("المحاولات المسجلة: 1");
    expect(container.textContent).not.toContain("دي ليه صح:");

    act(() => optionButton(QUESTION.answer).click());
    act(() => findButton("تأكيد الإجابة")!.click());
    const status = container.querySelector('[role="status"]')!;
    expect(status.textContent).toContain("إجابة صحيحة");
    expect(status.textContent).toContain("التعليل:");
    expect(status.textContent).toContain(QUESTION.explanation);
    expect(status.textContent).not.toContain("دي ليه صح:");
    expect(container.textContent).toContain("المحاولات المسجلة: 2");

    const stored = JSON.parse(
      window.localStorage.getItem(PLATFORM_KEY)!,
    ) as Grade10ProgressState;
    expect(stored.records[QUESTION.id]!.attempts.map(item => item.selectedIndex)).toEqual([
      wrongIndex,
      QUESTION.answer,
    ]);
    expect(stored.records[QUESTION.id]!.attempts.map(item => item.correct)).toEqual([
      false,
      true,
    ]);

    act(() => root.unmount());
    container.remove();
    document.body.innerHTML = "";
    mount();
    expect(container.querySelector('[role="status"]')?.textContent).toContain(
      "إجابة صحيحة",
    );
    expect(container.textContent).toContain("المحاولات المسجلة: 2");
  });

  it("renders multi-line code options LTR monospace", () => {
    const multiOptionQuestion = allGrade10PlatformQuestions.find(question =>
      question.options.some(option => option.includes("\n")),
    )!;
    expect(multiOptionQuestion).toBeTruthy();
    act(() => root.unmount());
    container.remove();
    document.body.innerHTML = "";
    mount(ACCESS_CODE, multiOptionQuestion);
    const codeOptions = [
      ...container.querySelectorAll<HTMLElement>("button[aria-pressed] code[dir='ltr']"),
    ];
    expect(codeOptions.length).toBeGreaterThan(0);
    expect(codeOptions[0]!.className).toContain("font-mono");
    expect(container.textContent).not.toContain("```");
  });
});
