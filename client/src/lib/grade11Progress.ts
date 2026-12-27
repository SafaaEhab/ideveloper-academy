import type {
  Grade11EssayQuestion,
  Grade11ObjectiveQuestion,
} from "@/data/grade11Questions";

export type Grade11ObjectiveAttempt = {
  selectedIndex: number;
  correct: boolean;
  at: string;
};

export type Grade11QuestionRecord = {
  attempts: Grade11ObjectiveAttempt[];
};

export type Grade11EssayStatus = "mastered" | "review";

export type Grade11EssayRecord = {
  attempt: string;
  revealed: boolean;
  status: Grade11EssayStatus | null;
  updatedAt: string;
};

export type Grade11ProgressState = {
  version: 1;
  objective: Record<string, Grade11QuestionRecord>;
  essay: Record<string, Grade11EssayRecord>;
};

export type Grade11ObjectiveSummary = {
  total: number;
  answered: number;
  correct: number;
  percent: number;
};

export type Grade11EssaySummary = {
  total: number;
  attempted: number;
  revealed: number;
  mastered: number;
  review: number;
  percent: number;
};

/** Grade 11 keys are fully separate from every Grade 10 key. */
export const GRADE11_SCHOOL_PROGRESS_STORAGE_PREFIX =
  "idev-grade11-school-questions-v1:";
export const GRADE11_PLATFORM_PROGRESS_STORAGE_PREFIX =
  "idev-grade11-platform-questions-v1:";
export const GRADE11_JAVASCRIPT_PROGRESS_STORAGE_PREFIX =
  "idev-grade11-platform-javascript-questions-v1:";
export const GRADE11_PYTHON_PROGRESS_STORAGE_PREFIX =
  "idev-grade11-platform-python-questions-v1:";

export function grade11SchoolProgressStorageKey(accessCode: string): string {
  return `${GRADE11_SCHOOL_PROGRESS_STORAGE_PREFIX}${accessCode.trim()}`;
}

/** Legacy key kept only for older Grade 11 JavaScript attempts; not used by the new JS branch. */
export function grade11PlatformProgressStorageKey(accessCode: string): string {
  return `${GRADE11_PLATFORM_PROGRESS_STORAGE_PREFIX}${accessCode.trim()}`;
}

export function grade11JavaScriptProgressStorageKey(
  accessCode: string,
): string {
  return `${GRADE11_JAVASCRIPT_PROGRESS_STORAGE_PREFIX}${accessCode.trim()}`;
}

export function grade11PythonProgressStorageKey(accessCode: string): string {
  return `${GRADE11_PYTHON_PROGRESS_STORAGE_PREFIX}${accessCode.trim()}`;
}

export function createEmptyGrade11Progress(): Grade11ProgressState {
  return { version: 1, objective: {}, essay: {} };
}

function isValidObjectiveAttempt(
  value: unknown,
): value is Grade11ObjectiveAttempt {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<Grade11ObjectiveAttempt>;
  return (
    typeof item.selectedIndex === "number" &&
    Number.isInteger(item.selectedIndex) &&
    item.selectedIndex >= 0 &&
    typeof item.correct === "boolean" &&
    typeof item.at === "string" &&
    item.at.length > 0
  );
}

function isValidEssayStatus(value: unknown): value is Grade11EssayStatus | null {
  return value === null || value === "mastered" || value === "review";
}

function isValidEssayRecord(value: unknown): value is Grade11EssayRecord {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<Grade11EssayRecord>;
  return (
    typeof item.attempt === "string" &&
    typeof item.revealed === "boolean" &&
    isValidEssayStatus(item.status) &&
    typeof item.updatedAt === "string" &&
    item.updatedAt.length > 0
  );
}

