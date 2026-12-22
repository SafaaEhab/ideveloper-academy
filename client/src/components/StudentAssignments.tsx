import { useMemo, useRef, useState, type ChangeEvent } from "react";
import {
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Loader2,
  RotateCcw,
  Send,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import PythonRunner from "@/components/PythonRunner";
import { trpc } from "@/lib/trpc";
import { API_BASE_URL } from "@/const";
import {
  ASSIGNMENT_SUBMISSION_TYPE_LABELS,
  parseLineComments,
  type AssignmentSubmissionType,
} from "@shared/assignments";

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ACCEPT_FILES =
  ".pdf,.png,.jpg,.jpeg,.webp,.gif,.txt,.py,.js,.mjs,.cjs,.ts,.tsx,.jsx,.html,.htm,.css,.json,.xml,.md,.java,.cpp,.cc,.c,.h,.hpp,.cs,.sql,.sh,.yml,.yaml";
const ALLOWED_EXTENSION =
  /\.(pdf|png|jpe?g|webp|gif|txt|py|js|mjs|cjs|ts|tsx|jsx|html?|css|json|xml|md|java|cpp|cc|c|h|hpp|cs|sql|sh|ya?ml)$/i;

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

function formatArabicDate(value: Date | string | null | undefined): string {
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

type AssignmentAttachmentView = {
  id: number;
  kind: string;
  originalName: string;
  mimeType: string;
  size: number;
  url?: string;
};

export default function StudentAssignments({
  course,
}: {
  course?: string | null;
}) {
  const utils = trpc.useUtils();
  const assignments = trpc.portal.assignments.useQuery(undefined, {
    retry: false,
    // Keep an open student tab in step with grading (acceptance: within 1s).
    refetchInterval: 500,
  });
  const submit = trpc.portal.submitAssignment.useMutation();

  const [openId, setOpenId] = useState<number | null>(null);
  const [text, setText] = useState("");
  const [code, setCode] = useState("");
  const [file, setFile] = useState<{
    name: string;
    mimeType: string;
    dataBase64: string;
  } | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // The portal shows one course at a time, so an assignment from another course
  // must not appear under the open curriculum.
  const rows = useMemo(() => {
    const all = assignments.data ?? [];
    return course ? all.filter(row => row.assignment.course === course) : all;
  }, [assignments.data, course]);

  const openForm = (row: (typeof rows)[number]) => {
    setOpenId(row.assignment.id);
    setText(row.submission?.textResponse ?? "");
    setCode(row.submission?.codeResponse ?? "# اكتب كود الحل هنا\n");
    setFile(null);
    setFileError(null);
    setFormError(null);
  };

  const pickFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0];
    event.target.value = "";
    if (!chosen) return;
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
      setFile({
        name: chosen.name,
        mimeType,
        dataBase64: await readFile(chosen),
      });
      setFileError(null);
    } catch (error) {
      setFileError(
        error instanceof Error ? error.message : "تعذر قراءة الملف.",
      );
    }
  };

  const send = async (row: (typeof rows)[number]) => {
    const type = ((row.assignment as { submissionType?: string })
      .submissionType ?? "text") as AssignmentSubmissionType;
    setFormError(null);
    if (type === "python_code" && !code.trim()) {
      setFormError("اكتب كود الحل أولًا");
      return;
    }
    if (type === "text" && !text.trim()) {
      setFormError("اكتب إجابة الواجب أولًا");
      return;
    }
    if (type === "file" && !file) {
      setFormError("ارفع ملف الحل أولًا");
      return;
    }
    try {
      await submit.mutateAsync({
        assignmentId: row.assignment.id,
        textResponse: type === "text" ? text.trim() : "",
        codeResponse: type === "python_code" ? code.trim() : "",
        file: type === "file" ? file : null,
      });
      toast.success("تم تسليم الواجب");
      setOpenId(null);
      setText("");
      setCode("");
      setFile(null);
      await utils.portal.assignments.invalidate();
      await utils.portal.performance?.invalidate?.();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "تعذر تسليم الواجب";
      setFormError(message);
      toast.error(message);
    }
  };

  if (assignments.isLoading) {
    return (
      <Card className="mb-6 rounded-3xl">
        <CardContent className="flex items-center gap-2 p-5 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> جارٍ تحميل الواجبات…
        </CardContent>
      </Card>
    );
  }

  if (assignments.isError) {
    return (
      <Card className="mb-6 rounded-3xl border-destructive/30">
        <CardContent className="p-5 text-sm text-destructive">
          تعذر تحميل الواجبات الآن. جرّب تحديث الصفحة.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mb-6 rounded-3xl" dir="rtl">
      <CardContent className="space-y-4 p-5">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <FileText className="h-5 w-5 text-primary" />
            واجباتي
          </h2>
          <p className="mt-1 text-xs leading-6 text-muted-foreground">
            كل واجباتك هنا مع حالتها وموعدها. سلّم إجابتك واحصل على الدرجة
            والتعليق من المدرب.
          </p>
        </div>

        {rows.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            لا توجد واجبات مطلوبة منك حاليًا.
          </div>
        ) : (
          <div className="space-y-3">
            {rows.map(row => {
              const assignment = row.assignment as typeof row.assignment & {
                submissionType?: AssignmentSubmissionType;
                status?: string;
                attachments?: AssignmentAttachmentView[];
              };
              const submission = row.submission as
                | (typeof row.submission & {
                    lineComments?: { line: number; comment: string }[];
                    fileMimeType?: string | null;
                  })
                | null;
              const type: AssignmentSubmissionType =
                assignment.submissionType ?? "text";
              const graded = submission?.status === "graded";
              const returned = submission?.status === "returned";
              const submitted = Boolean(submission);
              const statusLabel = graded
                ? "تم التصحيح"
                : returned
                  ? "يعاد للتعديل"
                  : submitted
                    ? "تم التسليم"
                    : "لم يُسلَّم";
              const duePassed =
                assignment.dueAt &&
                new Date(assignment.dueAt).getTime() < Date.now();
              const showLate =
                submission?.late || (!submitted && duePassed);
              const attachments = assignment.attachments ?? [];
              const lineComments = parseLineComments(
                (submission as { lineComments?: string | { line: number; comment: string }[] | null } | null)
                  ?.lineComments ?? null,
              );
              return (
                <div
                  key={assignment.id}
                  className="rounded-2xl border border-border/70 p-4"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold">{assignment.title}</h3>
                        <Badge
                          variant={
                            graded
                              ? "default"
                              : returned
                                ? "destructive"
                                : "secondary"
                          }
                        >
                          {statusLabel}
                        </Badge>
                        {showLate ? (
                          <Badge variant="destructive">متأخر</Badge>
                        ) : null}
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                          {assignment.course}
                        </span>
                        <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                          {ASSIGNMENT_SUBMISSION_TYPE_LABELS[type]}
                        </span>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-muted-foreground">
                        {assignment.instructions}
                      </p>
                      {attachments.length > 0 ? (
                        <div className="mt-3 space-y-2">
                          {attachments.map(attachment => {
                            const url = `${API_BASE_URL}${
                              attachment.url ??
                              `/api/assignment-attachments/${attachment.id}`
                            }`;
                            return (
                              <a
                                key={attachment.id}
                                href={url}
                                target="_blank"
                                rel="noreferrer"
                                className="flex min-h-11 w-full items-center gap-3 rounded-xl border border-border/70 bg-background/50 px-3 py-2.5 text-start text-sm font-semibold text-primary transition hover:border-primary/40"
                              >
                                {attachment.kind === "image" ? (
                                  <img
                                    src={url}
                                    alt=""
                                    loading="lazy"
                                    className="h-10 w-10 shrink-0 rounded-lg object-cover"
                                  />
                                ) : (
                                  <Download className="h-4 w-4 shrink-0" />
                                )}
                                <bdi dir="ltr" className="min-w-0 flex-1 break-all text-start">
                                  {attachment.originalName}
                                </bdi>
                                <Download className="h-4 w-4 shrink-0" />
                              </a>
                            );
                          })}
                        </div>
                      ) : null}
                      <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
                        {assignment.dueAt ? (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            موعد التسليم: {formatArabicDate(assignment.dueAt)}
                          </span>
                        ) : (
                          <span>بدون موعد تسليم</span>
                        )}
                        <span>الدرجة العظمى: {assignment.maxGrade}</span>
                      </div>

                      {graded || returned ? (
                        <div
                          className={`mt-3 rounded-xl px-3 py-2 text-sm ${
                            graded
                              ? "bg-emerald-500/10"
                              : "bg-rose-500/10"
                          }`}
                        >
                          {graded ? (
                            <span className="font-bold">
                              الدرجة:{" "}
                              <bdi dir="ltr" className="inline-block">
                                {submission?.grade} / {assignment.maxGrade}
                              </bdi>
                            </span>
                          ) : (
                            <span className="font-bold">يعاد للتعديل</span>
                          )}
                          {submission?.feedback ? (
                            <p className="mt-1 whitespace-pre-wrap break-words text-muted-foreground">
                              {submission.feedback}
                            </p>
                          ) : null}
                          {lineComments.length > 0 ? (
                            <div className="mt-2 space-y-1 text-xs">
                              {lineComments.map((comment, index) => (
                                <div
                                  key={`${comment.line}-${index}`}
                                  className="rounded-lg bg-background/60 px-2 py-1"
                                >
                                  <b>سطر {comment.line}:</b>{" "}
                                  {comment.comment}
                                </div>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      ) : null}

                      {submission?.textResponse ? (
                        <p className="mt-3 whitespace-pre-wrap break-words rounded-xl bg-muted/40 px-3 py-2 text-sm">
                          {submission.textResponse}
                        </p>
                      ) : null}
                      {submission?.codeResponse ? (
                        <pre
                          className="mt-3 max-h-64 overflow-auto rounded-xl bg-muted/40 p-3 text-xs"
                          dir="ltr"
                        >
                          {submission.codeResponse}
                        </pre>
                      ) : null}
                      {submission?.fileId ? (
                        <a
                          href={`${API_BASE_URL}/api/assignment-files/${submission.fileId}`}
                          className="mt-3 flex min-h-11 w-full items-center gap-2 rounded-xl border border-border/70 bg-background/50 px-3 py-2.5 text-start text-sm font-semibold text-primary transition hover:border-primary/40"
                        >
                          <Download className="h-4 w-4 shrink-0" />
                          {submission.fileName ? (
                            <bdi dir="ltr" className="min-w-0 flex-1 break-all text-start">
                              {submission.fileName}
                            </bdi>
                          ) : (
                            <span className="min-w-0 flex-1 text-start">ملف التسليم</span>
                          )}
                        </a>
                      ) : null}
                    </div>

                    {!graded && openId !== assignment.id ? (
                      <Button
                        type="button"
                        className="min-h-11 shrink-0 rounded-xl"
                        onClick={() => openForm(row)}
                      >
                        {submitted ? (
                          <>
                            <RotateCcw className="me-2 h-4 w-4" />
                            إعادة التسليم
                          </>
                        ) : (
                          <>
                            <Send className="me-2 h-4 w-4" />
                            تسليم
                          </>
                        )}
                      </Button>
                    ) : graded ? (
                      <Badge variant="outline" className="shrink-0">
                        <CheckCircle2 className="me-1 h-3.5 w-3.5" />
                        تم التصحيح
                      </Badge>
                    ) : null}
                  </div>

                  {openId === assignment.id && !graded ? (
                    <div className="mt-4 space-y-3 border-t border-border/70 pt-4">
                      {returned ? (
                        <p className="rounded-xl bg-amber-500/10 px-3 py-2 text-xs leading-6 text-amber-700 dark:text-amber-300">
                          المدرب أعاد الواجب للتعديل. راجع التعليق ثم أعد
                          التسليم.
                        </p>
                      ) : null}
                      {type === "python_code" ? (
                        <div>
                          <div className="mb-1.5 text-xs font-semibold">
                            كود الحل — جرّبه بزر «تشغيل» قبل التسليم
                          </div>
                          <PythonRunner
                            code={code}
                            value={code}
                            onChange={setCode}
                            exampleLabel="كود الحل"
                            runLabel="تشغيل"
                            copyLabel="نسخ"
                            hideCopy
                          />
                        </div>
                      ) : null}
                      {type === "text" ? (
                        <div>
                          <label
                            htmlFor={`answer-${assignment.id}`}
                            className="mb-1.5 block text-xs font-semibold"
                          >
                            إجابة الواجب
                          </label>
                          <Textarea
                            id={`answer-${assignment.id}`}
                            value={text}
                            onChange={event => setText(event.target.value)}
                            rows={4}
                            placeholder="اكتب إجابتك هنا"
                          />
                        </div>
                      ) : null}
                      {type === "file" ? (
                        <div className="rounded-xl border border-dashed border-border p-3">
                          <input
                            ref={fileRef}
                            type="file"
                            accept={ACCEPT_FILES}
                            className="hidden"
                            onChange={pickFile}
                          />
                          <div className="flex flex-wrap items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              className="rounded-xl"
                              onClick={() => fileRef.current?.click()}
                            >
                              <Upload className="me-2 h-4 w-4" />
                              اختيار ملف
                            </Button>
                            <span className="min-w-0 break-words text-xs text-muted-foreground">
                              {file ? (
                                <bdi dir="ltr" className="break-all">
                                  {file.name}
                                </bdi>
                              ) : (
                                "الحد الأقصى 10MB — صور أو PDF أو ملفات كود فقط"
                              )}
                            </span>
                            {file ? (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => setFile(null)}
                              >
                                إزالة
                              </Button>
                            ) : null}
                          </div>
                          {submission?.fileId ? (
                            <div className="mt-2 flex items-start gap-1 text-xs font-semibold text-primary">
                              <Download className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                              <span>
                                الملف الحالي:{" "}
                                {submission.fileName ? (
                                  <bdi dir="ltr" className="break-all">
                                    {submission.fileName}
                                  </bdi>
                                ) : null}
                              </span>
                            </div>
                          ) : null}
                          {fileError ? (
                            <p className="mt-2 text-xs text-destructive">
                              {fileError}
                            </p>
                          ) : null}
                        </div>
                      ) : null}
                      {formError ? (
                        <p
                          role="alert"
                          className="rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive"
                        >
                          {formError}
                        </p>
                      ) : null}
                      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                        <Button
                          type="button"
                          className="min-h-11 w-full rounded-xl sm:w-auto"
                          disabled={submit.isPending}
                          onClick={() => send(row)}
                        >
                          {submit.isPending ? (
                            <Loader2 className="me-2 h-4 w-4 animate-spin" />
                          ) : (
                            <Send className="me-2 h-4 w-4" />
                          )}
                          {submit.isPending ? "جارٍ التسليم…" : "تسليم"}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          className="min-h-11 w-full sm:w-auto"
                          onClick={() => setOpenId(null)}
                        >
                          إلغاء
                        </Button>
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
