// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

(
  globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const mutate = vi.fn();
const mutation = { mutate, isPending: false };

vi.mock("@/lib/trpc", () => ({
  LIVE_REFETCH_INTERVAL: 30_000,
  trpc: {
    useUtils: () => ({
      admin: { waitingList: { invalidate: vi.fn() } },
    }),
    admin: {
      waitingList: {
        useQuery: () => ({
          data: [
            {
              id: 42,
              course: "Robotics",
              name: "QA TEST Waitlist",
              phone: "010000000097",
              email: "qa-waitlist@example.com",
              note: "QA TEST - ignore",
              status: "contacted",
              createdAt: new Date("2026-11-18T15:00:45.000Z"),
            },
          ],
          isLoading: false,
          isError: false,
        }),
      },
      updateWaitingListStatus: { useMutation: () => mutation },
      deleteWaitingList: { useMutation: () => mutation },
    },
  },
}));

import WaitingListManager from "@/components/WaitingListManager";

function setInputValue(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
  setter?.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

describe("WaitingListManager deletion", () => {
  let host: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    mutate.mockClear();
    host = document.createElement("div");
    document.body.appendChild(host);
    root = createRoot(host);
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  it("requires the exact request name before enabling deletion", () => {
    act(() => root.render(<WaitingListManager />));

    const trigger = host.querySelector(
      'button[aria-label="حذف طلب QA TEST Waitlist"]',
    ) as HTMLButtonElement;
    expect(trigger).not.toBeNull();
    act(() => trigger.dispatchEvent(new MouseEvent("click", { bubbles: true })));

    expect(document.body.textContent).toContain("حذف طلب قائمة الانتظار؟");
    expect(document.body.textContent).toContain("010000000097");

    const input = document.getElementById("waitlist-delete-confirm") as HTMLInputElement;
    expect(input).not.toBeNull();
    const deleteButton = Array.from(document.querySelectorAll("button")).find(
      button => button.textContent?.trim() === "حذف الطلب",
    ) as HTMLButtonElement;
    expect(deleteButton.disabled).toBe(true);

    act(() => setInputValue(input, "wrong name"));
    expect(deleteButton.disabled).toBe(true);

    act(() => setInputValue(input, "QA TEST Waitlist"));
    expect(deleteButton.disabled).toBe(false);

    act(() => deleteButton.dispatchEvent(new MouseEvent("click", { bubbles: true })));
    expect(mutate).toHaveBeenCalledWith({ id: 42, confirmName: "QA TEST Waitlist" });
  });
});
