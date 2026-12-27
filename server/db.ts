import { and, asc, desc, eq, gt, gte, inArray, isNotNull, isNull, lt, lte, ne, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { createHash, randomUUID } from "node:crypto";
import { InsertUser, users, groups, groupSessions, sessionExceptions, students, studentCourses, studentGroupMemberships, achievements, announcements, userCredentials, adminInvites, accessRequests, instructors, studentEvaluations, CourseName, type AttendanceState, type HomeworkState, type Instructor, curriculumCurricula, curriculumLessons, studentProgress, type CurriculumCurriculum, type CurriculumLesson, type StudentProgress, courseOfferings, registrationRequests, quizAttempts, assignments, assignmentSubmissions, assignmentFiles, assignmentAttachments, type CourseOffering, type CourseOfferingStatus, type RegistrationRequest, type RegistrationStatus, type Assignment, type AssignmentSubmission, type AssignmentAttachment } from "../drizzle/schema";
export type { AttendanceState, HomeworkState, Instructor, CurriculumCurriculum, CurriculumLesson, StudentProgress, CourseOffering, CourseOfferingStatus, RegistrationRequest, RegistrationStatus, Assignment, AssignmentSubmission, AssignmentAttachment } from "../drizzle/schema";
import { ENV } from "./_core/env";
import { readAnnouncement, type ParsedAnnouncement } from "./announcement";
import { hashPassword } from "./_core/password";
import { customAlphabet } from "nanoid";
import { COURSE_NAMES, DEFAULT_COURSE_STATUS } from "../shared/courseAvailability";

let _db: ReturnType<typeof drizzle> | null = null;
const createCode = customAlphabet("ABCDEFGHJKLMNPQRSTUVWXYZ23456789", 8);

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try { _db = drizzle(process.env.DATABASE_URL); } catch (error) { console.warn("[Database] Failed to connect:", error); }
  }
  return _db;
}

/**
 * The executor a Drizzle transaction callback receives. Lead conversion uses it
 * so the student row, enrolment, lead update and activity entry commit together.
 */
export type DbTransaction = Parameters<
  Parameters<NonNullable<Awaited<ReturnType<typeof getDb>>>["transaction"]>[0]
>[0];

/** Deduplicates positive integer group ids while keeping the caller's order. */
export function normalizeGroupIds(
  groupIds: ReadonlyArray<number | null | undefined> | null | undefined,
): number[] {
  const seen = new Set<number>();
  const result: number[] = [];
  for (const value of groupIds ?? []) {
    if (typeof value !== "number" || !Number.isInteger(value) || value <= 0) continue;
    if (seen.has(value)) continue;
    seen.add(value);
    result.push(value);
  }
  return result;
}

export type StudentGroupSummary = {
  id: number;
  name: string;
  level: string | null;
};

/**
 * All groups for the given students, read from the join table. Rows that only
 * still carry the legacy `students.groupId` (pre-migration / raw inserts) are
 * included as a fallback so no membership can disappear mid-rollout.
 */
export async function getStudentGroupMap(
  studentIds: number[],
): Promise<Map<number, StudentGroupSummary[]>> {
  const map = new Map<number, StudentGroupSummary[]>();
  const ids = normalizeGroupIds(studentIds);
  if (ids.length === 0) return map;
  const db = await getDb();
  if (!db) return map;

  const membershipRows = await db
    .select({
      studentId: studentGroupMemberships.studentId,
      group: { id: groups.id, name: groups.name, level: groups.level },
    })
    .from(studentGroupMemberships)
    .innerJoin(groups, eq(studentGroupMemberships.groupId, groups.id))
    .where(inArray(studentGroupMemberships.studentId, ids))
    .orderBy(asc(groups.name), asc(groups.id));
  for (const row of membershipRows) {
    const list = map.get(row.studentId) ?? [];
    if (!list.some(group => group.id === row.group.id)) list.push(row.group);
    map.set(row.studentId, list);
  }

  const missing = ids.filter(id => !map.has(id));
  if (missing.length > 0) {
    const legacyRows = await db
      .select({
        studentId: students.id,
        group: { id: groups.id, name: groups.name, level: groups.level },
      })
      .from(students)
      .innerJoin(groups, eq(students.groupId, groups.id))
      .where(inArray(students.id, missing));
    for (const row of legacyRows) {
      const list = map.get(row.studentId) ?? [];
      if (!list.some(group => group.id === row.group.id)) list.push(row.group);
      map.set(row.studentId, list);
    }
  }
  return map;
}

/** Replaces a student's group memberships inside an existing transaction. */
export async function replaceStudentGroups(
  tx: DbTransaction,
  studentId: number,
  groupIds: ReadonlyArray<number | null | undefined>,
): Promise<number[]> {
  const unique = normalizeGroupIds(groupIds);
  await tx
    .delete(studentGroupMemberships)
    .where(eq(studentGroupMemberships.studentId, studentId));
  if (unique.length > 0) {
    await tx
      .insert(studentGroupMemberships)
      .values(unique.map(groupId => ({ studentId, groupId })));
  }
  return unique;
}

/**
 * The one place that knows how to create a student and enrol them. Both the
 * admin's "Add student" screen and lead conversion use it, so access codes and
 * course rows can never drift between the two paths.
 */
export async function insertStudentWithCourses(
  tx: DbTransaction,
  values: {
    name: string;
    email?: string | null;
    phone?: string | null;
    /** Legacy single-group input, kept for older callers. */
    groupId?: number | null;
    /** The full set of groups the student belongs to. */
    groupIds?: ReadonlyArray<number | null | undefined>;
    courses: CourseName[];
    status?: "active" | "paused";
    nextPaymentDate?: string | null;
    nextPaymentAmountMinor?: number | null;
    nextPaymentNote?: string | null;
  },
  accessCode: string,
): Promise<number> {
  const groupIds = normalizeGroupIds(
    values.groupIds !== undefined
      ? values.groupIds
      : values.groupId != null
        ? [values.groupId]
        : [],
  );
  const result = await tx.insert(students).values({
    name: values.name,
    email: values.email || null,
    phone: values.phone || null,
    // Legacy column mirrors the first membership for older clients.
    groupId: groupIds[0] ?? null,
    accessCode,
    status: values.status ?? "active",
    nextPaymentDate: values.nextPaymentDate || null,
    nextPaymentAmountMinor: values.nextPaymentDate
      ? values.nextPaymentAmountMinor ?? null
      : null,
    nextPaymentNote: values.nextPaymentDate
      ? values.nextPaymentNote?.trim() || null
      : null,
  });
  const studentId = Number(result[0].insertId);
  if (values.courses.length > 0) {
    await tx
      .insert(studentCourses)
      .values(values.courses.map(course => ({ studentId, course })));
  }
  if (groupIds.length > 0) {
    await tx
      .insert(studentGroupMemberships)
      .values(groupIds.map(groupId => ({ studentId, groupId })));
  }
  return studentId;
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return ENV.adminEmails.includes(email.trim().toLowerCase());
}

/**
 * The one account that owns the panel: whoever set OWNER_EMAIL (falling back to
 * the address in ADMIN_EMAILS when that variable is left empty). Everyone else
 * with the admin role is an invited teammate, so this is what separates the two.
 */
export function isOwnerEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  const owner = ENV.ownerEmail?.trim().toLowerCase();
  return owner ? normalized === owner : ENV.adminEmails.includes(normalized);
}

// ── قائمة المسموح لهم بالدخول على لوحة الأدمن ────────────────────────────────

/**
 * Whether this email may open the admin workspace.
 *
 * Two sources, either one is enough: `ADMIN_EMAILS` from the environment (the
 * owner's own address, which no invite can revoke so the panel cannot be locked
 * shut) and the invite table the panel writes to (everyone else).
 */
export async function isAllowedAdminEmail(email: string | null | undefined): Promise<boolean> {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  if (ENV.adminEmails.includes(normalized)) return true;

  const db = await getDb();
  if (!db) return false;
  const found = await db
    .select({ id: adminInvites.id })
    .from(adminInvites)
    .where(eq(adminInvites.email, normalized))
    .limit(1);
  return found.length > 0;
}

export async function listAdminInvites(currentUserEmail?: string | null) {
  const db = await getDb(); if (!db) return mergeAdminAccessEntries([], {
    adminEmails: ENV.adminEmails,
    ownerEmail: ENV.ownerEmail,
    currentUserEmail,
  });
  const rows = await db.select().from(adminInvites).orderBy(asc(adminInvites.createdAt));
  return mergeAdminAccessEntries(rows, {
    adminEmails: ENV.adminEmails,
    ownerEmail: ENV.ownerEmail,
    currentUserEmail,
  });
}

export type AdminAccessEntry = {
  id: number;
  email: string;
  invitedBy: string | null;
  createdAt: Date | null;
  locked: boolean;
  isOwner: boolean;
};

/**
 * Combines invite rows with the environment allow-list and the current owner.
 * The panel used to read only `admin_invites`, so the pinned owner saw the
 * empty-state message even though they were signed into the panel. Showing all
 * sources here does not grant or revoke any permission.
 */
export function mergeAdminAccessEntries(
  rows: Array<{ id: number; email: string; invitedBy: string | null; createdAt: Date }>,
  options: {
    adminEmails: readonly string[];
    ownerEmail?: string | null;
    currentUserEmail?: string | null;
  },
): AdminAccessEntry[] {
  const envEmails = new Set(
    options.adminEmails.map(email => email.trim().toLowerCase()).filter(Boolean),
  );
  const ownerEmail = options.ownerEmail?.trim().toLowerCase() || "";
  const currentEmail = options.currentUserEmail?.trim().toLowerCase() || "";
  const isOwnerEmail = (email: string) =>
    ownerEmail ? email === ownerEmail : envEmails.has(email);

  const byEmail = new Map<string, AdminAccessEntry>();
  for (const row of rows) {
    const email = row.email.trim().toLowerCase();
    if (!email) continue;
    byEmail.set(email, {
      id: row.id,
      email,
      invitedBy: row.invitedBy,
      createdAt: row.createdAt,
      locked: envEmails.has(email) || email === ownerEmail,
      isOwner: isOwnerEmail(email),
    });
  }

  const pinned = new Set<string>([...envEmails, ...(ownerEmail ? [ownerEmail] : [])]);
  if (currentEmail) pinned.add(currentEmail);
  let syntheticId = -1;
  for (const email of pinned) {
    if (byEmail.has(email)) continue;
    byEmail.set(email, {
      id: syntheticId--,
      email,
      invitedBy: null,
      createdAt: null,
      // The current account is allowed through the owner's openId even when
      // no email allow-list entry exists; it is still a pinned owner entry.
      locked: email === currentEmail || email === ownerEmail || envEmails.has(email),
      isOwner: email === currentEmail || isOwnerEmail(email),
    });
  }

  return Array.from(byEmail.values()).sort((left, right) => {
    if (left.locked !== right.locked) return left.locked ? -1 : 1;
    if (left.isOwner !== right.isOwner) return left.isOwner ? -1 : 1;
    return left.email.localeCompare(right.email);
  });
}

export async function addAdminInvite(email: string, invitedBy: string | null) {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  const normalized = email.trim().toLowerCase();
  if (ENV.adminEmails.includes(normalized)) {
    throw new Error("هذا البريد لديه صلاحية دائمة بالفعل");
  }
  await db
    .insert(adminInvites)
    .values({ email: normalized, invitedBy: invitedBy?.trim() || null })
    .onDuplicateKeyUpdate({ set: { invitedBy: invitedBy?.trim() || null } });

  // The invite only grants access, so an account that already signed up with this
  // address is promoted right away instead of waiting for the next login.
  const openId = openIdForEmail(normalized);
  const existing = await getUserByOpenId(openId);
  if (existing && existing.role !== "admin") {
    await db.update(users).set({ role: "admin" }).where(eq(users.openId, openId));
  }
  return { success: true };
}

