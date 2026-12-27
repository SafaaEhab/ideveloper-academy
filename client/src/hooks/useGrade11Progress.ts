import { useCallback, useEffect, useState } from "react";
import {
  createEmptyGrade11Progress,
  grade11JavaScriptProgressStorageKey,
  grade11PlatformProgressStorageKey,
  grade11PythonProgressStorageKey,
  grade11SchoolProgressStorageKey,
  loadGrade11Progress,
  recordGrade11ObjectiveAttempt,
  saveGrade11Progress,
  upsertGrade11Essay,
  type Grade11EssayRecord,
  type Grade11ProgressState,
} from "@/lib/grade11Progress";

export type Grade11ProgressNamespace =
  | "school"
  | "platform"
  | "javascript"
  | "python";

/**
 * Per-question Grade 11 progress lives in localStorage under its own access
 * code key and its own namespace:
 *  - `idev-grade11-school-questions-v1:<code>` for «منهج المدرسة»;
 *  - `idev-grade11-platform-javascript-questions-v1:<code>` for the new
 *    «منهج المنصة — جافا سكريبت» content;
 *  - `idev-grade11-platform-python-questions-v1:<code>` for «منهج المنصة — بايثون».
 * The legacy `platform` namespace remains mapped to its original key so older
 * attempts are never mixed into the new JavaScript namespace.
 */
export function useGrade11Progress(
  accessCode: string | null | undefined,
  namespace: Grade11ProgressNamespace = "school",
) {
  const key = accessCode
    ? namespace === "platform"
      ? grade11PlatformProgressStorageKey(accessCode)
      : namespace === "javascript"
        ? grade11JavaScriptProgressStorageKey(accessCode)
        : namespace === "python"
          ? grade11PythonProgressStorageKey(accessCode)
          : grade11SchoolProgressStorageKey(accessCode)
    : null;
  const readStorage = () =>
    typeof window !== "undefined" ? window.localStorage : null;

  const [state, setState] = useState<Grade11ProgressState>(() =>
    key ? loadGrade11Progress(readStorage(), key) : createEmptyGrade11Progress(),
  );

  useEffect(() => {
    if (!key) {
      setState(createEmptyGrade11Progress());
      return;
    }
    setState(loadGrade11Progress(readStorage(), key));
  }, [key]);

  const recordObjectiveAttempt = useCallback(
    (questionId: string, selectedIndex: number, correct: boolean) => {
      if (!key) return;
      setState(current => {
        const next = recordGrade11ObjectiveAttempt(
          current,
          questionId,
          selectedIndex,
          correct,
        );
        saveGrade11Progress(readStorage(), key, next);
        return next;
      });
    },
    [key],
  );

  const updateEssay = useCallback(
    (
      questionId: string,
      patch: Partial<Pick<Grade11EssayRecord, "attempt" | "revealed" | "status">>,
    ) => {
      if (!key) return;
      setState(current => {
        const next = upsertGrade11Essay(current, questionId, patch);
        saveGrade11Progress(readStorage(), key, next);
        return next;
      });
    },
    [key],
  );

  return { state, recordObjectiveAttempt, updateEssay };
}
