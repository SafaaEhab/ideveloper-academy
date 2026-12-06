import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { getTableName } from "drizzle-orm";

/**
 * Regression cover for the deleted-instructor login leak.
 *
 * The old delete path removed the profile and demoted the users row, but left
 * `user_credentials` and the stable `openId` untouched. The password therefore
 * still minted a session, and the address could not be reused. This test pins
 * the four writes that close both holes.
 */

type Operation = {
  op: "delete" | "update";
  table: string;
  values?: Record<string, unknown>;
};

const operations: Operation[] = [];

const instructorRow = {
  id: 9,
  userId: 77,
  name: "Ms Salma",
  email: "teacher@academy.test",
  phone: null,
  title: "Python",
  active: true,
  createdAt: new Date("2026-11-01T10:00:00.000Z"),
  updatedAt: new Date("2026-11-01T10:00:00.000Z"),
};

const tx = {
  delete: (table: unknown) => ({
    where: async () => {
      operations.push({ op: "delete", table: getTableName(table as any) });
    },
  }),
  update: (table: unknown) => ({
    set: (values: Record<string, unknown>) => ({
      where: async () => {
        operations.push({ op: "update", table: getTableName(table as any), values });
      },
    }),
  }),
};

const fakeDb = {
  select: () => ({
    from: () => ({
      where: () => ({
        limit: async () => [instructorRow],
      }),
    }),
  }),
  transaction: async (callback: (executor: typeof tx) => Promise<void>) => callback(tx),
};

vi.mock("drizzle-orm/mysql2", () => ({ drizzle: () => fakeDb }));

import { deleteInstructorById, openIdForEmail, retiredOpenId } from "./db";

const ORIGINAL_DATABASE_URL = process.env.DATABASE_URL;

beforeAll(() => {
  process.env.DATABASE_URL = "mysql://user:pass@localhost:3306/test";
});

afterAll(() => {
  if (ORIGINAL_DATABASE_URL === undefined) delete process.env.DATABASE_URL;
  else process.env.DATABASE_URL = ORIGINAL_DATABASE_URL;
});

describe("instructor deletion revokes the login", () => {
  it("rotates the session identity, removes the password, and keeps the user row", async () => {
    operations.length = 0;
    await expect(deleteInstructorById(9)).resolves.toEqual({ success: true });

    const credential = operations.find(op => op.table === "user_credentials");
    expect(credential).toEqual({ op: "delete", table: "user_credentials" });

    const usersUpdate = operations.find(op => op.table === "users");
    expect(usersUpdate?.op).toBe("update");
    expect(usersUpdate?.values?.role).toBe("user");
    expect(String(usersUpdate?.values?.openId)).toMatch(/^retired:77:/);
    expect(usersUpdate?.values?.openId).not.toBe(openIdForEmail(instructorRow.email));

    expect(operations).toContainEqual({
      op: "update",
      table: "academy_group_sessions",
      values: { instructorId: null },
    });
    expect(operations).toContainEqual({ op: "delete", table: "academy_instructors" });
  });

  it("keeps retired openIds unique, short, and outside the sign-in namespace", () => {
    const first = retiredOpenId(77);
    const second = retiredOpenId(77);
    expect(first).not.toBe(second);
    expect(first.startsWith("retired:77:")).toBe(true);
    expect(first.length).toBeLessThanOrEqual(64);
    expect(second.length).toBeLessThanOrEqual(64);
  });
});
