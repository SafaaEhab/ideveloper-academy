// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

(
  globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const mocks = vi.hoisted(() => ({
  createMutate: vi.fn(),
  updateMutate: vi.fn(),
  deleteMutate: vi.fn(),
  invalidate: vi.fn(async () => undefined),
}));

vi.mock("@/lib/trpc", () => {
  const mutation = (mutate = vi.fn()) => ({
    mutate,
    isPending: false,
  });
  return {
    LIVE_REFETCH_INTERVAL: 30_000,
    trpc: {
      useUtils: () => ({
        admin: {
          instructors: { invalidate: mocks.invalidate },
          groupSessions: { invalidate: mocks.invalidate },
        },
      }),
      admin: {
        instructors: {
          useQuery: () => ({
            data: [
              {
                id: 5,
                userId: 3,
                name: "أ. سلمى",
                email: "salma@example.test",
                phone: "01000000000",
                title: "Python",
                active: true,
                sessionCount: 1,
                groups: [{ id: 1, name: "Python A" }],
                sessions: [
                  {
                    id: 8,
                    groupName: "Python A",
                    dayOfWeek: 6,
                    startTime: "17:00",
                    endTime: "18:30",
                    location: "قاعة قديمة",
                  },
                ],
              },
            ],
            isLoading: false,
            isError: false,
          }),
        },
        createInstructor: { useMutation: () => mutation(mocks.createMutate) },
        updateInstructor: { useMutation: () => mutation(mocks.updateMutate) },
        deleteInstructor: { useMutation: () => mutation(mocks.deleteMutate) },
      },
    },
  };
});

import InstructorsManager from "./InstructorsManager";

function setInputValue(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
  setter?.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

describe("InstructorsManager", () => {
  let host: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    mocks.createMutate.mockClear();
    host = document.createElement("div");
    document.body.appendChild(host);
    root = createRoot(host);
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  it("hides the phone and subject fields from the add form and the roster", () => {
    act(() => root.render(<InstructorsManager />));
    expect(host.textContent).toContain("إضافة مدرب جديد");
    expect(host.textContent).not.toContain("المادة التي يدرّسها");
    expect(host.textContent).not.toContain("الهاتف");
    expect(host.querySelector("#instructor-phone")).toBeNull();
    expect(host.querySelector("#instructor-title")).toBeNull();
    // Existing stored values are hidden from the roster card.
    expect(host.textContent).not.toContain("01000000000");
    expect(host.textContent).not.toContain("قاعة قديمة");
  });

  it("creates an instructor with only name, email and password", () => {
    act(() => root.render(<InstructorsManager />));
    const name = host.querySelector<HTMLInputElement>("#instructor-name")!;
    const email = host.querySelector<HTMLInputElement>("#instructor-email")!;
    const password = host.querySelector<HTMLInputElement>("#instructor-password")!;
    act(() => setInputValue(name, "أ. سلمى"));
    act(() => setInputValue(email, "salma@example.test"));
    act(() => setInputValue(password, "longenough8"));
    const button = Array.from(host.querySelectorAll("button")).find(button =>
      button.textContent?.includes("إضافة المدرب"),
    )!;
    expect(button.disabled).toBe(false);
    act(() => button.click());
    expect(mocks.createMutate).toHaveBeenCalledWith({
      name: "أ. سلمى",
      email: "salma@example.test",
      password: "longenough8",
    });
  });
});
