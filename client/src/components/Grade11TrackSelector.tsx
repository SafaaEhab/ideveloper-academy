import { ArrowRight, BookOpen, GraduationCap, RefreshCw } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import {
  GRADE11_ESSAY_QUESTION_COUNT,
  GRADE11_LESSON_COUNT,
  GRADE11_OBJECTIVE_QUESTION_COUNT,
  GRADE11_PLATFORM_LESSON_COUNT,
  GRADE11_PLATFORM_QUESTION_COUNT,
  GRADE11_PYTHON_LESSON_COUNT,
  GRADE11_PYTHON_QUESTION_COUNT,
  GRADE11_QUESTION_COUNT,
} from "@/data/grade11Curriculum";

export type Grade11Track = "school" | "platform";

export const GRADE11_SCHOOL_LESSON_COUNT = GRADE11_LESSON_COUNT;
export const GRADE11_SCHOOL_QUESTION_COUNT = GRADE11_QUESTION_COUNT;
export const GRADE11_SCHOOL_OBJECTIVE_COUNT = GRADE11_OBJECTIVE_QUESTION_COUNT;
export const GRADE11_SCHOOL_ESSAY_COUNT = GRADE11_ESSAY_QUESTION_COUNT;
/** Existing JavaScript branch counts, kept unchanged. */
export const GRADE11_PLATFORM_TOTAL_LESSONS = GRADE11_PLATFORM_LESSON_COUNT;
export const GRADE11_PLATFORM_TOTAL_QUESTIONS = GRADE11_PLATFORM_QUESTION_COUNT;
/** Combined platform counts across both languages. */
export const GRADE11_PLATFORM_COMBINED_LESSON_COUNT =
  GRADE11_PLATFORM_LESSON_COUNT + GRADE11_PYTHON_LESSON_COUNT;
export const GRADE11_PLATFORM_COMBINED_QUESTION_COUNT =
  GRADE11_PLATFORM_QUESTION_COUNT + GRADE11_PYTHON_QUESTION_COUNT;

function percent(completed: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((completed / total) * 100)));
}

/**
 * Opening Grade 11 shows this explicit chooser before either track is entered.
 * Every track keeps independent progress; choosing one never clears another,
 * and both question banks are open from first entry.
 */
export function Grade11TrackChooser({
  schoolCompleted,
  platformCompleted,
  pythonCompleted = 0,
  onChoose,
}: {
  schoolCompleted: number;
  platformCompleted: number;
  pythonCompleted?: number;
  onChoose: (track: Grade11Track) => void;
}) {
  const schoolPercent = percent(schoolCompleted, GRADE11_SCHOOL_LESSON_COUNT);
  const platformPercent = percent(
    platformCompleted,
    GRADE11_PLATFORM_LESSON_COUNT,
  );
  const pythonPercent = percent(pythonCompleted, GRADE11_PYTHON_LESSON_COUNT);

  return (
    <section
      dir="rtl"
      data-grade11-track-chooser
      className="rounded-[2rem] border border-primary/20 bg-gradient-to-br from-primary/15 via-card to-card p-5 shadow-sm sm:p-8"
    >
      <div className="max-w-2xl">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/70 px-3 py-1 text-xs font-semibold text-primary">
          <GraduationCap className="h-4 w-4" />
          تانية بكالوريا
        </div>
        <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
          اختر المنهج الذي تريد دراسته
        </h2>
        <p className="mt-2 text-sm leading-7 text-muted-foreground sm:text-base">
          مساران مستقلان في كورس تانية بكالوريا. يمكنك التبديل بينهما في أي وقت
          دون فقدان تقدمك أو محاولاتك في أي مسار، وبنك الأسئلة متاح من أول دخول.
        </p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <button
          type="button"
          data-grade11-track-option="school"
          onClick={() => onChoose("school")}
          className="group flex h-full flex-col rounded-[1.5rem] border border-border bg-card/85 p-5 text-start transition hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg sm:p-6"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <BookOpen className="h-6 w-6" />
          </span>
          <span className="mt-4 block text-xl font-bold text-foreground sm:text-2xl">
            منهج المدرسة
          </span>
          <span className="mt-2 block text-sm leading-7 text-muted-foreground">
            منهج تانية بكالوريا كما هو: {GRADE11_SCHOOL_LESSON_COUNT} درسًا في 4
            فصول، و{GRADE11_SCHOOL_QUESTION_COUNT} سؤالًا للتدريب (
            {GRADE11_SCHOOL_OBJECTIVE_COUNT} موضوعيًا +{" "}
            {GRADE11_SCHOOL_ESSAY_COUNT} مقاليًا) متاحة من أول دخول.
          </span>
          <span className="mt-5 block w-full">
            <span className="flex items-center justify-between text-xs font-semibold text-muted-foreground sm:text-sm">
              <span>
                الدروس المكتملة: {schoolCompleted}/
                {GRADE11_SCHOOL_LESSON_COUNT}
              </span>
              <span>{schoolPercent}%</span>
            </span>
            <Progress value={schoolPercent} className="mt-2 h-2" />
          </span>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary">
            فتح منهج المدرسة
            <ArrowRight className="h-4 w-4 transition group-hover:-translate-x-1" />
          </span>
        </button>

        <button
          type="button"
          data-grade11-track-option="platform"
          onClick={() => onChoose("platform")}
          className="group flex h-full flex-col rounded-[1.5rem] border border-border bg-gradient-to-br from-sky-500/10 via-card to-card p-5 text-start transition hover:-translate-y-0.5 hover:border-sky-500/50 hover:shadow-lg sm:p-6"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-300">
            <GraduationCap className="h-6 w-6" />
          </span>
          <span className="mt-4 block text-xl font-bold text-foreground sm:text-2xl">
            منهج المنصة
          </span>
          <span className="mt-2 block text-sm leading-7 text-muted-foreground">
            {`لغتان متكاملتان داخل منهج المنصة: جافا سكريبت (${GRADE11_PLATFORM_LESSON_COUNT} دروس و${GRADE11_PLATFORM_QUESTION_COUNT} سؤالًا)، وبايثون (${GRADE11_PYTHON_LESSON_COUNT} درسًا و${GRADE11_PYTHON_QUESTION_COUNT} سؤالًا). كلتاهما متاحة من أول دخول دون انتظار إكمال الدروس.`}
          </span>
          <span className="mt-5 block w-full space-y-3">
            <span className="block">
              <span className="flex items-center justify-between gap-2 text-xs font-semibold text-muted-foreground sm:text-sm">
                <span>
                  جافا سكريبت: {platformCompleted}/
                  {GRADE11_PLATFORM_LESSON_COUNT} دروس
                </span>
                <span>{platformPercent}%</span>
              </span>
              <Progress value={platformPercent} className="mt-1.5 h-1.5" />
            </span>
            <span className="block">
              <span className="flex items-center justify-between gap-2 text-xs font-semibold text-muted-foreground sm:text-sm">
                <span>
                  بايثون: {pythonCompleted}/{GRADE11_PYTHON_LESSON_COUNT} دروس
                </span>
                <span>{pythonPercent}%</span>
              </span>
              <Progress value={pythonPercent} className="mt-1.5 h-1.5" />
            </span>
          </span>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-sky-700 dark:text-sky-300">
            فتح منهج المنصة
            <ArrowRight className="h-4 w-4 transition group-hover:-translate-x-1" />
          </span>
        </button>
      </div>
    </section>
  );
}

