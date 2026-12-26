import "dotenv/config";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { and, eq, inArray } from "drizzle-orm";
import { appRouter } from "./routers";
import {
  findInstructorSessionConflicts,
  getDb,
  getGroupDetailForInstructor,
  getInstructor,
  isStudentInGroup,
  listAssignmentsForStudent,
  listPaymentReminderCandidates,
  listStudents,
} from "./db";
import type { TrpcContext } from "./_core/context";
import {
  assignments,
  groupSessions,
  groups,
  instructors,
  studentCourses,
  studentGroupMemberships,
  students,
  userCredentials,
  users,
} from "../drizzle/schema";

/**
 * Real-database checks for the 2026-12-26 release requirements:
 * many-to-many student groups, same-instructor schedule conflicts and the
 * legacy optional instructor profile columns. Runs only when DATABASE_URL is
 * explicitly provided (e.g. the disposable local/restored test database).
 */
const run = Boolean(process.env.DATABASE_URL);
const suite = run ? describe : describe.skip;

const stamp = `${Date.now()}`.slice(-7);
const suffix = `SG-${stamp}`;

function contextFor(user: {
  id: number;
  openId: string;
  email: string;
  name: string;
  role: "user" | "admin" | "instructor";
} | null): TrpcContext {
  return {
    user: user
      ? {
          ...user,
          loginMethod: "email",
          createdAt: new Date(),
          updatedAt: new Date(),
          lastSignedIn: new Date(),
        }
      : null,
    req: { headers: {}, ip: "127.0.0.1", socket: {} } as unknown as TrpcContext["req"],
    res: { cookie: () => undefined, clearCookie: () => undefined } as unknown as TrpcContext["res"],
  };
}

const adminCaller = () =>
  appRouter.createCaller(
    contextFor({
      id: 999_101,
      openId: "admin-multi-group-test",
      email: "multi-group-admin@example.test",
      name: "Test Admin",
      role: "admin",
    }),
  );

