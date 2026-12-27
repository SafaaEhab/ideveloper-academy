import { describe, expect, it } from "vitest";
import {
  createEmptyGrade11Progress,
  grade11JavaScriptProgressStorageKey,
  grade11PlatformProgressStorageKey,
  grade11PythonProgressStorageKey,
  grade11SchoolProgressStorageKey,
  latestGrade11Attempt,
  loadGrade11Progress,
  recordGrade11ObjectiveAttempt,
  saveGrade11Progress,
  summarizeGrade11Essays,
  summarizeGrade11ObjectiveProgress,
  upsertGrade11Essay,
} from "./grade11Progress";
import {
  grade10ProgressStorageKey,
  grade10PlatformProgressStorageKey,
} from "./grade10Progress";
import {
  grade11EssayQuestions,
  grade11ObjectiveQuestions,
} from "@/data/grade11Curriculum";

function memoryStorage() {
  const store = new Map<string, string>();
  return {
    store,
    storage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, String(value));
      },
      removeItem: (key: string) => {
        store.delete(key);
      },
    },
  };
}

describe("Grade 11 progress storage", () => {
  it("uses separate Grade 11 keys that never collide with Grade 10 or sibling tracks", () => {
    expect(grade11SchoolProgressStorageKey("IDA-STUDENT-A")).toBe(
      "idev-grade11-school-questions-v1:IDA-STUDENT-A",
    );
    expect(grade11PlatformProgressStorageKey("IDA-STUDENT-A")).toBe(
      "idev-grade11-platform-questions-v1:IDA-STUDENT-A",
    );
    expect(grade11JavaScriptProgressStorageKey("IDA-STUDENT-A")).toBe(
      "idev-grade11-platform-javascript-questions-v1:IDA-STUDENT-A",
    );
    expect(grade11PythonProgressStorageKey("IDA-STUDENT-A")).toBe(
      "idev-grade11-platform-python-questions-v1:IDA-STUDENT-A",
    );
    expect(grade11JavaScriptProgressStorageKey("IDA-A")).not.toBe(
      grade11PlatformProgressStorageKey("IDA-A"),
    );
    expect(grade11JavaScriptProgressStorageKey("IDA-A")).not.toBe(
      grade11SchoolProgressStorageKey("IDA-A"),
    );
    expect(grade11JavaScriptProgressStorageKey("IDA-A")).not.toBe(
      grade11PythonProgressStorageKey("IDA-A"),
    );
    expect(grade11SchoolProgressStorageKey("IDA-A")).not.toBe(
      grade11PlatformProgressStorageKey("IDA-A"),
    );
    expect(grade11PythonProgressStorageKey("IDA-A")).not.toBe(
      grade11SchoolProgressStorageKey("IDA-A"),
    );
    expect(grade11PythonProgressStorageKey("IDA-A")).not.toBe(
      grade11PlatformProgressStorageKey("IDA-A"),
    );
    expect(grade11SchoolProgressStorageKey("IDA-A")).not.toBe(
      grade10ProgressStorageKey("IDA-A"),
    );
    expect(grade11PlatformProgressStorageKey("IDA-A")).not.toBe(
      grade10PlatformProgressStorageKey("IDA-A"),
    );
    expect(grade11JavaScriptProgressStorageKey("IDA-A")).not.toBe(
      grade10ProgressStorageKey("IDA-A"),
    );
    expect(grade11JavaScriptProgressStorageKey("IDA-A")).not.toBe(
      grade10PlatformProgressStorageKey("IDA-A"),
    );
    expect(grade11PythonProgressStorageKey("IDA-A")).not.toBe(
      grade10ProgressStorageKey("IDA-A"),
    );
    expect(grade11PythonProgressStorageKey("IDA-A")).not.toBe(
      grade10PlatformProgressStorageKey("IDA-A"),
    );
    expect(grade11SchoolProgressStorageKey("IDA-A")).not.toContain("grade10");
    expect(grade11PlatformProgressStorageKey("IDA-A")).not.toContain("grade10");
    expect(grade11JavaScriptProgressStorageKey("IDA-A")).not.toContain(
      "grade10",
    );
    expect(grade11PythonProgressStorageKey("IDA-A")).not.toContain("grade10");
  });

  it("records objective attempts in order and summarizes the latest attempt", () => {
    const { storage, store } = memoryStorage();
    const key = grade11SchoolProgressStorageKey("IDA-STUDENT-A");
    let state = createEmptyGrade11Progress();
    state = recordGrade11ObjectiveAttempt(
      state,
      "g11-1-1-q03",
      0,
      false,
      "2026-12-27T10:00:00.000Z",
    );
    state = recordGrade11ObjectiveAttempt(
      state,
      "g11-1-1-q03",
      1,
      true,
      "2026-12-27T10:01:00.000Z",
    );
    state = recordGrade11ObjectiveAttempt(
      state,
      "g11-1-1-q04",
      0,
      false,
      "2026-12-27T10:02:00.000Z",
    );
    saveGrade11Progress(storage, key, state);
    const loaded = loadGrade11Progress(storage, key);
    expect(loaded.objective["g11-1-1-q03"]!.attempts).toHaveLength(2);
    expect(latestGrade11Attempt(loaded.objective["g11-1-1-q03"])).toMatchObject({
      selectedIndex: 1,
      correct: true,
    });
    const summary = summarizeGrade11ObjectiveProgress(
      [
        { id: "g11-1-1-q03" },
        { id: "g11-1-1-q04" },
        { id: "g11-1-1-q05" },
      ],
      loaded.objective,
    );
    expect(summary).toEqual({
      total: 3,
      answered: 2,
      correct: 1,
      percent: 67,
    });
    expect(loadGrade11Progress(storage, "other")).toEqual(
      createEmptyGrade11Progress(),
    );
    expect(store.get(key)).toContain("g11-1-1-q03");
  });

  it("keeps essay drafts, reveal state and self-assessment without auto-grading", () => {
    const { storage, store } = memoryStorage();
    const key = grade11SchoolProgressStorageKey("IDA-STUDENT-A");
    let state = createEmptyGrade11Progress();
    state = upsertGrade11Essay(
      state,
      "g11-1-1-q01",
      { attempt: "محاولتي الأولى" },
      "2026-12-27T10:00:00.000Z",
    );
    expect(state.essay["g11-1-1-q01"]).toEqual({
      attempt: "محاولتي الأولى",
      revealed: false,
      status: null,
      updatedAt: "2026-12-27T10:00:00.000Z",
    });
    // Typing more keeps a previously revealed answer visible.
    state = upsertGrade11Essay(
      state,
      "g11-1-1-q01",
      { revealed: true },
      "2026-12-27T10:01:00.000Z",
    );
    state = upsertGrade11Essay(
      state,
      "g11-1-1-q01",
      { attempt: "محاولتي المعدلة" },
      "2026-12-27T10:02:00.000Z",
    );
    expect(state.essay["g11-1-1-q01"]).toMatchObject({
      attempt: "محاولتي المعدلة",
      revealed: true,
      status: null,
    });
    state = upsertGrade11Essay(state, "g11-1-1-q01", { status: "mastered" });
    saveGrade11Progress(storage, key, state);
    const loaded = loadGrade11Progress(storage, key);
    expect(loaded.essay["g11-1-1-q01"]).toMatchObject({
      attempt: "محاولتي المعدلة",
      revealed: true,
      status: "mastered",
    });
    const summary = summarizeGrade11Essays(
      [
        { id: "g11-1-1-q01" },
        { id: "g11-1-1-q02" },
      ],
      loaded.essay,
    );
    expect(summary).toEqual({
      total: 2,
      attempted: 1,
      revealed: 1,
      mastered: 1,
      review: 0,
      percent: 50,
    });
    expect(store.get(key)).toBeTruthy();
  });

  it("keeps school, new JavaScript, legacy platform and Python data isolated for the same access code", () => {
    const { storage, store } = memoryStorage();
    const schoolKey = grade11SchoolProgressStorageKey("IDA-STUDENT-A");
    const legacyPlatformKey =
      grade11PlatformProgressStorageKey("IDA-STUDENT-A");
    const javascriptKey =
      grade11JavaScriptProgressStorageKey("IDA-STUDENT-A");
    const pythonKey = grade11PythonProgressStorageKey("IDA-STUDENT-A");
    const grade10Key = grade10ProgressStorageKey("IDA-STUDENT-A");

    let school = createEmptyGrade11Progress();
    school = recordGrade11ObjectiveAttempt(school, "g11-1-1-q03", 1, true);
    school = upsertGrade11Essay(school, "g11-1-1-q01", {
      attempt: "school answer",
      revealed: true,
      status: "mastered",
    });
    saveGrade11Progress(storage, schoolKey, school);

    let legacyPlatform = createEmptyGrade11Progress();
    legacyPlatform = recordGrade11ObjectiveAttempt(
      legacyPlatform,
      "g11p-1-q01",
      2,
      false,
    );
    saveGrade11Progress(storage, legacyPlatformKey, legacyPlatform);

    let javascript = createEmptyGrade11Progress();
    javascript = recordGrade11ObjectiveAttempt(
      javascript,
      "g11js-predict-1",
      2,
      true,
    );
    javascript = upsertGrade11Essay(javascript, "g11js-1-q01", {
      attempt: 'console.log("LOCAL");',
      revealed: true,
      status: "mastered",
    });
    saveGrade11Progress(storage, javascriptKey, javascript);

    let python = createEmptyGrade11Progress();
    python = recordGrade11ObjectiveAttempt(python, "g11py-predict-1", 2, true);
    python = upsertGrade11Essay(python, "g11py-1-q01", {
      attempt: "print('hello')",
      revealed: true,
      status: "mastered",
    });
    saveGrade11Progress(storage, pythonKey, python);

    const loadedSchool = loadGrade11Progress(storage, schoolKey);
    const loadedLegacyPlatform = loadGrade11Progress(
      storage,
      legacyPlatformKey,
    );
    const loadedJavaScript = loadGrade11Progress(storage, javascriptKey);
    const loadedPython = loadGrade11Progress(storage, pythonKey);
    expect(loadedSchool.objective["g11-1-1-q03"]!.attempts).toHaveLength(1);
    expect(loadedSchool.essay["g11-1-1-q01"]!.status).toBe("mastered");
    expect(loadedSchool.objective["g11js-predict-1"]).toBeUndefined();
    expect(loadedSchool.objective["g11py-predict-1"]).toBeUndefined();
    expect(loadedLegacyPlatform.objective["g11p-1-q01"]!.attempts).toHaveLength(
      1,
    );
    expect(loadedLegacyPlatform.objective["g11js-predict-1"]).toBeUndefined();
    expect(loadedJavaScript.objective["g11js-predict-1"]!.attempts).toHaveLength(
      1,
    );
    expect(loadedJavaScript.essay["g11js-1-q01"]).toMatchObject({
      attempt: 'console.log("LOCAL");',
      revealed: true,
      status: "mastered",
    });
    expect(loadedJavaScript.objective["g11p-1-q01"]).toBeUndefined();
    expect(loadedJavaScript.objective["g11py-predict-1"]).toBeUndefined();
    expect(loadedJavaScript.essay["g11py-1-q01"]).toBeUndefined();
    expect(loadedJavaScript.essay["g11-1-1-q01"]).toBeUndefined();
    expect(loadedPython.objective["g11py-predict-1"]!.attempts).toHaveLength(1);
    expect(loadedPython.essay["g11py-1-q01"]).toMatchObject({
      attempt: "print('hello')",
      revealed: true,
      status: "mastered",
    });
    expect(loadedPython.objective["g11js-predict-1"]).toBeUndefined();
    expect(loadedPython.objective["g11p-1-q01"]).toBeUndefined();
    expect(loadedPython.essay["g11-1-1-q01"]).toBeUndefined();
    expect(loadedPython.objective["g11-1-1-q03"]).toBeUndefined();
    expect(store.has(grade10Key)).toBe(false);
    expect(store.has("idev-grade10-platform-questions-v1:IDA-STUDENT-A")).toBe(
      false,
    );
  });

  it("recovers from corrupt or partial storage and ignores invalid records", () => {
    const broken = {
      getItem: () => "{not json",
    };
    expect(loadGrade11Progress(broken, "key")).toEqual(
      createEmptyGrade11Progress(),
    );
    const partial = {
      getItem: () =>
        JSON.stringify({
          objective: {
            good: { attempts: [{ selectedIndex: 1, correct: true, at: "t" }] },
            bad: { attempts: [{ selectedIndex: "x" }] },
          },
          essay: {
            good: { attempt: "a", revealed: true, status: "review", updatedAt: "t" },
            bad: { attempt: "a", revealed: "yes", status: "mastered", updatedAt: "t" },
          },
        }),
    };
    const loaded = loadGrade11Progress(partial, "key");
    expect(Object.keys(loaded.objective)).toEqual(["good"]);
    expect(Object.keys(loaded.essay)).toEqual(["good"]);
    expect(loadGrade11Progress(null, "key")).toEqual(createEmptyGrade11Progress());
  });

  it("summarizes the real 280 objective and 279 essay banks", () => {
    expect(
      summarizeGrade11ObjectiveProgress(grade11ObjectiveQuestions, {}).total,
    ).toBe(280);
    expect(summarizeGrade11Essays(grade11EssayQuestions, {}).total).toBe(279);
  });
});
