import { useMemo, useState } from "react";
import { BookOpen, CheckCircle2, Map, Target } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import Grade10PlatformLessonContent from "@/components/Grade10PlatformLessonContent";
import Grade10QuestionCard from "@/components/Grade10QuestionCard";
import { renderGrade10PlatformQuestionContent } from "@/components/Grade10PlatformQuestionContent";
import {
  GRADE11_PLATFORM_QUESTION_COUNT,
  allGrade11PlatformLessons,
  allGrade11PlatformQuestions,
  completedGrade11PlatformLessonCount,
  grade11PlatformQuestionGroups,
} from "@/data/grade11PlatformCurriculum";
import { useGrade11Progress } from "@/hooks/useGrade11Progress";
import { sanitizeGrade10DisplayText } from "@/lib/grade10Display";
import { summarizeGrade11ObjectiveProgress } from "@/lib/grade11Progress";

function scrollToId(id: string) {
  if (typeof window === "undefined") return;
  window.setTimeout(
    () =>
      document.getElementById(id)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      }),
    20,
  );
}

export type Grade11PlatformPortalProps = {
  accessCode: string | null | undefined;
  completedLessonIds: readonly string[];
  onToggleLessonComplete: (lessonId: string) => Promise<void> | void;
  completePending?: boolean;
};

/**
 * Independent «منهج المنصة» track for Grade 11:
 *  - reuses the 8 JavaScript lessons from the Grade 10 platform content with
 *    Grade 11 namespaced ids (`g11p-1`…`g11p-8`);
 *  - lesson completion is stored with the student's account under course
 *    `Grade11`, never touching Grade 10;
 *  - 184 interactive questions (24×7 + 16) are open from first entry without
 *    any lesson-completion gate;
 *  - question attempts live in the Grade 11 platform-only localStorage key.
 */
