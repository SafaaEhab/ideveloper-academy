import "dotenv/config";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq, inArray } from "drizzle-orm";
import { appRouter } from "./routers";
import {
  getDb,
  getGroupDetailForInstructor,
  getStudentByCode,
  getStudentById,
} from "./db";
import type { TrpcContext } from "./_core/context";
import {
  groupSessions,
  groups,
  instructors,
  studentCourses,
  studentGroupMemberships,
  students,
} from "../drizzle/schema";
import { addDaysToDateKey, dateKeyInTimeZone } from "../shared/time";

const run = Boolean(process.env.DATABASE_URL);
const suite = run ? describe : describe.skip;

function adminContext(): TrpcContext {
  return {
    user: {
      id: 999_001,
      openId: "payment-reminder-test-admin",
      name: "Admin",
      email: "payment-reminder-test-admin@example.test",
      loginMethod: "test",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    } as TrpcContext["user"],
    req: { headers: {}, ip: "127.0.0.1", socket: {} } as unknown as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

suite("Admin payment reminders integration", () => {
  const suffix = `${Date.now()}`.slice(-7);
  const today = dateKeyInTimeZone(new Date());
  const createdStudentIds: number[] = [];
  const createdGroupIds: number[] = [];
  const createdInstructorIds: number[] = [];
  let groupId = 0;
  let instructorId = 0;

  async function student(
    name: string,
    over: {
      accessCode: string;
      status?: "active" | "paused";
      archivedAt?: Date | null;
      nextPaymentDate?: string | null;
      nextPaymentAmountMinor?: number | null;
      nextPaymentNote?: string | null;
    },
  ): Promise<number> {
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");
    const result = await db.insert(students).values({
      name,
      phone: `010${suffix}`,
      accessCode: over.accessCode,
      groupId,
      status: over.status ?? "active",
      archivedAt: over.archivedAt ?? null,
      nextPaymentDate: over.nextPaymentDate ?? null,
      nextPaymentAmountMinor: over.nextPaymentAmountMinor ?? null,
      nextPaymentNote: over.nextPaymentNote ?? null,
    });
    const id = Number(result[0].insertId);
    createdStudentIds.push(id);
    await db.insert(studentCourses).values({ studentId: id, course: "Python" });
    await db
      .insert(studentGroupMemberships)
      .values({ studentId: id, groupId });
    return id;
  }

  beforeAll(async () => {
    const db = await getDb();
    if (!db) throw new Error("DATABASE_URL is required");
    const groupResult = await db.insert(groups).values({
      name: `Payment reminder test ${suffix}`,
    });
    groupId = Number(groupResult[0].insertId);
    createdGroupIds.push(groupId);

    const instructorResult = await db.insert(instructors).values({
      userId: 999_002,
      name: "Payment Reminder Instructor",
      email: `payment-reminder-instructor-${suffix}@example.test`,
      active: true,
    });
    instructorId = Number(instructorResult[0].insertId);
    createdInstructorIds.push(instructorId);
    await db.insert(groupSessions).values({
      groupId,
      instructorId,
      dayOfWeek: 6,
      startTime: "17:00",
      endTime: "18:30",
    });
  });

  afterAll(async () => {
    const db = await getDb();
    if (!db) return;
    try {
      if (createdStudentIds.length > 0) {
        await db
          .delete(studentGroupMemberships)
          .where(inArray(studentGroupMemberships.studentId, createdStudentIds));
        await db
          .delete(studentCourses)
          .where(inArray(studentCourses.studentId, createdStudentIds));
        await db.delete(students).where(inArray(students.id, createdStudentIds));
      }
      if (createdGroupIds.length > 0) {
        await db.delete(groupSessions).where(inArray(groupSessions.groupId, createdGroupIds));
        await db.delete(groups).where(inArray(groups.id, createdGroupIds));
      }
      if (createdInstructorIds.length > 0) {
        await db.delete(instructors).where(inArray(instructors.id, createdInstructorIds));
      }
    } catch (error) {
      console.error("[PaymentReminderTest cleanup]", error);
    }
  });

  it("buckets, sorts, filters, resolves, and hides alerts from students/instructors", async () => {
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");

    const soonId = await student("طالب بعد يومين", {
      accessCode: `PR-${suffix}-1`,
      nextPaymentDate: addDaysToDateKey(today, 2),
      nextPaymentAmountMinor: 50_000,
      nextPaymentNote: "قرب الدفع",
    });
    const todayId = await student("طالب اليوم", {
      accessCode: `PR-${suffix}-2`,
      nextPaymentDate: today,
      nextPaymentAmountMinor: 75_000,
    });
    const oldestId = await student("متأخر قديم", {
      accessCode: `PR-${suffix}-3`,
      nextPaymentDate: addDaysToDateKey(today, -6),
    });
    const recentId = await student("متأخر حديث", {
      accessCode: `PR-${suffix}-4`,
      nextPaymentDate: addDaysToDateKey(today, -1),
    });
    const pausedId = await student("طالب موقوف", {
      accessCode: `PR-${suffix}-5`,
      status: "paused",
      nextPaymentDate: today,
    });
    const archivedId = await student("طالب مؤرشف", {
      accessCode: `PR-${suffix}-6`,
      archivedAt: new Date(),
      nextPaymentDate: today,
    });
    const noDateId = await student("بدون تاريخ", {
      accessCode: `PR-${suffix}-7`,
      nextPaymentDate: null,
    });
    const farId = await student("بعيد الموعد", {
      accessCode: `PR-${suffix}-8`,
      nextPaymentDate: addDaysToDateKey(today, 10),
    });

    const caller = appRouter.createCaller(adminContext());
    const alerts = await caller.admin.paymentReminders();
    expect(alerts.todayKey).toBe(today);
    // Other real/test students in the shared database may also have reminders;
    // assertions below are scoped to the rows created by this test.
    const ourSoon = alerts.soon.filter(item => item.studentId === soonId);
    expect(ourSoon).toHaveLength(1);
    expect(ourSoon[0]).toMatchObject({
      label: "قرب",
      dueDate: addDaysToDateKey(today, 2),
      amountMinor: 50_000,
      note: "قرب الدفع",
      groupName: `Payment reminder test ${suffix}`,
      courses: ["Python"],
    });
    const ourToday = alerts.dueToday.filter(item => item.studentId === todayId);
    expect(ourToday).toHaveLength(1);
    expect(ourToday[0].label).toBe("اليوم");
    // Oldest overdue first, and paused/archived/no-date/far-future are absent.
    const ourOverdue = alerts.overdue
      .filter(item => item.studentId === oldestId || item.studentId === recentId)
      .map(item => item.studentId);
    expect(ourOverdue).toEqual([oldestId, recentId]);
    const allIds = [
      ...alerts.overdue,
      ...alerts.dueToday,
      ...alerts.soon,
    ].map(item => item.studentId);
    for (const excluded of [pausedId, archivedId, noDateId, farId]) {
      expect(allIds).not.toContain(excluded);
    }
    for (const included of [soonId, todayId, oldestId, recentId]) {
      expect(allIds).toContain(included);
    }

    // Archiving through the admin mutation hides the student from reminders;
    // restoring brings the active student back while the due date is eligible.
    await expect(caller.admin.deleteStudent({ id: recentId })).resolves.toEqual({ success: true });
    const afterArchive = await caller.admin.paymentReminders();
    expect(
      [...afterArchive.overdue, ...afterArchive.dueToday, ...afterArchive.soon].some(
        item => item.studentId === recentId,
      ),
    ).toBe(false);
    await expect(caller.admin.restoreStudent({ id: recentId })).resolves.toEqual({ success: true });
    const afterRestore = await caller.admin.paymentReminders();
    expect(afterRestore.overdue.some(item => item.studentId === recentId)).toBe(true);

    // «تم الدفع» moves the reminder forward and keeps amount/note.
    const moved = addDaysToDateKey(today, 30);
    await expect(
      caller.admin.resolvePaymentReminder({
        studentId: soonId,
        nextPaymentDate: moved,
      }),
    ).resolves.toEqual({ success: true, cancelled: false });
    const afterMove = await caller.admin.paymentReminders();
    expect(afterMove.soon.some(item => item.studentId === soonId)).toBe(false);
    const movedRow = (
      await db.select().from(students).where(eq(students.id, soonId)).limit(1)
    )[0];
    expect(movedRow).toMatchObject({
      nextPaymentDate: moved,
      nextPaymentAmountMinor: 50_000,
      nextPaymentNote: "قرب الدفع",
    });

    // «إلغاء التذكير» clears date + optional fields so the alert disappears.
    await expect(
      caller.admin.resolvePaymentReminder({ studentId: todayId, nextPaymentDate: null }),
    ).resolves.toEqual({ success: true, cancelled: true });
    const afterCancel = await caller.admin.paymentReminders();
    expect(afterCancel.dueToday.some(item => item.studentId === todayId)).toBe(false);
    const cancelledRow = (
      await db.select().from(students).where(eq(students.id, todayId)).limit(1)
    )[0];
    expect(cancelledRow).toMatchObject({
      nextPaymentDate: null,
      nextPaymentAmountMinor: null,
      nextPaymentNote: null,
    });

    // Student portal lookups never expose the admin reminder fields.
    for (const row of [
      await getStudentByCode(`PR-${suffix}-1`),
      await getStudentById(soonId),
    ]) {
      expect(row).not.toBeNull();
      expect(row).not.toHaveProperty("nextPaymentDate");
      expect(row).not.toHaveProperty("nextPaymentAmountMinor");
      expect(row).not.toHaveProperty("nextPaymentNote");
    }
    // Instructor group detail likewise only returns the teaching fields.
    const detail = await getGroupDetailForInstructor(instructorId, groupId);
    expect(detail).not.toBeNull();
    const studentView = detail!.students.find(item => item.id === oldestId);
    expect(studentView).toBeDefined();
    expect(studentView).not.toHaveProperty("nextPaymentDate");
    expect(studentView).not.toHaveProperty("nextPaymentAmountMinor");
    expect(studentView).not.toHaveProperty("nextPaymentNote");
  }, 30_000);

  it("creates, edits, preserves, and cancels reminder fields on the student profile API", async () => {
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");
    const caller = appRouter.createCaller(adminContext());
    const due = addDaysToDateKey(today, 2);
    const created = await caller.admin.createStudent({
      name: `طالب ملف ${suffix}`,
      email: "",
      phone: "01012345678",
      groupId,
      courses: ["Python"],
      nextPaymentDate: due,
      nextPaymentAmountMinor: 42_500,
      nextPaymentNote: "اشتراك شهري",
    });
    expect(created.success).toBe(true);
    const row = (
      await db
        .select()
        .from(students)
        .where(eq(students.accessCode, created.accessCode))
        .limit(1)
    )[0];
    expect(row).toBeDefined();
    const id = row.id;
    createdStudentIds.push(id);
    expect(row).toMatchObject({
      nextPaymentDate: due,
      nextPaymentAmountMinor: 42_500,
      nextPaymentNote: "اشتراك شهري",
    });

    await caller.admin.updateStudent({
      id,
      name: row.name,
      email: "",
      phone: "01012345678",
      groupId,
      status: "active",
      courses: ["Python"],
      nextPaymentDate: addDaysToDateKey(today, 5),
      nextPaymentAmountMinor: 55_000,
      nextPaymentNote: "معدل",
    });
    let updated = (
      await db.select().from(students).where(eq(students.id, id)).limit(1)
    )[0];
    expect(updated).toMatchObject({
      nextPaymentDate: addDaysToDateKey(today, 5),
      nextPaymentAmountMinor: 55_000,
      nextPaymentNote: "معدل",
    });

    // Editing other student fields without reminder inputs must keep the reminder.
    await caller.admin.updateStudent({
      id,
      name: `${row.name} محدث`,
      email: "",
      phone: "01012345678",
      groupId,
      status: "active",
      courses: ["Python"],
    });
    updated = (
      await db.select().from(students).where(eq(students.id, id)).limit(1)
    )[0];
    expect(updated).toMatchObject({
      name: `${row.name} محدث`,
      nextPaymentDate: addDaysToDateKey(today, 5),
      nextPaymentAmountMinor: 55_000,
      nextPaymentNote: "معدل",
    });

    // Clearing the date cancels the reminder and its optional fields.
    await caller.admin.updateStudent({
      id,
      name: updated.name,
      email: "",
      phone: "01012345678",
      groupId,
      status: "active",
      courses: ["Python"],
      nextPaymentDate: null,
      nextPaymentAmountMinor: 55_000,
      nextPaymentNote: "لن تبقى",
    });
    updated = (
      await db.select().from(students).where(eq(students.id, id)).limit(1)
    )[0];
    expect(updated).toMatchObject({
      nextPaymentDate: null,
      nextPaymentAmountMinor: null,
      nextPaymentNote: null,
    });
  }, 30_000);
});
