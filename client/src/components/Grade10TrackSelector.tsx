import { ArrowRight, BookOpen, GraduationCap, Languages, RefreshCw } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export type Grade10Track = "school" | "platform" | "english";

export const GRADE10_SCHOOL_LESSON_COUNT = 18;
export const GRADE10_SCHOOL_QUESTION_COUNT = 271;
export const GRADE10_PLATFORM_LESSON_COUNT = 8;
export const GRADE10_PLATFORM_QUESTION_COUNT = 184;
export const GRADE10_ENGLISH_LESSON_COUNT = 18;
export const GRADE10_ENGLISH_QUESTION_COUNT = 271;

function percent(completed: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((completed / total) * 100)));
}

/**
 * Opening Grade10 shows this explicit chooser before any of the three tracks
 * is entered. Every track keeps independent progress; choosing one never
 * clears another, and all question banks are open from first entry.
 */
export function Grade10TrackChooser({
  schoolCompleted,
  platformCompleted,
  englishCompleted = 0,
  onChoose,
}: {
  schoolCompleted: number;
  platformCompleted: number;
  englishCompleted?: number;
  onChoose: (track: Grade10Track) => void;
}) {
  const schoolPercent = percent(schoolCompleted, GRADE10_SCHOOL_LESSON_COUNT);
  const platformPercent = percent(
    platformCompleted,
    GRADE10_PLATFORM_LESSON_COUNT,
  );
  const englishPercent = percent(
    englishCompleted,
    GRADE10_ENGLISH_LESSON_COUNT,
  );

  return (
    <section
      dir="rtl"
      data-grade10-track-chooser
      className="rounded-[2rem] border border-primary/20 bg-gradient-to-br from-primary/15 via-card to-card p-5 shadow-sm sm:p-8"
    >
      <div className="max-w-2xl">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/70 px-3 py-1 text-xs font-semibold text-primary">
          <GraduationCap className="h-4 w-4" />
          أولى بكالوريا
        </div>
        <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
          اختر المنهج الذي تريد دراسته
        </h2>
        <p className="mt-2 text-sm leading-7 text-muted-foreground sm:text-base">
          ثلاثة مسارات مستقلة في كورس أولى بكالوريا. يمكنك التبديل بينها في أي
          وقت دون فقدان تقدمك أو محاولاتك في أي مسار، وكل بنوك الأسئلة متاحة من
          أول دخول.
        </p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <button
          type="button"
          data-grade10-track-option="school"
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
            المحتوى الرسمي لمنهج المدرسة كما هو: {GRADE10_SCHOOL_LESSON_COUNT}{" "}
            درسًا و{GRADE10_SCHOOL_QUESTION_COUNT} سؤالًا تفاعليًا متاحًا من أول
            دخول.
          </span>
          <span className="mt-5 block w-full">
            <span className="flex items-center justify-between text-xs font-semibold text-muted-foreground sm:text-sm">
              <span>
                الدروس المكتملة: {schoolCompleted}/
                {GRADE10_SCHOOL_LESSON_COUNT}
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
          data-grade10-track-option="platform"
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
            مسار جافاسكربت متكامل: {GRADE10_PLATFORM_LESSON_COUNT} دروس مرتبة،
            و{GRADE10_PLATFORM_QUESTION_COUNT} سؤالًا تفاعليًا متاحًا من أول
            دخول دون انتظار إكمال الدروس.
          </span>
          <span className="mt-5 block w-full">
            <span className="flex items-center justify-between text-xs font-semibold text-muted-foreground sm:text-sm">
              <span>
                الدروس المكتملة: {platformCompleted}/
                {GRADE10_PLATFORM_LESSON_COUNT}
              </span>
              <span>{platformPercent}%</span>
            </span>
            <Progress value={platformPercent} className="mt-2 h-2" />
          </span>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-sky-700 dark:text-sky-300">
            فتح منهج المنصة
            <ArrowRight className="h-4 w-4 transition group-hover:-translate-x-1" />
          </span>
        </button>

        <button
          type="button"
          data-grade10-track-option="english"
          dir="ltr"
          lang="en"
          onClick={() => onChoose("english")}
          className="group flex h-full flex-col rounded-[1.5rem] border border-border bg-gradient-to-br from-amber-500/10 via-card to-card p-5 text-start transition hover:-translate-y-0.5 hover:border-amber-500/50 hover:shadow-lg sm:p-6"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-700 dark:text-amber-300">
            <Languages className="h-6 w-6" />
          </span>
          <span className="mt-4 block text-xl font-bold text-foreground sm:text-2xl">
            School Curriculum — English
          </span>
          <span className="mt-2 block text-sm leading-7 text-muted-foreground">
            English school-curriculum track: {GRADE10_ENGLISH_LESSON_COUNT}{" "}
            lessons in textbook order with {GRADE10_ENGLISH_QUESTION_COUNT}{" "}
            interactive questions available from first entry — fully LTR with
            English text, tables, and feedback.
          </span>
          <span className="mt-5 block w-full">
            <span className="flex items-center justify-between text-xs font-semibold text-muted-foreground sm:text-sm">
              <span>
                Completed lessons: {englishCompleted}/
                {GRADE10_ENGLISH_LESSON_COUNT}
              </span>
              <span>{englishPercent}%</span>
            </span>
            <Progress value={englishPercent} className="mt-2 h-2" />
          </span>
          <span className="mt-5 inline-flex items-center gap-2 self-start text-sm font-semibold text-amber-700 dark:text-amber-300">
            Open English track
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
          </span>
        </button>
      </div>
    </section>
  );
}

