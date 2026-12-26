// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

(
  globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock("@/lib/trpc", () => ({
  LIVE_REFETCH_INTERVAL: 30_000,
  trpc: {
    useUtils: () => ({}),
    admin: {},
  },
}));

import { SessionDialog } from "./ScheduleCalendar";

describe("SessionDialog (add/edit group form)", () => {
  let host: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    host = document.createElement("div");
    document.body.appendChild(host);
    root = createRoot(host);
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    host.remove();
  });

  it("does not render the hall/room field for a new group", async () => {
    await act(async () => {
      root.render(
        <SessionDialog
          state={{
            sessionId: null,
            occurrence: null,
            form: {
              groupName: "",
              instructorId: "",
              dayOfWeek: 6,
              startTime: "17:00",
              endTime: "18:30",
              notes: "",
              whatsappUrl: "",
            },
            scope: "series",
          }}
          groups={[]}
          fullGroups={[]}
          instructors={[]}
          busy={false}
          onChange={() => undefined}
          onClose={() => undefined}
          onSave={() => undefined}
        />,
      );
    });
    expect(document.body.textContent).toContain("حصة جديدة");
    expect(document.body.querySelector("#session-location")).toBeNull();
    expect(document.body.textContent).not.toContain("القاعة");
    expect(document.body.textContent).not.toContain("قاعة");
    // The remaining group/schedule controls stay available.
    expect(document.body.querySelector("#session-group")).not.toBeNull();
    expect(document.body.querySelector("#session-instructor")).not.toBeNull();
    expect(document.body.querySelector("#session-start")).not.toBeNull();
    expect(document.body.querySelector("#session-end")).not.toBeNull();
  });

  it("does not render the hall/room field when editing an existing group", async () => {
    await act(async () => {
      root.render(
        <SessionDialog
          state={{
            sessionId: null,
            occurrence: null,
            form: {
              groupName: "Python A",
              instructorId: "",
              dayOfWeek: 1,
              startTime: "18:00",
              endTime: "19:00",
              notes: "ملاحظة",
              whatsappUrl: "",
            },
            scope: "series",
          }}
          groups={[{ id: 1, name: "Python A" }]}
          fullGroups={[
            {
              id: 1,
              name: "Python A",
              level: null,
              scheduleDays: null,
              scheduleTime: null,
              whatsappUrl: null,
            },
          ]}
          instructors={[]}
          busy={false}
          onChange={() => undefined}
          onClose={() => undefined}
          onSave={() => undefined}
        />,
      );
    });
    expect(document.body.querySelector("#session-location")).toBeNull();
    expect(document.body.textContent).not.toContain("القاعة");
    expect(document.body.querySelector<HTMLInputElement>("#session-group")?.value).toBe(
      "Python A",
    );
  });
});
