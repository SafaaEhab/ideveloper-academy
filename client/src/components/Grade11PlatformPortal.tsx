import { useState } from "react";
import { ArrowRight, Code2, GraduationCap, RefreshCw, Terminal } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import Grade11JavaScriptPlatformPortal from "@/components/Grade11JavaScriptPlatformPortal";
import Grade11PlatformPythonPortal from "@/components/Grade11PlatformPythonPortal";
import {
  completedGrade11PlatformLessonCount,
  GRADE11_PLATFORM_LESSON_COUNT,
  GRADE11_PLATFORM_QUESTION_COUNT,
} from "@/data/grade11PlatformCurriculum";
import {
  completedGrade11PythonLessonCount,
  GRADE11_PYTHON_LESSON_COUNT,
  GRADE11_PYTHON_QUESTION_COUNT,
} from "@/data/grade11PlatformPythonCurriculum";

export type Grade11PlatformPortalProps = {
  accessCode: string | null | undefined;
  completedLessonIds: readonly string[];
  onToggleLessonComplete: (lessonId: string) => Promise<void> | void;
  completePending?: boolean;
};

type Grade11PlatformLanguage = "javascript" | "python";

function percent(completed: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((completed / total) * 100)));
}

/**
 * «منهج المنصة» in Grade 11 is a language chooser that opens one of two fully
 * independent branches:
 *  - «جافا سكريبت» — 14 lessons / 27 exercises from the JavaScript section,
 *    with its own ids, progress key and always-open question bank;
 *  - «بايثون» — 12 lessons / 25 exercises with its own ids, progress key and
 *    always-open question bank.
 */
