import { useCallback, useEffect, useState } from "react";
import {
  createEmptyGrade10Progress,
  grade10EnglishProgressStorageKey,
  grade10PlatformProgressStorageKey,
  grade10ProgressStorageKey,
  loadGrade10Progress,
  recordGrade10Attempt,
  saveGrade10Progress,
  type Grade10ProgressState,
} from "@/lib/grade10Progress";

export type Grade10ProgressNamespace = "school" | "platform" | "english";

/**
 * Per-question Grade10 progress lives in localStorage keyed by the student's
 * access code. The portal already saves lesson completion to the account, but
 * the existing quiz APIs only score a whole lesson quiz; they do not store
 * individual booklet-question attempts, so this keeps per-question progress and
 * all retry attempts on this device without changing any server contract.
 *
 * The platform track uses its own namespace/key so its 184 attempts never
 * overwrite the existing school progress key.
 */
export function useGrade10Progress(
  accessCode: string | null | undefined,
  namespace: Grade10ProgressNamespace = "school",
) {
  const key = accessCode
    ? namespace === "platform"
      ? grade10PlatformProgressStorageKey(accessCode)
      : namespace === "english"
        ? grade10EnglishProgressStorageKey(accessCode)
        : grade10ProgressStorageKey(accessCode)
    : null;
  const readStorage = () =>
    typeof window !== "undefined" ? window.localStorage : null;

  const [state, setState] = useState<Grade10ProgressState>(() =>
    key ? loadGrade10Progress(readStorage(), key) : createEmptyGrade10Progress(),
  );

  useEffect(() => {
    if (!key) {
      setState(createEmptyGrade10Progress());
      return;
    }
    setState(loadGrade10Progress(readStorage(), key));
  }, [key]);

  // Persist inline with the state transition that records an attempt. Keeping
  // this out of a generic effect prevents writing a previous key's state into
  // a new student's storage slot when the account changes.
  const recordAttempt = useCallback(
    (questionId: string, selectedIndex: number, correct: boolean) => {
      if (!key) return;
      setState(current => {
        const next = recordGrade10Attempt(
          current,
          questionId,
          selectedIndex,
          correct,
        );
        saveGrade10Progress(readStorage(), key, next);
        return next;
      });
    },
    [key],
  );

  return { state, recordAttempt };
}
