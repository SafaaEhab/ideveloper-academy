// @vitest-environment jsdom
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import StudentPortal from "@/pages/StudentPortal";
import {
  grade11JavaScriptProgressStorageKey,
  grade11PlatformProgressStorageKey,
  grade11PythonProgressStorageKey,
  grade11SchoolProgressStorageKey,
  type Grade11ProgressState,
} from "@/lib/grade11Progress";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const {
  setLessonCompleteMock,
  refetchMock,
  logoutMock,
  submitQuizMock,
  studentMock,
  byCodeQuery,
  sessionQuery,
  learningQuery,
} = vi.hoisted(() => {
  const refetchMock = vi.fn();
  const logoutMock = vi.fn(async () => undefined);
  const submitQuizMock = vi.fn(async () => ({
    score: 0,
    total: 0,
    completed: false,
  }));
  const studentMock = {
    id: 5151,
    name: "Test Grade11 Student",
    accessCode: "IDA-G11-TEST",
    courses: ["Grade11"],
  };
  return {
    setLessonCompleteMock: vi.fn(async () => undefined),
    refetchMock,
    logoutMock,
    submitQuizMock,
    studentMock,
    byCodeQuery: {
      data: undefined,
      isFetching: false,
      refetch: refetchMock,
    },
    sessionQuery: {
      data: studentMock,
      isLoading: false,
      refetch: refetchMock,
    },
    learningQuery: {
      data: { completed: [] as Array<{ course: string; lessonId: string }> },
      refetch: refetchMock,
    },
  };
});

vi.mock("@/lib/trpc", () => ({
  LIVE_REFETCH_INTERVAL: 30_000,
  trpc: {
    portal: {
      byCode: { useQuery: () => byCodeQuery },
      session: { useQuery: () => sessionQuery },
      learning: { useQuery: () => learningQuery },
      setLessonComplete: {
        useMutation: () => ({
          mutateAsync: setLessonCompleteMock,
          isPending: false,
        }),
      },
      submitQuiz: {
        useMutation: () => ({
          mutateAsync: submitQuizMock,
          isPending: false,
        }),
      },
      logout: {
        useMutation: () => ({
          mutateAsync: logoutMock,
          isPending: false,
        }),
      },
    },
  },
}));

vi.mock("@/contexts/ThemeContext", () => ({
  useTheme: () => ({ theme: "light", toggleTheme: vi.fn() }),
}));

vi.mock("wouter", async () => {
  const React = await import("react");
  return {
    Link: ({
      href,
      children,
      ...rest
    }: {
      href: string;
      children: ReactNode;
    }) => React.createElement("a", { href, ...rest }, children),
  };
});