export async function removeAdminInvite(email: string) {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  const normalized = email.trim().toLowerCase();
  if (ENV.adminEmails.includes(normalized)) {
    throw new Error("هذا البريد مضاف كمالك أساسي ولا يمكن حذفه من هنا");
  }
  await db.delete(adminInvites).where(eq(adminInvites.email, normalized));
  // Drop the role on the existing account too, otherwise the invite would still
  // be in force through the session created while it was allowed. Matching on the
  // email alone is enough — writing "user" over a row that is already "user" is a
  // no-op, and drizzle's `ne()` on this enum column matches nothing anyway.
  await db.update(users).set({ role: "user" }).where(eq(users.email, normalized));
  return { success: true };
}

// ── المدربون ─────────────────────────────────────────────────────────────────

/** Admin list: every instructor, with the groups their timetable slots imply. */
export async function listInstructors() {
  const db = await getDb(); if (!db) return [];
  const rows = await db
    .select({ instructor: instructors, session: groupSessions, group: groups })
    .from(instructors)
    .leftJoin(groupSessions, eq(groupSessions.instructorId, instructors.id))
    .leftJoin(groups, eq(groupSessions.groupId, groups.id))
    .orderBy(
      asc(instructors.name),
      asc(instructors.id),
      asc(groupSessions.dayOfWeek),
      asc(groupSessions.startTime),
    );
  const byId = new Map<number, {
    id: number;
    userId: number;
    name: string;
    email: string;
    phone: string | null;
    title: string | null;
    active: boolean;
    createdAt: Date;
    updatedAt: Date;
    sessionCount: number;
    groups: { id: number; name: string }[];
    sessions: { id: number; groupName: string; dayOfWeek: number; startTime: string; endTime: string; location: string | null }[];
  }>();
  for (const row of rows) {
    const instructor = row.instructor;
    const entry = byId.get(instructor.id) ?? {
      id: instructor.id,
      userId: instructor.userId,
      name: instructor.name,
      email: instructor.email,
      phone: instructor.phone,
      title: instructor.title,
      active: instructor.active,
      createdAt: instructor.createdAt,
      updatedAt: instructor.updatedAt,
      sessionCount: 0,
      groups: [] as { id: number; name: string }[],
      sessions: [] as { id: number; groupName: string; dayOfWeek: number; startTime: string; endTime: string; location: string | null }[],
    };
    if (row.session && row.group) {
      entry.sessionCount += 1;
      if (!entry.groups.some(group => group.id === row.group!.id)) {
        entry.groups.push({ id: row.group.id, name: row.group.name });
      }
      entry.sessions.push({
        id: row.session.id,
        groupName: row.group.name,
        dayOfWeek: row.session.dayOfWeek,
        startTime: row.session.startTime,
        endTime: row.session.endTime,
        location: row.session.location,
      });
    }
    byId.set(instructor.id, entry);
  }
  return Array.from(byId.values());
}

export async function getInstructor(id: number) {
  const db = await getDb(); if (!db) return undefined;
  const rows = await db.select().from(instructors).where(eq(instructors.id, id)).limit(1);
  return rows[0];
}

/** What the auth middleware resolves the signed-in `users` row to. */
export async function getInstructorByUserId(userId: number) {
  const db = await getDb(); if (!db) return undefined;
  const rows = await db.select().from(instructors).where(eq(instructors.userId, userId)).limit(1);
  return rows[0];
}

export async function getInstructorByEmail(email: string) {
  const db = await getDb(); if (!db) return undefined;
  const normalized = email.trim().toLowerCase();
  const rows = await db.select().from(instructors).where(eq(instructors.email, normalized)).limit(1);
  return rows[0];
}

/**
 * Registers an instructor end to end: credential (the hashed password), the
 * `users` account with the instructor role, and the profile row. The password
 * lives only in `user_credentials`; nothing about it ever comes back.
 */
export async function createInstructorAccount(values: {
  name: string;
  email: string;
  password: string;
  phone?: string | null;
  title?: string | null;
}) {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  const email = values.email.trim().toLowerCase();
  const name = values.name.trim();

  // The address must not already log in as someone else — silently taking that
  // person's account would hand the admin another person's dashboard.
  if (await getCredentialByEmail(email)) {
    throw new Error("هذا البريد مسجّل بحساب بالفعل. اختر بريدًا آخر.");
  }
  if (await getInstructorByEmail(email)) {
    throw new Error("هذا المدرّب موجود بالفعل");
  }
  if (await getUserByOpenId(openIdForEmail(email))) {
    throw new Error("هذا البريد مرتبط بحساب بالفعل. اختر بريدًا آخر.");
  }

  const openId = openIdForEmail(email);
  const { hash, salt } = hashPassword(values.password);
  await upsertCredential({ email, passwordHash: hash, salt });
  await upsertUser(
    {
      openId,
      email,
      name: name || email.split("@")[0],
      loginMethod: "email",
      role: "instructor",
      lastSignedIn: new Date(),
    },
    // An address the admin typed proves nothing on its own, so the promotion
    // allow-list is ignored — only the explicit instructor role is written.
    { allowAdminPromotion: false },
  );
  const account = await getUserByOpenId(openId);
  if (!account) throw new Error("تعذّر إنشاء حساب المدرّب");
  const result = await db.insert(instructors).values({
    userId: account.id,
    name: name || email.split("@")[0],
    email,
    phone: values.phone?.trim() || null,
    title: values.title?.trim() || null,
  });
  return Number(result[0].insertId);
}

/**
 * Updates the profile and, when asked, the login itself: an email change moves
 * the credential, the user row and its openId together so signing in with the
 * new address lands on the same account.
 */
export async function updateInstructorById(
  id: number,
  values: {
    name?: string;
    email?: string;
    phone?: string | null;
    title?: string | null;
    active?: boolean;
    password?: string;
  },
) {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  const rows = await db.select().from(instructors).where(eq(instructors.id, id)).limit(1);
  const instructor = rows[0];
  if (!instructor) throw new Error("المدرّب غير موجود");

  const nextEmail = values.email?.trim() ? values.email.trim().toLowerCase() : instructor.email;
  const emailChanged = nextEmail !== instructor.email;

  if (emailChanged) {
    if (await getInstructorByEmail(nextEmail)) {
      throw new Error("يوجد مدرّب آخر يستخدم هذا البريد");
    }
    if (await getCredentialByEmail(nextEmail)) {
      throw new Error("هذا البريد مسجّل بحساب بالفعل. اختر بريدًا آخر.");
    }
    const linked = await getUserByOpenId(openIdForEmail(nextEmail));
    if (linked && linked.id !== instructor.userId) {
      throw new Error("هذا البريد مرتبط بحساب آخر بالفعل. اختر بريدًا آخر.");
    }
  }

  const profile: Partial<typeof instructors.$inferInsert> = {};
  if (values.name !== undefined && values.name.trim()) profile.name = values.name.trim();
  if (values.phone !== undefined) profile.phone = values.phone?.trim() || null;
  if (values.title !== undefined) profile.title = values.title?.trim() || null;
  if (values.active !== undefined) profile.active = values.active;
  if (emailChanged) profile.email = nextEmail;
  if (Object.keys(profile).length > 0) {
    await db.update(instructors).set(profile).where(eq(instructors.id, id));
  }

  if (emailChanged) {
    await db
      .update(userCredentials)
      .set({ email: nextEmail, updatedAt: new Date() })
      .where(eq(userCredentials.email, instructor.email));
    await db
      .update(users)
      .set({ email: nextEmail, openId: openIdForEmail(nextEmail) })
      .where(eq(users.id, instructor.userId));
  }

  if (values.password) {
    const { hash, salt } = hashPassword(values.password);
    await upsertCredential({ email: nextEmail, passwordHash: hash, salt });
  }
}

/**
 * Removes the instructor and closes the login that pointed at them.
 *
 * The profile row is deleted, but the `users` row is kept for audit/history.
 * Its openId is rotated to a tombstone so every already-issued JWT (which stores
 * the old openId) stops resolving immediately. The credential row is deleted
 * too, so the old password cannot mint a new session and the address can be
 * reused for a future instructor without a duplicate-account dead end.
 *
 * The timetable slots survive, unassigned, and recorded evaluations keep their
 * provenance. Everything runs in one transaction: a partially revoked account
 * must never be left behind.
 */
export async function deleteInstructorById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  const rows = await db.select().from(instructors).where(eq(instructors.id, id)).limit(1);
  const instructor = rows[0];
  if (!instructor) return { success: true };
  await db.transaction(async tx => {
    await tx.delete(userCredentials).where(eq(userCredentials.email, instructor.email));
    await tx
      .update(users)
      .set({ role: "user", openId: retiredOpenId(instructor.userId) })
      .where(eq(users.id, instructor.userId));
    await tx.update(groupSessions).set({ instructorId: null }).where(eq(groupSessions.instructorId, id));
    await tx.delete(instructors).where(eq(instructors.id, id));
  });
  return { success: true };
}

/**
 * The recurring slots this instructor teaches, joined to their groups. This
 * join *is* the group assignment mechanism — there is no second table to keep
 * in sync, so a coalignment drift is impossible by construction.
 */
export async function listInstructorGroupSessions(instructorId: number) {
  const db = await getDb(); if (!db) return [];
  return db
    .select({ session: groupSessions, group: groups })
    .from(groupSessions)
    .innerJoin(groups, eq(groupSessions.groupId, groups.id))
    .where(eq(groupSessions.instructorId, instructorId))
    .orderBy(asc(groupSessions.dayOfWeek), asc(groupSessions.startTime), asc(groupSessions.id));
}

/**
 * Everything the instructor dashboard needs for their groups: the distinct
 * groups their slots belong to plus, per group, the student count and the set
 * of courses its students are enrolled in.
 */
export async function listInstructorGroups(instructorId: number) {
  const db = await getDb(); if (!db) return [];
  const slotRows = await listInstructorGroupSessions(instructorId);
  if (slotRows.length === 0) return [];
  const byGroup = new Map<number, {
    group: typeof groups.$inferSelect;
    sessions: { id: number; dayOfWeek: number; startTime: string; endTime: string; location: string | null; notes: string | null }[];
  }>();
  for (const row of slotRows) {
    if (!row.group) continue;
    const entry = byGroup.get(row.group.id) ?? { group: row.group, sessions: [] };
    entry.sessions.push({
      id: row.session.id,
      dayOfWeek: row.session.dayOfWeek,
      startTime: row.session.startTime,
      endTime: row.session.endTime,
      location: row.session.location,
      notes: row.session.notes,
    });
    byGroup.set(row.group.id, entry);
  }

  const groupIds = Array.from(byGroup.keys());
  const studentRows = await db
    .select({ membershipGroupId: studentGroupMemberships.groupId, student: students, course: studentCourses.course })
    .from(studentGroupMemberships)
    .innerJoin(students, eq(studentGroupMemberships.studentId, students.id))
    .leftJoin(studentCourses, eq(students.id, studentCourses.studentId))
    .where(and(inArray(studentGroupMemberships.groupId, groupIds), isNull(students.archivedAt)));
  // Join per course duplicates student rows, so one student is counted once by
  // id while their courses accumulate into the group's course set.
  const studentIdsByGroup = new Map<number, Set<number>>();
  const courseSetByGroup = new Map<number, Set<CourseName>>();
  for (const row of studentRows) {
    const groupId = row.membershipGroupId;
    if (!groupId || !byGroup.has(groupId)) continue;
    const ids = studentIdsByGroup.get(groupId) ?? new Set<number>();
    ids.add(row.student.id);
    studentIdsByGroup.set(groupId, ids);
    if (row.course) {
      const courseSet = courseSetByGroup.get(groupId) ?? new Set<CourseName>();
      courseSet.add(row.course);
      courseSetByGroup.set(groupId, courseSet);
    }
  }

  return Array.from(byGroup.values()).map(({ group, sessions }) => ({
    id: group.id,
    name: group.name,
    level: group.level,
    studentCount: studentIdsByGroup.get(group.id)?.size ?? 0,
    courses: Array.from(courseSetByGroup.get(group.id) ?? []),
    sessions,
  }));
}

/**
 * The full teaching surface of one group — sessions (every instructor of the
 * group, flagged by who is asking), enrolled students with their courses, and
 * itself null when the instructor has no slot in that group, which is the
 * authorization answer: no slot, no detail.
 */
