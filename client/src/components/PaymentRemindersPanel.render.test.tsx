// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

(
  globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const state = vi.hoisted(() => ({
  mutate: vi.fn(),
  query: {
    todayKey: "2026-12-17",
    overdue: [
      {
        studentId: 11,
        studentName: "أقدم متأخر",
        groupName: "Python A",
        courses: ["Python"],
        dueDate: "2026-12-10",
        amountMinor: 50_000,
        note: "متأخر قديم",
        bucket: "overdue" as const,
        label: "متأخر",
        daysUntil: -7,
        daysOverdue: 7,
      },
      {
        studentId: 12,
        studentName: "أحدث متأخر",
        groupName: "Web B",
        courses: ["Web"],
        dueDate: "2026-12-16",
        amountMinor: null,
        note: null,
        bucket: "overdue" as const,
        label: "متأخر",
        daysUntil: -1,
        daysOverdue: 1,
      },
    ],
    dueToday: [
      {
        studentId: 13,
        studentName: "طالب اليوم",
        groupName: "Scratch C",
        courses: ["Scratch", "Robotics"],
        dueDate: "2026-12-17",
        amountMinor: 75_000,
        note: "ملاحظة اليوم",
        bucket: "today" as const,
        label: "اليوم",
        daysUntil: 0,
        daysOverdue: 0,
      },
    ],
    soon: [
      {
        studentId: 14,
        studentName: "طالب قرب",
        groupName: "Python D",
        courses: ["Python"],
        dueDate: "2026-12-19",
        amountMinor: 60_000,
        note: "اشتراك ديسمبر",
        bucket: "soon" as const,
        label: "قرب",
        daysUntil: 2,
        daysOverdue: 0,
      },
    ],
  },
}));

vi.mock("@/lib/trpc", () => ({
  LIVE_REFETCH_INTERVAL: 30_000,
  trpc: {
    useUtils: () => ({
      admin: {
        paymentReminders: { invalidate: vi.fn(async () => undefined) },
        students: { invalidate: vi.fn(async () => undefined) },
        stats: { invalidate: vi.fn(async () => undefined) },
      },
    }),
    admin: {
      paymentReminders: {
        useQuery: () => ({
          data: state.query,
          isLoading: false,
          isError: false,
          isFetching: false,
          error: null,
          refetch: vi.fn(),
        }),
      },
      resolvePaymentReminder: {
        useMutation: () => ({
          mutate: state.mutate,
          isPending: false,
        }),
      },
    },
  },
}));

import PaymentRemindersPanel from "@/components/PaymentRemindersPanel";

function setInputValue(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  )?.set;
  setter?.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

describe("PaymentRemindersPanel", () => {
  let host: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    state.mutate.mockClear();
    host = document.createElement("div");
    document.body.appendChild(host);
    root = createRoot(host);
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    document.body.innerHTML = "";
  });

  const render = () => act(() => root.render(<PaymentRemindersPanel />));

  it("shows the title, buckets, labels, details and oldest-first overdue order", () => {
    render();
    const text = document.body.textContent ?? "";
    expect(text).toContain("تذكيرات المصاريف");
    expect(text).toContain("قرب");
    expect(text).toContain("اليوم");
    expect(text).toContain("متأخر");
    expect(text).toContain("طالب قرب");
    expect(text).toContain("طالب اليوم");
    expect(text).toContain("Python D");
    expect(text).toContain("اشتراك ديسمبر");
    expect(text).toContain("ملاحظة اليوم");
    expect(text.indexOf("أقدم متأخر")).toBeGreaterThan(-1);
    expect(text.indexOf("أقدم متأخر")).toBeLessThan(text.indexOf("أحدث متأخر"));
  });

  it("opens the paid confirmation and sets a next date or cancels the reminder", () => {
    render();
    const paidButtons = Array.from(
      document.body.querySelectorAll<HTMLButtonElement>("button"),
    ).filter(button => button.textContent?.includes("تم الدفع"));
    expect(paidButtons.length).toBe(4);

    act(() =>
      paidButtons[0].dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    const dialog = document.body.querySelector('[role="dialog"]');
    expect(dialog?.textContent).toContain("تأكيد الدفع");
    expect(dialog?.textContent).toContain("أقدم متأخر");

    const dateInput = document.querySelector<HTMLInputElement>("#paid-next-date");
    expect(dateInput).not.toBeNull();
    act(() => setInputValue(dateInput!, "2027-01-15"));

    const save = Array.from(
      dialog!.querySelectorAll<HTMLButtonElement>("button"),
    ).find(button => button.textContent?.includes("حفظ موعد الدفع القادم"));
    expect(save?.disabled).toBe(false);
    act(() => save!.dispatchEvent(new MouseEvent("click", { bubbles: true })));
    expect(state.mutate).toHaveBeenCalledWith({
      studentId: 11,
      nextPaymentDate: "2027-01-15",
    });

    const cancel = Array.from(
      dialog!.querySelectorAll<HTMLButtonElement>("button"),
    ).find(button => button.textContent?.includes("إلغاء التذكير"));
    act(() => cancel!.dispatchEvent(new MouseEvent("click", { bubbles: true })));
    expect(state.mutate).toHaveBeenCalledWith({
      studentId: 11,
      nextPaymentDate: null,
    });
  });
});
