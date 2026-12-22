import { describe, expect, it } from "vitest";
import {
  buildPaymentReminderAlerts,
  classifyPaymentReminder,
  paymentReminderTimingLabel,
  type PaymentReminderCandidate,
} from "./paymentReminders";

const TODAY = "2026-12-17";

function student(over: Partial<PaymentReminderCandidate> = {}): PaymentReminderCandidate {
  return {
    id: 1,
    name: "سارة أحمد",
    status: "active",
    archivedAt: null,
    groupName: "Python A",
    courses: ["Python", "Web"],
    nextPaymentDate: "2026-12-19",
    nextPaymentAmountMinor: 50_000,
    nextPaymentNote: "اشتراك ديسمبر",
    ...over,
  };
}

describe("classifyPaymentReminder", () => {
  it("labels a reminder due in two days as «قرب»", () => {
    expect(classifyPaymentReminder("2026-12-19", TODAY)).toMatchObject({
      bucket: "soon",
      label: "قرب",
      daysUntil: 2,
      daysOverdue: 0,
    });
  });

  it("labels today as «اليوم»", () => {
    expect(classifyPaymentReminder(TODAY, TODAY)).toMatchObject({
      bucket: "today",
      label: "اليوم",
      daysUntil: 0,
      daysOverdue: 0,
    });
  });

  it("labels a past date as «متأخر» and counts overdue days", () => {
    expect(classifyPaymentReminder("2026-12-14", TODAY)).toEqual({
      bucket: "overdue",
      label: "متأخر",
      daysUntil: -3,
      daysOverdue: 3,
    });
  });

  it("keeps the whole 3-day window and ignores later dates", () => {
    expect(classifyPaymentReminder("2026-12-20", TODAY)).toMatchObject({
      bucket: "soon",
      daysUntil: 3,
    });
    expect(classifyPaymentReminder("2026-12-21", TODAY)).toBeNull();
  });

  it("rejects missing or malformed dates", () => {
    expect(classifyPaymentReminder(null, TODAY)).toBeNull();
    expect(classifyPaymentReminder("", TODAY)).toBeNull();
    expect(classifyPaymentReminder("2026-02-30", TODAY)).toBeNull();
    expect(classifyPaymentReminder("2026-12-19", "not-a-date")).toBeNull();
  });
});

describe("buildPaymentReminderAlerts", () => {
  it("only includes active, non-archived students with a next payment date", () => {
    const result = buildPaymentReminderAlerts(
      [
        student({ id: 1, name: "نشط" }),
        student({ id: 2, name: "موقوف", status: "paused" }),
        student({ id: 3, name: "مؤرشف", archivedAt: new Date() }),
        student({ id: 4, name: "بدون تاريخ", nextPaymentDate: null }),
        student({ id: 5, name: "بعيد", nextPaymentDate: "2026-12-30" }),
      ],
      TODAY,
    );
    expect(result.soon.map(item => item.studentName)).toEqual(["نشط"]);
    expect(result.dueToday).toHaveLength(0);
    expect(result.overdue).toHaveLength(0);
  });

  it("sorts overdue alerts oldest first", () => {
    const result = buildPaymentReminderAlerts(
      [
        student({ id: 1, name: "متأخر يوم", nextPaymentDate: "2026-12-16" }),
        student({ id: 2, name: "متأخر خمسة", nextPaymentDate: "2026-12-12" }),
        student({ id: 3, name: "متأخر يومين", nextPaymentDate: "2026-12-15" }),
      ],
      TODAY,
    );
    expect(result.overdue.map(item => item.dueDate)).toEqual([
      "2026-12-12",
      "2026-12-15",
      "2026-12-16",
    ]);
    expect(result.overdue.map(item => item.label)).toEqual([
      "متأخر",
      "متأخر",
      "متأخر",
    ]);
  });

  it("keeps the three buckets sorted and carries student/course/payment details", () => {
    const result = buildPaymentReminderAlerts(
      [
        student({ id: 1, name: "بعد ثلاثة", nextPaymentDate: "2026-12-20" }),
        student({ id: 2, name: "اليوم", nextPaymentDate: TODAY }),
        student({ id: 3, name: "بعد يومين", nextPaymentDate: "2026-12-19" }),
        student({ id: 4, name: "قديم", nextPaymentDate: "2026-12-01" }),
      ],
      TODAY,
    );
    expect(result.soon.map(item => item.studentName)).toEqual(["بعد يومين", "بعد ثلاثة"]);
    expect(result.dueToday.map(item => item.label)).toEqual(["اليوم"]);
    expect(result.overdue.map(item => item.studentName)).toEqual(["قديم"]);
    expect(result.soon[0]).toMatchObject({
      studentId: 3,
      studentName: "بعد يومين",
      groupName: "Python A",
      courses: ["Python", "Web"],
      dueDate: "2026-12-19",
      amountMinor: 50_000,
      note: "اشتراك ديسمبر",
      label: "قرب",
    });
  });

  it("collapses empty optional amount/note and duplicate courses", () => {
    const result = buildPaymentReminderAlerts(
      [
        student({
          courses: ["Python", "Python"],
          nextPaymentAmountMinor: null,
          nextPaymentNote: "  ",
          groupName: "",
        }),
      ],
      TODAY,
    );
    expect(result.soon[0]).toMatchObject({
      courses: ["Python"],
      amountMinor: null,
      note: null,
      groupName: null,
    });
  });

  it("formats timing labels in Arabic", () => {
    expect(paymentReminderTimingLabel({ bucket: "soon", daysUntil: 2, daysOverdue: 0 })).toBe("بعد يومين");
    expect(paymentReminderTimingLabel({ bucket: "today", daysUntil: 0, daysOverdue: 0 })).toBe("مستحق اليوم");
    expect(paymentReminderTimingLabel({ bucket: "overdue", daysUntil: -3, daysOverdue: 3 })).toBe("منذ 3 أيام");
  });
});
