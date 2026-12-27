import { useEffect, useState } from "react";
import { CheckCircle2, Lightbulb, PenLine, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Grade10QuestionCard from "@/components/Grade10QuestionCard";
import { renderGrade10PlatformQuestionContent } from "@/components/Grade10PlatformQuestionContent";
import type {
  Grade11EssayRecord,
  Grade11EssayStatus,
  Grade11QuestionRecord,
} from "@/lib/grade11Progress";

export type Grade11PlatformQuestionDataPrefix = "python" | "javascript";

export type Grade11PlatformObjectiveQuestion = {
  id: string;
  kind: "objective";
  prompt: string;
  explanation: string;
  options: string[];
  answer: number;
  lessonNumber?: number;
  lessonTitle?: string;
};

export type Grade11PlatformWrittenQuestion = {
  id: string;
  kind: "written";
  prompt: string;
  explanation: string;
  modelAnswerCode: string;
  lessonNumber?: number;
  lessonTitle?: string;
};

export type Grade11PlatformQuestion =
  | Grade11PlatformObjectiveQuestion
  | Grade11PlatformWrittenQuestion;

export type Grade11PlatformQuestionCardProps = {
  question: Grade11PlatformQuestion;
  headingIndex?: number;
  objectiveRecord?: Grade11QuestionRecord;
  onConfirmObjective: (selectedIndex: number) => void;
  writtenRecord?: Grade11EssayRecord;
  onUpdateWritten: (
    patch: Partial<Pick<Grade11EssayRecord, "attempt" | "revealed" | "status">>,
  ) => void;
  /** Language prefix for durable data attributes (python/javascript). */
  dataPrefix?: Grade11PlatformQuestionDataPrefix;
};

function prefixedAttributes(
  dataPrefix: Grade11PlatformQuestionDataPrefix,
  entries: Record<string, string | boolean>,
): Record<string, string | boolean> {
  const output: Record<string, string | boolean> = {};
  for (const [name, value] of Object.entries(entries)) {
    output[`data-${dataPrefix}-${name}`] = value;
  }
  return output;
}

function WrittenQuestionCard({
  question,
  headingIndex,
  record,
  onUpdate,
  dataPrefix,
}: {
  question: Grade11PlatformWrittenQuestion;
  headingIndex?: number;
  record?: Grade11EssayRecord;
  onUpdate: (
    patch: Partial<Pick<Grade11EssayRecord, "attempt" | "revealed" | "status">>,
  ) => void;
  dataPrefix: Grade11PlatformQuestionDataPrefix;
}) {
  const [attempt, setAttempt] = useState(record?.attempt ?? "");
  const [revealed, setRevealed] = useState(record?.revealed ?? false);
  const [status, setStatus] = useState<Grade11EssayStatus | null>(
    record?.status ?? null,
  );

  useEffect(() => {
    setAttempt(record?.attempt ?? "");
  }, [record?.attempt]);

  useEffect(() => {
    setRevealed(record?.revealed ?? false);
  }, [record?.revealed]);

  useEffect(() => {
    setStatus(record?.status ?? null);
  }, [record?.status]);

  const canConfirm = attempt.trim().length > 0;
  const attemptId = `${question.id}-attempt`;

  const confirmAttempt = () => {
    if (!canConfirm) return;
    setRevealed(true);
    onUpdate({ attempt, revealed: true });
  };

  const mark = (nextStatus: Grade11EssayStatus) => {
    setStatus(nextStatus);
    onUpdate({ status: nextStatus });
  };

  return (
    <article
      dir="rtl"
      lang="ar"
      data-question-id={question.id}
      data-question-kind="written"
      {...prefixedAttributes(dataPrefix, {
        "written-question-id": question.id,
      })}
      className="rounded-2xl border border-border/70 bg-card/75 p-4 shadow-sm sm:p-5"
    >
      <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground sm:text-xs">
        {typeof headingIndex === "number" ? (
          <Badge variant="secondary" className="rounded-full font-mono">
            {headingIndex}
          </Badge>
        ) : null}
        <Badge variant="outline" className="rounded-full">
          تدريب كتابي
        </Badge>
        {typeof question.lessonNumber === "number" && question.lessonTitle ? (
          <span>
            الدرس {question.lessonNumber}: {question.lessonTitle}
          </span>
        ) : null}
      </div>

      <div className="mt-3 whitespace-pre-line text-start text-sm font-bold leading-8 sm:text-base sm:leading-9">
        {renderGrade10PlatformQuestionContent(question.prompt, "question")}
      </div>

      <div className="mt-4 space-y-2">
        <label
          htmlFor={attemptId}
          className="flex items-center gap-2 text-xs font-bold text-foreground sm:text-sm"
        >
          <PenLine className="h-4 w-4 text-primary" aria-hidden="true" />
          محاولتك — اكتب الكود أو الخطوات
        </label>
        <textarea
          id={attemptId}
          {...prefixedAttributes(dataPrefix, { "written-attempt": true })}
          value={attempt}
          onChange={event => {
            const value = event.target.value;
            setAttempt(value);
            onUpdate({ attempt: value });
          }}
          rows={5}
          dir="ltr"
          lang="en"
          spellCheck={false}
          placeholder="اكتب محاولتك هنا أولًا..."
          className="min-h-28 w-full resize-y rounded-xl border border-border/70 bg-background/70 p-3 text-left font-mono text-sm leading-7 text-foreground outline-none transition placeholder:font-sans placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button
          type="button"
          {...prefixedAttributes(dataPrefix, { "written-confirm": true })}
          className="min-h-11 rounded-xl px-5"
          disabled={!canConfirm}
          onClick={confirmAttempt}
        >
          <Lightbulb className="me-2 h-4 w-4" />
          تأكيد الإجابة
        </Button>
        {!revealed ? (
          <span className="text-[11px] leading-5 text-muted-foreground sm:text-xs">
            اكتب محاولتك أولًا ثم اضغط «تأكيد الإجابة» لتظهر الإجابة النموذجية
            والتعليل.
          </span>
        ) : (
          <span className="text-[11px] leading-5 text-muted-foreground sm:text-xs">
            تم عرض الإجابة النموذجية بعد تأكيد محاولتك.
          </span>
        )}
      </div>

      {revealed ? (
        <div
          className="mt-4 space-y-4"
          {...prefixedAttributes(dataPrefix, { "written-model-panel": true })}
        >
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-sm leading-8 text-foreground/90"
          >
            <div className="mb-2 flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              الإجابة النموذجية
            </div>
            <pre
              dir="ltr"
              lang="en"
              {...prefixedAttributes(dataPrefix, {
                "written-model-answer": true,
              })}
              className="max-w-full overflow-hidden whitespace-pre-wrap break-words rounded-xl bg-slate-950 px-3 py-3 text-left font-mono text-xs leading-7 text-slate-100 [overflow-wrap:anywhere] sm:text-sm"
            >
              <code>{question.modelAnswerCode}</code>
            </pre>
            <div
              {...prefixedAttributes(dataPrefix, {
                "written-explanation": true,
              })}
              className="mt-3 text-start leading-8"
            >
              <span className="font-bold">التعليل: </span>
              <span>
                {renderGrade10PlatformQuestionContent(
                  question.explanation,
                  "explanation",
                )}
              </span>
            </div>
          </div>

          <div
            {...prefixedAttributes(dataPrefix, {
              "written-self-assessment": true,
            })}
            className="rounded-xl border border-border/70 bg-background/50 p-4"
          >
            <p className="text-xs leading-6 text-muted-foreground sm:text-sm">
              قارن محاولتك بالإجابة النموذجية، ثم اختر حالتك. التدريب الكتابي
              لا يُصحَّح تلقائيًا.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                type="button"
                {...prefixedAttributes(dataPrefix, {
                  "written-status": "mastered",
                })}
                aria-pressed={status === "mastered"}
                variant={status === "mastered" ? "default" : "outline"}
                className="min-h-11 rounded-xl"
                onClick={() => mark("mastered")}
              >
                <CheckCircle2 className="me-2 h-4 w-4" />
                أتقنتها
              </Button>
              <Button
                type="button"
                {...prefixedAttributes(dataPrefix, {
                  "written-status": "review",
                })}
                aria-pressed={status === "review"}
                variant={status === "review" ? "default" : "outline"}
                className="min-h-11 rounded-xl"
                onClick={() => mark("review")}
              >
                <RotateCcw className="me-2 h-4 w-4" />
                أراجعها تاني
              </Button>
            </div>
            {status ? (
              <p
                {...prefixedAttributes(dataPrefix, {
                  "written-status-label": true,
                })}
                className="mt-3 text-xs font-semibold text-primary sm:text-sm"
              >
                {status === "mastered"
                  ? "حالتك: أتقنتها"
                  : "حالتك: أراجعها تاني"}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </article>
  );
}

function ObjectiveQuestionCard({
  question,
  headingIndex,
  record,
  onConfirm,
  dataPrefix,
}: {
  question: Grade11PlatformObjectiveQuestion;
  headingIndex?: number;
  record?: Grade11QuestionRecord;
  onConfirm: (selectedIndex: number) => void;
  dataPrefix: Grade11PlatformQuestionDataPrefix;
}) {
  return (
    <div
      data-question-kind="objective"
      {...prefixedAttributes(dataPrefix, {
        "objective-question-id": question.id,
      })}
    >
      <Grade10QuestionCard
        question={{
          id: question.id,
          question: question.prompt,
          options: question.options,
          answer: question.answer,
          explanation: question.explanation,
          kind: "mcq",
        }}
        record={record}
        onConfirm={onConfirm}
        headingIndex={headingIndex}
        showSourceMetadata={false}
        correctExplanationLabel="التعليل: "
        wrongExplanationLabel="ليه دي صح: "
        renderContent={renderGrade10PlatformQuestionContent}
      />
    </div>
  );
}

/**
 * Renders one platform-bank question for either Grade 11 language:
 *  - predict-the-output items use the existing interactive MCQ card;
 *  - written coding/fix tasks require a written attempt and confirmation before
 *    the model answer and explanation are rendered; nothing is auto-graded or
 *    revealed beforehand.
 */
export default function Grade11PlatformQuestionCard({
  question,
  headingIndex,
  objectiveRecord,
  onConfirmObjective,
  writtenRecord,
  onUpdateWritten,
  dataPrefix = "python",
}: Grade11PlatformQuestionCardProps) {
  if (question.kind === "objective") {
    return (
      <ObjectiveQuestionCard
        question={question}
        headingIndex={headingIndex}
        record={objectiveRecord}
        onConfirm={onConfirmObjective}
        dataPrefix={dataPrefix}
      />
    );
  }
  return (
    <WrittenQuestionCard
      question={question}
      headingIndex={headingIndex}
      record={writtenRecord}
      onUpdate={onUpdateWritten}
      dataPrefix={dataPrefix}
    />
  );
}
