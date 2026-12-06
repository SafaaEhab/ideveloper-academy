import { beforeEach, describe, expect, it, vi } from "vitest";

const dbMocks = vi.hoisted(() => ({
  getWaitingListRequest: vi.fn(),
  deleteWaitingListRequest: vi.fn(async () => undefined),
}));

const auditMocks = vi.hoisted(() => ({
  tryWriteAudit: vi.fn(async () => undefined),
}));

vi.mock("./db", () => dbMocks);
vi.mock("./audit", () => auditMocks);

import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function adminContext(): TrpcContext {
  return {
    user: {
      id: 7,
      openId: "email:owner@example.test",
      email: "owner@example.test",
      name: "Owner",
      loginMethod: "email",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { ip: "127.0.0.1" } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

const entry = {
  id: 42,
  course: "Robotics" as const,
  name: "QA TEST Waitlist",
  phone: "01000000097",
  email: "qa-waitlist@example.com",
  note: "QA TEST - ignore",
  status: "contacted" as const,
  createdAt: new Date(),
  updatedAt: new Date(),
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("waiting-list deletion guard", () => {
  it("requires a matching name before deleting", async () => {
    dbMocks.getWaitingListRequest.mockResolvedValue(entry);
    const caller = appRouter.createCaller(adminContext());

    await expect(
      caller.admin.deleteWaitingList({ id: 42, confirmName: "someone else" }),
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });

    expect(dbMocks.deleteWaitingListRequest).not.toHaveBeenCalled();
    expect(auditMocks.tryWriteAudit).not.toHaveBeenCalled();
  });

  it("refuses to delete an enrolled request", async () => {
    dbMocks.getWaitingListRequest.mockResolvedValue({ ...entry, status: "enrolled" });
    const caller = appRouter.createCaller(adminContext());

    await expect(
      caller.admin.deleteWaitingList({ id: 42, confirmName: entry.name }),
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });

    expect(dbMocks.deleteWaitingListRequest).not.toHaveBeenCalled();
  });

  it("returns NOT_FOUND for a stale row id", async () => {
    dbMocks.getWaitingListRequest.mockResolvedValue(undefined);
    const caller = appRouter.createCaller(adminContext());

    await expect(
      caller.admin.deleteWaitingList({ id: 999, confirmName: entry.name }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("deletes only after the exact name is repeated and writes an audit entry", async () => {
    dbMocks.getWaitingListRequest.mockResolvedValue(entry);
    const caller = appRouter.createCaller(adminContext());

    await expect(
      caller.admin.deleteWaitingList({ id: 42, confirmName: entry.name }),
    ).resolves.toEqual({ success: true });

    expect(dbMocks.deleteWaitingListRequest).toHaveBeenCalledWith(42);
    expect(auditMocks.tryWriteAudit).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "waitlist.deleted",
        entityType: "course_waiting_list",
        entityId: 42,
      }),
    );
  });
});