/** Persistent switcher shown inside either Grade 11 track. */
export function Grade11TrackSwitcher({
  track,
  onChange,
  schoolCompleted,
  platformCompleted,
  pythonCompleted = 0,
}: {
  track: Grade11Track;
  onChange: (track: Grade11Track) => void;
  schoolCompleted: number;
  platformCompleted: number;
  pythonCompleted?: number;
}) {
  return (
    <div
      dir="rtl"
      data-grade11-track-switch
      className="mb-5 flex flex-col gap-3 rounded-2xl border border-border bg-card/75 p-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
    >
      <div className="grid w-full grid-cols-2 gap-1.5 sm:w-auto">
        <button
          type="button"
          data-grade11-track-tab="school"
          aria-pressed={track === "school"}
          onClick={() => onChange("school")}
          className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2 text-[11px] font-semibold transition sm:gap-2 sm:px-3 sm:text-sm ${
            track === "school"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
          }`}
        >
          <BookOpen className="h-4 w-4 shrink-0" />
          <span>منهج المدرسة</span>
          <span className="rounded-full bg-background/20 px-1.5 py-0.5 font-mono text-[10px] sm:px-2 sm:text-xs">
            {schoolCompleted}/{GRADE11_SCHOOL_LESSON_COUNT}
          </span>
        </button>
        <button
          type="button"
          data-grade11-track-tab="platform"
          aria-pressed={track === "platform"}
          onClick={() => onChange("platform")}
          className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2 text-[11px] font-semibold transition sm:gap-2 sm:px-3 sm:text-sm ${
            track === "platform"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
          }`}
        >
          <GraduationCap className="h-4 w-4 shrink-0" />
          <span>منهج المنصة</span>
          <span className="rounded-full bg-background/20 px-1.5 py-0.5 font-mono text-[10px] sm:px-2 sm:text-xs">
            {platformCompleted + pythonCompleted}/
            {GRADE11_PLATFORM_COMBINED_LESSON_COUNT}
          </span>
        </button>
      </div>
      <p className="flex items-center gap-1.5 px-2 text-[11px] leading-5 text-muted-foreground sm:pe-3 sm:text-xs">
        <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        التبديل بين المنهجين يحتفظ بتقدمك في كل منهما.
      </p>
    </div>
  );
}