suite("student multi-group memberships and instructor schedule conflicts", () => {
  const dbIds = {
    groupA: 0,
    groupB: 0,
    groupC: 0,
    sessionA: 0,
    sessionOther: 0,
    studentId: 0,
    pausedStudentId: 0,
    assignmentB: 0,
    assignmentA: 0,
    instructorId: 0,
    otherInstructorId: 0,
    instructorUserId: 0,
    otherInstructorUserId: 0,
    legacyInstructorId: 0,
    legacyInstructorUserId: 0,
    legacyInstructorEmail: "",
  };
  let student: {
    id: number;
    name: string;
    accessCode: string;
    groupId: number | null;
    groupIds: number[];
    groups: { id: number; name: string }[];
    courses: string[];
  };
  let pausedStudentAccessCode = "";

  beforeAll(async () => {
    const db = await getDb();
    if (!db) throw new Error("DATABASE_URL is required");
    const caller = adminCaller();

    for (const key of ["groupA", "groupB", "groupC"] as const) {
      const inserted = await db.insert(groups).values({
        name: `${suffix}-${key}`,
      });
      dbIds[key] = Number(inserted[0].insertId);
    }

    const created = await caller.admin.createStudent({
      name: `طالب مجموعات ${stamp}`,
      email: `student-${stamp}@example.test`,
      phone: "01012345678",
      groupIds: [dbIds.groupA, dbIds.groupB, dbIds.groupA],
      courses: ["Python", "Web"],
    });
    const studentRow = await db
      .select()
      .from(students)
      .where(eq(students.accessCode, created.accessCode))
      .limit(1);
    const row = studentRow[0];
    if (!row) throw new Error("student insert failed");
    dbIds.studentId = row.id;
    student = {
      id: row.id,
      name: row.name,
      accessCode: row.accessCode,
      groupId: row.groupId,
      groupIds: [],
      groups: [],
      courses: ["Python", "Web"],
    };
    // Legacy column mirrors the first membership; join rows hold the full set.
    expect(row.groupId).toBe(dbIds.groupA);
    const membershipRows = await db
      .select()
      .from(studentGroupMemberships)
      .where(eq(studentGroupMemberships.studentId, row.id));
    expect(membershipRows.map(item => item.groupId).sort()).toEqual(
      [dbIds.groupA, dbIds.groupB].sort(),
    );

    const pausedCreated = await caller.admin.createStudent({
      name: `طالب موقوف ${stamp}`,
      email: `paused-${stamp}@example.test`,
      phone: "01012345679",
      groupIds: [dbIds.groupB],
      courses: ["Python"],
    });
    pausedStudentAccessCode = pausedCreated.accessCode;
    const pausedRow = await db
      .select()
      .from(students)
      .where(eq(students.accessCode, pausedStudentAccessCode))
      .limit(1);
    dbIds.pausedStudentId = pausedRow[0]!.id;

    // Two instructors + a direct session in group A taught by the first one.
    const insertInstructor = async (label: string, email: string) => {
      const userRow = await db.insert(users).values({
        openId: `email:${email}`,
        email,
        name: label,
        role: "instructor",
      });
      const userId = Number(userRow[0].insertId);
      const instructorRow = await db.insert(instructors).values({
        userId,
        name: label,
        email,
        active: true,
      });
      return { userId, instructorId: Number(instructorRow[0].insertId) };
    };
    const first = await insertInstructor(`مدرّب ${stamp}`, `sg-inst-${stamp}@example.test`);
    const second = await insertInstructor(`مدرّب آخر ${stamp}`, `sg-inst2-${stamp}@example.test`);
    dbIds.instructorId = first.instructorId;
    dbIds.instructorUserId = first.userId;
    dbIds.otherInstructorId = second.instructorId;
    dbIds.otherInstructorUserId = second.userId;

    const sessionRow = await db.insert(groupSessions).values({
      groupId: dbIds.groupA,
      instructorId: dbIds.instructorId,
      dayOfWeek: 6,
      startTime: "17:00",
      endTime: "18:30",
      location: "قاعة قديمة للاختبار",
    });
    dbIds.sessionA = Number(sessionRow[0].insertId);
    const otherSession = await db.insert(groupSessions).values({
      groupId: dbIds.groupB,
      instructorId: dbIds.instructorId,
      dayOfWeek: 1,
      startTime: "17:00",
      endTime: "18:30",
    });
    dbIds.sessionOther = Number(otherSession[0].insertId);
    // A second instructor teaches group B on another day so group detail works.
    await db.insert(groupSessions).values({
      groupId: dbIds.groupB,
      instructorId: dbIds.otherInstructorId,
      dayOfWeek: 3,
      startTime: "17:00",
      endTime: "18:30",
    });

    dbIds.assignmentB = Number(
      (
        await db.insert(assignments).values({
          groupId: dbIds.groupB,
          course: "Python",
          sessionId: dbIds.sessionOther,
          title: `واجب مجموعة B ${stamp}`,
          instructions: "حل الواجب",
          status: "published",
          targetMode: "group",
          maxGrade: 10,
        })
      )[0].insertId,
    );
    dbIds.assignmentA = Number(
      (
        await db.insert(assignments).values({
          groupId: dbIds.groupA,
          course: "Python",
          sessionId: dbIds.sessionA,
          title: `واجب مجموعة A ${stamp}`,
          instructions: "حل الواجب",
          status: "published",
          targetMode: "group",
          maxGrade: 10,
        })
      )[0].insertId,
    );
  });

  afterAll(async () => {
    const db = await getDb();
    if (!db) return;
    try {
      const studentIds = [dbIds.studentId, dbIds.pausedStudentId].filter(Boolean);
      const groupIds = [dbIds.groupA, dbIds.groupB, dbIds.groupC].filter(Boolean);
      if (studentIds.length) {
        await db.delete(assignments).where(inArray(assignments.groupId, groupIds));
        await db.delete(studentGroupMemberships).where(inArray(studentGroupMemberships.studentId, studentIds));
        await db.delete(studentCourses).where(inArray(studentCourses.studentId, studentIds));
        await db.delete(students).where(inArray(students.id, studentIds));
      }
      if (groupIds.length) {
        await db.delete(groupSessions).where(inArray(groupSessions.groupId, groupIds));
        await db.delete(groups).where(inArray(groups.id, groupIds));
      }
      const instructorIds = [dbIds.instructorId, dbIds.otherInstructorId, dbIds.legacyInstructorId].filter(Boolean);
      if (instructorIds.length) {
        await db.delete(instructors).where(inArray(instructors.id, instructorIds));
      }
      const userIds = [dbIds.instructorUserId, dbIds.otherInstructorUserId, dbIds.legacyInstructorUserId].filter(Boolean);
      if (userIds.length) {
        await db.delete(users).where(inArray(users.id, userIds));
      }
      if (dbIds.legacyInstructorEmail) {
        await db.delete(userCredentials).where(eq(userCredentials.email, dbIds.legacyInstructorEmail));
      }
    } catch (error) {
      console.error("[StudentGroupsIntegration cleanup]", error);
    }
  });

  it("creates a student in two groups (deduplicated) and lists every membership", async () => {
    const all = await listStudents();
    const listed = all.find(item => item.id === student.id);
    expect(listed).toBeTruthy();
    expect(listed.groupId).toBe(dbIds.groupA);
    expect(listed.groups.map((group: { id: number }) => group.id).sort()).toEqual(
      [dbIds.groupA, dbIds.groupB].sort(),
    );
    expect(listed.groupIds.sort()).toEqual([dbIds.groupA, dbIds.groupB].sort());
    expect(await isStudentInGroup(student.id, dbIds.groupA)).toBe(true);
    expect(await isStudentInGroup(student.id, dbIds.groupB)).toBe(true);
    expect(await isStudentInGroup(student.id, dbIds.groupC)).toBe(false);
  });

  it("shows the student once in each group they belong to, including older/newer groups", async () => {
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");
    const detailA = await getGroupDetailForInstructor(dbIds.instructorId, dbIds.groupA);
    const detailB = await getGroupDetailForInstructor(dbIds.otherInstructorId, dbIds.groupB);
    expect(detailA?.students.filter(item => item.id === student.id)).toHaveLength(1);
    expect(detailB?.students.filter(item => item.id === student.id)).toHaveLength(1);
    // The active student keeps seeing assignments from every group they joined.
    const visibleBefore = await listAssignmentsForStudent({
      id: student.id,
      groupIds: [dbIds.groupA, dbIds.groupB],
      courses: ["Python", "Web"],
    });
    expect(visibleBefore.map(row => row.assignment.id).sort()).toEqual(
      [dbIds.assignmentA, dbIds.assignmentB].sort(),
    );
    // Paused students are excluded from the group teaching roster ...
    const caller = adminCaller();
    await caller.admin.updateStudent({
      id: dbIds.pausedStudentId,
      name: `طالب موقوف ${stamp}`,
      email: `paused-${stamp}@example.test`,
      phone: "01012345679",
      groupIds: [dbIds.groupB],
      status: "paused",
      courses: ["Python"],
    });
    const detailBAfterPause = await getGroupDetailForInstructor(
      dbIds.otherInstructorId,
      dbIds.groupB,
    );
    expect(detailBAfterPause?.students.some(item => item.id === dbIds.pausedStudentId)).toBe(false);
    // ... and their membership history stays intact.
    const pausedMemberships = await db
      .select()
      .from(studentGroupMemberships)
      .where(eq(studentGroupMemberships.studentId, dbIds.pausedStudentId));
    expect(pausedMemberships).toHaveLength(1);
  });

  it("adds and removes memberships on edit without duplicates and updates visibility", async () => {
    const caller = adminCaller();
    await caller.admin.updateStudent({
      id: student.id,
      name: student.name,
      email: `student-${stamp}@example.test`,
      phone: "01012345678",
      groupIds: [dbIds.groupB, dbIds.groupC, dbIds.groupC],
      status: "active",
      courses: ["Python", "Web"],
    });
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");
    const memberships = await db
      .select()
      .from(studentGroupMemberships)
      .where(eq(studentGroupMemberships.studentId, student.id));
    expect(memberships.map(item => item.groupId).sort()).toEqual(
      [dbIds.groupB, dbIds.groupC].sort(),
    );
    const row = (await db.select().from(students).where(eq(students.id, student.id)).limit(1))[0]!;
    expect(row.groupId).toBe(dbIds.groupB);
    expect(await isStudentInGroup(student.id, dbIds.groupA)).toBe(false);
    expect(await isStudentInGroup(student.id, dbIds.groupB)).toBe(true);
    expect(await isStudentInGroup(student.id, dbIds.groupC)).toBe(true);

    // Group A's assignment no longer applies; group B's still does.
    const visible = await listAssignmentsForStudent({
      id: student.id,
      groupId: row.groupId,
      groupIds: [dbIds.groupB, dbIds.groupC],
      courses: ["Python", "Web"],
    });
    expect(visible.map(item => item.assignment.id)).toEqual([dbIds.assignmentB]);

    // Editing a lesson/assignment for group B still works for the student.
    const detailB = await getGroupDetailForInstructor(dbIds.otherInstructorId, dbIds.groupB);
    expect(detailB?.students.some(item => item.id === student.id && item.courses.includes("Python"))).toBe(true);
  });

  it("keeps historical memberships when a student is archived and excludes them from payment reminders", async () => {
    const caller = adminCaller();
    const before = (await listPaymentReminderCandidates()).length;
    await caller.admin.updateStudent({
      id: dbIds.pausedStudentId,
      name: `طالب موقوف ${stamp}`,
      email: `paused-${stamp}@example.test`,
      phone: "01012345679",
      groupIds: [dbIds.groupB],
      status: "active",
      courses: ["Python"],
      nextPaymentDate: "2099-01-01",
    });
    await caller.admin.deleteStudent({ id: dbIds.pausedStudentId });
    const candidates = await listPaymentReminderCandidates();
    expect(candidates.some(item => item.id === dbIds.pausedStudentId)).toBe(false);
    expect(candidates.length).toBeLessThanOrEqual(before + 1);
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");
    const archivedMemberships = await db
      .select()
      .from(studentGroupMemberships)
      .where(eq(studentGroupMemberships.studentId, dbIds.pausedStudentId));
    expect(archivedMemberships).toHaveLength(1);
    await caller.admin.restoreStudent({ id: dbIds.pausedStudentId });
  });

  it("flags only same-instructor overlaps in another group and ignores adjacent/other-instructor slots", async () => {
    const base = {
      instructorId: dbIds.instructorId,
      groupId: dbIds.groupB,
      dayOfWeek: 6,
      startTime: "18:00",
      endTime: "19:00",
    };
    const overlap = await findInstructorSessionConflicts(base);
    expect(overlap).toEqual([
      expect.objectContaining({
        instructorName: `مدرّب ${stamp}`,
        groupName: `${suffix}-groupA`,
        dayOfWeek: 6,
        startTime: "17:00",
        endTime: "18:30",
      }),
    ]);
    // Touching endpoints are not a conflict.
    expect(
      await findInstructorSessionConflicts({ ...base, startTime: "18:30", endTime: "19:30" }),
    ).toEqual([]);
    // Same group excluded (never conflicts with itself).
    expect(await findInstructorSessionConflicts({ ...base, groupId: dbIds.groupA })).toEqual([]);
    // Different instructor at the same time is allowed without warning.
    expect(
      await findInstructorSessionConflicts({ ...base, instructorId: dbIds.otherInstructorId }),
    ).toEqual([]);
    // Unassigned sessions never conflict.
    expect(await findInstructorSessionConflicts({ ...base, instructorId: null })).toEqual([]);
  });

  it("never lets an admin create an unconfirmed same-instructor overlap, and allows confirming", async () => {
    const caller = adminCaller();
    const payload = {
      groupId: dbIds.groupB,
      instructorId: dbIds.instructorId,
      dayOfWeek: 6,
      startTime: "18:00",
      endTime: "19:00",
    };
    const blocked = await caller.admin.createGroupSession(payload);
    expect(blocked).toMatchObject({
      success: false,
      conflicts: [
        expect.objectContaining({
          instructorName: `مدرّب ${stamp}`,
          groupName: `${suffix}-groupA`,
        }),
      ],
    });
    const confirmed = await caller.admin.createGroupSession({ ...payload, confirmConflict: true });
    expect(confirmed).toMatchObject({ success: true });
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");
    const createdId = "id" in confirmed ? confirmed.id : 0;
    // Moving the confirmed slot to touch the other slot's 18:30 endpoint does
    // not conflict, so no confirmation is needed.
    await expect(
      caller.admin.updateGroupSession({
        id: createdId,
        groupId: dbIds.groupB,
        instructorId: dbIds.instructorId,
        dayOfWeek: 6,
        startTime: "18:30",
        endTime: "19:30",
      }),
    ).resolves.toEqual({ success: true });
    // Updating a session never conflicts with its own group/session.
    const original = await db.select().from(groupSessions).where(eq(groupSessions.id, dbIds.sessionA)).limit(1);
    await expect(
      caller.admin.updateGroupSession({
        id: dbIds.sessionA,
        groupId: dbIds.groupA,
        instructorId: dbIds.instructorId,
        dayOfWeek: 6,
        startTime: "17:00",
        endTime: "18:30",
      }),
    ).resolves.toEqual({ success: true });
    // Updating without the legacy room field preserves the stored room value.
    const after = await db.select().from(groupSessions).where(eq(groupSessions.id, dbIds.sessionA)).limit(1);
    expect(after[0]!.location).toBe(original[0]!.location);
    expect(after[0]!.location).toBe("قاعة قديمة للاختبار");
    await caller.admin.deleteGroupSession({ id: createdId });
  });

  it("hides legacy instructor phone/title without requiring them and preserves stored values", async () => {
    const caller = adminCaller();
    const email = `sg-legacy-${stamp}@example.test`;
    dbIds.legacyInstructorEmail = email;
    const created = await caller.admin.createInstructor({
      name: `مدرب قديم ${stamp}`,
      email,
      password: "LegacyPass!123",
    });
    expect(created).toMatchObject({ success: true });
    dbIds.legacyInstructorId = created.id;
    const profile = await getInstructor(created.id);
    dbIds.legacyInstructorUserId = profile!.userId;
    expect(profile?.phone).toBeNull();
    expect(profile?.title).toBeNull();

    const db = await getDb();
    if (!db) throw new Error("Database unavailable");
    await db
      .update(instructors)
      .set({ phone: "01000000000", title: "Mathematica" })
      .where(eq(instructors.id, created.id));
    await caller.admin.updateInstructor({
      id: created.id,
      name: `مدرب قديم محدّث ${stamp}`,
      email,
      password: "",
      active: true,
    });
    const updated = await getInstructor(created.id);
    expect(updated?.name).toBe(`مدرب قديم محدّث ${stamp}`);
    expect(updated?.phone).toBe("01000000000");
    expect(updated?.title).toBe("Mathematica");
  });
});
