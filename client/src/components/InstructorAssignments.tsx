import { useMemo, useRef, useState, type ChangeEvent } from "react";
import {
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Loader2,
  Paperclip,
  Pencil,
  Plus,
  Save,
  Send,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import PythonRunner from "@/components/PythonRunner";
import { trpc, LIVE_REFETCH_INTERVAL } from "@/lib/trpc";
import { API_BASE_URL } from "@/const";
import {
  ASSIGNMENT_STATUS_LABELS,
  ASSIGNMENT_SUBMISSION_TYPE_LABELS,
  ASSIGNMENT_SUBMISSION_TYPES,
  ASSIGNMENT_TARGET_LABELS,
  QUICK_FEEDBACK_PHRASES,
  parseLineComments,
  type AssignmentStatus,
  type AssignmentSubmissionType,
  type LineComment,
} from "@shared/assignments";

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ACCEPT_FILES =
  ".pdf,.png,.jpg,.jpeg,.webp,.gif,.txt,.py,.js,.mjs,.cjs,.ts,.tsx,.jsx,.html,.htm,.css,.json,.xml,.md,.java,.cpp,.cc,.c,.h,.hpp,.cs,.sql,.sh,.yml,.yaml";
const ALLOWED_EXTENSION =
  /\.(pdf|png|jpe?g|webp|gif|txt|py|js|mjs|cjs|ts|tsx|jsx|html?|css|json|xml|md|java|cpp|cc|c|h|hpp|cs|sql|sh|ya?ml)$/i;

type SessionOption = {
  id: number;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
};

type StudentOption = {
  id: number;
  name: string;
  courses: string[];
};

type Props = {
  groupId: number;
  courses: string[];
  sessions: SessionOption[];
  students?: StudentOption[];
};

type AttachmentView = {
  id: number;
  kind: string;
  originalName: string;
  mimeType: string;
  size: number;
};

type AttachmentUpload = {
  kind: "image" | "file";
  name: string;
  mimeType: string;
  dataBase64: string;
};

type SubmissionView = {
  id: number;
  studentId: number;
  studentName: string;
  status: "submitted" | "graded" | "returned";
  late: boolean;
  grade: number | null;
  feedback: string | null;
  lineComments?: string | LineComment[] | null;
  submittedAt: string | Date;
  textResponse: string | null;
  codeResponse: string | null;
  fileId: number | null;
  fileName: string | null;
  fileMimeType?: string | null;
};

type AssignmentView = {
  id: number;
  title: string;
  instructions: string;
  course: string;
  sessionId: number | null;
  submissionType: AssignmentSubmissionType;
  status: AssignmentStatus;
  notifyParent: boolean;
  targetMode: "group" | "students";
  targetStudentIds: string | number[] | null;
  dueAt: string | Date | null;
  maxGrade: number;
  sourceLessonId?: string | null;
  attachments?: AttachmentView[];
  submissions: SubmissionView[];
  notSubmittedCount?: number;
};

function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? "");
      const comma = result.indexOf(",");
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(new Error("تعذر قراءة الملف."));
    reader.readAsDataURL(file);
  });
}

function inferMimeType(file: File): string {
  if (file.type) return file.type;
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".py")) return "text/x-python";
  if (lower.endsWith(".pdf")) return "application/pdf";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".gif")) return "image/gif";
  if (lower.endsWith(".html") || lower.endsWith(".htm")) return "text/html";
  if (lower.endsWith(".css")) return "text/css";
  if (lower.endsWith(".js") || lower.endsWith(".mjs") || lower.endsWith(".cjs"))
    return "text/javascript";
  if (lower.endsWith(".json")) return "application/json";
  return "text/plain";
}

function toDateTimeLocal(value: string | Date | null | undefined): string {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const shifted = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return shifted.toISOString().slice(0, 16);
}

function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("ar-EG", {
    timeZone: "Africa/Cairo",
    dateStyle: "medium",
    timeStyle: "short",
    numberingSystem: "latn",
  }).format(date);
}

