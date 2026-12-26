import type { Express, Request, Response } from "express";
import {
  assignmentTargetsStudent,
  getAssignmentAttachment,
  getAssignmentFile,
  getInstructorByUserId,
  getStudentById,
  isGroupAuthorizedForInstructor,
} from "../db";
import { sdk } from "./sdk";
import { readStudentSessionFromRequest } from "./studentSession";

async function isAdminOrGroupInstructor(
  req: Request,
  groupId: number,
): Promise<boolean> {
  try {
    const user = await sdk.authenticateRequest(req);
    if (user?.role === "admin") return true;
    if (user?.role === "instructor") {
      const instructor = await getInstructorByUserId(user.id);
      if (
        instructor?.active &&
        (await isGroupAuthorizedForInstructor(instructor.id, groupId))
      ) {
        return true;
      }
    }
  } catch {
    return false;
  }
  return false;
}

/**
 * Private download endpoint for assignment attachments.
 *
 * Uploads are stored in the database, so there is no public directory to guess.
 * Every request is authorized against the signed student cookie or an admin /
 * instructor session before a single byte is sent.
 */
export function registerAssignmentFileRoutes(app: Express): void {
  app.get("/api/assignment-files/:id", async (req: Request, res: Response) => {
    const fileId = Number(req.params.id);
    if (!Number.isInteger(fileId) || fileId <= 0) {
      res.status(400).json({ error: "رقم الملف غير صحيح" });
      return;
    }
    const row = await getAssignmentFile(fileId);
    if (!row) {
      res.status(404).json({ error: "الملف غير موجود" });
      return;
    }

    let allowed = false;
    const studentId = await readStudentSessionFromRequest(req);
    if (studentId != null && studentId === row.submission.studentId) {
      // A paused or removed student keeps a signed cookie until it expires, so
      // re-check that the account is still active before sending the file.
      const student = await getStudentById(studentId, { activeOnly: true });
      if (student) allowed = true;
    }

    if (!allowed) {
      try {
        const user = await sdk.authenticateRequest(req);
        if (user?.role === "admin") {
          allowed = true;
        } else if (user?.role === "instructor") {
          const instructor = await getInstructorByUserId(user.id);
          if (
            instructor?.active &&
            (await isGroupAuthorizedForInstructor(instructor.id, row.assignment.groupId))
          ) {
            allowed = true;
          }
        }
      } catch {
        allowed = false;
      }
    }

    if (!allowed) {
      // The same answer for "not yours" and "does not exist" avoids leaking ids.
      res.status(404).json({ error: "الملف غير موجود" });
      return;
    }

    let bytes: Buffer;
    try {
      bytes = Buffer.from(row.file.dataBase64, "base64");
    } catch {
      res.status(500).json({ error: "تعذّرت قراءة الملف" });
      return;
    }

    const inline =
      String(req.query.inline ?? "") === "1" &&
      row.file.mimeType.startsWith("image/");
    res.setHeader("Content-Type", row.file.mimeType);
    res.setHeader("Content-Length", String(bytes.length));
    res.setHeader(
      "Content-Disposition",
      `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(row.file.originalName)}`,
    );
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "private, no-store");
    res.send(bytes);
  });

  app.get("/api/assignment-attachments/:id", async (req: Request, res: Response) => {
    const attachmentId = Number(req.params.id);
    if (!Number.isInteger(attachmentId) || attachmentId <= 0) {
      res.status(400).json({ error: "رقم المرفق غير صحيح" });
      return;
    }
    const row = await getAssignmentAttachment(attachmentId);
    if (!row) {
      res.status(404).json({ error: "المرفق غير موجود" });
      return;
    }
    let allowed = await isAdminOrGroupInstructor(req, row.assignment.groupId);
    if (!allowed) {
      const studentId = await readStudentSessionFromRequest(req);
      if (studentId != null) {
        const profile = await getStudentById(studentId, { activeOnly: true });
        const studentGroupIds = profile?.groupIds ?? (profile?.groupId != null ? [profile.groupId] : []);
        if (
          profile &&
          studentGroupIds.includes(row.assignment.groupId) &&
          (profile.courses as string[]).includes(row.assignment.course) &&
          row.assignment.status === "published" &&
          row.assignment.active &&
          assignmentTargetsStudent(row.assignment, studentId)
        ) {
          allowed = true;
        }
      }
    }
    if (!allowed) {
      res.status(404).json({ error: "المرفق غير موجود" });
      return;
    }
    const bytes = Buffer.from(row.attachment.dataBase64, "base64");
    res.setHeader("Content-Type", row.attachment.mimeType);
    res.setHeader("Content-Length", String(bytes.length));
    res.setHeader(
      "Content-Disposition",
      `${row.attachment.kind === "image" ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(row.attachment.originalName)}`,
    );
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "private, no-store");
    res.send(bytes);
  });
}