/** Persistent switcher shown inside any track so progress is never lost. */
export function Grade10TrackSwitcher({
  track,
  onChange,
  schoolCompleted,
  platformCompleted,
  englishCompleted = 0,
}: {
  track: Grade10Track;
  onChange: (track: Grade10Track) => void;
  schoolCompleted: number;
  platformCompleted: number;
  englishCompleted?: number;
}) {
  return (
    <div
      dir="rtl"
      data-grade10-track-switch
      className="mb-5 flex flex-col gap-3 rounded-2xl border border-border bg-card/75 p-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
    >
      <div className="grid w-full grid-cols-3 gap-1.5 sm:w-auto">
        <button
          type="button"
          data-grade10-track-tab="school"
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
            {schoolCompleted}/{GRADE10_SCHOOL_LESSON_COUNT}
          </span>
        </button>
        <button
          type="button"
          data-grade10-track-tab="platform"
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
            {platformCompleted}/{GRADE10_PLATFORM_LESSON_COUNT}
          </span>
        </button>
        <button
          type="button"
          data-grade10-track-tab="english"
          aria-label="School Curriculum — English"
          aria-pressed={track === "english"}
          onClick={() => onChange("english")}
          dir="ltr"
          lang="en"
          className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-1.5 text-[11px] font-semibold transition sm:gap-2 sm:px-3 sm:text-sm ${
            track === "english"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
          }`}
        >
          <Languages className="h-4 w-4 shrink-0" />
          <span className="leading-4">
            <span className="sm:hidden">English</span>
            <span className="hidden sm:inline">School English</span>
          </span>
          <span className="rounded-full bg-background/20 px-1.5 py-0.5 font-mono text-[10px] sm:px-2 sm:text-xs">
            {englishCompleted}/{GRADE10_ENGLISH_LESSON_COUNT}
          </span>
        </button>
      </div>
      <p className="flex items-center gap-1.5 px-2 text-[11px] leading-5 text-muted-foreground sm:pe-3 sm:text-xs">
        <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        التبديل بين المناهج الثلاثة يحتفظ بتقدمك في كل منها.
      </p>
    </div>
  );
}