export async function getGroupDetailForInstructor(instructorId: number, groupId: number) {
  const db = await getDb(); if (!db) return null;
  const mine = await db
    .select({ id: groupSessions.id })
    .from(groupSessions)
    .where(and(eq(groupSessions.groupId, groupId), eq(groupSessions.instructorId, instructorId)))
    .limit(1);
  if (mine.length === 0) return null;

  const groupRows = await db.select().from(groups).where(eq(groups.id, groupId)).limit(1);
  const group = groupRows[0];
  if (!group) return null;

  const sessionRows = await db
    .select({ session: groupSessions, instructor: instructors })
    .from(groupSessions)
    .leftJoin(instructors, eq(groupSessions.instructorId, instructors.id))
    .where(eq(groupSessions.groupId, groupId))
    .orderBy(asc(groupSessions.dayOfWeek), asc(groupSessions.startTime), asc(groupSessions.id));

  const studentRows = await db
    .select({ student: students, course: studentCourses.course })
    .from(studentGroupMemberships)
    .innerJoin(students, eq(studentGroupMemberships.studentId, students.id))
    .leftJoin(studentCourses, eq(students.id, studentCourses.studentId))
    .where(
      and(
        eq(studentGroupMemberships.groupId, groupId),
        eq(students.status, "active"),
        isNull(students.archivedAt),
      ),
    )
    .orderBy(asc(students.name));

  // One-off changes matter to the instructor too: a cancelled week should not
  // appear on the evaluation sheet, and a moved week lands on its new date.
  const sessionIds = sessionRows.map(row => row.session.id);
  const exceptionRows = sessionIds.length
    ? await db.select().from(sessionExceptions).where(inArray(sessionExceptions.sessionId, sessionIds))
    : [];

  const studentsById = new Map<number, { id: number; name: string; phone: string | null; email: string | null; status: string; courses: CourseName[] }>();
  for (const row of studentRows) {
    const entry = studentsById.get(row.student.id) ?? {
      id: row.student.id,
      name: row.student.name,
      phone: row.student.phone,
      email: row.student.email,
      status: row.student.status,
      courses: [] as CourseName[],
    };
    if (row.course) entry.courses.push(row.course);
    studentsById.set(row.student.id, entry);
  }

  return {
    group,
    // The evaluator expands these with `buildOccurrences`, exactly like the
    // admin calendar does, so cancels and moved weeks read the same for both.
    exceptions: exceptionRows,
    sessions: sessionRows.map(row => ({
      id: row.session.id,
      dayOfWeek: row.session.dayOfWeek,
      startTime: row.session.startTime,
      endTime: row.session.endTime,
      location: row.session.location,
      notes: row.session.notes,
      instructorId: row.session.instructorId,
      instructorName: row.instructor?.name ?? null,
      // `true` exactly when this caller may save evaluations into it.
      mine: row.session.instructorId === instructorId,
    })),
    students: Array.from(studentsById.values()),
  };
}

/**
 * Whether this instructor may write an evaluation into this session: their own
 * slot, or an unassigned slot inside a group they teach — so the admin can
 * leave a slot unassigned without freezing that group's record keeping.
 */
export async function isSessionAuthorizedForInstructor(instructorId: number, sessionId: number): Promise<boolean> {
  const db = await getDb(); if (!db) return false;
  const rows = await db.select().from(groupSessions).where(eq(groupSessions.id, sessionId)).limit(1);
  const session = rows[0];
  if (!session) return false;
  if (session.instructorId === instructorId) return true;
  if (session.instructorId !== null) return false;
  const assigned = await db
    .select({ id: groupSessions.id })
    .from(groupSessions)
    .where(and(eq(groupSessions.groupId, session.groupId), eq(groupSessions.instructorId, instructorId)))
    .limit(1);
  return assigned.length > 0;
}

/** Confirms the student is a member of the session's group (any of its groups). */
export async function isStudentInGroup(studentId: number, groupId: number): Promise<boolean> {
  const db = await getDb(); if (!db) return false;
  const rows = await db
    .select({ id: studentGroupMemberships.id })
    .from(studentGroupMemberships)
    .where(
      and(
        eq(studentGroupMemberships.studentId, studentId),
        eq(studentGroupMemberships.groupId, groupId),
      ),
    )
    .limit(1);
  if (rows.length > 0) return true;
  // Transitional fallback for a legacy row that predates the backfill.
  const legacy = await db
    .select({ id: students.id })
    .from(students)
    .where(and(eq(students.id, studentId), eq(students.groupId, groupId)))
    .limit(1);
  return legacy.length > 0;
}

export type InstructorSessionConflict = {
  instructorId: number;
  instructorName: string;
  groupId: number;
  groupName: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  sessionId: number;
};

/**
 * Other groups taught by the same instructor whose weekly slot overlaps the
 * proposed one on the same weekday. Touching endpoints (17:00–18:00 followed by
 * 18:00–19:00) are not conflicts; the group being edited is excluded as a whole.
 */
export async function findInstructorSessionConflicts(input: {
  instructorId: number | null | undefined;
  groupId: number;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  excludeSessionId?: number | null;
}): Promise<InstructorSessionConflict[]> {
  if (input.instructorId == null) return [];
  const db = await getDb();
  if (!db) return [];
  const conditions = [
    eq(groupSessions.instructorId, input.instructorId),
    eq(groupSessions.dayOfWeek, input.dayOfWeek),
    ne(groupSessions.groupId, input.groupId),
    lt(groupSessions.startTime, input.endTime),
    gt(groupSessions.endTime, input.startTime),
  ];
  if (input.excludeSessionId != null) {
    conditions.push(ne(groupSessions.id, input.excludeSessionId));
  }
  const rows = await db
    .select({
      session: groupSessions,
      groupName: groups.name,
      instructorName: instructors.name,
    })
    .from(groupSessions)
    .innerJoin(groups, eq(groupSessions.groupId, groups.id))
    .leftJoin(instructors, eq(groupSessions.instructorId, instructors.id))
    .where(and(...conditions))
    .orderBy(asc(groupSessions.startTime), asc(groupSessions.id));
  return rows.map(row => ({
    instructorId: input.instructorId as number,
    instructorName: row.instructorName ?? "المدرّب",
    groupId: row.session.groupId,
    groupName: row.groupName,
    dayOfWeek: row.session.dayOfWeek,
    startTime: row.session.startTime,
    endTime: row.session.endTime,
    sessionId: row.session.id,
  }));
}

/** Writes one evaluation row, updating in place when the triple already exists. */
export async function upsertEvaluation(values: {
  studentId: number;
  sessionId: number;
  dateKey: string;
  attendance: AttendanceState;
  homework: HomeworkState;
  focus: number | null;
  participation: number | null;
  notes: string | null;
  recordedBy: number | null;
}) {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  await db
    .insert(studentEvaluations)
    .values({ ...values, updatedAt: new Date() })
    .onDuplicateKeyUpdate({
      set: {
        attendance: values.attendance,
        homework: values.homework,
        focus: values.focus,
        participation: values.participation,
        notes: values.notes,
        recordedBy: values.recordedBy,
        updatedAt: new Date(),
      },
    });
  return getEvaluation(values.studentId, values.sessionId, values.dateKey);
}

export async function getEvaluation(studentId: number, sessionId: number, dateKey: string) {
  const db = await getDb(); if (!db) return undefined;
  const rows = await db
    .select()
    .from(studentEvaluations)
    .where(
      and(
        eq(studentEvaluations.studentId, studentId),
        eq(studentEvaluations.sessionId, sessionId),
        eq(studentEvaluations.dateKey, dateKey),
      ),
    )
    .limit(1);
  return rows[0];
}

/**
 * Evaluation history, newest day first. Filters are conjunctive and optional:
 * by group (through the student's membership), by student, or both — the same
 * shape serves the group sheet and the per-student history view.
 */