describe("StudentPortal Grade11 tracks, JavaScript/Python platform branches and progress independence", () => {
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

  const q = <T extends Element>(selector: string) =>
    container.querySelector<T>(selector);
  const qa = <T extends Element>(selector: string) => [
    ...container.querySelectorAll<T>(selector),
  ];

  const mount = () => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => root.render(<StudentPortal />));
  };

  const answerQuestion = (
    questionId: string,
    optionIndex: number,
    confirmLabel = "تأكيد الإجابة",
  ) => {
    const card = q<HTMLElement>(`[data-question-id="${questionId}"]`)!;
    const options = [
      ...card.querySelectorAll<HTMLButtonElement>("button[aria-pressed]"),
    ];
    act(() => options[optionIndex]!.click());
    const confirm = [...card.querySelectorAll<HTMLButtonElement>("button")].find(
      button => button.textContent?.trim() === confirmLabel,
    )!;
    act(() => confirm.click());
    return card.querySelector<HTMLElement>('[role="status"]')!;
  };

  const typeEssayAttempt = (questionId: string, value: string) => {
    const card = q<HTMLElement>(`[data-essay-question-id="${questionId}"]`)!;
    const textarea = card.querySelector<HTMLTextAreaElement>(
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
    return card;
  };

  const typePythonAttempt = (questionId: string, value: string) => {
    const card = q<HTMLElement>(
      `[data-python-written-question-id="${questionId}"]`,
    )!;
    const textarea = card.querySelector<HTMLTextAreaElement>(
      "[data-python-written-attempt]",
    )!;
    const setter = Object.getOwnPropertyDescriptor(
      HTMLTextAreaElement.prototype,
      "value",
    )!.set!;
    act(() => {
      setter.call(textarea, value);
      textarea.dispatchEvent(new Event("input", { bubbles: true }));
    });
    return card;
  };

  const typeJavaScriptAttempt = (questionId: string, value: string) => {
    const card = q<HTMLElement>(
      `[data-javascript-written-question-id="${questionId}"]`,
    )!;
    const textarea = card.querySelector<HTMLTextAreaElement>(
      "[data-javascript-written-attempt]",
    )!;
    const setter = Object.getOwnPropertyDescriptor(
      HTMLTextAreaElement.prototype,
      "value",
    )!.set!;
    act(() => {
      setter.call(textarea, value);
      textarea.dispatchEvent(new Event("input", { bubbles: true }));
    });
    return card;
  };

  beforeEach(() => {
    store.clear();
    setLessonCompleteMock.mockClear();
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: storage,
    });
    if (!Element.prototype.scrollIntoView) {
      Element.prototype.scrollIntoView = vi.fn();
    }
    mount();
  });

  afterEach(() => {
    if (root) act(() => root.unmount());
    if (container) container.remove();
    document.body.innerHTML = "";
  });

  it("shows exactly two tracks and no certificate, and opens both banks from first entry", () => {
    expect(q("[data-grade11-track-chooser]")).not.toBeNull();
    expect(qa("[data-grade11-track-option]")).toHaveLength(2);
    expect(q('[data-grade11-track-option="school"]')).not.toBeNull();
    expect(q('[data-grade11-track-option="platform"]')).not.toBeNull();
    expect(container.textContent).toContain("منهج المدرسة");
    expect(container.textContent).toContain("منهج المنصة");
    expect(container.textContent).toContain("تانية بكالوريا");
    expect(container.textContent).not.toContain("أولى بكالوريا");
    expect(container.textContent).not.toContain("شهادة إتمام");
    expect(container.textContent).not.toContain("عرض الشهادة");
    expect(container.textContent).not.toContain("تحميل / طباعة");

    // School track: 14 lessons, 559 questions, bank enabled at zero progress.
    act(() => q<HTMLButtonElement>('[data-grade11-track-option="school"]')!.click());
    expect(q("[data-grade11-school-portal]")).not.toBeNull();
    expect(container.textContent).toContain("14 درسًا");
    expect(container.textContent).toContain("559");
    expect(container.textContent).toContain("280");
    expect(container.textContent).toContain("279");
    const openSchoolBank = q<HTMLButtonElement>("[data-grade11-school-open-bank]")!;
    expect(openSchoolBank.disabled).toBe(false);
    act(() => openSchoolBank.click());
    expect(q("[data-grade11-school-bank]")).not.toBeNull();
    expect(q('[data-essay-question-id="g11-1-1-q01"]')).not.toBeNull();
    expect(q('[data-question-id="g11-1-1-q03"]')).not.toBeNull();
    expect(container.textContent).not.toContain("مقفلة");
    expect(container.textContent).not.toMatch(/الملزمة/);

    // Objective question: select, confirm, feedback + reference + school key.
    const firstObjective = q<HTMLElement>('[data-question-id="g11-1-1-q03"]')!;
    const options = [
      ...firstObjective.querySelectorAll<HTMLButtonElement>("button[aria-pressed]"),
    ];
    expect(options).toHaveLength(4);
    const status = answerQuestion("g11-1-1-q03", 0);
    expect(status.textContent).toContain("إجابة غير صحيحة");
    expect(status.textContent).toContain("انتشار الحواسيب الشخصية (PCs)");
    expect(status.textContent).toContain(
      "لأن هذه الفترة شهدت انتشار الحواسب الشخصية وبداية استخدام الأفراد للحاسب.",
    );
    expect(status.textContent).toContain("مرجع الكتاب: الدرس 1-1، ص 6");
    const schoolKey = grade11SchoolProgressStorageKey("IDA-G11-TEST");
    const storedSchool = JSON.parse(store.get(schoolKey)!) as Grade11ProgressState;
    expect(storedSchool.objective["g11-1-1-q03"]!.attempts).toHaveLength(1);
    expect(storedSchool.objective["g11-1-1-q03"]!.attempts[0]).toMatchObject({
      selectedIndex: 0,
      correct: false,
    });
    expect(store.has(grade11JavaScriptProgressStorageKey("IDA-G11-TEST"))).toBe(
      false,
    );
    expect(store.has(grade11PlatformProgressStorageKey("IDA-G11-TEST"))).toBe(
      false,
    );
    expect(store.has(grade11PythonProgressStorageKey("IDA-G11-TEST"))).toBe(
      false,
    );
    expect(store.has("idev-grade10-questions-v1:IDA-G11-TEST")).toBe(false);
    expect(store.has("idev-grade10-platform-questions-v1:IDA-G11-TEST")).toBe(false);

    // Essay question: stays essay, requires attempt, reveal model answer, then
    // student marks mastered / review without any automatic grading.
    const essayCard = q<HTMLElement>('[data-essay-question-id="g11-1-1-q01"]')!;
    expect(essayCard.textContent).toContain("سؤال مقالي");
    expect(essayCard.textContent).not.toContain("اختيار من متعدد");
    expect(essayCard.querySelectorAll("button[aria-pressed]")).toHaveLength(0);
    const reveal = essayCard.querySelector<HTMLButtonElement>(
      "[data-grade11-essay-reveal]",
    )!;
    expect(reveal.disabled).toBe(true);
    typeEssayAttempt("g11-1-1-q01", "محاولتي في سؤال تطور تكنولوجيا المعلومات");
    expect(reveal.disabled).toBe(false);
    act(() => reveal.click());
    const modelPanel = essayCard.querySelector<HTMLElement>(
      "[data-grade11-essay-model-answer]",
    )!;
    expect(modelPanel).not.toBeNull();
    expect(modelPanel.textContent).toContain(
      "ظهرت الحواسيب الإلكترونية (ومنها ENIAC) باستخدام الصمامات المفرغة",
    );
    expect(modelPanel.textContent).toContain("مرجع الكتاب: الدرس 1-1، ص 5–6");
    expect(essayCard.textContent).not.toContain("إجابة صحيحة");
    expect(essayCard.textContent).not.toContain("إجابة غير صحيحة");
    act(() =>
      essayCard
        .querySelector<HTMLButtonElement>('[data-grade11-essay-status="mastered"]')!
        .click(),
    );
    const storedAfterEssay = JSON.parse(store.get(schoolKey)!) as Grade11ProgressState;
    expect(storedAfterEssay.essay["g11-1-1-q01"]).toMatchObject({
      attempt: "محاولتي في سؤال تطور تكنولوجيا المعلومات",
      revealed: true,
      status: "mastered",
    });
    expect(storedAfterEssay.objective["g11-1-1-q03"]!.attempts).toHaveLength(1);

    // Complete a school lesson with its own Grade11 course key.
    act(() =>
      q<HTMLButtonElement>("[data-grade11-school-back-to-lessons]")!.click(),
    );
    expect(q("[data-grade11-school-lesson-id]")).not.toBeNull();
    const completeSchool = q<HTMLButtonElement>("[data-grade11-complete-lesson]")!;
    act(() => completeSchool.click());
    expect(setLessonCompleteMock).toHaveBeenCalledWith({
      course: "Grade11",
      lessonId: "g11-1-1",
      completed: true,
    });

    // Platform track: the student first chooses between JavaScript and Python.
    act(() => q<HTMLButtonElement>('[data-grade11-track-tab="platform"]')!.click());
    expect(q("[data-grade11-platform-portal]")).not.toBeNull();
    expect(q("[data-grade11-platform-language-chooser]")).not.toBeNull();
    expect(qa("[data-grade11-platform-language-option]")).toHaveLength(2);
    const jsLanguageOption = q<HTMLElement>(
      '[data-grade11-platform-language-option="javascript"]',
    )!;
    expect(jsLanguageOption.textContent).toContain("جافا سكريبت");
    expect(jsLanguageOption.textContent).toContain("14");
    expect(jsLanguageOption.textContent).toContain("27");
    const pythonLanguageOption = q<HTMLElement>(
      '[data-grade11-platform-language-option="python"]',
    )!;
    expect(pythonLanguageOption.textContent).toContain("بايثون");
    expect(pythonLanguageOption.textContent).toContain("12");
    expect(pythonLanguageOption.textContent).toContain("25");
    expect(container.textContent).toContain("تانية بكالوريا");
    expect(container.textContent).not.toContain("أولى بكالوريا");
    expect(container.textContent).not.toContain("شهادة إتمام");

    // JavaScript branch: new 14-lesson / 27-question content, bank open at
    // zero progress, own key, LTR code, and answers hidden until confirmation.
    act(() => jsLanguageOption.click());
    expect(q("[data-grade11-javascript-portal]")).not.toBeNull();
    expect(
      q('[data-grade11-platform-language-tab="javascript"]')!.getAttribute(
        "aria-pressed",
      ),
    ).toBe("true");
    expect(q("[data-grade11-platform-lesson-section]")).not.toBeNull();
    expect(qa("[data-grade11-platform-lesson-button]")).toHaveLength(14);
    const jsLessonCode = q<HTMLElement>(
      "[data-grade11-platform-lesson-section] [data-platform-code-block]",
    )!;
    expect(jsLessonCode.getAttribute("dir")).toBe("ltr");
    expect(jsLessonCode.querySelector('pre[dir="ltr"]')).not.toBeNull();
    expect(
      q('[data-grade11-platform-lesson-section] [data-platform-code]')!
        .textContent,
    ).toContain("console.log(");
    expect(container.textContent).not.toMatch(
      /Qureo|الملزمة|صفحات PDF|python-javascript-summary|OpenCode/i,
    );
    const javascriptKey = grade11JavaScriptProgressStorageKey("IDA-G11-TEST");
    expect(store.has(javascriptKey)).toBe(false);
    const openPlatformBank = q<HTMLButtonElement>(
      "[data-grade11-platform-open-questions]",
    )!;
    expect(openPlatformBank.disabled).toBe(false);
    act(() => openPlatformBank.click());
    expect(q("[data-grade11-platform-questions]")).not.toBeNull();
    expect(qa("[data-grade11-platform-question-group]")).toHaveLength(17);
    expect(
      q('[data-grade11-platform-question-group-panel="g11js-1"]'),
    ).not.toBeNull();

    // Written JavaScript exercise: model answer/explanation hidden until confirm.
    const jsWrittenCard = q<HTMLElement>(
      '[data-javascript-written-question-id="g11js-1-q01"]',
    )!;
    expect(
      jsWrittenCard.querySelector("[data-javascript-written-model-panel]"),
    ).toBeNull();
    expect(jsWrittenCard.textContent).not.toContain("إجابة صحيحة");
    const jsConfirmWritten = jsWrittenCard.querySelector<HTMLButtonElement>(
      "[data-javascript-written-confirm]",
    )!;
    expect(jsConfirmWritten.disabled).toBe(true);
    typeJavaScriptAttempt(
      "g11js-1-q01",
      'console.log("Safaa");\nconsole.log(9 * 6);',
    );
    expect(jsConfirmWritten.disabled).toBe(false);
    expect(
      jsWrittenCard.querySelector("[data-javascript-written-model-panel]"),
    ).toBeNull();
    act(() => jsConfirmWritten.click());
    const jsModelPanel = jsWrittenCard.querySelector<HTMLElement>(
      "[data-javascript-written-model-panel]",
    )!;
    expect(jsModelPanel).not.toBeNull();
    const jsModelAnswer = jsWrittenCard.querySelector<HTMLElement>(
      "[data-javascript-written-model-answer]",
    )!;
    expect(jsModelAnswer.getAttribute("dir")).toBe("ltr");
    expect(jsModelAnswer.textContent).toContain('console.log("Safaa")');
    expect(
      jsWrittenCard.querySelector("[data-javascript-written-explanation]")!
        .textContent,
    ).toContain("نطبع الاسم بأمر console.log");
    const storedJavaScriptAfterWritten = JSON.parse(
      store.get(javascriptKey)!,
    ) as Grade11ProgressState;
    expect(storedJavaScriptAfterWritten.essay["g11js-1-q01"]).toMatchObject({
      attempt: 'console.log("Safaa");\nconsole.log(9 * 6);',
      revealed: true,
    });
    expect(storedJavaScriptAfterWritten.objective).toEqual({});
    expect(store.get(schoolKey)).toBe(JSON.stringify(storedAfterEssay));
    expect(store.has(grade11PlatformProgressStorageKey("IDA-G11-TEST"))).toBe(
      false,
    );
    expect(store.has(grade11PythonProgressStorageKey("IDA-G11-TEST"))).toBe(
      false,
    );

    // Objective JavaScript predict-output question: answer appears after confirm.
    act(() =>
      q<HTMLButtonElement>(
        '[data-grade11-platform-question-group="g11js-predict"]',
      )!.click(),
    );
    const jsObjectiveCard = q<HTMLElement>(
      '[data-question-id="g11js-predict-1"]',
    )!;
    expect(jsObjectiveCard.querySelector('[role="status"]')).toBeNull();
    expect(jsObjectiveCard.textContent).not.toContain("إجابة صحيحة");
    const jsObjectiveStatus = answerQuestion("g11js-predict-1", 2);
    expect(jsObjectiveStatus.textContent).toContain("إجابة صحيحة");
    expect(jsObjectiveStatus.textContent).toContain(
      "بعد تنفيذ x += 3 تصبح قيمة x تساوي 10",
    );
    const storedJavaScript = JSON.parse(
      store.get(javascriptKey)!,
    ) as Grade11ProgressState;
    expect(
      storedJavaScript.objective["g11js-predict-1"]!.attempts,
    ).toHaveLength(1);
    expect(store.get(schoolKey)).toBe(JSON.stringify(storedAfterEssay));
    expect(store.has("idev-grade10-platform-questions-v1:IDA-G11-TEST")).toBe(
      false,
    );

    // New JavaScript lesson completion is stored under Grade11 with g11js ids.
    act(() =>
      q<HTMLButtonElement>(
        '[data-grade11-platform-lesson-button="g11js-2"]',
      )!.click(),
    );
    expect(q('[data-platform-lesson-id="g11js-2"]')).not.toBeNull();
    const completePlatform = q<HTMLButtonElement>(
      "[data-grade11-platform-complete-lesson]",
    )!;
    act(() => completePlatform.click());
    expect(setLessonCompleteMock).toHaveBeenCalledWith({
      course: "Grade11",
      lessonId: "g11js-2",
      completed: true,
    });
    expect(store.get(javascriptKey)).toBe(JSON.stringify(storedJavaScript));
    expect(store.has("idev-grade10-questions-v1:IDA-G11-TEST")).toBe(false);

    // Python branch: lessons and bank are open from first entry, progress is
    // stored under its own key, and answers stay hidden until confirmation.
    act(() =>
      q<HTMLButtonElement>(
        '[data-grade11-platform-language-tab="python"]',
      )!.click(),
    );
    expect(q("[data-grade11-python-portal]")).not.toBeNull();
    expect(q("[data-grade11-python-lesson-section]")).not.toBeNull();
    const pythonLessonCode = q<HTMLElement>(
      "[data-grade11-python-lesson-section] [data-platform-code-block]",
    )!;
    expect(pythonLessonCode.getAttribute("dir")).toBe("ltr");
    expect(pythonLessonCode.querySelector('pre[dir="ltr"]')).not.toBeNull();
    expect(
      q('[data-grade11-python-lesson-section] [data-platform-code]')!
        .textContent,
    ).toContain("print(");
    expect(container.textContent).not.toMatch(
      /Qureo|الملزمة|صفحات PDF|python-javascript-summary|OpenCode/i,
    );
    const pythonKey = grade11PythonProgressStorageKey("IDA-G11-TEST");
    expect(store.has(pythonKey)).toBe(false);
    const openPythonBank = q<HTMLButtonElement>(
      "[data-grade11-python-open-questions]",
    )!;
    expect(openPythonBank.disabled).toBe(false);
    act(() => openPythonBank.click());
    expect(q("[data-grade11-python-questions]")).not.toBeNull();
    expect(qa("[data-grade11-python-question-group]")).toHaveLength(15);
    expect(
      q('[data-grade11-python-question-group-panel="g11py-1"]'),
    ).not.toBeNull();

    // Written Python exercise: model answer/explanation hidden until confirm.
    const writtenCard = q<HTMLElement>(
      '[data-python-written-question-id="g11py-1-q01"]',
    )!;
    expect(
      writtenCard.querySelector("[data-python-written-model-panel]"),
    ).toBeNull();
    expect(writtenCard.textContent).not.toContain("إجابة صحيحة");
    const confirmWritten = writtenCard.querySelector<HTMLButtonElement>(
      "[data-python-written-confirm]",
    )!;
    expect(confirmWritten.disabled).toBe(true);
    typePythonAttempt("g11py-1-q01", 'print("Safaa")\nprint(9 * 6)');
    expect(confirmWritten.disabled).toBe(false);
    expect(
      writtenCard.querySelector("[data-python-written-model-panel]"),
    ).toBeNull();
    act(() => confirmWritten.click());
    const pythonModelPanel = writtenCard.querySelector<HTMLElement>(
      "[data-python-written-model-panel]",
    )!;
    expect(pythonModelPanel).not.toBeNull();
    const pythonModelAnswer = writtenCard.querySelector<HTMLElement>(
      "[data-python-written-model-answer]",
    )!;
    expect(pythonModelAnswer.getAttribute("dir")).toBe("ltr");
    expect(pythonModelAnswer.textContent).toContain('print("Safaa")');
    expect(
      writtenCard.querySelector("[data-python-written-explanation]")!.textContent,
    ).toContain("نطبع الاسم بأمر print");
    const storedPython = JSON.parse(store.get(pythonKey)!) as Grade11ProgressState;
    expect(storedPython.essay["g11py-1-q01"]).toMatchObject({
      attempt: 'print("Safaa")\nprint(9 * 6)',
      revealed: true,
    });
    expect(storedPython.objective).toEqual({});
    expect(store.get(javascriptKey)).toBe(JSON.stringify(storedJavaScript));
    expect(store.get(schoolKey)).toBe(JSON.stringify(storedAfterEssay));

    // Objective Python question: correct answer and explanation appear only
    // after confirming, in the Python namespace.
    act(() =>
      q<HTMLButtonElement>(
        '[data-grade11-python-question-group="g11py-predict"]',
      )!.click(),
    );
    const pythonObjectiveCard = q<HTMLElement>(
      '[data-question-id="g11py-predict-1"]',
    )!;
    expect(pythonObjectiveCard.querySelector('[role="status"]')).toBeNull();
    expect(pythonObjectiveCard.textContent).not.toContain("إجابة صحيحة");
    expect(pythonObjectiveCard.textContent).not.toContain("إجابة غير صحيحة");
    const pythonObjectiveStatus = answerQuestion("g11py-predict-1", 2);
    expect(pythonObjectiveStatus.textContent).toContain("إجابة صحيحة");
    expect(pythonObjectiveStatus.textContent).toContain(
      "بعد تنفيذ x = x + 3 تصبح قيمة x تساوي 10",
    );
    const storedPythonAfterObjective = JSON.parse(
      store.get(pythonKey)!,
    ) as Grade11ProgressState;
    expect(
      storedPythonAfterObjective.objective["g11py-predict-1"]!.attempts,
    ).toHaveLength(1);
    expect(store.get(javascriptKey)).toBe(JSON.stringify(storedJavaScript));
    expect(store.get(schoolKey)).toBe(JSON.stringify(storedAfterEssay));

    // Python lesson completion is stored under Grade11 with g11py ids.
    act(() =>
      q<HTMLButtonElement>(
        '[data-grade11-python-lesson-button="g11py-2"]',
      )!.click(),
    );
    expect(q('[data-platform-lesson-id="g11py-2"]')).not.toBeNull();
    const completePython = q<HTMLButtonElement>(
      "[data-grade11-python-complete-lesson]",
    )!;
    act(() => completePython.click());
    expect(setLessonCompleteMock).toHaveBeenCalledWith({
      course: "Grade11",
      lessonId: "g11py-2",
      completed: true,
    });
    expect(store.get(javascriptKey)).toBe(JSON.stringify(storedJavaScript));
    expect(store.has("idev-grade10-questions-v1:IDA-G11-TEST")).toBe(false);

    // Switching back to school keeps both its objective and essay progress.
    act(() => q<HTMLButtonElement>('[data-grade11-track-tab="school"]')!.click());
    act(() => q<HTMLButtonElement>("[data-grade11-school-open-bank]")!.click());
    expect(
      q('[data-question-id="g11-1-1-q03"] [role="status"]')?.textContent,
    ).toContain("إجابة غير صحيحة");
    expect(
      q('[data-essay-question-id="g11-1-1-q01"] [data-grade11-essay-model-answer]'),
    ).not.toBeNull();
  });
});
