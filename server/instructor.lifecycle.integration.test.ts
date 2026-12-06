import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { groupSessions, groups, instructors, users } from "../drizzle/schema";
import {
  createInstructorAccount,
  deleteInstructorById,
  getCredentialByEmail,
  getDb,
  getInstructorByEmail,
  getUserByOpenId,
  openIdForEmail,
} from "./db";
import { verifyPassword } from "./_core/password";

/**
 * Full instructor lifecycle against a disposable MySQL test database.
 *
 * Run only with a database you are willing to write to and throw away:
 *   TEST_DATABASE_URL=mysql://root:test@127.0.0.1:3307/idev_test npx vitest run \
 *     server/instructor.lifecycle.integration.test.ts
 *
 * It never reads DATABASE_URL, so a normal `npm test` cannot accidentally point
 * this suite at production.
 */

const run = Boolean(process.env.TEST_DATABASE_URL);
const suite = run ? describe : describe.skip;
const originalDatabaseUrl = process.env.DATABASE_URL;
const stamp = Date.now();
const email = `instructor-lifecycle-${stamp}@example.test`;
const oldPassword = "OldPass!123";
const newPassword = "NewPass!456";

let oldInstructorId = 0;
let oldUserId = 0;
let newInstructorId = 0;
let groupId = 0;
let sessionId = 0;

beforeAll(() => {
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
});

afterAll(async () => {
  const db = await getDb();
  if (db) {
    if (sessionId) await db.delete(groupSessions).where(eq(groupSessions.id, sessionId));
    if (groupId) await db.delete(groups).where(eq(groups.id, groupId));
    if (newInstructorId) {
      await deleteInstructorById(newInstructorId).catch(() => undefined);
    }
    if (oldInstructorId) {
      await deleteInstructorById(oldInstructorId).catch(() => undefined);
    }
    await db.delete(users).where(eq(users.email, email));
  }
  if (originalDatabaseUrl === undefined) delete process.env.DATABASE_URL;
  else process.env.DATABASE_URL = originalDatabaseUrl;
});

suite("instructor lifecycle integration", () => {
  it("revokes the old login, invalidates its session identity, and allows re-creation", async () => {
    const db = await getDb();
    expect(db).toBeTruthy();
    if (!db) return;

    oldInstructorId = await createInstructorAccount({
      name: "Lifecycle Test Instructor",
      email,
      password: oldPassword,
      phone: "01000000001",
      title: "QA",
    });
    const oldInstructor = await getInstructorByEmail(email);
    expect(oldInstructor?.id).toBe(oldInstructorId);
    oldUserId = oldInstructor!.userId;

    const oldCredential = await getCredentialByEmail(email);
    expect(oldCredential).toBeTruthy();
    expect(verifyPassword(oldPassword, oldCredential!.passwordHash, oldCredential!.salt)).toBe(true);

    const groupInsert = await db.insert(groups).values({ name: `Lifecycle Group ${stamp}` });
    groupId = Number(groupInsert[0].insertId);
    const sessionInsert = await db.insert(groupSessions).values({
      groupId,
      dayOfWeek: 0,
      startTime: "10:00",
      endTime: "11:00",
      instructorId: oldInstructorId,
    });
    sessionId = Number(sessionInsert[0].insertId);

    await deleteInstructorById(oldInstructorId);

    expect(await getCredentialByEmail(email)).toBeUndefined();
    expect(await getInstructorByEmail(email)).toBeUndefined();
    expect(await getUserByOpenId(openIdForEmail(email))).toBeUndefined();

    const retired = await db.select().from(users).where(eq(users.id, oldUserId)).limit(1);
    expect(retired[0]?.role).toBe("user");
    expect(retired[0]?.openId).toMatch(/^retired:/);
    expect(retired[0]?.openId).not.toBe(openIdForEmail(email));

    const freedSession = await db
      .select()
      .from(groupSessions)
      .where(eq(groupSessions.id, sessionId))
      .limit(1);
    expect(freedSession[0]?.instructorId).toBeNull();

    newInstructorId = await createInstructorAccount({
      name: "Lifecycle Test Instructor Re-created",
      email,
      password: newPassword,
      phone: "01000000002",
      title: "QA",
    });
    expect(newInstructorId).not.toBe(oldInstructorId);

    const newCredential = await getCredentialByEmail(email);
    expect(newCredential).toBeTruthy();
    expect(verifyPassword(newPassword, newCredential!.passwordHash, newCredential!.salt)).toBe(true);
    expect(verifyPassword(oldPassword, newCredential!.passwordHash, newCredential!.salt)).toBe(false);

    const recreated = await getInstructorByEmail(email);
    expect(recreated?.id).toBe(newInstructorId);
    expect(recreated?.userId).not.toBe(oldUserId);

    const oldProfile = await db.select().from(instructors).where(eq(instructors.id, oldInstructorId)).limit(1);
    expect(oldProfile).toHaveLength(0);
  });
});