export async function listEvaluations(options: {
  groupId?: number | null;
  studentId?: number | null;
}) {
  const db = await getDb(); if (!db) return [];
  const conditions = [];
  if (options.studentId != null) conditions.push(eq(studentEvaluations.studentId, options.studentId));
  // Scope by the session's own group: a student's historical rows stay with
  // the group whose session recorded them, even if the student joined others.
  if (options.groupId != null) conditions.push(eq(groupSessions.groupId, options.groupId));
  return db
    .select({ evaluation: studentEvaluations, studentName: students.name })
    .from(studentEvaluations)
    .innerJoin(students, eq(studentEvaluations.studentId, students.id))
    .innerJoin(groupSessions, eq(studentEvaluations.sessionId, groupSessions.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(studentEvaluations.dateKey), asc(studentEvaluations.sessionId), asc(studentEvaluations.id));
}

// ── طلبات الوصول ──────────────────────────────────────────────────────────────

/** Open requests, newest first. Approving one is what turns it into an invite. */
export async function listAccessRequests() {
  const db = await getDb(); if (!db) return [];
  return db.select().from(accessRequests).orderBy(desc(accessRequests.createdAt));
}

/**
 * Records the request. Re-submitting an address that is already pending only
 * refreshes the note and timestamp rather than failing, so someone who pressed
 * the button twice does not think it broke.
 */
export async function upsertAccessRequest(values: {
  email: string;
  name?: string | null;
}) {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  const normalized = values.email.trim().toLowerCase();
  await db
    .insert(accessRequests)
    .values({
      email: normalized,
      name: values.name?.trim() || null,
      // ON UPDATE CURRENT_TIMESTAMP with no DEFAULT, so it must be supplied.
      updatedAt: new Date(),
    })
    .onDuplicateKeyUpdate({ set: { updatedAt: new Date() } });
  return getAccessRequest(normalized);
}

export async function getAccessRequest(email: string) {
  const db = await getDb(); if (!db) return undefined;
  const normalized = email.trim().toLowerCase();
  const rows = await db.select().from(accessRequests).where(eq(accessRequests.email, normalized)).limit(1);
  return rows[0];
}

export async function deleteAccessRequest(email: string) {
  const db = await getDb(); if (!db) return { success: true };
  await db.delete(accessRequests).where(eq(accessRequests.email, email.trim().toLowerCase()));
  return { success: true };
}

/**
 * Approving a request grants the access and clears the queue in one step, so the
 * panel can never show an approved address still waiting for a decision.
 */
export async function approveAccessRequest(email: string, invitedBy: string | null) {
  await addAdminInvite(email, invitedBy);
  await deleteAccessRequest(email);
  return { success: true };
}

/**
 * Registers the person who asked for access so the account is ready the moment
 * the owner approves it — they sign in with the password they just chose and land
 * in the panel, with no second signup step.
 *
 * The role is left at the default `user` on purpose: `upsertUser` would promote
 * anyone whose address is already allow-listed, and a request must never be able
 * to grant itself access. Only the approval path sets the admin role.
 */
export async function createPendingAccount(values: {
  email: string;
  name?: string | null;
  password: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  const email = values.email.trim().toLowerCase();
  const { hash, salt } = hashPassword(values.password);
  await upsertCredential({ email, passwordHash: hash, salt });
  await upsertUser(
    {
      openId: openIdForEmail(email),
      email,
      name: values.name?.trim() || email.split("@")[0],
      loginMethod: "email",
      role: "user",
      lastSignedIn: new Date(),
    },
    { allowAdminPromotion: false },
  );
  return { success: true };
}

export function shouldBeAdmin(openId: string, email: string | null | undefined, explicitRole?: string): boolean {
  if (explicitRole === "admin") return true;
  if (ENV.ownerOpenId && openId === ENV.ownerOpenId) return true;
  if (isAdminEmail(email)) return true;
  return false;
}

/**
 * Writes the profile row.
 *
 * `allowAdminPromotion: false` is what keeps a self-asserted address out of the
 * admin role. The allow-list (`ADMIN_EMAILS` plus the panel's invites) is a list
 * of *addresses*, and an address alone is not proof of identity — so any caller
 * that learned the email from the person filling in a form rather than from a
 * verified identity provider has to pass this and set the role itself.
 */
export async function upsertUser(
  user: InsertUser,
  options: { allowAdminPromotion?: boolean } = {},
): Promise<void> {
  if (!user.openId) throw new Error("معرّف المستخدم مطلوب");
  const db = await getDb();
  if (!db) return;
  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  (['name', 'email', 'loginMethod'] as const).forEach(field => {
    if (user[field] !== undefined) { values[field] = user[field] ?? null; updateSet[field] = user[field] ?? null; }
  });
  values.lastSignedIn = user.lastSignedIn ?? new Date();
  updateSet.lastSignedIn = values.lastSignedIn;
  // Auto-promote: explicit role, OWNER_OPEN_ID, or the admin allowlist
  // (ADMIN_EMAILS plus the invites the panel manages).
  const emailForCheck = (user.email !== undefined ? user.email : undefined) ?? null;
  const isAllowed =
    options.allowAdminPromotion !== false && emailForCheck
      ? await isAllowedAdminEmail(emailForCheck)
      : false;
  if (user.role !== undefined || (ENV.ownerOpenId && user.openId === ENV.ownerOpenId) || isAllowed) {
    values.role = user.role ?? 'admin';
    updateSet.role = values.role;
  }
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function ensureAdminByEmail(email: string, name?: string | null) {
  const normalizedEmail = email.trim().toLowerCase();
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
  // Also try case-insensitive match
  const found = existing[0] ?? (await db.select().from(users).where(eq(users.email, normalizedEmail)).limit(1))[0];
  // A retired row is an audit tombstone, not a live identity. Never let a dev
  // auto-login (or a future admin invite) revive it by reusing its openId.
  const liveFound = found && !found.openId.startsWith("retired:") ? found : undefined;
  const openId = liveFound?.openId ?? `email:${normalizedEmail}`;
  await upsertUser({
    openId,
    email,
    name: name ?? liveFound?.name ?? email.split("@")[0] ?? "Admin",
    loginMethod: liveFound?.loginMethod ?? "email",
    role: "admin",
    lastSignedIn: new Date(),
  });
  return getUserByOpenId(openId);
}

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return result[0];
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

// ── بيانات الدخول بالإيميل والباسورد ─────────────────────────────────────────

/**
 * The `openId` a password account gets. It has to be stable and unique because
 * the session JWT stores it exactly like an OAuth identity — `authenticateRequest`
 * resolves the signed-in user through the same `users` row.
 */
export function openIdForEmail(email: string): string {
  return `email:${email.trim().toLowerCase()}`.slice(0, 64);
}

/**
 * A retired account keeps its `users` row for audit/history, but its openId is
 * replaced with a value no signed session can carry. This is the stateless-JWT
 * revocation point: `authenticateRequest` resolves users by openId, so rotating
 * it invalidates every cookie issued before the deletion in one write.
 */
export function retiredOpenId(userId: number): string {
  return `retired:${userId}:${randomUUID()}`.slice(0, 64);
}

export async function getCredentialByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  const normalized = email.trim().toLowerCase();
  const result = await db.select().from(userCredentials).where(eq(userCredentials.email, normalized)).limit(1);
  return result[0];
}

/**
 * A one-way fingerprint of the password credential. It is safe to put in a
 * signed session: the underlying hash/salt stay server-side, and a password
 * reset or a delete/re-create changes the fingerprint, invalidating old tokens.
 */
export function credentialFingerprint(passwordHash: string, salt: string): string {
  return createHash("sha256").update(`${passwordHash}:${salt}`).digest("hex");
}

export async function upsertCredential(values: {
  email: string;
  passwordHash: string;
  salt: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  const normalized = values.email.trim().toLowerCase();
  // `updatedAt` is ON UPDATE CURRENT_TIMESTAMP with no DEFAULT (same shape as
  // the other tables here), so it has to be supplied explicitly on insert.
  await db
    .insert(userCredentials)
    .values({ ...values, email: normalized, updatedAt: new Date() })
    .onDuplicateKeyUpdate({
      set: { passwordHash: values.passwordHash, salt: values.salt },
    });
}

async function listStudentsWithGroups(archived: boolean) {
  const db = await getDb(); if (!db) return [];
  const rows = await db
    .select({ student: students, course: studentCourses.course })
    .from(students)
    .leftJoin(studentCourses, eq(students.id, studentCourses.studentId))
    .where(archived ? isNotNull(students.archivedAt) : isNull(students.archivedAt));
  const byId = new Map<number, any>();
  for (const row of rows) {
    const existing = byId.get(row.student.id) ?? { ...row.student, courses: [] as CourseName[] };
    if (row.course && !existing.courses.includes(row.course)) existing.courses.push(row.course);
    byId.set(row.student.id, existing);
  }
  const studentsList = Array.from(byId.values());
  const groupMap = await getStudentGroupMap(studentsList.map(student => student.id as number));
  for (const student of studentsList) {
    const memberGroups = groupMap.get(student.id) ?? [];
    student.groups = memberGroups;
    // Compatibility for older admin clients: `group` is the first membership.
    student.group = memberGroups[0] ?? null;
    student.groupIds = memberGroups.map((group: StudentGroupSummary) => group.id);
  }
  return studentsList;
}

export async function listStudents() {
  return listStudentsWithGroups(false);
}

export async function listArchivedStudents() {
  return listStudentsWithGroups(true);
}

export async function listGroups() {
  const db = await getDb(); if (!db) return [];
  return db.select().from(groups);
}

// ── جدول المواعيد ───────────────────────────────────────────────────────────

/**
 * The recurring weekly slots behind the admin calendar, joined to their group so
 * the grid can label each block without a second round trip. Ordered earliest day
 * first, then by start time, which is how the week view reads top-to-bottom.
 */
export async function listGroupSessions() {
  const db = await getDb(); if (!db) return [];
  const rows = await db
    .select({ session: groupSessions, group: groups, instructor: instructors })
    .from(groupSessions)
    .leftJoin(groups, eq(groupSessions.groupId, groups.id))
    .leftJoin(instructors, eq(groupSessions.instructorId, instructors.id))
    .orderBy(
      asc(groupSessions.dayOfWeek),
      asc(groupSessions.startTime),
      asc(groupSessions.id),
    );
  return rows.map(row => ({
    ...row.session,
    groupName: row.group?.name ?? "مجموعة غير معروفة",
    groupLevel: row.group?.level ?? null,
    instructorId: row.session.instructorId,
    instructorName: row.instructor?.name ?? null,
  }));
}

export async function insertGroupSession(
  values: typeof groupSessions.$inferInsert,
) {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  const result = await db.insert(groupSessions).values(values);
  return Number(result[0].insertId);
}

export async function updateGroupSession(
  id: number,
  values: Partial<typeof groupSessions.$inferInsert>,
) {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  await db.update(groupSessions).set(values).where(eq(groupSessions.id, id));
}

/** Drops the series and every one-off exception that hung off it. */
export async function deleteGroupSession(id: number) {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  await db.transaction(async tx => {
    // Evaluations and assignment links are children of the session; delete or
    // detach them before the session row disappears.
    await tx.delete(studentEvaluations).where(eq(studentEvaluations.sessionId, id));
    await tx.update(assignments).set({ sessionId: null }).where(eq(assignments.sessionId, id));
    await tx.delete(sessionExceptions).where(eq(sessionExceptions.sessionId, id));
    await tx.delete(groupSessions).where(eq(groupSessions.id, id));
  });
}

/** Every session belonging to a group — used when the group itself goes away. */
export async function deleteSessionsForGroup(groupId: number) {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  const owned = await db
    .select({ id: groupSessions.id })
    .from(groupSessions)
    .where(eq(groupSessions.groupId, groupId));
  await db.transaction(async tx => {
    for (const row of owned) {
      await tx.delete(studentEvaluations).where(eq(studentEvaluations.sessionId, row.id));
      await tx.update(assignments).set({ sessionId: null }).where(eq(assignments.sessionId, row.id));
      await tx.delete(sessionExceptions).where(eq(sessionExceptions.sessionId, row.id));
    }
    await tx.delete(groupSessions).where(eq(groupSessions.groupId, groupId));
  });
}

/**
 * Exceptions touching a visible window. Two sides matter: the date a change was
 * booked against, and the date a moved session now lands on.
 */
export async function listSessionExceptions(fromDateKey: string, toDateKey: string) {
  const db = await getDb(); if (!db) return [];
  type DateKeyColumn = typeof sessionExceptions.dateKey | typeof sessionExceptions.moveToDate;
  const inRange = (column: DateKeyColumn) =>
    and(gte(column, fromDateKey), lte(column, toDateKey));
  return db
    .select()
    .from(sessionExceptions)
    .where(
      or(inRange(sessionExceptions.dateKey), inRange(sessionExceptions.moveToDate)),
    );
}

/** One exception per session per date — so replacing means delete-then-insert. */
export async function insertSessionException(
  values: typeof sessionExceptions.$inferInsert,
) {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  await db
    .delete(sessionExceptions)
    .where(
      and(
        eq(sessionExceptions.sessionId, values.sessionId),
        eq(sessionExceptions.dateKey, values.dateKey),
      ),
    );
  const result = await db.insert(sessionExceptions).values(values);
  return Number(result[0].insertId);
}

export async function deleteSessionException(id: number) {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  await db.delete(sessionExceptions).where(eq(sessionExceptions.id, id));
}

// ── الإنجازات ────────────────────────────────────────────────────────────────

/** Public order: the trainer's own `sortOrder` first, then insertion order. */
export async function listAchievements() {
  const db = await getDb(); if (!db) return [];
  return db.select().from(achievements).orderBy(asc(achievements.sortOrder), asc(achievements.id));
}

export async function getAchievement(id: number) {
  const db = await getDb(); if (!db) return undefined;
  const result = await db.select().from(achievements).where(eq(achievements.id, id)).limit(1);
  return result[0];
}

export async function insertAchievement(values: typeof achievements.$inferInsert) {
  const db = await getDb(); if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  const result = await db.insert(achievements).values(values);
  return Number(result[0].insertId);
}

export async function updateAchievement(id: number, values: Partial<typeof achievements.$inferInsert>) {
  const db = await getDb(); if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  await db.update(achievements).set(values).where(eq(achievements.id, id));
}

export async function deleteAchievement(id: number) {
  const db = await getDb(); if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  await db.delete(achievements).where(eq(achievements.id, id));
}

// ── الإعلان ─────────────────────────────────────────────────────────────────

export { readAnnouncement } from "./announcement";

/** Newest first, so the admin panel lists the live announcement on top. */
export async function listAnnouncements() {
  const db = await getDb(); if (!db) return [];
  const rows = await db.select().from(announcements).orderBy(desc(announcements.updatedAt), desc(announcements.id));
  return rows.map(readAnnouncement).filter((item): item is ParsedAnnouncement => !!item);
}

/** What the public site renders: the most recently touched announcement that's on. */
export async function getActiveAnnouncement() {
  const db = await getDb(); if (!db) return null;
  const rows = await db.select().from(announcements).where(eq(announcements.enabled, true)).orderBy(desc(announcements.updatedAt), desc(announcements.id)).limit(1);
  return readAnnouncement(rows[0]);
}

export async function insertAnnouncement(values: typeof announcements.$inferInsert) {
  const db = await getDb(); if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  const result = await db.insert(announcements).values(values);
  return Number(result[0].insertId);
}

export async function updateAnnouncement(id: number, values: Partial<typeof announcements.$inferInsert>) {
  const db = await getDb(); if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  await db.update(announcements).set(values).where(eq(announcements.id, id));
}

/** Turning one on turns every other off — the site only ever shows one popup. */
export async function setOnlyAnnouncementEnabled(id: number, enabled: boolean) {
  const db = await getDb(); if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  if (enabled) await db.update(announcements).set({ enabled: false }).where(ne(announcements.id, id));
  await db.update(announcements).set({ enabled }).where(eq(announcements.id, id));
}

export async function deleteAnnouncement(id: number) {
  const db = await getDb(); if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  await db.delete(announcements).where(eq(announcements.id, id));
}

export async function createAccessCode() {
  const db = await getDb();
  for (let i = 0; i < 10; i++) {
    const accessCode = `IDA-${createCode()}`;
    if (!db) return accessCode;
    const found = await db.select({ id: students.id }).from(students).where(eq(students.accessCode, accessCode)).limit(1);
    if (!found.length) return accessCode;
  }
  throw new Error("تعذّر إنشاء كود دخول فريد");
}

export async function getStudentByCode(accessCode: string) {
  const normalizedCode = accessCode.trim().toUpperCase();
  const db = await getDb(); if (!db) return null;
  const result = await db.select({ student: students, course: studentCourses.course })
    .from(students)
    .leftJoin(studentCourses, eq(students.id, studentCourses.studentId))
    .where(and(eq(students.accessCode, normalizedCode), eq(students.status, "active"), isNull(students.archivedAt)));
  if (!result.length) return null;
  const groupMap = await getStudentGroupMap([result[0].student.id]);
  const memberGroups = groupMap.get(result[0].student.id) ?? [];
  return {
    ...publicStudentFields(result[0].student),
    group: memberGroups[0] ?? null,
    groups: memberGroups,
    groupIds: memberGroups.map(group => group.id),
    courses: result.map(row => row.course).filter(Boolean) as CourseName[],
  };
}

/** Reminder amounts/dates are admin-only; portal/instructor payloads omit them. */
function publicStudentFields<T extends {
  nextPaymentDate?: string | null;
  nextPaymentAmountMinor?: number | null;
  nextPaymentNote?: string | null;
}>(student: T): Omit<T, "nextPaymentDate" | "nextPaymentAmountMinor" | "nextPaymentNote"> {
  const {
    nextPaymentDate: _nextPaymentDate,
    nextPaymentAmountMinor: _nextPaymentAmountMinor,
    nextPaymentNote: _nextPaymentNote,
    ...rest
  } = student;
  return rest;
}

/**
 * Profile by primary key, with the same group/courses shape as the access-code
 * lookup. Used by the signed student session, so `activeOnly` re-checks the
 * account on every request instead of trusting the token's issue time.
 */
export async function getStudentById(id: number, options: { activeOnly?: boolean } = {}) {
  const db = await getDb(); if (!db) return null;
  const result = await db
    .select({ student: students, course: studentCourses.course })
    .from(students)
    .leftJoin(studentCourses, eq(students.id, studentCourses.studentId))
    .where(
      options.activeOnly
        ? and(eq(students.id, id), eq(students.status, "active"), isNull(students.archivedAt))
        : eq(students.id, id),
    );
  if (!result.length) return null;
  const groupMap = await getStudentGroupMap([result[0].student.id]);
  const memberGroups = groupMap.get(result[0].student.id) ?? [];
  return {
    ...publicStudentFields(result[0].student),
    group: memberGroups[0] ?? null,
    groups: memberGroups,
    groupIds: memberGroups.map(group => group.id),
    courses: result.map(row => row.course).filter(Boolean) as CourseName[],
  };
}

/**
 * Active, non-archived students that carry a next payment date. The pure
 * reminder helper does the 3-day/overdue bucketing and ordering.
 */
export async function listPaymentReminderCandidates() {
  const db = await getDb(); if (!db) return [];
  const rows = await db
    .select({ student: students, course: studentCourses.course })
    .from(students)
    .leftJoin(studentCourses, eq(students.id, studentCourses.studentId))
    .where(
      and(
        eq(students.status, "active"),
        isNull(students.archivedAt),
        isNotNull(students.nextPaymentDate),
      ),
    );
  const byId = new Map<number, {
    id: number;
    name: string;
    status: "active" | "paused";
    archivedAt: Date | null;
    groupName: string | null;
    groupNames: string[];
    courses: CourseName[];
    nextPaymentDate: string | null;
    nextPaymentAmountMinor: number | null;
    nextPaymentNote: string | null;
  }>();
  for (const row of rows) {
    const existing = byId.get(row.student.id) ?? {
      id: row.student.id,
      name: row.student.name,
      status: row.student.status,
      archivedAt: row.student.archivedAt,
      groupName: null,
      groupNames: [] as string[],
      courses: [] as CourseName[],
      nextPaymentDate: row.student.nextPaymentDate,
      nextPaymentAmountMinor: row.student.nextPaymentAmountMinor,
      nextPaymentNote: row.student.nextPaymentNote,
    };
    if (row.course && !existing.courses.includes(row.course)) existing.courses.push(row.course);
    byId.set(row.student.id, existing);
  }
  const candidates = Array.from(byId.values());
  const groupMap = await getStudentGroupMap(candidates.map(candidate => candidate.id));
  for (const candidate of candidates) {
    const names = (groupMap.get(candidate.id) ?? []).map(group => group.name);
    candidate.groupNames = names;
    candidate.groupName = names.length > 0 ? names.join("، ") : null;
  }
  return candidates;
}

/**
 * Moves a reminder forward to the next payment date, or clears it entirely
 * when `nextPaymentDate` is null. Only active, non-archived students qualify.
 */
export async function resolveStudentPaymentReminder(
  studentId: number,
  nextPaymentDate: string | null,
): Promise<boolean> {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  const rows = await db
    .select({ id: students.id, status: students.status, archivedAt: students.archivedAt })
    .from(students)
    .where(eq(students.id, studentId))
    .limit(1);
  const current = rows[0];
  if (!current || current.status !== "active" || current.archivedAt) return false;
  const now = new Date();
  await db
    .update(students)
    .set(
      nextPaymentDate
        ? { nextPaymentDate, updatedAt: now }
        : {
            nextPaymentDate: null,
            nextPaymentAmountMinor: null,
            nextPaymentNote: null,
            updatedAt: now,
          },
    )
    .where(eq(students.id, studentId));
  return true;
}


// ── Curriculum ──────────────────────────────────────────────────────────────

/** Full curriculum row plus its ordered lessons. Returns null when the course is unknown. */
export async function getCurriculumWithLessons(course: string) {
  const db = await getDb(); if (!db) return null;
  const [curriculum] = await db.select().from(curriculumCurricula).where(eq(curriculumCurricula.course, course as any)).limit(1);
  if (!curriculum) return null;
  const lessons = await db.select().from(curriculumLessons).where(eq(curriculumLessons.curriculumId, curriculum.id)).orderBy(asc(curriculumLessons.number));
  return { curriculum, lessons };
}

/** All curricula with a lesson count per course. */
export async function listCurricula() {
  const db = await getDb(); if (!db) return [];
  const rows = await db
    .select({ curriculum: curriculumCurricula, lessonCount: curriculumLessons.id })
    .from(curriculumCurricula)
    .leftJoin(curriculumLessons, eq(curriculumLessons.curriculumId, curriculumCurricula.id))
    .orderBy(asc(curriculumCurricula.id));
  const byId = new Map<number, { curriculum: typeof curriculumCurricula.$inferSelect; lessonCount: number }>();
  for (const row of rows) {
    const entry = byId.get(row.curriculum.id) ?? { curriculum: row.curriculum, lessonCount: 0 };
    if (row.lessonCount !== null) entry.lessonCount += 1;
    byId.set(row.curriculum.id, entry);
  }
  return Array.from(byId.values()).map(({ curriculum, lessonCount }) => ({ ...curriculum, lessonCount }));
}

/** Upserts every lesson for a curriculum from an array of lesson shapes. */
export async function upsertCurriculumLessons(curriculumId: number, lessons: { lessonId: string; number: number; month: number; phase: number; kind: string; title: string; subtitle?: string | null }[]) {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  const existingIds = await db.select({ lessonId: curriculumLessons.lessonId }).from(curriculumLessons).where(eq(curriculumLessons.curriculumId, curriculumId));
  const keep = new Set(lessons.map(l => l.lessonId));
  for (const row of existingIds) {
    if (!keep.has(row.lessonId)) {
      await db.delete(curriculumLessons).where(and(eq(curriculumLessons.curriculumId, curriculumId), eq(curriculumLessons.lessonId, row.lessonId)));
    }
  }
  for (const lesson of lessons) {
    const existing = await db
      .select({ id: curriculumLessons.id })
      .from(curriculumLessons)
      .where(and(eq(curriculumLessons.curriculumId, curriculumId), eq(curriculumLessons.lessonId, lesson.lessonId)))
      .limit(1);
    if (existing.length === 0) {
      await db.insert(curriculumLessons).values({ curriculumId, ...lesson, subtitle: lesson.subtitle ?? null });
    } else {
      await db.update(curriculumLessons)
        .set({ number: lesson.number, month: lesson.month, phase: lesson.phase, kind: lesson.kind, title: lesson.title, subtitle: lesson.subtitle ?? null, updatedAt: new Date() })
        .where(and(eq(curriculumLessons.curriculumId, curriculumId), eq(curriculumLessons.lessonId, lesson.lessonId)));
    }
  }
}

/** Seed the DB from the static curriculum arrays exported by each course file. */
export async function seedCurriculaFromStatic() {
  const db = await getDb();
  if (!db) return;
  // Dynamic imports so the server bundle stays small and we don't pull in
  // the heavy curriculum files unless explicitly asked to seed.
  const { allPythonLessons } = await import("../client/src/data/pythonCurriculum");
  const { allScratchLessons } = await import("../client/src/data/scratchCurriculum");
  const { allWebLessons } = await import("../client/src/data/webCurriculum");
  const { allGrade10Lessons } = await import("../client/src/data/grade10Curriculum");
  const { allGrade11Lessons } = await import("../client/src/data/grade11Curriculum");
  const COURSE_MAP: Record<string, { course: string; displayName: string; lessons: { lessonId: string; number: number; month: number; phase: number; kind: string; title: string; subtitle?: string | null }[] }> = {
    Python: { course: "Python", displayName: "Python Programming", lessons: allPythonLessons.map(l => ({ lessonId: l.id, number: l.number, month: l.month, phase: l.phase, kind: l.kind, title: l.title, subtitle: l.subtitle ?? null })) },
    Scratch: { course: "Scratch", displayName: "Scratch Blocks", lessons: allScratchLessons.map(l => ({ lessonId: l.id, number: l.number, month: l.month, phase: l.phase, kind: l.kind, title: l.title, subtitle: l.subtitle ?? null })) },
    Web: { course: "Web", displayName: "Web Development", lessons: allWebLessons.map(l => ({ lessonId: l.id, number: l.number, month: l.month, phase: l.phase, kind: l.kind, title: l.title, subtitle: l.subtitle ?? null })) },
    Grade10: { course: "Grade10", displayName: "أولى بكالوريا — البرمجة والذكاء الاصطناعي", lessons: allGrade10Lessons.map(l => ({ lessonId: l.id, number: l.number, month: l.month, phase: l.phase, kind: l.kind, title: l.title, subtitle: l.subtitle ?? null })) },
    Grade11: { course: "Grade11", displayName: "تانية بكالوريا — البرمجة والذكاء الاصطناعي", lessons: allGrade11Lessons.map(l => ({ lessonId: l.id, number: l.number, month: l.month, phase: l.phase, kind: l.kind, title: l.title, subtitle: l.subtitle ?? null })) },
  };
  for (const { course, displayName, lessons } of Object.values(COURSE_MAP)) {
    let curriculum = await db.select({ id: curriculumCurricula.id }).from(curriculumCurricula).where(eq(curriculumCurricula.course, course as any)).limit(1);
    let id: number;
    if (curriculum.length === 0) {
      const result = await db.insert(curriculumCurricula).values({ course: course as any, displayName });
      id = Number(result[0].insertId);
    } else {
      id = curriculum[0].id;
      await db.update(curriculumCurricula).set({ displayName, updatedAt: new Date() }).where(eq(curriculumCurricula.id, id));
    }
    await upsertCurriculumLessons(id, lessons);
  }
}

// ── Student progress ────────────────────────────────────────────────────────

/**
 * All progress rows for one student across every curriculum, joined to lesson
 * titles so the UI can render the tree without extra round trips.
 */
export async function getStudentProgress(studentId: number) {
  const db = await getDb(); if (!db) return [];
  return db
    .select({
      progress: studentProgress,
      curriculum: curriculumCurricula,
      lesson: curriculumLessons,
    })
    .from(studentProgress)
    .leftJoin(curriculumCurricula, eq(curriculumCurricula.id, studentProgress.curriculumId))
    .leftJoin(curriculumLessons, and(eq(curriculumLessons.lessonId, studentProgress.lessonId), eq(curriculumLessons.curriculumId, studentProgress.curriculumId)))
    .where(eq(studentProgress.studentId, studentId))
    .orderBy(asc(studentProgress.curriculumId), asc(curriculumLessons.number));
}

/**
 * Status map keyed by `curriculumId:lessonId` for fast lookup in the UI.
 */
export async function getStudentProgressMap(studentId: number): Promise<Map<string, { status: string; completedAt: Date | null; instructorNote: string | null }>> {
  const db = await getDb(); if (!db) return new Map();
  const rows = await db
    .select({ curriculumId: studentProgress.curriculumId, lessonId: studentProgress.lessonId, status: studentProgress.status, completedAt: studentProgress.completedAt, instructorNote: studentProgress.instructorNote })
    .from(studentProgress)
    .where(eq(studentProgress.studentId, studentId));
  const map = new Map<string, { status: string; completedAt: Date | null; instructorNote: string | null }>();
  for (const row of rows) {
    map.set(`${row.curriculumId}:${row.lessonId}`, { status: row.status, completedAt: row.completedAt, instructorNote: row.instructorNote });
  }
  return map;
}

/**
 * Sets (or resets) the status for one (student, curriculum, lesson) triple.
 * idempotent: calling it again with the same values is a no-op.
 */
export async function setProgressStatus(values: { studentId: number; curriculumId: number; lessonId: string; status: "not_started" | "in_progress" | "completed"; instructorNote?: string | null }) {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  const completedAt = values.status === "completed" ? new Date() : null;
  await db
    .insert(studentProgress)
    .values({
      studentId: values.studentId,
      curriculumId: values.curriculumId,
      lessonId: values.lessonId,
      status: values.status,
      completedAt,
      instructorNote: values.instructorNote ?? null,
    })
    .onDuplicateKeyUpdate({
      set: {
        status: values.status,
        completedAt,
        instructorNote: values.instructorNote ?? null,
        updatedAt: new Date(),
      },
    });
}

// ── Monthly metrics (derived from evaluations, not from progress rows) ──────

/**
 * Aggregated monthly stats for one student: attendance %, homework %, avg
 * focus, avg participation, and evaluation count. Grouped by YYYY-MM.
 */
export async function getStudentMonthlyMetrics(studentId: number) {
  const db = await getDb(); if (!db) return [];
  const rows = await db
    .select({ evaluation: studentEvaluations, session: groupSessions })
    .from(studentEvaluations)
    .leftJoin(groupSessions, eq(groupSessions.id, studentEvaluations.sessionId))
    .where(eq(studentEvaluations.studentId, studentId))
    .orderBy(desc(studentEvaluations.dateKey));
  const byMonth = new Map<string, {
    sessionsTotal: number;
    sessionsAttended: number;
    homeworkAssigned: number;
    homeworkCompleted: number;
    focusSum: number;
    focusCount: number;
    participationSum: number;
    participationCount: number;
    notes: string[];
  }>();
  for (const row of rows) {
    const dateKey = row.evaluation.dateKey;
    if (!dateKey) continue;
    const [year, month] = dateKey.slice(0, 7).split("-");
    const key = `${year}-${month}`;
    const bucket = byMonth.get(key) ?? { sessionsTotal: 0, sessionsAttended: 0, homeworkAssigned: 0, homeworkCompleted: 0, focusSum: 0, focusCount: 0, participationSum: 0, participationCount: 0, notes: [] };
    bucket.sessionsTotal += 1;
    if (row.evaluation.attendance === "present") bucket.sessionsAttended += 1;
    if (row.evaluation.homework !== null) {
      bucket.homeworkAssigned += 1;
      if (row.evaluation.homework === "completed") bucket.homeworkCompleted += 1;
    }
    if (row.evaluation.focus !== null) { bucket.focusSum += row.evaluation.focus; bucket.focusCount += 1; }
    if (row.evaluation.participation !== null) { bucket.participationSum += row.evaluation.participation; bucket.participationCount += 1; }
    if (row.evaluation.notes) bucket.notes.push(row.evaluation.notes);
    byMonth.set(key, bucket);
  }
  return Array.from(byMonth.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([monthKey, m]) => ({
      month: monthKey,
      sessionsTotal: m.sessionsTotal,
      sessionsAttended: m.sessionsAttended,
      attendanceRate: m.sessionsTotal > 0 ? Math.round((m.sessionsAttended / m.sessionsTotal) * 100) : null,
      homeworkAssigned: m.homeworkAssigned,
      homeworkCompleted: m.homeworkCompleted,
      homeworkRate: m.homeworkAssigned > 0 ? Math.round((m.homeworkCompleted / m.homeworkAssigned) * 100) : null,
      avgFocus: m.focusCount > 0 ? +(m.focusSum / m.focusCount).toFixed(1) : null,
      avgParticipation: m.participationCount > 0 ? +(m.participationSum / m.participationCount).toFixed(1) : null,
      noteCount: m.notes.length,
    }));
}

/**
 * Group-level monthly metrics: same shape but aggregated across all students
 * in the group. Useful for the admin overview.
 */
export async function getGroupMonthlyMetrics(groupId: number) {
  const db = await getDb(); if (!db) return [];
  const studentRows = await db
    .select({ id: students.id })
    .from(studentGroupMemberships)
    .innerJoin(students, eq(studentGroupMemberships.studentId, students.id))
    .where(
      and(
        eq(studentGroupMemberships.groupId, groupId),
        eq(students.status, "active"),
        isNull(students.archivedAt),
      ),
    );
  if (studentRows.length === 0) return [];
  const studentIds = studentRows.map(s => s.id);
  const rows = await db
    .select({ evaluation: studentEvaluations })
    .from(studentEvaluations)
    .where(inArray(studentEvaluations.studentId, studentIds))
    .orderBy(desc(studentEvaluations.dateKey));
  const byMonth = new Map<string, { sessionsTotal: number; sessionsAttended: number; homeworkAssigned: number; homeworkCompleted: number; focusSum: number; focusCount: number; participationSum: number; participationCount: number; studentCount: number }>();
  for (const row of rows) {
    const dateKey = row.evaluation.dateKey;
    if (!dateKey) continue;
    const [year, month] = dateKey.slice(0, 7).split("-");
    const key = `${year}-${month}`;
    const bucket = byMonth.get(key) ?? { sessionsTotal: 0, sessionsAttended: 0, homeworkAssigned: 0, homeworkCompleted: 0, focusSum: 0, focusCount: 0, participationSum: 0, participationCount: 0, studentCount: 0 };
    bucket.sessionsTotal += 1;
    if (row.evaluation.attendance === "present") bucket.sessionsAttended += 1;
    if (row.evaluation.homework !== null) { bucket.homeworkAssigned += 1; if (row.evaluation.homework === "completed") bucket.homeworkCompleted += 1; }
    if (row.evaluation.focus !== null) { bucket.focusSum += row.evaluation.focus; bucket.focusCount += 1; }
    if (row.evaluation.participation !== null) { bucket.participationSum += row.evaluation.participation; bucket.participationCount += 1; }
    bucket.studentCount += 1;
    byMonth.set(key, bucket);
  }
  return Array.from(byMonth.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([monthKey, m]) => ({
      month: monthKey,
      sessionsTotal: m.sessionsTotal,
      sessionsAttended: m.sessionsAttended,
      attendanceRate: m.sessionsTotal > 0 ? Math.round((m.sessionsAttended / m.sessionsTotal) * 100) : null,
      homeworkAssigned: m.homeworkAssigned,
      homeworkCompleted: m.homeworkCompleted,
      homeworkRate: m.homeworkAssigned > 0 ? Math.round((m.homeworkCompleted / m.homeworkAssigned) * 100) : null,
      avgFocus: m.focusCount > 0 ? +(m.focusSum / m.focusCount).toFixed(1) : null,
      avgParticipation: m.participationCount > 0 ? +(m.participationSum / m.participationCount).toFixed(1) : null,
    }));
}

// ── Admin progress overview ─────────────────────────────────────────────────

/**
 * One row per student with aggregated progress stats — used by the admin
 * "all students" progress table. Pulls from evaluations (monthly metrics) and
 * from student_progress (curriculum completion).
 */
export async function listStudentProgressOverview() {
  const db = await getDb(); if (!db) return [];
  const studentRows = await db.select({ student: students, course: studentCourses.course }).from(students).leftJoin(studentCourses, eq(studentCourses.studentId, students.id)).orderBy(asc(students.name));
  const byId = new Map<number, { student: typeof students.$inferSelect; courses: CourseName[] }>();
  for (const row of studentRows) {
    const entry = byId.get(row.student.id) ?? { student: row.student, courses: [] as CourseName[] };
    if (row.course && !entry.courses.includes(row.course)) entry.courses.push(row.course);
    byId.set(row.student.id, entry);
  }
  const groupMap = await getStudentGroupMap(Array.from(byId.keys()));

  const results = [];
  for (const { student, courses } of byId.values()) {
    const groups = groupMap.get(student.id) ?? [];
    const group = groups[0] ?? null;
    // Monthly metrics
    const evalRows = await db.select({ evaluation: studentEvaluations }).from(studentEvaluations).where(eq(studentEvaluations.studentId, student.id)).orderBy(desc(studentEvaluations.dateKey));
    const months = new Map<string, { attended: number; total: number; hwDone: number; hwTotal: number; focusSum: number; focusN: number; partSum: number; partN: number }>();
    for (const row of evalRows) {
      const dk = row.evaluation.dateKey;
      if (!dk) continue;
      const key = dk.slice(0, 7);
      const m = months.get(key) ?? { attended: 0, total: 0, hwDone: 0, hwTotal: 0, focusSum: 0, focusN: 0, partSum: 0, partN: 0 };
      m.total += 1;
      if (row.evaluation.attendance === "present") m.attended += 1;
      if (row.evaluation.homework !== null) { m.hwTotal += 1; if (row.evaluation.homework === "completed") m.hwDone += 1; }
      if (row.evaluation.focus !== null) { m.focusSum += row.evaluation.focus; m.focusN += 1; }
      if (row.evaluation.participation !== null) { m.partSum += row.evaluation.participation; m.partN += 1; }
      months.set(key, m);
    }
    const latestMonth = Array.from(months.keys()).sort().at(-1);
    const latest = latestMonth ? months.get(latestMonth)! : null;

    // Curriculum completion
    const progRows = await db.select().from(studentProgress).where(eq(studentProgress.studentId, student.id));
    const completedCount = progRows.filter(r => r.status === "completed").length;
    const inProgressCount = progRows.filter(r => r.status === "in_progress").length;

    results.push({
      studentId: student.id,
      name: student.name,
      email: student.email,
      phone: student.phone,
      status: student.status,
      groupId: groups[0]?.id ?? student.groupId,
      groupName: group?.name ?? null,
      groupLevel: group?.level ?? null,
      groups,
      groupIds: groups.map(item => item.id),
      courses,
      overallAttendanceRate: latest?.total ? Math.round((latest.attended / latest.total) * 100) : null,
      overallHomeworkRate: latest?.hwTotal ? Math.round((latest.hwDone / latest.hwTotal) * 100) : null,
      avgFocus: latest?.focusN ? +(latest.focusSum / latest.focusN).toFixed(1) : null,
      avgParticipation: latest?.partN ? +(latest.partSum / latest.partN).toFixed(1) : null,
      latestMonth,
      curriculumCompleted: completedCount,
      curriculumInProgress: inProgressCount,
      curriculumTotal: progRows.length,
      createdAt: student.createdAt,
    });
  }
  return results;
}

// -- Course availability -----------------------------------------------------

/**
 * Creates any missing course-offering rows from the documented defaults and
 * leaves every existing row untouched. Both admin and public reads call this so
 * a fresh database still renders a consistent catalogue.
 */
export async function ensureCourseOfferings(): Promise<void> {
  const db = await getDb();
  if (!db) return;
  const existing = await db
    .select({ course: courseOfferings.course })
    .from(courseOfferings);
  const present = new Set(existing.map(row => row.course));
  const missing = COURSE_NAMES.filter(course => !present.has(course));
  if (missing.length === 0) return;
  await db
    .insert(courseOfferings)
    .values(
      missing.map(course => ({
        course,
        status: DEFAULT_COURSE_STATUS[course],
        updatedAt: new Date(),
      })),
    )
    .onDuplicateKeyUpdate({ set: { updatedAt: new Date() } });
}

export async function listCourseOfferings(): Promise<CourseOffering[]> {
  const db = await getDb();
  if (!db) return [];
  await ensureCourseOfferings();
  return db.select().from(courseOfferings).orderBy(asc(courseOfferings.id));
}

export async function updateCourseOffering(
  course: CourseName,
  status: CourseOfferingStatus,
): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  await db
    .insert(courseOfferings)
    .values({ course, status, updatedAt: new Date() })
    .onDuplicateKeyUpdate({ set: { status, updatedAt: new Date() } });
}

// -- Registration requests ---------------------------------------------------

/**
 * Fingerprint used to make retries idempotent. It deliberately includes the
 * course and contact details so the same child cannot be entered twice by a
 * double click, while a sibling enrolling in another course is still a new row.
 */
export function registrationRequestKey(values: {
  fullName: string;
  phone: string;
  parentEmail: string;
  course: string;
}): string {
  return createHash("sha256")
    .update(
      [
        values.fullName.trim().toLowerCase(),
        values.phone.trim(),
        values.parentEmail.trim().toLowerCase(),
        values.course,
      ].join("|"),
    )
    .digest("hex");
}

export async function upsertRegistrationRequest(values: {
  fullName: string;
  phone: string;
  age: number;
  address: string;
  school: string;
  parentEmail: string;
  parentPhone: string;
  course: CourseName;
  gender: string;
  siblingRegistered: boolean;
  siblingName?: string | null;
  siblingPhone?: string | null;
  notes?: string | null;
}): Promise<{ request: RegistrationRequest; duplicate: boolean }> {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  const requestKey = registrationRequestKey(values);
  const existing = await db
    .select()
    .from(registrationRequests)
    .where(eq(registrationRequests.requestKey, requestKey))
    .limit(1);
  await db
    .insert(registrationRequests)
    .values({
      requestKey,
      fullName: values.fullName.trim(),
      phone: values.phone,
      age: values.age,
      address: values.address.trim(),
      school: values.school.trim(),
      parentEmail: values.parentEmail.trim().toLowerCase(),
      parentPhone: values.parentPhone,
      course: values.course,
      gender: values.gender,
      siblingRegistered: values.siblingRegistered,
      siblingName: values.siblingName?.trim() || null,
      siblingPhone: values.siblingPhone?.trim() || null,
      notes: values.notes?.trim() || null,
      updatedAt: new Date(),
    })
    .onDuplicateKeyUpdate({
      set: {
        fullName: values.fullName.trim(),
        age: values.age,
        address: values.address.trim(),
        school: values.school.trim(),
        parentEmail: values.parentEmail.trim().toLowerCase(),
        parentPhone: values.parentPhone,
        gender: values.gender,
        siblingRegistered: values.siblingRegistered,
        siblingName: values.siblingName?.trim() || null,
        siblingPhone: values.siblingPhone?.trim() || null,
        notes: values.notes?.trim() || null,
        updatedAt: new Date(),
      },
    });
  const row = await db
    .select()
    .from(registrationRequests)
    .where(eq(registrationRequests.requestKey, requestKey))
    .limit(1);
  if (!row[0]) throw new Error("تعذّر حفظ طلب التسجيل");
  return { request: row[0], duplicate: existing.length > 0 };
}

export async function listRegistrationRequests(status?: RegistrationStatus | null) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(registrationRequests)
    .where(status ? eq(registrationRequests.status, status) : undefined)
    .orderBy(desc(registrationRequests.createdAt));
}

export async function countPendingRegistrationRequests(): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  const rows = await db
    .select({ id: registrationRequests.id })
    .from(registrationRequests)
    .where(eq(registrationRequests.status, "pending"));
  return rows.length;
}

