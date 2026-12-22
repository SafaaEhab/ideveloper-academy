export const ASSIGNMENT_SUBMISSION_TYPES = [
  "python_code",
  "text",
  "file",
] as const;

export type AssignmentSubmissionType =
  (typeof ASSIGNMENT_SUBMISSION_TYPES)[number];

export const ASSIGNMENT_SUBMISSION_TYPE_LABELS: Record<
  AssignmentSubmissionType,
  string
> = {
  python_code: "كود بايثون",
  text: "نص",
  file: "رفع ملف أو صورة",
};

export const ASSIGNMENT_STATUSES = ["draft", "published"] as const;
export type AssignmentStatus = (typeof ASSIGNMENT_STATUSES)[number];

export const ASSIGNMENT_STATUS_LABELS: Record<AssignmentStatus, string> = {
  draft: "مسودة",
  published: "منشور",
};

export const ASSIGNMENT_TARGET_LABELS = {
  group: "المجموعة كاملة",
  students: "طلاب محددون",
} as const;

export const SUBMISSION_STATUS_LABELS = {
  submitted: "تم التسليم",
  graded: "تم التصحيح",
  returned: "يعاد للتعديل",
} as const;

export type SubmissionStatus = keyof typeof SUBMISSION_STATUS_LABELS;

export type LineComment = {
  line: number;
  comment: string;
};

export function parseLineComments(
  value: string | LineComment[] | null | undefined,
): LineComment[] {
  if (Array.isArray(value)) return value;
  if (!value) return [];
  try {
    const parsed = JSON.parse(value) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(item => {
        if (!item || typeof item !== "object") return null;
        const line = Number((item as { line?: unknown }).line);
        const comment = String((item as { comment?: unknown }).comment ?? "").trim();
        if (!Number.isInteger(line) || line < 1 || !comment) return null;
        return { line, comment: comment.slice(0, 1000) };
      })
      .filter((item): item is LineComment => item !== null);
  } catch {
    return [];
  }
}

export const QUICK_FEEDBACK_PHRASES = ["ممتاز", "راجع الحلقة"] as const;
