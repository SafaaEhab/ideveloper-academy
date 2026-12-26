// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

(
  globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const submit = vi.hoisted(() => ({
  mutateAsync: vi.fn(async () => ({ duplicate: false, duplicateMessage: null })),
}));

vi.mock("@/lib/trpc", () => ({
  trpc: {
    site: {
      submitRegistration: {
        useMutation: () => ({
          mutateAsync: submit.mutateAsync,
          isPending: false,
        }),
      },
    },
  },
}));

vi.mock("@/components/SiteLayout", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock("@/components/Reveal", () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock("wouter", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock("@/components/ui/select", async () => {
  const React = await import("react");
  const SelectContext = React.createContext<(value: string) => void>(() => {});
  return {
    Select: ({
      value,
      onValueChange,
      children,
    }: {
      value: string;
      onValueChange: (value: string) => void;
      children: React.ReactNode;
    }) =>
      React.createElement(
        SelectContext.Provider,
        { value: onValueChange },
        React.createElement("div", { "data-select-value": value }, children),
      ),
    SelectTrigger: ({ children }: { children: React.ReactNode }) =>
      React.createElement("div", null, children),
    SelectValue: () => null,
    SelectContent: ({ children }: { children: React.ReactNode }) =>
      React.createElement(React.Fragment, null, children),
    SelectItem: ({
      value,
      children,
    }: {
      value: string;
      children: React.ReactNode;
    }) => {
      const onChange = React.useContext(SelectContext);
      return React.createElement(
        "button",
        {
          type: "button",
          "data-select-item": value,
          onClick: () => onChange(value),
        },
        children,
      );
    },
  };
});

vi.mock("@/data/academyContent", () => ({
  COURSES: [
    { slug: "python", name: "Python", title: "Python" },
    { slug: "web", name: "Web", title: "Web" },
  ],
}));

import RegisterPage, {
  REGISTER_DRAFT_KEY,
  clearRegistrationDraft,
} from "@/pages/RegisterPage";

function setInputValue(input: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const prototype =
    input instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;
  setter?.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

describe("RegisterPage draft retention", () => {
  let host: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    submit.mutateAsync.mockClear();
    clearRegistrationDraft();
    host = document.createElement("div");
    document.body.appendChild(host);
    root = createRoot(host);
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    clearRegistrationDraft();
    vi.useRealTimers();
  });

  const render = () => act(() => root.render(<RegisterPage />));

  it("keeps entered data for two full minutes and restores it after a reload", () => {
    vi.useFakeTimers();
    render();
    const name = host.querySelector<HTMLInputElement>("#reg-name")!;
    const notes = host.querySelector<HTMLTextAreaElement>("#reg-notes")!;
    act(() => setInputValue(name, "طفل التجربة"));
    act(() => setInputValue(notes, "ملاحظة محفوظة"));

    act(() => {
      vi.advanceTimersByTime(120_000);
    });
    expect(host.querySelector<HTMLInputElement>("#reg-name")?.value).toBe("طفل التجربة");
    expect(host.querySelector<HTMLTextAreaElement>("#reg-notes")?.value).toBe("ملاحظة محفوظة");
    expect(sessionStorage.getItem(REGISTER_DRAFT_KEY)).toContain("طفل التجربة");

    // Simulate a full page reload: unmount and mount a new tree in the same tab.
    act(() => root.unmount());
    root = createRoot(host);
    render();
    expect(host.querySelector<HTMLInputElement>("#reg-name")?.value).toBe("طفل التجربة");
    expect(host.querySelector<HTMLTextAreaElement>("#reg-notes")?.value).toBe("ملاحظة محفوظة");
  });

  it("preselects the course passed from the home page and still allows changing it", () => {
    window.history.replaceState({}, "", "/register?course=web");
    sessionStorage.setItem(
      REGISTER_DRAFT_KEY,
      JSON.stringify({ fullName: "قديم", course: "Python" }),
    );
    render();
    const selectValues = () =>
      Array.from(host.querySelectorAll<HTMLElement>("[data-select-value]")).map(
        node => node.getAttribute("data-select-value"),
      );
    expect(selectValues()).toContain("Web");
    expect(host.querySelector<HTMLInputElement>("#reg-name")?.value).toBe("قديم");

    // The visitor can still change the preselected course before submitting.
    act(() =>
      host
        .querySelector<HTMLButtonElement>('[data-select-item="Python"]')!
        .dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(selectValues()).toContain("Python");
    expect(selectValues()).not.toContain("Web");
    window.history.replaceState({}, "", "/register");
  });

  it("clears the saved draft after a successful submission", async () => {
    render();
    const set = (id: string, value: string) =>
      act(() =>
        setInputValue(
          host.querySelector<HTMLInputElement | HTMLTextAreaElement>(id)!,
          value,
        ),
      );
    const pick = (value: string) =>
      act(() =>
        host
          .querySelector<HTMLButtonElement>(`[data-select-item="${value}"]`)!
          .dispatchEvent(new MouseEvent("click", { bubbles: true })),
      );

    set("#reg-name", "طفل للتسجيل");
    set("#reg-phone", "01012345678");
    set("#reg-age", "10");
    set("#reg-school", "مدرسة");
    set("#reg-address", "العنوان");
    set("#reg-parent-email", "parent@example.com");
    set("#reg-parent-phone", "01112345678");
    set("#reg-notes", "ملاحظة");
    pick("Python");
    pick("male");
    pick("no");
    expect(sessionStorage.getItem(REGISTER_DRAFT_KEY)).toContain("طفل للتسجيل");

    await act(async () => {
      host
        .querySelector("form")!
        .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      await Promise.resolve();
    });

    expect(submit.mutateAsync).toHaveBeenCalledTimes(1);
    expect(sessionStorage.getItem(REGISTER_DRAFT_KEY)).toBeNull();
    expect(host.textContent).toContain("تم استلام الطلب وحفظه بنجاح");
  });
});