export async function updateRegistrationStatus(
  id: number,
  status: RegistrationStatus,
  reviewedBy: number | null,
): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  await db
    .update(registrationRequests)
    .set({
      status,
      reviewedBy,
      reviewedAt: status === "pending" ? null : new Date(),
      updatedAt: new Date(),
    })
    .where(eq(registrationRequests.id, id));
}

/**
 * Converts a pending request into a real student in one transaction. Approval
 * is explicit: submitting the public form never creates a student on its own.
 */
export async function approveRegistrationRequest(
  id: number,
  reviewedBy: number | null,
): Promise<{ studentId: number; accessCode: string }> {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  const rows = await db
    .select()
    .from(registrationRequests)
    .where(eq(registrationRequests.id, id))
    .limit(1);
  const request = rows[0];
  if (!request) throw new Error("طلب التسجيل لم يعد موجودًا");
  if (request.studentId) {
    const existing = await db
      .select({ id: students.id, accessCode: students.accessCode })
      .from(students)
      .where(eq(students.id, request.studentId))
      .limit(1);
    if (existing[0]) return { studentId: existing[0].id, accessCode: existing[0].accessCode };
  }
  if (request.status === "approved") {
    throw new Error("تم اعتماد هذا الطلب بالفعل");
  }

  const accessCode = await createAccessCode();
  const studentId = await db.transaction(async tx => {
    const result = await tx.insert(students).values({
      name: request.fullName,
      email: request.parentEmail,
      phone: request.phone,
      groupId: null,
      accessCode,
      status: "active",
    });
    const newId = Number(result[0].insertId);
    await tx.insert(studentCourses).values({ studentId: newId, course: request.course });
    await tx
      .update(registrationRequests)
      .set({
        status: "approved",
        studentId: newId,
        reviewedBy,
        reviewedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(registrationRequests.id, id));
    return newId;
  });
  return { studentId, accessCode };
}

// -- Lesson completion + quiz attempts ---------------------------------------

/** Resolves (and lazily creates) the curriculum row for a course. */
export async function ensureCurriculumForCourse(course: CourseName): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  const existing = await db
    .select({ id: curriculumCurricula.id })
    .from(curriculumCurricula)
    .where(eq(curriculumCurricula.course, course))
    .limit(1);
  if (existing[0]) return existing[0].id;
  const { displayNameForCourse } = await import("./curriculum");
  const result = await db
    .insert(curriculumCurricula)
    .values({ course, displayName: displayNameForCourse(course), updatedAt: new Date() })
    .onDuplicateKeyUpdate({ set: { displayName: displayNameForCourse(course) } });
  if (Number(result[0].insertId) > 0) return Number(result[0].insertId);
  const row = await db
    .select({ id: curriculumCurricula.id })
    .from(curriculumCurricula)
    .where(eq(curriculumCurricula.course, course))
    .limit(1);
  if (!row[0]) throw new Error("تعذّر إنشاء منهج الكورس");
  return row[0].id;
}

