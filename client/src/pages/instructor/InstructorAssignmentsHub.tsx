import { useState } from "react";
import { CheckCircle2, Clock, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SubmissionGradingDialog } from "@/components/InstructorAssignments";
import { trpc } from "@/lib/trpc";
import { EmptyBlock, LoadingBlock } from "./shared";

type PendingSubmission = {
  id: number;
  studentId: number;
  studentName: string;
  status: "submitted" | "graded" | "returned";
  late: boolean;
  grade: number | null;
  feedback: string | null;
  lineComments?: string | null;
  submittedAt: string | Date;
  textResponse: string | null;
  codeResponse: string | null;
  fileId: number | null;
  fileName: string | null;
  fileMimeType?: string | null;
  groupId: number;
  groupName: string;
  assignmentTitle: string;
  assignmentCourse: string;
  assignmentMaxGrade: number;
  assignmentSubmissionType: string;
};

function formatDateTime(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("ar-EG", {
    timeZone: "Africa/Cairo",
    dateStyle: "medium",
    timeStyle: "short",
    numberingSystem: "latn",
  }).format(date);
}

export default function InstructorAssignmentsHub() {
  const utils = trpc.useUtils();
  const query = trpc.instructor.pendingAssignments.useQuery(undefined, {
    retry: false,
    refetchInterval: 5_000,
  });
  const [selected, setSelected] = useState<{
    submission: PendingSubmission;
    maxGrade: number;
  } | null>(null);

  if (query.isLoading) {
    return <LoadingBlock label="جارٍ تحميل الواجبات والتسليمات…" />;
  }
  if (query.isError || !query.data) {
    return (
      <EmptyBlock
        icon={FileText}
        title="تعذر تحميل الواجبات"
        description="حدث خطأ أثناء تحميل الواجبات. جرّب تحديث الصفحة."
      />
    );
  }

  const pending = (query.data.pending ?? []) as PendingSubmission[];
  const assignments = query.data.assignments ?? [];

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold md:text-3xl">
          <CheckCircle2 className="h-6 w-6 text-primary" />
          واجبات تحتاج تصحيح
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          التسليمات المنتظرة مرتبة من الأقدم إلى الأحدث، مع عدّاد «لم يُسلَّم
          بعد» لكل واجب.
        </p>
      </div>

      <Card className="rounded-3xl">
        <CardContent className="space-y-3 p-4 md:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold">التسليمات المنتظرة</h2>
            <Badge variant="secondary">{pending.length} بانتظار التصحيح</Badge>
          </div>
          {pending.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              لا توجد تسليمات تحتاج تصحيح حاليًا.
            </p>
          ) : (
            <div className="space-y-2">
              {pending.map(submission => (
                <div
                  key={submission.id}
                  className="flex flex-col justify-between gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-3 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                      <span>{submission.studentName}</span>
                      <span className="text-xs font-normal text-muted-foreground">
                        {submission.groupName} · {submission.assignmentTitle}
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
                    onClick={() =>
                      setSelected({
                        submission,
                        maxGrade: submission.assignmentMaxGrade,
                      })
                    }
                  >
                    فتح التسليم
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="rounded-3xl">
        <CardContent className="space-y-3 p-4 md:p-5">
          <h2 className="font-bold">كل الواجبات</h2>
          {assignments.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              لا توجد واجبات في مجموعاتك بعد.
            </p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {(assignments as Array<{
                id: number;
                title: string;
                groupName?: string | null;
                dueAt?: string | Date | null;
                notSubmittedCount?: number;
                submissions: unknown[];
              }>).map(assignment => (
                <div
                  key={assignment.id}
                  className="rounded-2xl border border-border/70 p-3"
                >
                  <div className="font-semibold">{assignment.title}</div>
                  <div className="mt-1 flex flex-wrap gap-3 text-xs text-muted-foreground">
                    <span>{assignment.groupName ?? "—"}</span>
                    {assignment.dueAt ? (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDateTime(assignment.dueAt)}
                      </span>
                    ) : null}
                    <span className="font-semibold text-amber-700 dark:text-amber-300">
                      لم يُسلَّم بعد: {assignment.notSubmittedCount ?? 0}
                    </span>
                    <span>{assignment.submissions.length} تسليم</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {selected ? (
        <SubmissionGradingDialog
          key={selected.submission.id}
          submission={selected.submission}
          maxGrade={selected.maxGrade}
          onClose={() => setSelected(null)}
          onSaved={async () => {
            await utils.instructor.pendingAssignments.invalidate();
            await utils.instructor.assignments.invalidate();
          }}
        />
      ) : null}
    </div>
  );
}