export default function Grade11PlatformPortal(props: Grade11PlatformPortalProps) {
  const [language, setLanguage] = useState<Grade11PlatformLanguage | null>(null);
  const javascriptCompleted = completedGrade11PlatformLessonCount(
    props.completedLessonIds,
  );
  const pythonCompleted = completedGrade11PythonLessonCount(
    props.completedLessonIds,
  );

  if (language === null) {
    return (
      <div
        dir="rtl"
        data-grade11-platform-portal
        data-grade11-platform-language-view="chooser"
        className="scroll-mt-6"
      >
        <section
          data-grade11-platform-language-chooser
          className="rounded-[2rem] border border-primary/20 bg-gradient-to-br from-sky-500/10 via-card to-card p-5 shadow-sm sm:p-8"
        >
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/70 px-3 py-1 text-xs font-semibold text-primary">
              <GraduationCap className="h-4 w-4" />
              تانية بكالوريا · منهج المنصة
            </div>
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
              اختر اللغة التي تريد دراستها في منهج المنصة
            </h2>
            <p className="mt-2 text-sm leading-7 text-muted-foreground sm:text-base">
              لغتان مستقلتان تمامًا في الدروس والأسئلة والتقدم. يمكنك التبديل
              بينهما في أي وقت دون فقدان تقدمك أو محاولاتك، وبنك الأسئلة متاح
              من أول دخول في كلتيهما.
            </p>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <button
              type="button"
              data-grade11-platform-language-option="javascript"
              onClick={() => setLanguage("javascript")}
              className="group flex h-full flex-col rounded-[1.5rem] border border-border bg-card/85 p-5 text-start transition hover:-translate-y-0.5 hover:border-amber-500/50 hover:shadow-lg sm:p-6"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-700 dark:text-amber-300">
                <Code2 className="h-6 w-6" />
              </span>
              <span className="mt-4 block text-xl font-bold text-foreground sm:text-2xl">
                جافا سكريبت
              </span>
              <span className="mt-2 block text-sm leading-7 text-muted-foreground">
                {`${GRADE11_PLATFORM_LESSON_COUNT} درسًا مرتبة، و${GRADE11_PLATFORM_QUESTION_COUNT} سؤالًا تفاعليًا متاحًا من أول دخول دون انتظار إكمال الدروس.`}
              </span>
              <span className="mt-5 block w-full">
                <span className="flex items-center justify-between text-xs font-semibold text-muted-foreground sm:text-sm">
                  <span>
                    الدروس المكتملة: {javascriptCompleted}/
                    {GRADE11_PLATFORM_LESSON_COUNT}
                  </span>
                  <span>
                    {percent(
                      javascriptCompleted,
                      GRADE11_PLATFORM_LESSON_COUNT,
                    )}
                    %
                  </span>
                </span>
                <Progress
                  value={percent(
                    javascriptCompleted,
                    GRADE11_PLATFORM_LESSON_COUNT,
                  )}
                  className="mt-2 h-2"
                />
              </span>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-amber-700 dark:text-amber-300">
                افتح جافا سكريبت
                <ArrowRight className="h-4 w-4 transition group-hover:-translate-x-1" />
              </span>
            </button>

            <button
              type="button"
              data-grade11-platform-language-option="python"
              onClick={() => setLanguage("python")}
              className="group flex h-full flex-col rounded-[1.5rem] border border-border bg-gradient-to-br from-emerald-500/10 via-card to-card p-5 text-start transition hover:-translate-y-0.5 hover:border-emerald-500/50 hover:shadow-lg sm:p-6"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                <Terminal className="h-6 w-6" />
              </span>
              <span className="mt-4 block text-xl font-bold text-foreground sm:text-2xl">
                بايثون
              </span>
              <span className="mt-2 block text-sm leading-7 text-muted-foreground">
                {`${GRADE11_PYTHON_LESSON_COUNT} درسًا مرتبة، و${GRADE11_PYTHON_QUESTION_COUNT} سؤالًا تفاعليًا متاحًا من أول دخول دون انتظار إكمال الدروس.`}
              </span>
              <span className="mt-5 block w-full">
                <span className="flex items-center justify-between text-xs font-semibold text-muted-foreground sm:text-sm">
                  <span>
                    الدروس المكتملة: {pythonCompleted}/
                    {GRADE11_PYTHON_LESSON_COUNT}
                  </span>
                  <span>
                    {percent(pythonCompleted, GRADE11_PYTHON_LESSON_COUNT)}%
                  </span>
                </span>
                <Progress
                  value={percent(pythonCompleted, GRADE11_PYTHON_LESSON_COUNT)}
                  className="mt-2 h-2"
                />
              </span>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                افتح بايثون
                <ArrowRight className="h-4 w-4 transition group-hover:-translate-x-1" />
              </span>
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      data-grade11-platform-portal
      data-grade11-platform-language-view={language}
      className="scroll-mt-6 space-y-5"
    >
      <div
        data-grade11-platform-language-switch
        className="mb-2 flex flex-col gap-3 rounded-2xl border border-border bg-card/75 p-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
      >
        <div className="grid w-full grid-cols-2 gap-1.5 sm:w-auto">
          <button
            type="button"
            data-grade11-platform-language-tab="javascript"
            aria-pressed={language === "javascript"}
            onClick={() => setLanguage("javascript")}
            className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2 text-[11px] font-semibold transition sm:gap-2 sm:px-3 sm:text-sm ${
              language === "javascript"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
            }`}
          >
            <Code2 className="h-4 w-4 shrink-0" />
            <span>جافا سكريبت</span>
            <span className="rounded-full bg-background/20 px-1.5 py-0.5 font-mono text-[10px] sm:px-2 sm:text-xs">
              {javascriptCompleted}/{GRADE11_PLATFORM_LESSON_COUNT}
            </span>
          </button>
          <button
            type="button"
            data-grade11-platform-language-tab="python"
            aria-pressed={language === "python"}
            onClick={() => setLanguage("python")}
            className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2 text-[11px] font-semibold transition sm:gap-2 sm:px-3 sm:text-sm ${
              language === "python"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
            }`}
          >
            <Terminal className="h-4 w-4 shrink-0" />
            <span>بايثون</span>
            <span className="rounded-full bg-background/20 px-1.5 py-0.5 font-mono text-[10px] sm:px-2 sm:text-xs">
              {pythonCompleted}/{GRADE11_PYTHON_LESSON_COUNT}
            </span>
          </button>
        </div>
        <p className="flex items-center gap-1.5 px-2 text-[11px] leading-5 text-muted-foreground sm:pe-3 sm:text-xs">
          <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          لكل لغة دروسها وأسئلتها وتقدمها المستقل؛ التبديل لا يمس اللغة الأخرى.
        </p>
      </div>
      {language === "javascript" ? (
        <Grade11JavaScriptPlatformPortal {...props} />
      ) : (
        <Grade11PlatformPythonPortal {...props} />
      )}
    </div>
  );
}