export async function setStudentLessonCompletion(values: {
  studentId: number;
  course: CourseName;
  lessonId: string;
  completed: boolean;
}): Promise<void> {
  const curriculumId = await ensureCurriculumForCourse(values.course);
  await setProgressStatus({
    studentId: values.studentId,
    curriculumId,
    lessonId: values.lessonId,
    status: values.completed ? "completed" : "not_started",
  });
}

export async function recordQuizAttempt(values: {
  studentId: number;
  course: CourseName;
  lessonId: string;
  score: number;
  total: number;
  answers: number[];
}): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  await db.insert(quizAttempts).values({
    studentId: values.studentId,
    course: values.course,
    lessonId: values.lessonId,
    score: values.score,
    total: values.total,
    answers: JSON.stringify(values.answers),
  });
}

export async function getStudentQuizAttempts(studentId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(quizAttempts)
    .where(eq(quizAttempts.studentId, studentId))
    .orderBy(desc(quizAttempts.submittedAt), desc(quizAttempts.id));
}

/** Progress rows plus every quiz attempt for one student. */
export async function getStudentLearningRecord(studentId: number) {
  const [progress, quizzes] = await Promise.all([
    getStudentProgress(studentId),
    getStudentQuizAttempts(studentId),
  ]);
  return { progress, quizzes };
}

