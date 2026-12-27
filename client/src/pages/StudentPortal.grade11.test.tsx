// @vitest-environment jsdom
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import StudentPortal from "@/pages/StudentPortal";
import {
  grade11PlatformProgressStorageKey,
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

describe("StudentPortal Grade11 two tracks, progress independence and essay workflow", () => {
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
    expect(store.has(grade11PlatformProgressStorageKey("IDA-G11-TEST"))).toBe(false);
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

    // Platform track: content reused from Grade10, bank open at zero, own key.
    act(() => q<HTMLButtonElement>('[data-grade11-track-tab="platform"]')!.click());
    expect(q("[data-grade11-platform-portal]")).not.toBeNull();
    expect(container.textContent).toContain("تانية بكالوريا");
    expect(container.textContent).not.toContain("أولى بكالوريا");
    expect(container.textContent).not.toContain("شهادة إتمام");
    const openPlatformBank = q<HTMLButtonElement>(
      "[data-grade11-platform-open-questions]",
    )!;
    expect(openPlatformBank.disabled).toBe(false);
    act(() => openPlatformBank.click());
    expect(q("[data-grade11-platform-questions]")).not.toBeNull();
    expect(q('[data-question-id="g11p-1-q01"]')).not.toBeNull();
    expect(
      qa('[data-grade11-platform-question-group-panel="1"] [data-question-id]'),
    ).toHaveLength(24);
    const platformStatus = answerQuestion("g11p-1-q01", 1);
    expect(platformStatus.textContent).toMatch(/إجابة (صحيحة|غير صحيحة)/);
    const platformKey = grade11PlatformProgressStorageKey("IDA-G11-TEST");
    const storedPlatform = JSON.parse(store.get(platformKey)!) as Grade11ProgressState;
    expect(storedPlatform.objective["g11p-1-q01"]!.attempts).toHaveLength(1);
    expect(store.get(schoolKey)).toBe(
      JSON.stringify(storedAfterEssay),
    );
    expect(store.has("idev-grade10-platform-questions-v1:IDA-G11-TEST")).toBe(false);

    // Platform lesson completion is stored under Grade11 with g11p ids.
    act(() =>
      q<HTMLButtonElement>(
        '[data-grade11-platform-lesson-button="g11p-1"]',
      )!.click(),
    );
    const completePlatform = q<HTMLButtonElement>(
      "[data-grade11-platform-complete-lesson]",
    )!;
    act(() => completePlatform.click());
    expect(setLessonCompleteMock).toHaveBeenCalledWith({
      course: "Grade11",
      lessonId: "g11p-1",
      completed: true,
    });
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
