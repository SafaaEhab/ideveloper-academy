import { useState, type ReactNode } from "react";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Grade10RichText from "@/components/Grade10RichText";
import type { Grade10Question } from "@/data/grade10Questions";
import { sanitizeGrade10DisplayText } from "@/lib/grade10Display";
import { getGrade10QuestionExplanation } from "@/lib/grade10QuestionFeedback";
import {
  latestGrade10Attempt,
  type Grade10Attempt,
  type Grade10QuestionRecord,
} from "@/lib/grade10Progress";

type Mode = "answering" | "result";

export type Grade10QuestionCardQuestion = Pick<
  Grade10Question,
  "id" | "question" | "options" | "answer" | "explanation"
> & {
  kind?: "mcq" | "truefalse";
  unitId?: number;
  lessonNumber?: number;
  lessonTitle?: string;
  reference?: string;
};

export type Grade10QuestionContentVariant =
  | "question"
  | "option"
  | "explanation";

export type Grade10QuestionCardLocale = "ar" | "en";

export default function Grade10QuestionCard({
  question,
  record,
  onConfirm,
  headingIndex,
  showSourceMetadata = true,
  wrongExplanationLabel,
  correctExplanationLabel,
  locale = "ar",
  renderContent,
}: {
  question: Grade10QuestionCardQuestion;
  record?: Grade10QuestionRecord;
  onConfirm: (selectedIndex: number) => void;
  /** Optional visible question number inside its part. */
  headingIndex?: number;
  /** School cards show the textbook unit/reference; platform cards hide them. */
  showSourceMetadata?: boolean;
  wrongExplanationLabel?: string;
  correctExplanationLabel?: string;
  /** Interface language/direction; the English school track is fully LTR. */
  locale?: Grade10QuestionCardLocale;
  /** Optional rich-text renderer (platform questions contain code fences). */
  renderContent?: (
    text: string,
    variant: Grade10QuestionContentVariant,
  ) => ReactNode;
}) {
  const isEnglish = locale === "en";
  const dir = isEnglish ? "ltr" : "rtl";
  const lang = isEnglish ? "en" : "ar";
  const resolvedWrongExplanationLabel =
    wrongExplanationLabel ??
    (isEnglish ? "Why this is correct: " : "ليه دي الصح؟ ");
  const resolvedCorrectExplanationLabel =
    correctExplanationLabel ??
    (isEnglish ? "Explanation: " : "التعليل/الإجابة: ");

  const renderText = (
    text: string,
    variant: Grade10QuestionContentVariant,
  ): ReactNode =>
    renderContent ? (
      renderContent(text, variant)
    ) : (
      <Grade10RichText
        text={text}
        tableKey={`${question.id}-${variant}`}
      />
    );
  const storedLatest = latestGrade10Attempt(record);
  const [mode, setMode] = useState<Mode>(storedLatest ? "result" : "answering");
  const [selected, setSelected] = useState<number | null>(null);
  const [shownAttempt, setShownAttempt] = useState<Grade10Attempt | null>(
    storedLatest,
  );

  const attemptsCount = record?.attempts.length ?? 0;
  const isResult = mode === "result" && shownAttempt !== null;
  const isCorrect = isResult && shownAttempt!.correct;
  const questionKind = question.kind ?? "mcq";
  const shortOptions = question.options.every(
    option => option.length <= 90 && !option.includes("\n"),
  );

  const confirm = () => {
    if (selected === null || selected < 0 || selected >= question.options.length)
      return;
    const correct = selected === question.answer;
    const attempt: Grade10Attempt = {
      selectedIndex: selected,
      correct,
      at: new Date().toISOString(),
    };
    setShownAttempt(attempt);
    setMode("result");
    onConfirm(selected);
  };

  const retry = () => {
    // Resets this question's on-screen state only. The parent keeps every
    // recorded attempt in its history.
    setSelected(null);
    setShownAttempt(null);
    setMode("answering");
  };

  return (
    <article
      dir={dir}
      lang={lang}
      data-question-locale={locale}
      className="rounded-2xl border border-border/70 bg-card/75 p-4 shadow-sm sm:p-5"
      data-question-id={question.id}
    >
      <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground sm:text-xs">
        {typeof headingIndex === "number" ? (
          <Badge variant="secondary" className="rounded-full font-mono">
            {headingIndex}
          </Badge>
        ) : null}
        <Badge variant="outline" className="rounded-full">
          {questionKind === "truefalse"
            ? isEnglish
              ? "True / False"
              : "صح / خطأ"
            : isEnglish
              ? "Multiple choice"
              : "اختيار من متعدد"}
        </Badge>
        {typeof question.unitId === "number" ? (
          <span>
            {isEnglish ? `Unit ${question.unitId}` : `الوحدة ${question.unitId}`}
          </span>
        ) : null}
        {typeof question.lessonNumber === "number" &&
        question.lessonTitle ? (
          <span>
            {isEnglish
              ? `Lesson ${question.lessonNumber}: `
              : `الدرس ${question.lessonNumber}: `}
            {sanitizeGrade10DisplayText(question.lessonTitle)}
          </span>
        ) : null}
        {showSourceMetadata && question.reference ? (
          <span>
            {isEnglish ? "Book reference: " : "مرجع الكتاب: "}
            {sanitizeGrade10DisplayText(question.reference)}
          </span>
        ) : null}
      </div>

      <h4 className="mt-3 whitespace-pre-line text-start text-sm font-bold leading-8 sm:text-base sm:leading-9">
        {renderText(question.question, "question")}
      </h4>

      <div
        className={`mt-3 grid gap-2 break-words ${shortOptions ? "sm:grid-cols-2" : "grid-cols-1"}`}
      >
        {question.options.map((option, optionIndex) => {
          const chosenInResult =
            isResult && shownAttempt!.selectedIndex === optionIndex;
          const correctInResult = isResult && optionIndex === question.answer;
          let tone =
            "border-border/70 bg-background/60 text-foreground hover:border-primary/40";
          if (!isResult) {
            if (selected === optionIndex) {
              tone = "border-primary bg-primary/10 text-foreground";
            }
          } else if (correctInResult) {
            tone =
              "border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200";
          } else if (chosenInResult) {
            tone =
              "border-rose-500 bg-rose-500/10 text-rose-800 dark:text-rose-200";
          } else {
            tone = "border-border/50 bg-background/40 text-muted-foreground";
          }
          return (
            <button
              key={optionIndex}
              type="button"
              disabled={isResult}
              aria-pressed={isResult ? chosenInResult : selected === optionIndex}
              onClick={() => {
                if (!isResult) setSelected(optionIndex);
              }}
              dir={dir}
              className={`flex min-h-11 items-start gap-3 rounded-xl border p-3 text-start text-sm leading-7 transition disabled:cursor-default ${tone}`}
            >
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current/20 bg-background/50 font-mono text-xs font-bold">
                {question.options.length === 2
                  ? isEnglish
                    ? optionIndex === 0
                      ? "T"
                      : "F"
                    : optionIndex === 0
                      ? "ص"
                      : "خ"
                  : optionIndex + 1}
              </span>
              <span className="min-w-0 flex-1 whitespace-pre-line">
                {renderText(option, "option")}
              </span>
              {isResult && correctInResult ? (
                <CheckCircle2
                  aria-hidden="true"
                  className="mt-1 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-300"
                />
              ) : null}
              {isResult && chosenInResult && !correctInResult ? (
                <XCircle
                  aria-hidden="true"
                  className="mt-1 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-300"
                />
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {!isResult ? (
          <Button
            type="button"
            className="min-h-11 rounded-xl px-5"
            disabled={selected === null}
            onClick={confirm}
          >
            {isEnglish ? "Confirm answer" : "تأكيد الإجابة"}
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            className="min-h-11 gap-2 rounded-xl"
            onClick={retry}
          >
            <RotateCcw className="h-4 w-4" />
            {isEnglish ? "Try again" : "حاول مرة أخرى"}
          </Button>
        )}
        {attemptsCount > 0 ? (
          <span className="text-[11px] text-muted-foreground">
            {isEnglish
              ? `Recorded attempts: ${attemptsCount}`
              : `المحاولات المسجلة: ${attemptsCount}`}
          </span>
        ) : null}
      </div>

      {isResult ? (
        <div
          role="status"
          aria-live="polite"
          className={`mt-3 rounded-xl border p-3 text-sm leading-7 ${
            isCorrect
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
              : "border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-200"
          }`}
        >
          <div className="flex items-center gap-2 font-bold">
            {isCorrect ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <XCircle className="h-4 w-4 shrink-0" />
            )}
            {isCorrect
              ? isEnglish
                ? "Correct answer"
                : "إجابة صحيحة"
              : isEnglish
                ? "Incorrect answer"
                : "إجابة غير صحيحة"}
          </div>
          {!isCorrect ? (
            <div className="mt-2">
              <span className="font-bold">
                {isEnglish ? "Correct answer: " : "الإجابة الصحيحة: "}
              </span>
              <span className="whitespace-pre-line font-semibold text-emerald-800 dark:text-emerald-200">
                {renderText(question.options[question.answer] ?? "", "option")}
              </span>
            </div>
          ) : null}
          <div className="mt-2">
            <span className="font-bold">
              {isCorrect
                ? resolvedCorrectExplanationLabel
                : resolvedWrongExplanationLabel}
            </span>
            <span className="whitespace-pre-line">
              {renderText(
                getGrade10QuestionExplanation(
                  {
                    id: question.id,
                    kind: questionKind,
                    explanation: question.explanation,
                  },
                  locale,
                ),
                "explanation",
              )}
            </span>
          </div>
          {showSourceMetadata && question.reference ? (
            <div className="mt-2 text-xs text-muted-foreground">
              <span className="font-bold">
                {isEnglish ? "Book reference: " : "مرجع الكتاب: "}
              </span>
              {sanitizeGrade10DisplayText(question.reference)}
            </div>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
