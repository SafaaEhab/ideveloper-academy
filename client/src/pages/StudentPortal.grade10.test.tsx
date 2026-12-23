// @vitest-environment jsdom
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import StudentPortal from "@/pages/StudentPortal";
import {
  grade10EnglishLessonsStorageKey,
  grade10EnglishProgressStorageKey,
  grade10ProgressStorageKey,
  type Grade10ProgressState,
} from "@/lib/grade10Progress";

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
    id: 4242,
    name: "Test Student",
    accessCode: "IDA-G10-TEST",
    courses: ["Grade10"],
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
      byCode: {
        useQuery: () => byCodeQuery,
      },
      session: {
        useQuery: () => sessionQuery,
      },
      learning: {
        useQuery: () => learningQuery,
      },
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
    }) =>
      React.createElement(
        "a",
        { href, ...rest },
        children,
      ),
  };
});

const ARABIC_RE = /[\u0600-\u06FF]/;

describe("StudentPortal Grade10 three tracks, unlocked banks and LTR English", () => {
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
  const byText = <T extends Element>(selector: string, text: string) =>
    qa<T>(selector).find(element => element.textContent?.trim() === text);

  const mount = () => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => root.render(<StudentPortal />));
  };

  const answerQuestion = (
    questionId: string,
    optionIndex: number,
    confirmLabel: string,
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

  it("shows three chooser options, and opens questions at zero progress in school and English tracks", () => {
    expect(q('[data-grade10-track-chooser]')).not.toBeNull();
    expect(q('[data-grade10-track-option="school"]')).not.toBeNull();
    expect(q('[data-grade10-track-option="platform"]')).not.toBeNull();
    expect(q('[data-grade10-track-option="english"]')).not.toBeNull();
    expect(container.textContent).not.toContain("شهادة");

    // School track: bank phase is enabled and opens questions at 0 completed lessons.
    act(() => q<HTMLButtonElement>('[data-grade10-track-option="school"]')!.click());
    let schoolTrack = q<HTMLElement>('[data-grade10-school-track="school"]')!;
    expect(schoolTrack).not.toBeNull();
    expect(schoolTrack.getAttribute("dir")).toBe("rtl");
    expect(schoolTrack.getAttribute("lang")).toBe("ar");
    const schoolBankPhase = q<HTMLButtonElement>(
      '[data-grade10-school-track="school"] [data-grade10-phase-id="6"]',
    )!;
    expect(schoolBankPhase.disabled).toBe(false);
    act(() => schoolBankPhase.click());
    expect(q('[data-grade10-question-bank="1"]')).not.toBeNull();
    expect(q('[data-question-id="w01-p01-q01"]')).not.toBeNull();
    expect(container.textContent).not.toContain("مقفلة");

    // Answer one school question with a wrong option and check stored attempt.
    const schoolStatus = answerQuestion("w01-p01-q01", 1, "تأكيد الإجابة");
    expect(schoolStatus.textContent).toContain("إجابة غير صحيحة");
    const schoolQuestionKey = grade10ProgressStorageKey("IDA-G10-TEST");
    const schoolStored = JSON.parse(
      store.get(schoolQuestionKey)!,
    ) as Grade10ProgressState;
    expect(schoolStored.records["w01-p01-q01"]!.attempts).toHaveLength(1);

    // Switch to the English track: zero-completion bank opens and is fully LTR.
    act(() => q<HTMLButtonElement>('[data-grade10-track-tab="english"]')!.click());
    const englishTrack = q<HTMLElement>('[data-grade10-school-track="english"]')!;
    expect(englishTrack).not.toBeNull();
    expect(englishTrack.getAttribute("dir")).toBe("ltr");
    expect(englishTrack.getAttribute("lang")).toBe("en");
    expect(q('[data-grade10-track-tab="english"]')?.getAttribute("aria-pressed")).toBe(
      "true",
    );
    expect(englishTrack.textContent).not.toMatch(ARABIC_RE);
    expect(englishTrack.querySelector('[data-grade10-phase-id="6"]')).not.toBeNull();
    const englishBankPhase = englishTrack.querySelector<HTMLButtonElement>(
      '[data-grade10-phase-id="6"]',
    )!;
    expect(englishBankPhase.disabled).toBe(false);
    act(() => englishBankPhase.click());
    const englishTrackInBank = q<HTMLElement>('[data-grade10-school-track="english"]')!;
    expect(englishTrackInBank.textContent).not.toMatch(ARABIC_RE);
    expect(q('[data-grade10-question-bank="1"]')).not.toBeNull();
    expect(q('[data-question-id="eng-w01-p01-q01"]')).not.toBeNull();
    expect(englishTrackInBank.querySelector('[data-grade10-question-bank]')).not.toBeNull();

    // Answer an English question correctly; only the English progress key is written.
    const englishStatus = answerQuestion(
      "eng-w01-p01-q01",
      0,
      "Confirm answer",
    );
    expect(englishStatus.textContent).toContain("Correct answer");
    expect(englishStatus.textContent).toContain(
      "Data: facts or matters represented using numbers, characters, or symbols.",
    );
    expect(englishStatus.textContent).toContain(
      "Book reference: Unit 1, Lesson 1, p. 4",
    );
    expect(englishStatus.textContent).not.toMatch(ARABIC_RE);
    const englishQuestionKey = grade10EnglishProgressStorageKey("IDA-G10-TEST");
    expect(store.has(englishQuestionKey)).toBe(true);
    const englishStored = JSON.parse(
      store.get(englishQuestionKey)!,
    ) as Grade10ProgressState;
    expect(englishStored.records["eng-w01-p01-q01"]!.attempts).toHaveLength(1);
    expect(JSON.parse(store.get(schoolQuestionKey)!) as Grade10ProgressState).toEqual(
      schoolStored,
    );

    // Complete an English lesson locally without touching the server mutation.
    const englishLessonPhase = q<HTMLButtonElement>(
      '[data-grade10-school-track="english"] [data-grade10-phase-id="1"]',
    )!;
    act(() => englishLessonPhase.click());
    const englishLessonButton = q<HTMLButtonElement>(
      '[data-grade10-lesson-button="g10e-2"]',
    )!;
    act(() => englishLessonButton.click());
    expect(q<HTMLElement>('[data-grade10-school-track="english"]')!.textContent).not.toMatch(
      ARABIC_RE,
    );
    const completeEnglish = q<HTMLButtonElement>(
      '[data-grade10-complete-lesson]',
    )!;
    expect(completeEnglish.textContent).toContain("Mark lesson complete");
    act(() => completeEnglish.click());
    expect(q('[data-grade10-complete-lesson]')?.textContent).toContain(
      "Lesson completed",
    );
    expect(store.get(grade10EnglishLessonsStorageKey("IDA-G10-TEST"))).toBe(
      JSON.stringify(["g10e-2"]),
    );
    expect(setLessonCompleteMock).not.toHaveBeenCalled();

    // Switching back to school keeps its own attempt in place.
    act(() => q<HTMLButtonElement>('[data-grade10-track-tab="school"]')!.click());
    expect(q<HTMLElement>('[data-grade10-school-track="school"]')!.textContent).toMatch(
      ARABIC_RE,
    );
    const schoolBankPhaseAgain = q<HTMLButtonElement>(
      '[data-grade10-school-track="school"] [data-grade10-phase-id="6"]',
    )!;
    act(() => schoolBankPhaseAgain.click());
    const preservedSchoolCard = q<HTMLElement>('[data-question-id="w01-p01-q01"]')!;
    expect(preservedSchoolCard.querySelector('[role="status"]')?.textContent).toContain(
      "إجابة غير صحيحة",
    );
  });

  it("opens the platform question bank at zero progress from the platform track", () => {
    act(() => q<HTMLButtonElement>('[data-grade10-track-option="platform"]')!.click());
    expect(q('[data-grade10-platform-portal]')).not.toBeNull();
    const openBank = q<HTMLButtonElement>("[data-platform-open-questions]")!;
    expect(openBank.disabled).toBe(false);
    act(() => openBank.click());
    expect(q('[data-grade10-platform-questions]')).not.toBeNull();
    expect(q('[data-question-id="g10p-1-q01"]')).not.toBeNull();
    expect(
      qa('[data-platform-question-group-panel="1"] [data-question-id]'),
    ).toHaveLength(24);
  });
});
