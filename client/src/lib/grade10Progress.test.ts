import { describe, expect, it } from "vitest";
import {
  createEmptyGrade10Progress,
  GRADE10_ENGLISH_LESSONS_STORAGE_PREFIX,
  GRADE10_ENGLISH_PROGRESS_STORAGE_PREFIX,
  GRADE10_PLATFORM_PROGRESS_STORAGE_PREFIX,
  GRADE10_PROGRESS_STORAGE_PREFIX,
  grade10EnglishLessonsStorageKey,
  grade10EnglishProgressStorageKey,
  grade10PlatformProgressStorageKey,
  grade10ProgressStorageKey,
  latestGrade10Attempt,
  loadGrade10EnglishLessons,
  loadGrade10Progress,
  recordGrade10Attempt,
  saveGrade10EnglishLessons,
  saveGrade10Progress,
  summarizeGrade10Progress,
} from "./grade10Progress";

function memoryStorage(initial: Record<string, string> = {}) {
  const values = new Map<string, string>(Object.entries(initial));
  return {
    values,
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
  };
}

describe("grade10Progress", () => {
  it("appends attempts without deleting earlier attempts for the same question", () => {
    let state = createEmptyGrade10Progress();
    state = recordGrade10Attempt(state, "q1", 2, false, "2026-12-18T10:00:00.000Z");
    state = recordGrade10Attempt(state, "q1", 1, true, "2026-12-18T10:01:00.000Z");
    const record = state.records.q1!;
    expect(record.attempts).toHaveLength(2);
    expect(record.attempts.map(item => item.selectedIndex)).toEqual([2, 1]);
    expect(record.attempts.map(item => item.correct)).toEqual([false, true]);
    expect(latestGrade10Attempt(record)).toMatchObject({
      selectedIndex: 1,
      correct: true,
    });
  });

  it("summarizes answered, correct-latest and percentage per group", () => {
    let state = createEmptyGrade10Progress();
    state = recordGrade10Attempt(state, "q1", 0, false);
    state = recordGrade10Attempt(state, "q1", 1, true); // retried -> latest is correct
    state = recordGrade10Attempt(state, "q2", 3, false);
    const summary = summarizeGrade10Progress(
      [{ id: "q1" }, { id: "q2" }, { id: "q3" }, { id: "q4" }],
      state.records,
    );
    expect(summary).toEqual({
      total: 4,
      answered: 2,
      correct: 1,
      percent: 50,
    });
  });

  it("round-trips persisted attempts under a per-student access-code key", () => {
    const storage = memoryStorage();
    const keyA = grade10ProgressStorageKey("IDA-STUDENT-A");
    const keyB = grade10ProgressStorageKey("IDA-STUDENT-B");
    expect(keyA.startsWith(GRADE10_PROGRESS_STORAGE_PREFIX)).toBe(true);
    expect(keyA).not.toBe(keyB);

    let state = createEmptyGrade10Progress();
    state = recordGrade10Attempt(state, "w01-p01-q01", 1, false, "2026-12-18T10:00:00.000Z");
    saveGrade10Progress(storage, keyA, state);

    const loadedA = loadGrade10Progress(storage, keyA);
    expect(loadedA.records["w01-p01-q01"]?.attempts).toEqual([
      {
        selectedIndex: 1,
        correct: false,
        at: "2026-12-18T10:00:00.000Z",
      },
    ]);
    // A different student's key does not see another student's progress.
    expect(loadGrade10Progress(storage, keyA).records["w01-p05-q99"]).toBeUndefined();
    expect(loadGrade10Progress(storage, keyB).records).toEqual({});
    expect(grade10ProgressStorageKey("IDA-STUDENT-A")).toBe(keyA);
  });

  it("keeps the school progress key unchanged and uses a separate platform namespace", () => {
    expect(GRADE10_PROGRESS_STORAGE_PREFIX).toBe("idev-grade10-questions-v1:");
    expect(grade10ProgressStorageKey("IDA-STUDENT-A")).toBe(
      "idev-grade10-questions-v1:IDA-STUDENT-A",
    );
    expect(GRADE10_PLATFORM_PROGRESS_STORAGE_PREFIX).toBe(
      "idev-grade10-platform-questions-v1:",
    );
    expect(grade10PlatformProgressStorageKey("IDA-STUDENT-A")).toBe(
      "idev-grade10-platform-questions-v1:IDA-STUDENT-A",
    );
    expect(grade10PlatformProgressStorageKey("IDA-STUDENT-A")).not.toBe(
      grade10ProgressStorageKey("IDA-STUDENT-A"),
    );

    const storage = memoryStorage();
    const schoolKey = grade10ProgressStorageKey("IDA-STUDENT-A");
    const platformKey = grade10PlatformProgressStorageKey("IDA-STUDENT-A");
    let schoolState = createEmptyGrade10Progress();
    schoolState = recordGrade10Attempt(
      schoolState,
      "w01-p01-q01",
      0,
      true,
      "2026-12-18T10:00:00.000Z",
    );
    saveGrade10Progress(storage, schoolKey, schoolState);

    let platformState = createEmptyGrade10Progress();
    platformState = recordGrade10Attempt(
      platformState,
      "g10p-1-q01",
      2,
      false,
      "2026-12-18T10:05:00.000Z",
    );
    saveGrade10Progress(storage, platformKey, platformState);

    expect(loadGrade10Progress(storage, schoolKey).records).toEqual(
      schoolState.records,
    );
    expect(loadGrade10Progress(storage, platformKey).records).toEqual(
      platformState.records,
    );
    expect(
      loadGrade10Progress(storage, platformKey).records["w01-p01-q01"],
    ).toBeUndefined();
    expect(
      loadGrade10Progress(storage, schoolKey).records["g10p-1-q01"],
    ).toBeUndefined();
  });

  it("uses a separate English namespace for questions and lessons, leaving Arabic keys unchanged", () => {
    expect(GRADE10_PROGRESS_STORAGE_PREFIX).toBe("idev-grade10-questions-v1:");
    expect(GRADE10_PLATFORM_PROGRESS_STORAGE_PREFIX).toBe(
      "idev-grade10-platform-questions-v1:",
    );
    expect(GRADE10_ENGLISH_PROGRESS_STORAGE_PREFIX).toBe(
      "idev-grade10-english-questions-v1:",
    );
    expect(GRADE10_ENGLISH_LESSONS_STORAGE_PREFIX).toBe(
      "idev-grade10-english-lessons-v1:",
    );
    expect(grade10EnglishProgressStorageKey("IDA-STUDENT-A")).toBe(
      "idev-grade10-english-questions-v1:IDA-STUDENT-A",
    );
    expect(grade10EnglishProgressStorageKey(" IDA-STUDENT-A ")).toBe(
      "idev-grade10-english-questions-v1:IDA-STUDENT-A",
    );
    expect(grade10EnglishLessonsStorageKey("IDA-STUDENT-A")).toBe(
      "idev-grade10-english-lessons-v1:IDA-STUDENT-A",
    );
    const allKeys = new Set([
      grade10ProgressStorageKey("IDA-STUDENT-A"),
      grade10PlatformProgressStorageKey("IDA-STUDENT-A"),
      grade10EnglishProgressStorageKey("IDA-STUDENT-A"),
      grade10EnglishLessonsStorageKey("IDA-STUDENT-A"),
    ]);
    expect(allKeys.size).toBe(4);

    const storage = memoryStorage();
    const schoolKey = grade10ProgressStorageKey("IDA-STUDENT-A");
    const englishKey = grade10EnglishProgressStorageKey("IDA-STUDENT-A");
    let schoolState = recordGrade10Attempt(
      createEmptyGrade10Progress(),
      "w01-p01-q01",
      0,
      true,
      "2026-12-23T10:00:00.000Z",
    );
    saveGrade10Progress(storage, schoolKey, schoolState);
    let englishState = recordGrade10Attempt(
      createEmptyGrade10Progress(),
      "eng-w01-p01-q01",
      1,
      false,
      "2026-12-23T10:01:00.000Z",
    );
    saveGrade10Progress(storage, englishKey, englishState);
    schoolState = recordGrade10Attempt(
      schoolState,
      "w01-p01-q01",
      0,
      true,
      "2026-12-23T10:02:00.000Z",
    );
    saveGrade10Progress(storage, schoolKey, schoolState as typeof englishState);

    expect(loadGrade10Progress(storage, englishKey).records).toEqual(
      englishState.records,
    );
    expect(loadGrade10Progress(storage, schoolKey).records).toEqual(
      schoolState.records,
    );
    expect(loadGrade10Progress(storage, englishKey).records["w01-p01-q01"]).toBeUndefined();
    expect(loadGrade10Progress(storage, schoolKey).records["eng-w01-p01-q01"]).toBeUndefined();
  });

  it("persists English lesson completion independently and filters invalid ids", () => {
    const storage = memoryStorage();
    const validIds = Array.from({ length: 18 }, (_, index) => `g10e-${index + 1}`);
    expect(loadGrade10EnglishLessons(storage, "IDA-STUDENT-A", validIds)).toEqual([]);
    saveGrade10EnglishLessons(storage, "IDA-STUDENT-A", [
      "g10e-1",
      "g10e-2",
      "g10e-2",
      "g10-1",
      "g10p-1",
      "unknown",
    ]);
    expect(
      storage.values.get(grade10EnglishLessonsStorageKey("IDA-STUDENT-A")),
    ).toBe(JSON.stringify(["g10e-1", "g10e-2", "g10-1", "g10p-1", "unknown"]));
    expect(
      loadGrade10EnglishLessons(storage, "IDA-STUDENT-A", validIds),
    ).toEqual(["g10e-1", "g10e-2"]);
    expect(
      loadGrade10EnglishLessons(storage, "IDA-STUDENT-B", validIds),
    ).toEqual([]);
    expect(loadGrade10EnglishLessons(null, "IDA-STUDENT-A", validIds)).toEqual([]);
    const corrupt = memoryStorage({
      [grade10EnglishLessonsStorageKey("bad")]: "{not-json",
    });
    expect(loadGrade10EnglishLessons(corrupt, "bad", validIds)).toEqual([]);
    const wrongShape = memoryStorage({
      [grade10EnglishLessonsStorageKey("bad")]: JSON.stringify({ ids: ["g10e-1"] }),
    });
    expect(loadGrade10EnglishLessons(wrongShape, "bad", validIds)).toEqual([]);
  });

  it("returns empty state for corrupted or missing storage data", () => {
    const broken = memoryStorage({ [grade10ProgressStorageKey("bad")]: "{not-json" });
    expect(loadGrade10Progress(broken, grade10ProgressStorageKey("bad"))).toEqual(
      createEmptyGrade10Progress(),
    );
    expect(loadGrade10Progress(null, "key")).toEqual(createEmptyGrade10Progress());
    const invalidShape = memoryStorage({
      key: JSON.stringify({ records: { q1: { attempts: [{ selectedIndex: -1 }] } } }),
    });
    expect(loadGrade10Progress(invalidShape, "key").records).toEqual({});
  });
});
