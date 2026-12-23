import type { Grade10Question } from "@/data/grade10Questions";

export type Grade10Attempt = {
  selectedIndex: number;
  correct: boolean;
  at: string;
};

export type Grade10QuestionRecord = {
  attempts: Grade10Attempt[];
};

export type Grade10ProgressState = {
  version: 1;
  records: Record<string, Grade10QuestionRecord>;
};

export type Grade10ProgressSummary = {
  total: number;
  answered: number;
  correct: number;
  percent: number;
};

export const GRADE10_PROGRESS_STORAGE_PREFIX = "idev-grade10-questions-v1:";
export const GRADE10_PLATFORM_PROGRESS_STORAGE_PREFIX =
  "idev-grade10-platform-questions-v1:";
export const GRADE10_ENGLISH_PROGRESS_STORAGE_PREFIX =
  "idev-grade10-english-questions-v1:";
export const GRADE10_ENGLISH_LESSONS_STORAGE_PREFIX =
  "idev-grade10-english-lessons-v1:";

export function grade10ProgressStorageKey(accessCode: string): string {
  return `${GRADE10_PROGRESS_STORAGE_PREFIX}${accessCode.trim()}`;
}

/** Separate namespace so school and platform question attempts never collide. */
export function grade10PlatformProgressStorageKey(accessCode: string): string {
  return `${GRADE10_PLATFORM_PROGRESS_STORAGE_PREFIX}${accessCode.trim()}`;
}

/** Separate namespace for the English school-curriculum track. */
export function grade10EnglishProgressStorageKey(accessCode: string): string {
  return `${GRADE10_ENGLISH_PROGRESS_STORAGE_PREFIX}${accessCode.trim()}`;
}

export function grade10EnglishLessonsStorageKey(accessCode: string): string {
  return `${GRADE10_ENGLISH_LESSONS_STORAGE_PREFIX}${accessCode.trim()}`;
}

export function loadGrade10EnglishLessons(
  storage: Pick<Storage, "getItem"> | null | undefined,
  accessCode: string | null | undefined,
  validLessonIds: readonly string[],
): string[] {
  if (!storage || !accessCode) return [];
  try {
    const raw = storage.getItem(grade10EnglishLessonsStorageKey(accessCode));
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = new Set(validLessonIds);
    return parsed.filter(
      (id): id is string => typeof id === "string" && valid.has(id),
    );
  } catch {
    return [];
  }
}

export function saveGrade10EnglishLessons(
  storage: Pick<Storage, "setItem"> | null | undefined,
  accessCode: string | null | undefined,
  lessonIds: readonly string[],
): void {
  if (!storage || !accessCode) return;
  try {
    storage.setItem(
      grade10EnglishLessonsStorageKey(accessCode),
      JSON.stringify(Array.from(new Set(lessonIds))),
    );
  } catch {
    /* storage unavailable */
  }
}

export function createEmptyGrade10Progress(): Grade10ProgressState {
  return { version: 1, records: {} };
}

function isValidAttempt(value: unknown): value is Grade10Attempt {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<Grade10Attempt>;
  return (
    typeof item.selectedIndex === "number" &&
    Number.isInteger(item.selectedIndex) &&
    item.selectedIndex >= 0 &&
    typeof item.correct === "boolean" &&
    typeof item.at === "string" &&
    item.at.length > 0
  );
}

export function loadGrade10Progress(
  storage: Pick<Storage, "getItem"> | null | undefined,
  key: string,
): Grade10ProgressState {
  if (!storage || !key) return createEmptyGrade10Progress();
  try {
    const raw = storage.getItem(key);
    if (!raw) return createEmptyGrade10Progress();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return createEmptyGrade10Progress();
    const recordsRaw = (parsed as { records?: unknown }).records;
    if (!recordsRaw || typeof recordsRaw !== "object") return createEmptyGrade10Progress();
    const records: Record<string, Grade10QuestionRecord> = {};
    for (const [questionId, value] of Object.entries(
      recordsRaw as Record<string, unknown>,
    )) {
      if (!value || typeof value !== "object") continue;
      const attemptsRaw = (value as { attempts?: unknown }).attempts;
      if (!Array.isArray(attemptsRaw)) continue;
      const attempts = attemptsRaw.filter(isValidAttempt);
      if (attempts.length > 0) records[questionId] = { attempts };
    }
    return { version: 1, records };
  } catch {
    return createEmptyGrade10Progress();
  }
}

export function saveGrade10Progress(
  storage: Pick<Storage, "setItem"> | null | undefined,
  key: string,
  state: Grade10ProgressState,
): void {
  if (!storage || !key) return;
  try {
    storage.setItem(key, JSON.stringify(state));
  } catch {
    /* storage unavailable (private mode / quota) — keep in-memory state */
  }
}

/** Append a completed attempt. Existing attempts for the question are kept. */
export function recordGrade10Attempt(
  state: Grade10ProgressState,
  questionId: string,
  selectedIndex: number,
  correct: boolean,
  at: string = new Date().toISOString(),
): Grade10ProgressState {
  const previous = state.records[questionId]?.attempts ?? [];
  return {
    version: 1,
    records: {
      ...state.records,
      [questionId]: {
        attempts: [...previous, { selectedIndex, correct, at }],
      },
    },
  };
}

export function latestGrade10Attempt(
  record: Grade10QuestionRecord | undefined,
): Grade10Attempt | null {
  if (!record || record.attempts.length === 0) return null;
  return record.attempts[record.attempts.length - 1] ?? null;
}

/**
 * Progress per group (a lesson or a week):
 *  - answered = questions with at least one confirmed attempt
 *  - correct  = questions whose latest confirmed attempt was correct
 *  - percent  = answered / total
 */
export function summarizeGrade10Progress(
  questions: Pick<Grade10Question, "id">[],
  records: Record<string, Grade10QuestionRecord | undefined>,
): Grade10ProgressSummary {
  let answered = 0;
  let correct = 0;
  for (const question of questions) {
    const latest = latestGrade10Attempt(records[question.id]);
    if (!latest) continue;
    answered += 1;
    if (latest.correct) correct += 1;
  }
  const total = questions.length;
  return {
    total,
    answered,
    correct,
    percent: total === 0 ? 0 : Math.round((answered / total) * 100),
  };
}
