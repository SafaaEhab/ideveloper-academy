import {
  differenceInDateKeys,
  isValidDateKey,
} from "./time";

/**
 * Lightweight payment reminders for the admin dashboard.
 *
 * A reminder is a single date (and optional amount/note) attached to an active
 * student profile. There is no ledger, invoice or automatic message: the admin
 * only sees what is due within the next three days, due today, or overdue.
 */

export const PAYMENT_REMINDER_LOOKAHEAD_DAYS = 3;

export type PaymentReminderBucket = "overdue" | "today" | "soon";

export const PAYMENT_REMINDER_BUCKET_LABELS: Record<PaymentReminderBucket, string> = {
  overdue: "متأخر",
  today: "اليوم",
  soon: "قرب",
};

export type PaymentReminderCandidate = {
  id: number;
  name: string;
  status?: string | null;
  archivedAt?: Date | string | null;
  groupName?: string | null;
  courses?: readonly string[] | null;
  nextPaymentDate?: string | null;
  nextPaymentAmountMinor?: number | null;
  nextPaymentNote?: string | null;
};

export type PaymentReminderAlert = {
  studentId: number;
  studentName: string;
  groupName: string | null;
  courses: string[];
  dueDate: string;
  amountMinor: number | null;
  note: string | null;
  bucket: PaymentReminderBucket;
  /** The Arabic urgency badge: «متأخر», «اليوم» or «قرب». */
  label: string;
  /** Whole days from today; negative when the due date has passed. */
  daysUntil: number;
  /** Positive only for overdue reminders. */
  daysOverdue: number;
};

export type PaymentReminderClassification =
  | { bucket: "overdue"; label: "متأخر"; daysUntil: number; daysOverdue: number }
  | { bucket: "today"; label: "اليوم"; daysUntil: 0; daysOverdue: 0 }
  | { bucket: "soon"; label: "قرب"; daysUntil: number; daysOverdue: 0 };

export type PaymentReminderBuckets = {
  todayKey: string;
  overdue: PaymentReminderAlert[];
  dueToday: PaymentReminderAlert[];
  soon: PaymentReminderAlert[];
};

/**
 * Only happens for a valid date within [today - ∞, today + 3 days]. Dates more
 * than three days away are intentionally silent and never create an alert.
 */
export function classifyPaymentReminder(
  dueDateKey: string | null | undefined,
  todayKey: string,
): PaymentReminderClassification | null {
  if (!isValidDateKey(dueDateKey) || !isValidDateKey(todayKey)) return null;
  const daysUntil = differenceInDateKeys(todayKey, dueDateKey!);
  if (daysUntil < 0) {
    return {
      bucket: "overdue",
      label: "متأخر",
      daysUntil,
      daysOverdue: Math.abs(daysUntil),
    };
  }
  if (daysUntil === 0) {
    return { bucket: "today", label: "اليوم", daysUntil: 0, daysOverdue: 0 };
  }
  if (daysUntil <= PAYMENT_REMINDER_LOOKAHEAD_DAYS) {
    return { bucket: "soon", label: "قرب", daysUntil, daysOverdue: 0 };
  }
  return null;
}

/** Alerts are only for active, non-archived students with a next payment date. */
export function isPaymentReminderEligible(
  student: Pick<PaymentReminderCandidate, "status" | "archivedAt" | "nextPaymentDate">,
): boolean {
  return (
    student.status === "active" &&
    !student.archivedAt &&
    Boolean(student.nextPaymentDate)
  );
}

function compareAlerts(left: PaymentReminderAlert, right: PaymentReminderAlert): number {
  const byDate = left.dueDate.localeCompare(right.dueDate);
  if (byDate !== 0) return byDate;
  return left.studentName.localeCompare(right.studentName, "ar");
}

/**
 * Splits eligible students into the three dashboard buckets. Overdue alerts are
 * sorted oldest first so the longest-overdue family is always at the top.
 */
export function buildPaymentReminderAlerts(
  candidates: readonly PaymentReminderCandidate[],
  todayKey: string,
): PaymentReminderBuckets {
  const buckets: PaymentReminderBuckets = {
    todayKey,
    overdue: [],
    dueToday: [],
    soon: [],
  };
  if (!isValidDateKey(todayKey)) return buckets;

  for (const candidate of candidates) {
    if (!isPaymentReminderEligible(candidate)) continue;
    const classification = classifyPaymentReminder(candidate.nextPaymentDate, todayKey);
    if (!classification) continue;

    const alert: PaymentReminderAlert = {
      studentId: candidate.id,
      studentName: candidate.name,
      groupName: candidate.groupName?.trim() || null,
      courses: Array.from(new Set((candidate.courses ?? []).filter(Boolean))),
      dueDate: candidate.nextPaymentDate!,
      amountMinor:
        typeof candidate.nextPaymentAmountMinor === "number" &&
        Number.isFinite(candidate.nextPaymentAmountMinor)
          ? Math.trunc(candidate.nextPaymentAmountMinor)
          : null,
      note: candidate.nextPaymentNote?.trim() || null,
      bucket: classification.bucket,
      label: classification.label,
      daysUntil: classification.daysUntil,
      daysOverdue: classification.daysOverdue,
    };

    if (classification.bucket === "overdue") buckets.overdue.push(alert);
    else if (classification.bucket === "today") buckets.dueToday.push(alert);
    else buckets.soon.push(alert);
  }

  buckets.overdue.sort(compareAlerts);
  buckets.dueToday.sort(compareAlerts);
  buckets.soon.sort(compareAlerts);
  return buckets;
}

/** Human sentence under the urgency badge, e.g. «بعد يومين» or «منذ 3 أيام». */
export function paymentReminderTimingLabel(alert: Pick<PaymentReminderAlert, "bucket" | "daysUntil" | "daysOverdue">): string {
  if (alert.bucket === "today") return "مستحق اليوم";
  if (alert.bucket === "overdue") {
    const days = Math.max(1, alert.daysOverdue);
    if (days === 1) return "منذ يوم";
    if (days === 2) return "منذ يومين";
    if (days <= 10) return `منذ ${days} أيام`;
    return `منذ ${days} يومًا`;
  }
  if (alert.daysUntil === 1) return "بعد يوم";
  if (alert.daysUntil === 2) return "بعد يومين";
  return `بعد ${alert.daysUntil} أيام`;
}