export function loadGrade11Progress(
  storage: Pick<Storage, "getItem"> | null | undefined,
  key: string,
): Grade11ProgressState {
  if (!storage || !key) return createEmptyGrade11Progress();
  try {
    const raw = storage.getItem(key);
    if (!raw) return createEmptyGrade11Progress();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return createEmptyGrade11Progress();
    }
    const state = parsed as {
      objective?: unknown;
      essay?: unknown;
    };
    const objective: Record<string, Grade11QuestionRecord> = {};
    if (state.objective && typeof state.objective === "object") {
      for (const [questionId, value] of Object.entries(
        state.objective as Record<string, unknown>,
      )) {
        if (!value || typeof value !== "object") continue;
        const attemptsRaw = (value as { attempts?: unknown }).attempts;
        if (!Array.isArray(attemptsRaw)) continue;
        const attempts = attemptsRaw.filter(isValidObjectiveAttempt);
        if (attempts.length > 0) objective[questionId] = { attempts };
      }
    }
    const essay: Record<string, Grade11EssayRecord> = {};
    if (state.essay && typeof state.essay === "object") {
      for (const [questionId, value] of Object.entries(
        state.essay as Record<string, unknown>,
      )) {
        if (!isValidEssayRecord(value)) continue;
        essay[questionId] = {
          attempt: value.attempt,
          revealed: value.revealed,
          status: value.status,
          updatedAt: value.updatedAt,
        };
      }
    }
    return { version: 1, objective, essay };
  } catch {
    return createEmptyGrade11Progress();
  }
}

export function saveGrade11Progress(
  storage: Pick<Storage, "setItem"> | null | undefined,
  key: string,
  state: Grade11ProgressState,
): void {
  if (!storage || !key) return;
  try {
    storage.setItem(key, JSON.stringify(state));
  } catch {
    /* storage unavailable (private mode / quota) — keep in-memory state */
  }
}

/** Append an objective attempt while preserving every previous attempt. */
export function recordGrade11ObjectiveAttempt(
  state: Grade11ProgressState,
  questionId: string,
  selectedIndex: number,
  correct: boolean,
  at: string = new Date().toISOString(),
): Grade11ProgressState {
  const previous = state.objective[questionId]?.attempts ?? [];
  return {
    ...state,
    version: 1,
    objective: {
      ...state.objective,
      [questionId]: {
        attempts: [...previous, { selectedIndex, correct, at }],
      },
    },
  };
}

export function latestGrade11Attempt(
  record: Grade11QuestionRecord | undefined,
): Grade11ObjectiveAttempt | null {
  if (!record || record.attempts.length === 0) return null;
  return record.attempts[record.attempts.length - 1] ?? null;
}

/**
 * Create or update the student's essay draft/reveal/self-assessment record.
 * Only supplied fields change, so typing an attempt never clears a previously
 * revealed model answer or chosen status.
 */
export function upsertGrade11Essay(
  state: Grade11ProgressState,
  questionId: string,
  patch: Partial<Pick<Grade11EssayRecord, "attempt" | "revealed" | "status">>,
  at: string = new Date().toISOString(),
): Grade11ProgressState {
  const previous = state.essay[questionId] ?? {
    attempt: "",
    revealed: false,
    status: null,
    updatedAt: at,
  };
  const next: Grade11EssayRecord = {
    attempt: patch.attempt ?? previous.attempt,
    revealed: patch.revealed ?? previous.revealed,
    status: patch.status !== undefined ? patch.status : previous.status,
    updatedAt: at,
  };
  return {
    ...state,
    version: 1,
    essay: {
      ...state.essay,
      [questionId]: next,
    },
  };
}

/**
 * Objective progress: answered = latest attempt exists; correct = latest
 * attempt was correct; percent = answered / total.
 */
export function summarizeGrade11ObjectiveProgress(
  questions: Pick<Grade11ObjectiveQuestion, "id">[],
  records: Record<string, Grade11QuestionRecord | undefined>,
): Grade11ObjectiveSummary {
  let answered = 0;
  let correct = 0;
  for (const question of questions) {
    const latest = latestGrade11Attempt(records[question.id]);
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

/**
 * Essay progress counts only what the student explicitly did: wrote an
 * attempt, revealed the model answer, and/or self-marked mastered/review.
 * There is no automatic grading.
 */
export function summarizeGrade11Essays(
  questions: Pick<Grade11EssayQuestion, "id">[],
  records: Record<string, Grade11EssayRecord | undefined>,
): Grade11EssaySummary {
  let attempted = 0;
  let revealed = 0;
  let mastered = 0;
  let review = 0;
  for (const question of questions) {
    const record = records[question.id];
    if (!record) continue;
    if (record.attempt.trim().length > 0) attempted += 1;
    if (record.revealed) revealed += 1;
    if (record.status === "mastered") mastered += 1;
    if (record.status === "review") review += 1;
  }
  const total = questions.length;
  return {
    total,
    attempted,
    revealed,
    mastered,
    review,
    percent: total === 0 ? 0 : Math.round((mastered / total) * 100),
  };
}
