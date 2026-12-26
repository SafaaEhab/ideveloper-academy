import { and, eq, inArray, isNull } from "drizzle-orm";
import {
  assignmentSubmissions,
  assignments,
  groupSessions,
  groups,
  sessionExceptions,
  studentCourses,
  studentGroupMemberships,
  students,
} from "../drizzle/schema";
import {
  assignmentTargetsStudent,
  createAssignment,
  getDb,
} from "./db";
import { allPythonLessons } from "../client/src/data/pythonCurriculum";
import {
  buildOccurrences,
  type ScheduleSession,
} from "../client/src/lib/schedule";
import { sendMail } from "./_core/mailer";

/**
 * Phase 3 assignment automation:
 *  - the written "Home Work:" blocks already present in the Python lessons
 *    become real assignments for each group as their sessions start;
 *  - optional parent notifications on publishing and on grading.
 */

export function pythonHomeworkLessons() {
  return allPythonLessons.filter(lesson =>
    /^Home Work\b/i.test((lesson.challenge ?? "").trim()),
  );
}

function occurrenceStart(dateKey: string, startTime: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  const [hour, minute] = startTime.split(":").map(Number);
  return new Date(
    year || 1970,
    (month || 1) - 1,
    day || 1,
    hour || 0,
    minute || 0,
  );
}

/**
 * Creates the assignment for every lesson whose session has already started
 * in this group. Existing rows are never duplicated or overwritten, so edits
 * made by the trainer survive.
 */
export async function syncCurriculumHomeworkForGroup(
  groupId: number,
  now: Date = new Date(),
): Promise<{ created: number }> {
  const db = await getDb();
  if (!db) return { created: 0 };
  const groupRows = await db
    .select()
    .from(groups)
    .where(eq(groups.id, groupId))
    .limit(1);
  const group = groupRows[0];
  if (!group) return { created: 0 };

  const pythonStudent = await db
    .select({ id: students.id })
    .from(studentGroupMemberships)
    .innerJoin(students, eq(studentGroupMemberships.studentId, students.id))
    .innerJoin(studentCourses, eq(studentCourses.studentId, students.id))
    .where(
      and(
        eq(studentGroupMemberships.groupId, groupId),
        eq(studentCourses.course, "Python"),
        eq(students.status, "active"),
        isNull(students.archivedAt),
      ),
    )
    .limit(1);
  if (!pythonStudent.length) return { created: 0 };

  const sessionRows = await db
    .select()
    .from(groupSessions)
    .where(eq(groupSessions.groupId, groupId));
  if (!sessionRows.length) return { created: 0 };
  const exceptions = await db
    .select()
    .from(sessionExceptions)
    .where(
      inArray(
        sessionExceptions.sessionId,
        sessionRows.map(row => row.id),
      ),
    );

  const schedule: ScheduleSession[] = sessionRows.map(row => ({
    ...row,
    groupName: group.name,
    groupLevel: group.level,
  }));
  const createdFrom = new Date(group.createdAt);
  const createdTo = new Date(now);
  const started = buildOccurrences(schedule, exceptions, createdFrom, createdTo)
    .filter(
      occurrence =>
        occurrenceStart(occurrence.dateKey, occurrence.startTime).getTime() <=
        now.getTime(),
    )
    .sort(
      (left, right) =>
        left.dateKey.localeCompare(right.dateKey) ||
        left.startTime.localeCompare(right.startTime) ||
        left.sessionId - right.sessionId,
    );

  const lessons = allPythonLessons;
  const existing = await db
    .select({ sourceLessonId: assignments.sourceLessonId })
    .from(assignments)
    .where(
      and(
        eq(assignments.groupId, groupId),
        eq(assignments.course, "Python"),
      ),
    );
  const existingLessons = new Set(
    existing
      .map(row => row.sourceLessonId)
      .filter((value): value is string => Boolean(value)),
  );
  const candidateLessons = new Map(
    pythonHomeworkLessons().map(lesson => [lesson.id, lesson]),
  );

  let created = 0;
  for (let index = 0; index < started.length && index < lessons.length; index += 1) {
    const lesson = candidateLessons.get(lessons[index].id);
    if (!lesson || existingLessons.has(lesson.id)) continue;
    const occurrence = started[index];
    try {
      await createAssignment({
        groupId,
        course: "Python",
        sessionId: occurrence.sessionId,
        title: `واجب: ${lesson.title}`,
        instructions: (lesson.challenge ?? "").trim(),
        submissionType: lesson.homeworkOffsite ? "text" : "python_code",
        status: "published",
        notifyParent: false,
        targetMode: "group",
        sourceLessonId: lesson.id,
        maxGrade: 10,
        createdBy: null,
      });
      existingLessons.add(lesson.id);
      created += 1;
    } catch {
      // A concurrent request may have inserted the same lesson; the unique
      // (groupId, course, sourceLessonId) index keeps it idempotent.
    }
  }
  return { created };
}