// -- Assignments and submissions ---------------------------------------------

export type AssignmentSubmissionType = "python_code" | "text" | "file";
export type AssignmentStatus = "draft" | "published";
export type AssignmentTargetMode = "group" | "students";

export function parseTargetStudentIds(value: string | number[] | null | undefined): number[] {
  if (Array.isArray(value)) return value.filter(id => Number.isInteger(id) && id > 0);
  if (!value) return [];
  try {
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed)
      ? parsed.map(Number).filter(id => Number.isInteger(id) && id > 0)
      : [];
  } catch {
    return [];
  }
}

export function assignmentTargetsStudent(
  assignment: Pick<Assignment, "targetMode" | "targetStudentIds">,
  studentId: number,
): boolean {
  if (assignment.targetMode !== "students") return true;
  return parseTargetStudentIds(assignment.targetStudentIds).includes(studentId);
}

function serializeTargetStudentIds(
  value: number[] | string | null | undefined,
): string | null {
  if (value == null) return null;
  if (typeof value === "string") return value;
  return JSON.stringify(parseTargetStudentIds(value));
}

export async function createAssignment(values: {
  groupId: number;
  course: CourseName;
  sessionId?: number | null;
  title: string;
  instructions: string;
  submissionType?: AssignmentSubmissionType;
  status?: AssignmentStatus;
  publishedAt?: Date | null;
  notifyParent?: boolean;
  targetMode?: AssignmentTargetMode;
  targetStudentIds?: number[] | string | null;
  sourceLessonId?: string | null;
  dueAt?: Date | null;
  maxGrade?: number;
  createdBy: number | null;
}): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  const now = new Date();
  const status = values.status ?? "published";
  const result = await db.insert(assignments).values({
    groupId: values.groupId,
    course: values.course,
    sessionId: values.sessionId ?? null,
    title: values.title.trim(),
    instructions: values.instructions.trim(),
    submissionType: values.submissionType ?? "text",
    status,
    publishedAt:
      values.publishedAt !== undefined
        ? values.publishedAt
        : status === "published"
          ? now
          : null,
    notifyParent: values.notifyParent ?? false,
    targetMode: values.targetMode ?? "group",
    targetStudentIds: serializeTargetStudentIds(values.targetStudentIds),
    sourceLessonId: values.sourceLessonId ?? null,
    dueAt: values.dueAt ?? null,
    maxGrade: values.maxGrade ?? 10,
    createdBy: values.createdBy,
    createdAt: now,
    updatedAt: now,
  });
  return Number(result[0].insertId);
}

export async function getAssignment(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(assignments).where(eq(assignments.id, id)).limit(1);
  return rows[0];
}

export async function updateAssignment(
  id: number,
  values: Partial<{
    title: string;
    instructions: string;
    submissionType: AssignmentSubmissionType;
    status: AssignmentStatus;
    publishedAt: Date | null;
    notifyParent: boolean;
    targetMode: AssignmentTargetMode;
    targetStudentIds: number[] | string | null;
    dueAt: Date | null;
    maxGrade: number;
    active: boolean;
  }>,
): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  const patch: Record<string, unknown> = { ...values, updatedAt: new Date() };
  if ("targetStudentIds" in values) {
    patch.targetStudentIds = serializeTargetStudentIds(values.targetStudentIds);
  }
  await db.update(assignments).set(patch).where(eq(assignments.id, id));
}

export async function listAssignmentsForGroup(groupId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(assignments)
    .where(eq(assignments.groupId, groupId))
    .orderBy(desc(assignments.createdAt));
}

export async function listGroupSubmissions(groupId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      submission: assignmentSubmissions,
      assignment: assignments,
      studentName: students.name,
      studentEmail: students.email,
      fileId: assignmentFiles.id,
      fileName: assignmentFiles.originalName,
      fileMimeType: assignmentFiles.mimeType,
    })
    .from(assignmentSubmissions)
    .innerJoin(assignments, eq(assignments.id, assignmentSubmissions.assignmentId))
    .innerJoin(students, eq(students.id, assignmentSubmissions.studentId))
    .leftJoin(assignmentFiles, eq(assignmentFiles.submissionId, assignmentSubmissions.id))
    .where(eq(assignments.groupId, groupId))
    .orderBy(desc(assignmentSubmissions.submittedAt));
}

export async function getSubmissionWithAssignment(submissionId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db
    .select({ submission: assignmentSubmissions, assignment: assignments })
    .from(assignmentSubmissions)
    .innerJoin(assignments, eq(assignments.id, assignmentSubmissions.assignmentId))
    .where(eq(assignmentSubmissions.id, submissionId))
    .limit(1);
  return rows[0];
}

