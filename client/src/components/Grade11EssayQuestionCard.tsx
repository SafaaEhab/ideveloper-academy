import { useEffect, useState } from "react";
import { CheckCircle2, Lightbulb, PenLine, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Grade10RichText from "@/components/Grade10RichText";
import type { Grade11EssayQuestion } from "@/data/grade11Questions";
import { sanitizeGrade10DisplayText } from "@/lib/grade10Display";
import type {
  Grade11EssayRecord,
  Grade11EssayStatus,
} from "@/lib/grade11Progress";

export type Grade11EssayQuestionCardProps = {
  question: Grade11EssayQuestion;
  record?: Grade11EssayRecord;
  onUpdate: (
    patch: Partial<Pick<Grade11EssayRecord, "attempt" | "revealed" | "status">>,
  ) => void;
};

/**
 * Essay question card for the Grade 11 school track:
 *  - never converts the question to multiple choice and never auto-grades it;
 *  - the student writes an attempt first;
 *  - «عرض الإجابة النموذجية» becomes available after writing;
 *  - after comparing, the student marks «أتقنتها» or «أراجعها تاني».
 */
export default function Grade11EssayQuestionCard({
  question,
  record,
  onUpdate,
}: Grade11EssayQuestionCardProps) {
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

  const canReveal = attempt.trim().length > 0;
  const attemptId = `${question.id}-attempt`;

  const showModelAnswer = () => {
    if (!canReveal) return;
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
      data-essay-question-id={question.id}
      data-question-kind="essay"
      className="rounded-2xl border border-border/70 bg-card/75 p-4 shadow-sm sm:p-5"
    >
      <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground sm:text-xs">
        <Badge variant="secondary" className="rounded-full font-mono">
          {question.numberLabel}
        </Badge>
        <Badge variant="outline" className="rounded-full">
          سؤال مقالي
        </Badge>
        <span>
          الدرس {question.lessonNumber}:{" "}
          {sanitizeGrade10DisplayText(question.lessonTitle)}
        </span>
        <span>
          مرجع الكتاب: {sanitizeGrade10DisplayText(question.reference)}
        </span>
      </div>

      <h4 className="mt-3 whitespace-pre-line text-start text-sm font-bold leading-8 sm:text-base sm:leading-9">
        <Grade10RichText
          text={question.question}
          tableKey={`${question.id}-question`}
        />
      </h4>

      <div className="mt-4 space-y-2">
        <label
          htmlFor={attemptId}
          className="flex items-center gap-2 text-xs font-bold text-foreground sm:text-sm"
        >
          <PenLine className="h-4 w-4 text-primary" aria-hidden="true" />
          إجابتك
        </label>
        <textarea
          id={attemptId}
          data-grade11-essay-attempt
          value={attempt}
          onChange={event => {
            const value = event.target.value;
            setAttempt(value);
            onUpdate({ attempt: value });
          }}
          rows={4}
          dir="rtl"
          placeholder="اكتب محاولتك للإجابة هنا أولًا..."
          className="min-h-24 w-full resize-y rounded-xl border border-border/70 bg-background/70 p-3 text-sm leading-7 text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button
          type="button"
          data-grade11-essay-reveal
          className="min-h-11 rounded-xl px-5"
          disabled={!canReveal}
          onClick={showModelAnswer}
        >
          <Lightbulb className="me-2 h-4 w-4" />
          عرض الإجابة النموذجية
        </Button>
        {!revealed ? (
          <span className="text-[11px] leading-5 text-muted-foreground sm:text-xs">
            اكتب محاولتك أولًا ثم اعرض الإجابة النموذجية للمقارنة.
          </span>
        ) : null}
      </div>

      {revealed ? (
        <div className="mt-4 space-y-4" data-grade11-essay-model-panel>
          <div
            role="status"
            aria-live="polite"
            data-grade11-essay-model-answer
            className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-sm leading-8 text-foreground/90"
          >
            <div className="mb-2 flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              الإجابة النموذجية
            </div>
            <div className="whitespace-pre-line">
              <Grade10RichText
                text={question.modelAnswer}
                tableKey={`${question.id}-model-answer`}
              />
            </div>
            <div className="mt-3 text-xs text-muted-foreground">
              مرجع الكتاب: {sanitizeGrade10DisplayText(question.reference)}
            </div>
          </div>

          <div
            data-grade11-essay-self-assessment
            className="rounded-xl border border-border/70 bg-background/50 p-4"
          >
            <p className="text-xs leading-6 text-muted-foreground sm:text-sm">
              قارن محاولتك بالإجابة النموذجية، ثم اختر حالتك. السؤال مقالي ولا
              يُصحَّح تلقائيًا.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                type="button"
                data-grade11-essay-status="mastered"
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
                data-grade11-essay-status="review"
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
                data-grade11-essay-status-label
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