export default function Grade11PlatformPortal({
  accessCode,
  completedLessonIds,
  onToggleLessonComplete,
  completePending = false,
}: Grade11PlatformPortalProps) {
  const questionProgress = useGrade11Progress(accessCode ?? null, "platform");
  const [selectedLessonId, setSelectedLessonId] = useState(
    allGrade11PlatformLessons[0]!.id,
  );
  const [showQuestions, setShowQuestions] = useState(false);
  const [questionLessonNumber, setQuestionLessonNumber] = useState(1);

  const completedSet = useMemo(
    () =>
      new Set(
        allGrade11PlatformLessons
          .map(lesson => lesson.id)
          .filter(id => completedLessonIds.includes(id)),
      ),
    [completedLessonIds],
  );
  const completedCount = completedGrade11PlatformLessonCount(completedLessonIds);
  const completionPercent = Math.round(
    (completedCount / allGrade11PlatformLessons.length) * 100,
  );
  const selectedLesson =
    allGrade11PlatformLessons.find(lesson => lesson.id === selectedLessonId) ??
    allGrade11PlatformLessons[0]!;
  const activeGroup =
    grade11PlatformQuestionGroups.find(
      group => group.lessonNumber === questionLessonNumber,
    ) ?? grade11PlatformQuestionGroups[0]!;
  const activeGroupProgress = summarizeGrade11ObjectiveProgress(
    activeGroup.questions,
    questionProgress.state.objective,
  );
  const totalQuestionsProgress = summarizeGrade11ObjectiveProgress(
    allGrade11PlatformQuestions,
    questionProgress.state.objective,
  );

  const selectPlatformLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setShowQuestions(false);
    scrollToId("grade11-platform-lesson-detail");
  };

  return (
    <div
      dir="rtl"
      data-grade11-platform-portal
      className="scroll-mt-6 space-y-8"
    >
      <Card className="overflow-hidden rounded-[2rem] border-primary/20 bg-gradient-to-br from-primary/15 via-card to-card">
        <CardContent className="p-6 md:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/70 px-3 py-1 text-xs font-semibold text-primary">
                <BookOpen className="h-3.5 w-3.5" />
                تانية بكالوريا · منهج المنصة
              </div>
              <h2 className="text-2xl font-bold sm:text-3xl">منهج المنصة</h2>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
                مسار جافاسكربت من {allGrade11PlatformLessons.length} دروس مرتبة
                كما في المنهج، ثم بنك أسئلة تفاعلي من{" "}
                {GRADE11_PLATFORM_QUESTION_COUNT} سؤالًا متاح من أول دخول دون
                انتظار إكمال الدروس.
              </p>
            </div>
            <div className="hidden rounded-2xl bg-primary/10 p-4 text-primary sm:block">
              <Target className="h-7 w-7" />
            </div>
          </div>
          <div className="mt-7 flex items-center justify-between text-sm sm:text-base">
            <span>تقدمك في منهج المنصة</span>
            <b>
              {completedCount}/{allGrade11PlatformLessons.length} ·{" "}
              {completionPercent}%
            </b>
          </div>
          <Progress value={completionPercent} className="mt-2 h-3" />
          <p className="mt-2 text-[13px] leading-6 text-muted-foreground">
            شريط تقدم الدروس محفوظ في حسابك على الخادم ويُحدَّث تلقائيًا، وتقدم
            الأسئلة محفوظ على هذا الجهاز. هذا المسار مستقل عن المناهج الأخرى
            وعن منهج المدرسة.
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-8 lg:grid-cols-[.7fr_1.3fr]">
        <aside className="min-w-0 space-y-4">
          <div
            data-grade11-platform-lessons-card
            className="rounded-2xl border border-border bg-card p-4"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold sm:text-base">
                <Map className="h-4 w-4 text-primary" />
                دروس منهج المنصة
              </div>
              <span className="text-xs text-muted-foreground sm:text-sm">
                {allGrade11PlatformLessons.length} دروس
              </span>
            </div>
            <div className="space-y-2">
              {allGrade11PlatformLessons.map(lesson => {
                const active = !showQuestions && selectedLesson.id === lesson.id;
                const done = completedSet.has(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    data-grade11-platform-lesson-button={lesson.id}
                    aria-current={active ? "page" : undefined}
                    onClick={() => selectPlatformLesson(lesson.id)}
                    className={`w-full rounded-xl border p-3 text-start transition ${
                      active
                        ? "border-primary bg-primary/10 shadow-sm"
                        : "border-border/70 hover:border-primary/40"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-mono text-xs font-bold text-primary">
                        {String(lesson.number).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs text-muted-foreground">
                            الدرس {lesson.number}
                          </span>
                          <CheckCircle2
                            className={`h-4 w-4 shrink-0 ${
                              done
                                ? "text-emerald-500"
                                : "text-muted-foreground"
                            }`}
                          />
                        </div>
                        <div className="mt-1 truncate text-start text-sm font-bold sm:text-base">
                          {sanitizeGrade10DisplayText(lesson.title)}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {showQuestions ? (
            <div
              data-grade11-platform-question-groups
              className="rounded-2xl border border-border bg-card p-4"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="text-sm font-semibold sm:text-base">
                  بنك الأسئلة — اختر الدرس
                </div>
                <span className="text-[11px] text-muted-foreground sm:text-xs">
                  {totalQuestionsProgress.answered}/
                  {totalQuestionsProgress.total} ·{" "}
                  {totalQuestionsProgress.percent}%
                </span>
              </div>
              <div className="space-y-2">
                {grade11PlatformQuestionGroups.map(group => {
                  const groupProgress = summarizeGrade11ObjectiveProgress(
                    group.questions,
                    questionProgress.state.objective,
                  );
                  return (
                    <button
                      key={group.lessonNumber}
                      type="button"
                      data-grade11-platform-question-group={group.lessonNumber}
                      aria-current={
                        activeGroup.lessonNumber === group.lessonNumber
                          ? "page"
                          : undefined
                      }
                      onClick={() => {
                        setQuestionLessonNumber(group.lessonNumber);
                        scrollToId("grade11-platform-questions-detail");
                      }}
                      className={`w-full rounded-xl border p-3 text-start transition ${
                        activeGroup.lessonNumber === group.lessonNumber
                          ? "border-primary bg-primary/10 shadow-sm"
                          : "border-border/70 hover:border-primary/40"
                      }`}
                    >
                      <div className="text-sm font-bold leading-6">
                        الدرس {group.lessonNumber}:{" "}
                        {sanitizeGrade10DisplayText(group.lessonTitle)}
                      </div>
                      <div className="mt-1 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
                        <span>{`${group.questions.length} سؤالًا`}</span>
                        <span>{`${groupProgress.answered}/${groupProgress.total} · ${groupProgress.percent}%`}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div
              data-grade11-platform-question-gate
              className="rounded-2xl border border-border bg-card p-4"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold sm:text-base">
                  <BookOpen className="h-4 w-4 text-primary" />
                  بنك أسئلة منهج المنصة
                </div>
                <Badge variant="outline" className="rounded-full">
                  {GRADE11_PLATFORM_QUESTION_COUNT} سؤالًا
                </Badge>
              </div>
              <p className="text-xs leading-6 text-muted-foreground sm:text-sm">
                بنك الأسئلة متاح من أول دخول. افتحه للتنقل بين أسئلة الدروس
                الثمانية ومتابعة تقدمك، دون انتظار إكمال أي درس.
              </p>
              <Button
                type="button"
                data-grade11-platform-open-questions
                onClick={() => {
                  setShowQuestions(true);
                  scrollToId("grade11-platform-questions-detail");
                }}
                className="mt-3 min-h-11 w-full rounded-xl"
              >
                <BookOpen className="me-2 h-4 w-4" />
                افتح بنك الأسئلة
              </Button>
            </div>
          )}
        </aside>

        {showQuestions ? (
          <section
            id="grade11-platform-questions-detail"
            data-grade11-platform-questions
            className="min-w-0 scroll-mt-6"
          >
            <Card className="overflow-hidden rounded-[2rem] border-0 bg-gradient-to-br from-slate-400/15 via-card to-card">
              <CardContent className="p-0">
                <div className="border-b border-white/10 bg-card/70 p-4 backdrop-blur sm:p-7 md:p-9">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary" className="rounded-full">
                      منهج المنصة
                    </Badge>
                    <Badge variant="outline" className="rounded-full">
                      بنك الأسئلة
                    </Badge>
                    <Badge variant="outline" className="rounded-full">
                      {GRADE11_PLATFORM_QUESTION_COUNT} سؤالًا إجمالًا
                    </Badge>
                  </div>
                  <h2 className="mt-5 break-words text-2xl font-bold sm:text-3xl">
                    الدرس {activeGroup.lessonNumber}:{" "}
                    {sanitizeGrade10DisplayText(activeGroup.lessonTitle)}
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
                    اختر إجابة ثم اضغط «تأكيد الإجابة»؛ ستظهر النتيجة. عند
                    الخطأ نعرض الإجابة الصحيحة و«دي ليه صح» مع تفسير السؤال،
                    ويمكنك «حاول مرة أخرى» دون حذف محاولاتك المسجلة.
                  </p>
                  <div className="mt-5 rounded-2xl border border-border/70 bg-background/60 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
                      <span>تقدم أسئلة الدرس {activeGroup.lessonNumber}</span>
                      <span className="text-xs text-muted-foreground sm:text-sm">
                        {`أجبت ${activeGroupProgress.answered} من ${activeGroupProgress.total} · الصحيح ${activeGroupProgress.correct} · ${activeGroupProgress.percent}%`}
                      </span>
                    </div>
                    <Progress
                      value={activeGroupProgress.percent}
                      className="mt-2 h-2.5"
                    />
                  </div>
                </div>
                <div className="space-y-4 p-4 sm:p-7 md:p-9">
                  <div
                    data-grade11-platform-question-group-panel={
                      activeGroup.lessonNumber
                    }
                    className="overflow-hidden rounded-2xl border border-border/70 bg-card/70"
                  >
                    <div className="flex w-full flex-wrap items-center justify-between gap-3 border-b border-border/70 p-4 sm:p-5">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-mono text-sm font-bold text-primary">
                          {activeGroup.lessonNumber}
                        </span>
                        <span className="min-w-0 break-words text-base font-bold sm:text-lg">
                          {sanitizeGrade10DisplayText(activeGroup.lessonTitle)}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground sm:text-sm">
                        {activeGroup.questions.length} سؤالًا
                      </span>
                    </div>
                    <div className="space-y-4 p-4 sm:p-5">
                      {activeGroup.questions.map(item => (
                        <Grade10QuestionCard
                          key={item.id}
                          question={item}
                          headingIndex={item.questionNumber}
                          record={questionProgress.state.objective[item.id]}
                          onConfirm={selectedIndex =>
                            questionProgress.recordObjectiveAttempt(
                              item.id,
                              selectedIndex,
                              selectedIndex === item.answer,
                            )
                          }
                          showSourceMetadata={false}
                          wrongExplanationLabel="دي ليه صح: "
                          correctExplanationLabel="التعليل: "
                          renderContent={renderGrade10PlatformQuestionContent}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="rounded-2xl border border-dashed border-border p-4 text-center text-xs leading-6 text-muted-foreground">
                    {GRADE11_PLATFORM_QUESTION_COUNT} سؤالًا موزعة على{" "}
                    {grade11PlatformQuestionGroups.length} دروس: 24 سؤالًا لكل
                    درس من الدروس 1–7 و16 سؤالًا للدرس 8.
                  </p>
                </div>
              </CardContent>
            </Card>
          </section>
        ) : (
          <section
            id="grade11-platform-lesson-detail"
            data-grade11-platform-lesson-section
            className="min-w-0 scroll-mt-6"
          >
            <Card className="overflow-hidden rounded-[2rem] border-0 bg-gradient-to-br from-sky-400/20 via-card to-card">
              <CardContent className="p-0">
                <div className="border-b border-white/10 bg-card/70 p-4 backdrop-blur sm:p-7 md:p-9">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary" className="rounded-full">
                      تانية بكالوريا
                    </Badge>
                    <Badge variant="outline" className="rounded-full">
                      منهج المنصة
                    </Badge>
                    <Badge variant="outline" className="rounded-full">
                      الدرس{" "}
                      <bdi dir="ltr" className="inline-block">
                        {selectedLesson.number} /{" "}
                        {allGrade11PlatformLessons.length}
                      </bdi>
                    </Badge>
                    {completedSet.has(selectedLesson.id) ? (
                      <Badge
                        variant="outline"
                        className="rounded-full border-emerald-500/40 text-emerald-700 dark:text-emerald-300"
                      >
                        <CheckCircle2 className="me-1 h-3.5 w-3.5" />
                        مكتمل
                      </Badge>
                    ) : null}
                  </div>
                  <h2
                    dir="rtl"
                    className="mt-5 break-words text-start text-2xl font-bold sm:text-3xl md:text-5xl"
                  >
                    {sanitizeGrade10DisplayText(selectedLesson.title)}
                  </h2>
                  <p className="mt-3 max-w-4xl text-start text-sm leading-7 text-muted-foreground sm:text-base sm:leading-8">
                    شرح جافاسكربت — الدرس {selectedLesson.number} من{" "}
                    {allGrade11PlatformLessons.length} في منهج المنصة. راجع
                    الأقسام بالترتيب، وبنك الأسئلة متاح دائمًا من أول دخول دون
                    انتظار إكمال الدروس.
                  </p>
                </div>
                <div className="space-y-4 p-4 sm:p-7 md:p-9">
                  <Grade10PlatformLessonContent
                    key={selectedLesson.id}
                    lesson={selectedLesson}
                  />
                  <Button
                    type="button"
                    data-grade11-platform-complete-lesson
                    className="h-14 w-full rounded-2xl text-base"
                    variant={
                      completedSet.has(selectedLesson.id)
                        ? "outline"
                        : "default"
                    }
                    onClick={() => {
                      void onToggleLessonComplete(selectedLesson.id);
                    }}
                    disabled={completePending}
                  >
                    <CheckCircle2 className="me-2 h-5 w-5" />
                    {completedSet.has(selectedLesson.id)
                      ? "تمت هذه الجلسة"
                      : "علّم الجلسة كمكتملة"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </section>
        )}
      </div>
    </div>
  );
}