export async function getAssignmentFile(fileId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db
    .select({
      file: assignmentFiles,
      submission: assignmentSubmissions,
      assignment: assignments,
    })
    .from(assignmentFiles)
    .innerJoin(assignmentSubmissions, eq(assignmentSubmissions.id, assignmentFiles.submissionId))
    .innerJoin(assignments, eq(assignments.id, assignmentSubmissions.assignmentId))
    .where(eq(assignmentFiles.id, fileId))
    .limit(1);
  return rows[0];
}

export async function addAssignmentAttachment(values: {
  assignmentId: number;
  kind: "image" | "file";
  originalName: string;
  mimeType: string;
  size: number;
  dataBase64: string;
}): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  const result = await db.insert(assignmentAttachments).values({
    assignmentId: values.assignmentId,
    kind: values.kind,
    originalName: values.originalName,
    mimeType: values.mimeType,
    size: values.size,
    dataBase64: values.dataBase64,
  });
  return Number(result[0].insertId);
}

export async function listAssignmentAttachmentsForGroup(groupId: number) {
  const db = await getDb();
  if (!db) return [];
  const assignmentRows = await db
    .select({ id: assignments.id })
    .from(assignments)
    .where(eq(assignments.groupId, groupId));
  const ids = assignmentRows.map(row => row.id);
  if (!ids.length) return [];
  return db
    .select({
      id: assignmentAttachments.id,
      assignmentId: assignmentAttachments.assignmentId,
      kind: assignmentAttachments.kind,
      originalName: assignmentAttachments.originalName,
      mimeType: assignmentAttachments.mimeType,
      size: assignmentAttachments.size,
      createdAt: assignmentAttachments.createdAt,
    })
    .from(assignmentAttachments)
    .where(inArray(assignmentAttachments.assignmentId, ids));
}

export async function getAssignmentAttachment(attachmentId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db
    .select({
      attachment: assignmentAttachments,
      assignment: assignments,
    })
    .from(assignmentAttachments)
    .innerJoin(assignments, eq(assignments.id, assignmentAttachments.assignmentId))
    .where(eq(assignmentAttachments.id, attachmentId))
    .limit(1);
  return rows[0];
}

export async function listAssignmentsForStudent(student: {
  id: number;
  groupId?: number | null;
  groupIds?: number[] | null;
  courses: CourseName[];
}) {
  const db = await getDb();
  const studentGroupIds = normalizeGroupIds(
    student.groupIds !== undefined && student.groupIds !== null
      ? student.groupIds
      : student.groupId != null
        ? [student.groupId]
        : [],
  );
  if (!db || studentGroupIds.length === 0 || student.courses.length === 0) return [];
  const assignmentRows = await db
    .select()
    .from(assignments)
    .where(
      and(
        inArray(assignments.groupId, studentGroupIds),
        eq(assignments.active, true),
        eq(assignments.status, "published"),
        inArray(assignments.course, student.courses),
      ),
    )
    .orderBy(asc(assignments.dueAt), desc(assignments.createdAt));
  const visible = assignmentRows.filter(row =>
    assignmentTargetsStudent(row, student.id),
  );
  if (!visible.length) return [];
  const ids = visible.map(row => row.id);
  const [submissionRows, attachmentRows] = await Promise.all([
    db
      .select({
        submission: assignmentSubmissions,
        fileId: assignmentFiles.id,
        fileName: assignmentFiles.originalName,
        fileMimeType: assignmentFiles.mimeType,
      })
      .from(assignmentSubmissions)
      .leftJoin(
        assignmentFiles,
        eq(assignmentFiles.submissionId, assignmentSubmissions.id),
      )
      .where(
        and(
          eq(assignmentSubmissions.studentId, student.id),
          inArray(assignmentSubmissions.assignmentId, ids),
        ),
      ),
    db
      .select({
        id: assignmentAttachments.id,
        assignmentId: assignmentAttachments.assignmentId,
        kind: assignmentAttachments.kind,
        originalName: assignmentAttachments.originalName,
        mimeType: assignmentAttachments.mimeType,
        size: assignmentAttachments.size,
      })
      .from(assignmentAttachments)
      .where(inArray(assignmentAttachments.assignmentId, ids)),
  ]);
  const submissionByAssignment = new Map(
    submissionRows.map(row => [row.submission.assignmentId, row]),
  );
  const attachmentsByAssignment = new Map<
    number,
    {
      id: number;
      assignmentId: number;
      kind: "image" | "file";
      originalName: string;
      mimeType: string;
      size: number;
    }[]
  >();
  for (const attachment of attachmentRows) {
    const list = attachmentsByAssignment.get(attachment.assignmentId) ?? [];
    list.push(attachment);
    attachmentsByAssignment.set(attachment.assignmentId, list);
  }
  return visible.map(assignment => {
    const row = submissionByAssignment.get(assignment.id);
    return {
      assignment,
      submission: row?.submission ?? null,
      fileId: row?.fileId ?? null,
      fileName: row?.fileName ?? null,
      fileMimeType: row?.fileMimeType ?? null,
      attachments: attachmentsByAssignment.get(assignment.id) ?? [],
    };
  });
}

/**
 * Upserts the student's submission. A graded submission is frozen: the student
 * can read the grade and feedback, but cannot silently replace graded work.
 */
export async function upsertAssignmentSubmission(values: {
  assignmentId: number;
  studentId: number;
  textResponse?: string | null;
  codeResponse?: string | null;
  late: boolean;
  file?: {
    originalName: string;
    mimeType: string;
    size: number;
    dataBase64: string;
  } | null;
}): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  const existing = await db
    .select()
    .from(assignmentSubmissions)
    .where(
      and(
        eq(assignmentSubmissions.assignmentId, values.assignmentId),
        eq(assignmentSubmissions.studentId, values.studentId),
      ),
    )
    .limit(1);
  const current = existing[0];
  if (current?.status === "graded") {
    throw new Error("تم تصحيح هذا الواجب ولا يمكن إعادة تسليمه");
  }

  const submissionId = await db.transaction(async tx => {
    let id: number;
    if (current) {
      await tx
        .update(assignmentSubmissions)
        .set({
          textResponse: values.textResponse?.trim() || null,
          codeResponse: values.codeResponse?.trim() || null,
          late: values.late,
          status: "submitted",
          submittedAt: new Date(),
          updatedAt: new Date(),
          // A resubmission after "returned" reopens the work; the old grade no
          // longer applies. The teacher's feedback stays visible until regraded.
          grade: null,
          gradedBy: null,
          gradedAt: null,
        })
        .where(eq(assignmentSubmissions.id, current.id));
      id = current.id;
    } else {
      const result = await tx.insert(assignmentSubmissions).values({
        assignmentId: values.assignmentId,
        studentId: values.studentId,
        textResponse: values.textResponse?.trim() || null,
        codeResponse: values.codeResponse?.trim() || null,
        late: values.late,
        status: "submitted",
        submittedAt: new Date(),
        updatedAt: new Date(),
      });
      id = Number(result[0].insertId);
    }
    if (values.file !== undefined) {
      await tx.delete(assignmentFiles).where(eq(assignmentFiles.submissionId, id));
      if (values.file) {
        await tx.insert(assignmentFiles).values({
          submissionId: id,
          storageKey: randomUUID(),
          originalName: values.file.originalName,
          mimeType: values.file.mimeType,
          size: values.file.size,
          dataBase64: values.file.dataBase64,
        });
      }
    }
    return id;
  });
  return submissionId;
}

export async function gradeAssignmentSubmission(values: {
  submissionId: number;
  grade?: number | null;
  feedback?: string | null;
  lineComments?: string | null;
  decision?: "graded" | "returned";
  gradedBy: number | null;
}): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("تعذّر الاتصال بقاعدة البيانات. جرّب مرة أخرى.");
  const status = values.decision ?? "graded";
  await db
    .update(assignmentSubmissions)
    .set({
      status,
      grade: status === "graded" ? (values.grade ?? null) : null,
      feedback: values.feedback?.trim() || null,
      lineComments: values.lineComments?.trim() || null,
      gradedBy: values.gradedBy,
      gradedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(assignmentSubmissions.id, values.submissionId));
}

/**
 * Homework totals for a set of students, used by the performance loaders.
 * Relevant = active assignments for the student's group and one of the
 * student's enrolled courses. Submitted counts a stored submission regardless
 * of grade; graded is reported separately.
 */
export async function getAssignmentStatsByStudent(
  studentIds: number[],
): Promise<
  Map<
    number,
    { total: number; submitted: number; graded: number; gradeSum: number }
  >
> {
  const result = new Map<
    number,
    { total: number; submitted: number; graded: number; gradeSum: number }
  >();
  const db = await getDb();
  if (!db || studentIds.length === 0) return result;
  const roster = await db
    .select({ id: students.id, groupId: students.groupId, course: studentCourses.course })
    .from(students)
    .leftJoin(studentCourses, eq(studentCourses.studentId, students.id))
    .where(inArray(students.id, studentIds));
  const coursesByStudent = new Map<number, Set<CourseName>>();
  const legacyGroupByStudent = new Map<number, number | null>();
  for (const row of roster) {
    legacyGroupByStudent.set(row.id, row.groupId);
    const set = coursesByStudent.get(row.id) ?? new Set<CourseName>();
    if (row.course) set.add(row.course);
    coursesByStudent.set(row.id, set);
  }
  const groupMap = await getStudentGroupMap(studentIds);
  const groupIdsByStudent = new Map<number, number[]>();
  for (const studentId of studentIds) {
    const fromMemberships = (groupMap.get(studentId) ?? []).map(group => group.id);
    if (fromMemberships.length > 0) {
      groupIdsByStudent.set(studentId, fromMemberships);
    } else {
      const legacy = legacyGroupByStudent.get(studentId) ?? null;
      groupIdsByStudent.set(studentId, legacy != null ? [legacy] : []);
    }
  }
  const groupIds = Array.from(
    new Set(Array.from(groupIdsByStudent.values()).flat()),
  );
  if (groupIds.length === 0) return result;
  const [assignmentRows, submissionRows] = await Promise.all([
    db
      .select()
      .from(assignments)
      .where(
        and(
          inArray(assignments.groupId, groupIds),
          eq(assignments.active, true),
          eq(assignments.status, "published"),
        ),
      ),
    db
      .select({ submission: assignmentSubmissions })
      .from(assignmentSubmissions)
      .innerJoin(assignments, eq(assignments.id, assignmentSubmissions.assignmentId))
      .where(inArray(assignmentSubmissions.studentId, studentIds)),
  ]);
  const relevantByStudent = new Map<number, number[]>();
  for (const studentId of studentIds) {
    const studentGroups = groupIdsByStudent.get(studentId) ?? [];
    const courses = coursesByStudent.get(studentId) ?? new Set<CourseName>();
    const relevant = assignmentRows
      .filter(
        row =>
          studentGroups.includes(row.groupId) &&
          courses.has(row.course) &&
          assignmentTargetsStudent(row, studentId),
      )
      .map(row => row.id);
    relevantByStudent.set(studentId, relevant);
    result.set(studentId, {
      total: relevant.length,
      submitted: 0,
      graded: 0,
      gradeSum: 0,
    });
  }
  for (const row of submissionRows) {
    const relevant = relevantByStudent.get(row.submission.studentId);
    if (!relevant || !relevant.includes(row.submission.assignmentId)) continue;
    const bucket = result.get(row.submission.studentId);
    if (!bucket) continue;
    bucket.submitted += 1;
    // Ungraded/returned work is never counted as a zero in the average.
    if (
      row.submission.status === "graded" &&
      row.submission.grade != null
    ) {
      bucket.graded += 1;
      bucket.gradeSum += row.submission.grade;
    }
  }
  return result;
}

/** Whether this instructor teaches any slot in the group. */
export async function isGroupAuthorizedForInstructor(
  instructorId: number,
  groupId: number,
): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  const rows = await db
    .select({ id: groupSessions.id })
    .from(groupSessions)
    .where(and(eq(groupSessions.groupId, groupId), eq(groupSessions.instructorId, instructorId)))
    .limit(1);
  return rows.length > 0;
}
