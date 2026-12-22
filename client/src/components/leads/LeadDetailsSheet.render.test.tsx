// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const state = vi.hoisted(() => ({
  lead: {
    id: 7,
    fullName: "Test Lead",
    studentPhone: "+201012345678",
    age: 11,
    school: "Test School",
    address: "Test Address",
    parentEmail: "parent@example.com",
    parentPhone: "+201123456789",
    course: "Python",
    gender: "male",
    hasRegisteredSibling: false,
    siblingName: null,
    siblingPhone: null,
    customerNotes: null,
    status: "not_interested",
    notInterestedReason: "price",
    notInterestedNote: "The family asked us to call after Ramadan.",
    internalNotes: null,
    source: "website",
    duplicateAttempts: 0,
    assignedEmployeeId: null,
    assignedEmployeeName: null,
    registrationDate: new Date("2026-11-09T10:00:00Z"),
    lastContactDate: new Date("2026-11-09T11:00:00Z"),
    nextFollowUpDate: null,
    convertedStudentId: null,
    convertedStudent: null,
    googleSheetSyncStatus: "synced",
    googleSheetSyncError: null as string | null,
    isOverdue: false,
    activities: [] as Array<{
      id: number;
      type: string;
      note: string | null;
      createdAt: Date;
      employeeName: string | null;
      previousStatus?: string | null;
      newStatus?: string | null;
    }>,
  },
}));

vi.mock("@/_core/hooks/useAuth", () => ({
  useAuth: () => ({
    user: { id: 1, role: "admin", leadAccess: true, canConvertLeads: true },
  }),
}));

vi.mock("@/lib/trpc", () => ({
  trpc: {
    useUtils: () => ({
      leads: {
        list: { invalidate: vi.fn() },
        detail: { invalidate: vi.fn() },
      },
      admin: { stats: { invalidate: vi.fn() } },
    }),
    leads: {
      detail: { useQuery: () => ({ data: state.lead, isError: false }) },
      employees: { useQuery: () => ({ data: [] }) },
      update: { useMutation: () => ({ mutate: vi.fn(), isPending: false }) },
      logContact: { useMutation: () => ({ mutate: vi.fn(), isPending: false }) },
      updateStatus: { useMutation: () => ({ mutate: vi.fn(), isPending: false }) },
      retrySync: { useMutation: () => ({ mutate: vi.fn(), isPending: false }) },
      convert: { useMutation: () => ({ mutate: vi.fn(), isPending: false }) },
    },
  },
}));

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

import LeadDetailsSheet from "@/components/leads/LeadDetailsSheet";
import { formatLeadDate } from "@/components/leads/leadsUi";

describe("LeadDetailsSheet not-interested details", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    state.lead.googleSheetSyncStatus = "synced";
    state.lead.googleSheetSyncError = null;
    state.lead.activities = [];
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    document.body.innerHTML = "";
  });

  it("shows both the reason label and the saved free-text details", () => {
    act(() =>
      root.render(
        <LeadDetailsSheet leadId={7} open onOpenChange={() => {}} />,
      ),
    );

    const text = document.body.textContent ?? "";
    expect(text).toContain("سبب عدم الإكمال");
    expect(text).toContain("السعر");
    expect(text).toContain("تفاصيل السبب");
    expect(text).toContain("The family asked us to call after Ramadan.");
  });

  it("hides server environment variable names in the failed-sync banner", () => {
    state.lead.googleSheetSyncStatus = "failed";
    state.lead.googleSheetSyncError =
      "Google Sheets غير مهيأ. المتغيرات الناقصة: GOOGLE_SHEETS_SERVICE_ACCOUNT_EMAIL, GOOGLE_SHEETS_PRIVATE_KEY, GOOGLE_SHEETS_SPREADSHEET_ID";
    act(() =>
      root.render(
        <LeadDetailsSheet leadId={7} open onOpenChange={() => {}} />,
      ),
    );
    const text = document.body.textContent ?? "";
    expect(text).toContain("لم تُنسخ إلى Google Sheets");
    expect(text).toContain("Google Sheets غير مهيأ بعد");
    expect(text).not.toMatch(/GOOGLE_SHEETS_|GOOGLE_/);
  });

  it("sanitizes historical sync-failure activity notes while keeping dates and new entries", () => {
    const legacyAt = new Date("2026-12-14T18:50:49.000Z");
    const createdAfterFixAt = new Date("2026-12-17T13:55:21.000Z");
    state.lead.activities = [
      {
        id: 10,
        type: "created",
        note: "تم تسجيل العميل من الموقع الإلكتروني.",
        createdAt: new Date("2026-12-14T18:50:00.000Z"),
        employeeName: null,
      },
      {
        id: 11,
        type: "sheet_sync_failed",
        note: "لم تُنسخ إلى Google Sheets. السبب: Google Sheets غير مهيأ — GOOGLE_SHEETS_SERVICE_ACCOUNT_EMAIL, GOOGLE_SHEETS_PRIVATE_KEY, GOOGLE_SHEETS_SPREADSHEET_ID",
        createdAt: legacyAt,
        employeeName: null,
      },
      {
        id: 12,
        type: "sheet_sync_failed",
        note: "لم تُنسخ إلى Google Sheets. السبب: Google Sheets غير مهيأ بعد.",
        createdAt: createdAfterFixAt,
        employeeName: null,
      },
    ];
    act(() =>
      root.render(
        <LeadDetailsSheet leadId={7} open onOpenChange={() => {}} />,
      ),
    );
    const text = document.body.textContent ?? "";
    expect(text).toContain("سجل النشاط والتواصل");
    expect(text).toContain("Google Sheets غير مهيأ بعد");
    expect(text).not.toMatch(/GOOGLE_SHEETS_|GOOGLE_/);
    // The historical entries keep their original timestamps and surrounding note.
    expect(text).toContain(formatLeadDate(legacyAt));
    expect(text).toContain(formatLeadDate(createdAfterFixAt));
    expect(text).toContain("تم تسجيل العميل من الموقع الإلكتروني.");
    expect(document.querySelectorAll("ol > li")).toHaveLength(3);
  });
});