export async function syncCurriculumHomeworkForGroups(
  groupIds: number[],
): Promise<void> {
  for (const groupId of Array.from(new Set(groupIds))) {
    try {
      await syncCurriculumHomeworkForGroup(groupId);
    } catch (error) {
      console.error("[Assignments] curriculum sync failed", groupId, error);
    }
  }
}

export async function syncCurriculumHomeworkForAllGroups(): Promise<void> {
  const db = await getDb();
  if (!db) return;
  const groupRows = await db.select({ id: groups.id }).from(groups);
  await syncCurriculumHomeworkForGroups(groupRows.map(row => row.id));
}

let homeworkSchedulerStarted = false;

/** Background sync so a lesson's Home Work appears as soon as its session starts. */
export function startCurriculumHomeworkScheduler(): void {
  if (homeworkSchedulerStarted) return;
  homeworkSchedulerStarted = true;
  const timer = setInterval(() => {
    void syncCurriculumHomeworkForAllGroups();
  }, 60_000);
  timer.unref();
  const initial = setTimeout(() => {
    void syncCurriculumHomeworkForAllGroups();
  }, 3_000);
  initial.unref();
}

export async function notifyAssignmentPublished(
  assignmentId: number,
): Promise<void> {
  const db = await getDb();
  if (!db) return;
  const assignmentRows = await db
    .select()
    .from(assignments)
    .where(eq(assignments.id, assignmentId))
    .limit(1);
  const assignment = assignmentRows[0];
  if (!assignment || !assignment.notifyParent) return;
  const recipients = await db
    .select({ student: students })
    .from(studentGroupMemberships)
    .innerJoin(students, eq(studentGroupMemberships.studentId, students.id))
    .innerJoin(studentCourses, eq(studentCourses.studentId, students.id))
    .where(
      and(
        eq(studentGroupMemberships.groupId, assignment.groupId),
        eq(studentCourses.course, assignment.course),
        eq(students.status, "active"),
        isNull(students.archivedAt),
      ),
    );
  const emails = Array.from(
    new Set(
      recipients
        .filter(
          row =>
            assignmentTargetsStudent(assignment, row.student.id) &&
            Boolean(row.student.email?.trim()),
        )
        .map(row => row.student.email!.trim()),
    ),
  );
  if (!emails.length) return;
  await Promise.allSettled(
    emails.map(to =>
      sendMail({
        to,
        subject: `واجب جديد: ${assignment.title}`,
        text: [
          `تم نشر واجب جديد: ${assignment.title}`,
          assignment.dueAt
            ? `موعد التسليم: ${new Date(assignment.dueAt).toLocaleString("ar-EG")}`
            : "بدون موعد تسليم محدد.",
          "",
          assignment.instructions,
        ].join("\n"),
      }),
    ),
  );
}

export async function notifySubmissionReviewed(
  submissionId: number,
): Promise<void> {
  const db = await getDb();
  if (!db) return;
  const rows = await db
    .select({
      submission: assignmentSubmissions,
      assignment: assignments,
      studentName: students.name,
      studentEmail: students.email,
    })
    .from(assignmentSubmissions)
    .innerJoin(assignments, eq(assignments.id, assignmentSubmissions.assignmentId))
    .innerJoin(students, eq(students.id, assignmentSubmissions.studentId))
    .where(eq(assignmentSubmissions.id, submissionId))
    .limit(1);
  const row = rows[0];
  if (!row || !row.assignment.notifyParent) return;
  const email = row.studentEmail?.trim();
  if (!email) return;
  const returned = row.submission.status === "returned";
  const lines = returned
    ? [
        `تمت إعادة واجب "${row.assignment.title}" للطالب ${row.studentName} للتعديل.`,
        row.submission.feedback ? `تعليق المدرب: ${row.submission.feedback}` : "",
      ]
    : [
        `تم تصحيح واجب "${row.assignment.title}" للطالب ${row.studentName}.`,
        `الدرجة: ${row.submission.grade ?? "—"} / ${row.assignment.maxGrade}`,
        row.submission.feedback ? `تعليق المدرب: ${row.submission.feedback}` : "",
      ];
  await sendMail({
    to: email,
    subject: returned
      ? `واجب يحتاج تعديل: ${row.assignment.title}`
      : `تم تصحيح واجب: ${row.assignment.title}`,
    text: lines.filter(Boolean).join("\n"),
  }).catch(() => undefined);
}