export function SubmissionGradingDialog({
  submission,
  maxGrade,
  onClose,
  onSaved,
}: {
  submission: SubmissionView | null;
  maxGrade: number;
  onClose: () => void;
  onSaved: () => void | Promise<void>;
}) {
  const [grade, setGrade] = useState(
    submission?.grade == null ? "" : String(submission.grade),
  );
  const [feedback, setFeedback] = useState(submission?.feedback ?? "");
  const [lineComments, setLineComments] = useState<LineComment[]>(() =>
    parseLineComments(submission?.lineComments ?? null),
  );
  const [lineNumber, setLineNumber] = useState("1");
  const [lineText, setLineText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [gradeError, setGradeError] = useState<string | null>(null);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const gradeMutation = trpc.instructor.gradeSubmission.useMutation({
    onSuccess: async () => {
      toast.success("تم حفظ المراجعة");
      await onSaved();
      onClose();
    },
    onError: mutationError => setError(mutationError.message),
  });

  if (!submission) return null;

  const addLineComment = () => {
    const line = Number(lineNumber);
    if (!Number.isInteger(line) || line < 1) {
      setError("اكتب رقم سطر صحيح");
      return;
    }
    if (!lineText.trim()) {
      setError("اكتب نص التعليق على السطر");
      return;
    }
    setLineComments(current => [
      ...current,
      { line, comment: lineText.trim() },
    ]);
    setLineText("");
    setError(null);
    setFeedbackError(null);
  };

  const submitReview = (decision: "graded" | "returned") => {
    setError(null);
    if (decision === "graded") {
      setFeedbackError(null);
      if (grade.trim() === "") {
        setGradeError("اكتب الدرجة");
        return;
      }
      const numericGrade = Number(grade);
      if (
        !Number.isInteger(numericGrade) ||
        numericGrade < 0 ||
        numericGrade > maxGrade
      ) {
        setGradeError(`الدرجة يجب أن تكون رقمًا صحيحًا بين 0 و ${maxGrade}`);
        return;
      }
      setGradeError(null);
      gradeMutation.mutate({
        submissionId: submission.id,
        decision,
        grade: numericGrade,
        feedback,
        lineComments,
      });
    } else {
      setGradeError(null);
      if (!feedback.trim() && lineComments.length === 0) {
        setFeedbackError("اكتب تعليقًا قبل الإرجاع");
        return;
      }
      setFeedbackError(null);
      gradeMutation.mutate({
        submissionId: submission.id,
        decision,
        grade: null,
        feedback,
        lineComments,
      });
    }
  };

  const fileUrl = `${API_BASE_URL}/api/assignment-files/${submission.fileId}`;

  return (
    <Dialog open onOpenChange={open => !open && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-4xl overflow-y-auto" dir="rtl">
        <DialogHeader>
          <DialogTitle>مراجعة تسليم: {submission.studentName}</DialogTitle>
          <DialogDescription>
            {formatDateTime(submission.submittedAt)}
            {submission.late ? " · متأخر" : ""}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 text-start">
          {submission.codeResponse ? (
            <div>
              <div className="mb-1 text-xs font-semibold">كود الطالب</div>
              <PythonRunner
                key={`code-${submission.id}`}
                code={submission.codeResponse}
                value={submission.codeResponse}
                readOnly
                exampleLabel="كود الطالب"
                runLabel="Run"
                copyLabel="نسخ"
              />
            </div>
          ) : null}
          {submission.textResponse ? (
            <div>
              <div className="mb-1 text-xs font-semibold">إجابة الطالب</div>
              <p className="whitespace-pre-wrap rounded-xl bg-muted/40 px-3 py-2 text-sm leading-7">
                {submission.textResponse}
              </p>
            </div>
          ) : null}
          {submission.fileId ? (
            <div className="rounded-xl border border-border/70 p-3">
              <div className="mb-2 text-xs font-semibold">ملف الطالب</div>
              {(submission.fileMimeType ?? "").startsWith("image/") ? (
                <a href={fileUrl} target="_blank" rel="noreferrer">
                  <img
                    src={`${fileUrl}?inline=1`}
                    alt={submission.fileName ?? "ملف التسليم"}
                    className="max-h-72 max-w-full rounded-xl border border-border/60 object-contain"
                  />
                </a>
              ) : null}
              <a
                href={fileUrl}
                className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary underline-offset-4 hover:underline"
              >
                <Download className="h-4 w-4" />
                {submission.fileName ?? "تحميل الملف"}
              </a>
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-[140px_1fr]">
            <div>
              <Label htmlFor={`grade-${submission.id}`} className="mb-1 block text-xs">
                الدرجة / {maxGrade}
              </Label>
              <Input
                id={`grade-${submission.id}`}
                type="number"
                min={0}
                max={maxGrade}
                value={grade}
                aria-invalid={Boolean(gradeError)}
                onChange={event => {
                  setGrade(event.target.value);
                  setGradeError(null);
                }}
              />
              {gradeError ? (
                <p role="alert" className="mt-1 text-xs text-destructive">
                  {gradeError}
                </p>
              ) : null}
            </div>
            <div>
              <Label htmlFor={`feedback-${submission.id}`} className="mb-1 block text-xs">
                تعليق المدرب (اختياري)
              </Label>
              <Textarea
                id={`feedback-${submission.id}`}
                value={feedback}
                onChange={event => {
                  setFeedback(event.target.value);
                  setFeedbackError(null);
                }}
                rows={2}
                placeholder="اكتب تعليقًا للطالب"
                aria-invalid={Boolean(feedbackError)}
              />
              {feedbackError ? (
                <p role="alert" className="mt-1 text-xs text-destructive">
                  {feedbackError}
                </p>
              ) : null}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {QUICK_FEEDBACK_PHRASES.map(phrase => (
                  <Button
                    key={phrase}
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 rounded-full px-3 text-xs"
                    onClick={() => {
                      setFeedback(phrase);
                      setFeedbackError(null);
                    }}
                  >
                    {phrase}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border/70 p-3">
            <div className="mb-2 text-xs font-semibold">
              تعليقات على أسطر محددة من الكود
            </div>
            {lineComments.length > 0 ? (
              <div className="mb-2 space-y-1 text-xs">
                {lineComments.map((comment, index) => (
                  <div
                    key={`${comment.line}-${index}`}
                    className="flex items-center justify-between gap-2 rounded-lg bg-muted/40 px-2 py-1"
                  >
                    <span>
                      سطر {comment.line}: {comment.comment}
                    </span>
                    <button
                      type="button"
                      className="text-destructive"
                      onClick={() =>
                        setLineComments(current =>
                          current.filter((_, itemIndex) => itemIndex !== index),
                        )
                      }
                    >
                      حذف
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mb-2 text-[11px] text-muted-foreground">
                لا توجد تعليقات على الأسطر بعد.
              </p>
            )}
            <div className="flex flex-wrap items-end gap-2">
              <div className="w-24">
                <Label htmlFor={`line-no-${submission.id}`} className="mb-1 block text-[11px]">
                  رقم السطر
                </Label>
                <Input
                  id={`line-no-${submission.id}`}
                  type="number"
                  min={1}
                  value={lineNumber}
                  onChange={event => setLineNumber(event.target.value)}
                  className="h-9"
                />
              </div>
              <div className="min-w-[180px] flex-1">
                <Label htmlFor={`line-text-${submission.id}`} className="mb-1 block text-[11px]">
                  التعليق على السطر
                </Label>
                <Input
                  id={`line-text-${submission.id}`}
                  value={lineText}
                  onChange={event => setLineText(event.target.value)}
                  className="h-9"
                  placeholder="مثال: استخدم range هنا"
                />
              </div>
              <Button type="button" size="sm" variant="outline" onClick={addLineComment}>
                إضافة تعليق
              </Button>
            </div>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive"
            >
              {error}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              disabled={gradeMutation.isPending}
              onClick={() => submitReview("graded")}
            >
              {gradeMutation.isPending ? (
                <Loader2 className="me-2 h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="me-2 h-4 w-4" />
              )}
              تم التصحيح
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={gradeMutation.isPending}
              onClick={() => submitReview("returned")}
            >
              يعاد للتعديل
            </Button>
            <Button type="button" variant="ghost" onClick={onClose}>
              إلغاء
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function InstructorAssignments({
  groupId,
  courses,
  sessions,
  students = [],
}: Props) {
  const utils = trpc.useUtils();
  const list = trpc.instructor.assignments.useQuery(
    { groupId },
    {
      retry: false,
      refetchInterval: LIVE_REFETCH_INTERVAL,
    },
  );
  const create = trpc.instructor.createAssignment.useMutation({
    onSuccess: async () => {
      toast.success("تم حفظ الواجب");
      setOpen(false);
      reset();
      await Promise.all([
        utils.instructor.assignments.invalidate({ groupId }),
        utils.instructor.pendingAssignments.invalidate(),
      ]);
    },
    onError: error => toast.error(error.message),
  });
  const update = trpc.instructor.updateAssignment.useMutation({
    onSuccess: async () => {
      toast.success("تم تحديث الواجب");
      setOpen(false);
      reset();
      await Promise.all([
        utils.instructor.assignments.invalidate({ groupId }),
        utils.instructor.pendingAssignments.invalidate(),
      ]);
    },
    onError: error => toast.error(error.message),
  });

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [course, setCourse] = useState(courses[0] ?? "Python");
  const [sessionId, setSessionId] = useState("none");
  const [dueAt, setDueAt] = useState("");
  const [maxGrade, setMaxGrade] = useState("10");
  const [submissionType, setSubmissionType] = useState<AssignmentSubmissionType>(
    courses.includes("Python") ? "python_code" : "text",
  );
  const [notifyParent, setNotifyParent] = useState(false);
  const [targetMode, setTargetMode] = useState<"group" | "students">("group");
  const [targetStudentIds, setTargetStudentIds] = useState<number[]>([]);
  const [attachments, setAttachments] = useState<AttachmentUpload[]>([]);
  const [existingAttachments, setExistingAttachments] = useState<AttachmentView[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [gradingSubmission, setGradingSubmission] = useState<{
    submission: SubmissionView;
    maxGrade: number;
  } | null>(null);
  const [gradingAssignmentId, setGradingAssignmentId] = useState<number | null>(
    null,
  );

  const reset = () => {
    setEditingId(null);
    setTitle("");
    setInstructions("");
    setCourse(courses[0] ?? "Python");
    setSessionId("none");
    setDueAt("");
    setMaxGrade("10");
    setSubmissionType(courses.includes("Python") ? "python_code" : "text");
    setNotifyParent(false);
    setTargetMode("group");
    setTargetStudentIds([]);
    setAttachments([]);
    setExistingAttachments([]);
    setFileError(null);
  };

  const startEdit = (assignment: AssignmentView) => {
    setEditingId(assignment.id);
    setTitle(assignment.title);
    setInstructions(assignment.instructions);
    setCourse(assignment.course);
    setSessionId(assignment.sessionId ? String(assignment.sessionId) : "none");
    setDueAt(toDateTimeLocal(assignment.dueAt));
    setMaxGrade(String(assignment.maxGrade));
    setSubmissionType(assignment.submissionType ?? "text");
    setNotifyParent(Boolean(assignment.notifyParent));
    setTargetMode(assignment.targetMode ?? "group");
    let ids: number[] = [];
    if (Array.isArray(assignment.targetStudentIds)) {
      ids = assignment.targetStudentIds.map(Number);
    } else if (typeof assignment.targetStudentIds === "string") {
      try {
        const parsed = JSON.parse(assignment.targetStudentIds) as unknown;
        if (Array.isArray(parsed)) ids = parsed.map(Number);
      } catch {
        ids = [];
      }
    }
    setTargetStudentIds(ids);
    setAttachments([]);
    setExistingAttachments(assignment.attachments ?? []);
    setFileError(null);
    setOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const pickAttachments = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;
    const next: AttachmentUpload[] = [];
    for (const chosen of files) {
      if (chosen.size > MAX_FILE_BYTES) {
        setFileError("حجم الملف أكبر من 10MB.");
        return;
      }
      if (!ALLOWED_EXTENSION.test(chosen.name)) {
        setFileError(
          "نوع الملف غير مسموح. المسموح: صور، PDF، أو ملفات كود.",
        );
        return;
      }
      try {
        const mimeType = inferMimeType(chosen);
        next.push({
          kind: mimeType.startsWith("image/") ? "image" : "file",
          name: chosen.name,
          mimeType,
          dataBase64: await readFile(chosen),
        });
      } catch (error) {
        setFileError(
          error instanceof Error ? error.message : "تعذر قراءة الملف.",
        );
        return;
      }
    }
    setAttachments(current => [...current, ...next]);
    setFileError(null);
  };

  const save = (status: AssignmentStatus) => {
    if (title.trim().length < 2) {
      toast.error("اكتب عنوان الواجب");
      return;
    }
    if (instructions.trim().length < 1) {
      toast.error("اكتب تعليمات الواجب");
      return;
    }
    const parsedMax = Number(maxGrade);
    if (!Number.isInteger(parsedMax) || parsedMax < 1) {
      toast.error("الدرجة العظمى يجب أن تكون رقمًا موجبًا");
      return;
    }
    if (targetMode === "students" && targetStudentIds.length === 0) {
      toast.error("اختر طالبًا واحدًا على الأقل");
      return;
    }
    const payload = {
      groupId,
      course: course as "Scratch" | "Robotics" | "Web" | "Python" | "Grade10" | "Grade11",
      sessionId: sessionId === "none" ? null : Number(sessionId),
      title: title.trim(),
      instructions: instructions.trim(),
      submissionType,
      status,
      notifyParent,
      targetMode,
      targetStudentIds:
        targetMode === "students" ? targetStudentIds : undefined,
      dueAt,
      maxGrade: parsedMax,
      attachments,
    };
    if (editingId) {
      update.mutate({ id: editingId, ...payload });
    } else {
      create.mutate(payload);
    }
  };

  const assignments = (list.data?.assignments ?? []) as AssignmentView[];
  const pending = useMemo(
    () =>
      assignments
        .flatMap(assignment =>
          assignment.submissions
            .filter(submission => submission.status === "submitted")
            .map(submission => ({
              assignment,
              submission,
            })),
        )
        .sort(
          (left, right) =>
            new Date(left.submission.submittedAt).getTime() -
            new Date(right.submission.submittedAt).getTime(),
        ),
    [assignments],
  );

  const toggleTargetStudent = (studentId: number) => {
    setTargetStudentIds(current =>
      current.includes(studentId)
        ? current.filter(id => id !== studentId)
        : [...current, studentId],
    );
  };

  return (
    <Card className="rounded-3xl" dir="rtl">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
        <div>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            الواجبات
          </CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            أنشئ الواجبات وانشرها أو احفظها كمسودة، وراجع تسليمات الطلاب
            وصححها.
          </p>
        </div>
        <Button
          type="button"
          className="rounded-2xl gap-1"
          onClick={() => {
            reset();
            setOpen(value => !value);
          }}
        >
          <Plus className="me-1 h-4 w-4" />
          واجب جديد
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {open ? (
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
            <h3 className="mb-3 font-semibold">
              {editingId ? "تعديل الواجب" : "واجب جديد"}
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="assignment-title" className="mb-1 block text-xs">
                  العنوان *
                </Label>
                <Input
                  id="assignment-title"
                  value={title}
                  onChange={event => setTitle(event.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="assignment-instructions" className="mb-1 block text-xs">
                  التعليمات *
                </Label>
                <Textarea
                  id="assignment-instructions"
                  value={instructions}
                  onChange={event => setInstructions(event.target.value)}
                  rows={4}
                />
              </div>
              <div className="sm:col-span-2">
                <Label className="mb-1 block text-xs">
                  صور وملفات مرفقة بالتعليمات (اختياري)
                </Label>
                <input
                  ref={fileRef}
                  type="file"
                  multiple
                  accept={ACCEPT_FILES}
                  className="hidden"
                  onChange={pickAttachments}
                />
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => fileRef.current?.click()}
                  >
                    <Upload className="me-2 h-3.5 w-3.5" />
                    إضافة صور / ملفات
                  </Button>
                  <span className="text-[11px] text-muted-foreground">
                    الحد الأقصى 10MB لكل ملف — صور أو PDF أو ملفات كود
                  </span>
                </div>
                {fileError ? (
                  <p className="mt-2 text-xs text-destructive">{fileError}</p>
                ) : null}
                {existingAttachments.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {existingAttachments.map(attachment => (
                      <a
                        key={attachment.id}
                        href={`${API_BASE_URL}/api/assignment-attachments/${attachment.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full border border-border bg-background px-2 py-1 text-[11px]"
                      >
                        {attachment.originalName}
                      </a>
                    ))}
                  </div>
                ) : null}
                {attachments.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {attachments.map((attachment, index) => (
                      <span
                        key={`${attachment.name}-${index}`}
                        className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-background px-2 py-1 text-[11px]"
                      >
                        {attachment.name}
                        <button
                          type="button"
                          className="text-destructive"
                          onClick={() =>
                            setAttachments(current =>
                              current.filter((_, itemIndex) => itemIndex !== index),
                            )
                          }
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
              <div>
                <Label className="mb-1 block text-xs">الكورس</Label>
                <Select value={course} onValueChange={setCourse}>
                  <SelectTrigger className="h-10 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map(item => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="mb-1 block text-xs">نوع التسليم</Label>
                <Select
                  value={submissionType}
                  onValueChange={value =>
                    setSubmissionType(value as AssignmentSubmissionType)
                  }
                >
                  <SelectTrigger className="h-10 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ASSIGNMENT_SUBMISSION_TYPES.map(type => (
                      <SelectItem key={type} value={type}>
                        {ASSIGNMENT_SUBMISSION_TYPE_LABELS[type]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="mb-1 block text-xs">الحصة (اختياري)</Label>
                <Select value={sessionId} onValueChange={setSessionId}>
                  <SelectTrigger className="h-10 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">بدون حصة محددة</SelectItem>
                    {sessions.map(session => (
                      <SelectItem key={session.id} value={String(session.id)}>
                        {`حصة #${session.id} · ${session.startTime}–${session.endTime}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="assignment-due" className="mb-1 block text-xs">
                  موعد التسليم (اختياري)
                </Label>
                <Input
                  id="assignment-due"
                  type="datetime-local"
                  value={dueAt}
                  onChange={event => setDueAt(event.target.value)}
                  className="h-10 rounded-xl"
                />
              </div>
              <div>
                <Label htmlFor="assignment-max" className="mb-1 block text-xs">
                  الدرجة العظمى
                </Label>
                <Input
                  id="assignment-max"
                  type="number"
                  min={1}
                  max={1000}
                  value={maxGrade}
                  onChange={event => setMaxGrade(event.target.value)}
                  className="h-10 rounded-xl"
                />
              </div>
              <div className="sm:col-span-2">
                <Label className="mb-1 block text-xs">المستهدفون</Label>
                <Select
                  value={targetMode}
                  onValueChange={value =>
                    setTargetMode(value as "group" | "students")
                  }
                >
                  <SelectTrigger className="h-10 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="group">
                      {ASSIGNMENT_TARGET_LABELS.group}
                    </SelectItem>
                    <SelectItem value="students">
                      {ASSIGNMENT_TARGET_LABELS.students}
                    </SelectItem>
                  </SelectContent>
                </Select>
                {targetMode === "students" ? (
                  <div className="mt-2 grid gap-1.5 rounded-xl border border-border/70 bg-background p-3 sm:grid-cols-2">
                    {students.length === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        لا يوجد طلاب في هذه المجموعة.
                      </p>
                    ) : (
                      students.map(student => (
                        <label
                          key={student.id}
                          className="flex cursor-pointer items-center gap-2 text-xs"
                        >
                          <input
                            type="checkbox"
                            checked={targetStudentIds.includes(student.id)}
                            onChange={() => toggleTargetStudent(student.id)}
                          />
                          {student.name}
                        </label>
                      ))
                    )}
                  </div>
                ) : null}
              </div>
              <div className="sm:col-span-2">
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={notifyParent}
                    onChange={event => setNotifyParent(event.target.checked)}
                  />
                  إرسال رسالة لولي الأمر عند النشر وعند التصحيح
                </label>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                className="rounded-xl"
                disabled={create.isPending || update.isPending}
                onClick={() => save("draft")}
              >
                {create.isPending || update.isPending ? (
                  <Loader2 className="me-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="me-2 h-4 w-4" />
                )}
                حفظ كمسودة
              </Button>
              <Button
                type="button"
                className="rounded-xl"
                disabled={create.isPending || update.isPending}
                onClick={() => save("published")}
              >
                <Send className="me-2 h-4 w-4" />
                نشر مباشر
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setOpen(false);
                  reset();
                }}
              >
                إلغاء
              </Button>
            </div>
          </div>
        ) : null}

        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-lg font-bold">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              واجبات تحتاج تصحيح
            </h3>
            <Badge variant="secondary">{pending.length} بانتظار التصحيح</Badge>
          </div>
          {pending.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
              لا توجد تسليمات تحتاج تصحيح حاليًا.
            </p>
          ) : (
            <div className="space-y-2">
              {pending.map(({ assignment, submission }) => (
                <div
                  key={`${assignment.id}-${submission.id}`}
                  className="flex flex-col justify-between gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-3 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                      <span>{submission.studentName}</span>
                      <span className="text-xs font-normal text-muted-foreground">
                        {assignment.title}
                      </span>
                      {submission.late ? (
                        <Badge variant="destructive">متأخر</Badge>
                      ) : null}
                    </div>
                    <div className="mt-0.5 text-[11px] text-muted-foreground">
                      سُلّم في {formatDateTime(submission.submittedAt)}
                    </div>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    className="rounded-xl"
                    onClick={() => {
                      setGradingAssignmentId(assignment.id);
                      setGradingSubmission({
                        submission,
                        maxGrade: assignment.maxGrade,
                      });
                    }}
                  >
                    فتح التسليم
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>

        {list.isLoading ? (
          <p className="text-sm text-muted-foreground">جارٍ تحميل الواجبات…</p>
        ) : list.isError ? (
          <p className="text-sm text-destructive">تعذر تحميل الواجبات.</p>
        ) : assignments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            لا توجد واجبات بعد. أنشئ أول واجب من الأعلى.
          </div>
        ) : (
          assignments.map(assignment => {
            const attachments = assignment.attachments ?? [];
            return (
              <div
                key={assignment.id}
                className="rounded-2xl border border-border/70 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold">{assignment.title}</h3>
                      <Badge variant="secondary">{assignment.course}</Badge>
                      <Badge
                        variant={
                          assignment.status === "draft"
                            ? "outline"
                            : "default"
                        }
                      >
                        {ASSIGNMENT_STATUS_LABELS[
                          assignment.status ?? "published"
                        ]}
                      </Badge>
                      <Badge variant="outline">
                        {
                          ASSIGNMENT_SUBMISSION_TYPE_LABELS[
                            assignment.submissionType ?? "text"
                          ]
                        }
                      </Badge>
                      {assignment.sourceLessonId ? (
                        <Badge variant="outline">من المقرر تلقائيًا</Badge>
                      ) : null}
                    </div>
                    <div className="mt-1 flex flex-wrap gap-3 text-xs text-muted-foreground">
                      <span>
                        {assignment.dueAt
                          ? `موعد التسليم: ${formatDateTime(assignment.dueAt)}`
                          : "بدون موعد تسليم"}
                      </span>
                      <span>الدرجة العظمى: {assignment.maxGrade}</span>
                      <span>
                        المستهدفون:{" "}
                        {ASSIGNMENT_TARGET_LABELS[
                          assignment.targetMode ?? "group"
                        ]}
                      </span>
                      {assignment.notifyParent ? (
                        <span>إشعار ولي الأمر مفعّل</span>
                      ) : null}
                    </div>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="gap-1"
                    onClick={() => startEdit(assignment)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    تعديل
                  </Button>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                  {assignment.instructions}
                </p>
                {attachments.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {attachments.map(attachment =>
                      attachment.kind === "image" ? (
                        <a
                          key={attachment.id}
                          href={`${API_BASE_URL}/api/assignment-attachments/${attachment.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="overflow-hidden rounded-lg border border-border/60"
                        >
                          <img
                            src={`${API_BASE_URL}/api/assignment-attachments/${attachment.id}`}
                            alt={attachment.originalName}
                            className="h-20 w-28 object-cover"
                          />
                        </a>
                      ) : (
                        <a
                          key={attachment.id}
                          href={`${API_BASE_URL}/api/assignment-attachments/${attachment.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-1 text-[11px] font-semibold text-primary"
                        >
                          <Paperclip className="h-3 w-3" />
                          {attachment.originalName}
                        </a>
                      ),
                    )}
                  </div>
                ) : null}
                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {assignment.submissions.length} تسليم
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                    <Clock className="h-3.5 w-3.5" />
                    لم يُسلَّم بعد: {assignment.notSubmittedCount ?? 0}
                  </span>
                  {assignment.sessionId ? (
                    <span className="text-muted-foreground">
                      حصة #{assignment.sessionId}
                    </span>
                  ) : null}
                </div>
                {assignment.submissions.length > 0 ? (
                  <div className="mt-3 space-y-1.5">
                    {assignment.submissions.map(submission => (
                      <div
                        key={submission.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/60 bg-muted/20 px-3 py-2 text-xs"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold">
                            {submission.studentName}
                          </span>
                          <Badge
                            variant={
                              submission.status === "graded"
                                ? "default"
                                : submission.status === "returned"
                                  ? "destructive"
                                  : "secondary"
                            }
                          >
                            {submission.status === "graded"
                              ? "تم التصحيح"
                              : submission.status === "returned"
                                ? "يعاد للتعديل"
                                : "تم التسليم"}
                          </Badge>
                          {submission.late ? (
                            <Badge variant="destructive">متأخر</Badge>
                          ) : null}
                          {submission.grade != null ? (
                            <span className="font-semibold">
                              {submission.grade} / {assignment.maxGrade}
                            </span>
                          ) : null}
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setGradingAssignmentId(assignment.id);
                            setGradingSubmission({
                              submission,
                              maxGrade: assignment.maxGrade,
                            });
                          }}
                        >
                          {submission.status === "submitted"
                            ? "تصحيح"
                            : "عرض / تعديل"}
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })
        )}
      </CardContent>

      {gradingSubmission ? (
        <SubmissionGradingDialog
          key={gradingSubmission.submission.id}
          submission={gradingSubmission.submission}
          maxGrade={gradingSubmission.maxGrade}
          onClose={() => {
            setGradingSubmission(null);
            setGradingAssignmentId(null);
          }}
          onSaved={async () => {
            await Promise.all([
              utils.instructor.assignments.invalidate({ groupId }),
              utils.instructor.assignments.invalidate(),
              utils.instructor.pendingAssignments.invalidate(),
            ]);
            if (gradingAssignmentId) {
              await utils.instructor.assignments.invalidate({
                groupId: gradingAssignmentId,
              });
            }
          }}
        />
      ) : null}
    </Card>
  );
}
