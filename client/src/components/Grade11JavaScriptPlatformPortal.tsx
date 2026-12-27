import { useMemo, useState } from "react";
import { BookOpen, CheckCircle2, Map, Target } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import Grade10PlatformLessonContent from "@/components/Grade10PlatformLessonContent";
import Grade11PlatformQuestionCard from "@/components/Grade11PlatformQuestionCard";
import {
  GRADE11_PLATFORM_LESSON_COUNT,
  GRADE11_PLATFORM_OBJECTIVE_QUESTION_COUNT,
  GRADE11_PLATFORM_QUESTION_COUNT,
  GRADE11_PLATFORM_WRITTEN_QUESTION_COUNT,
  allGrade11PlatformLessons,
  allGrade11PlatformQuestions,
  completedGrade11PlatformLessonCount,
  grade11PlatformQuestionGroups,
  type Grade11PlatformObjectiveQuestion,
  type Grade11PlatformQuestionGroup,
  type Grade11PlatformWrittenQuestion,
} from "@/data/grade11PlatformCurriculum";
import { useGrade11Progress } from "@/hooks/useGrade11Progress";
import { sanitizeGrade10DisplayText } from "@/lib/grade10Display";
import {
  summarizeGrade11Essays,
  summarizeGrade11ObjectiveProgress,
  type Grade11EssayRecord,
  type Grade11QuestionRecord,
} from "@/lib/grade11Progress";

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

function isObjective(
  question: Grade11PlatformQuestionGroup["questions"][number],
): question is Grade11PlatformObjectiveQuestion {
  return question.kind === "objective";
}

function isWritten(
  question: Grade11PlatformQuestionGroup["questions"][number],
): question is Grade11PlatformWrittenQuestion {
  return question.kind === "written";
}

type JavaScriptGroupSummary = {
  total: number;
  answered: number;
  correct: number;
  mastered: number;
  percent: number;
  objectiveTotal: number;
};

function summarizeJavaScriptQuestions(
  questions: Grade11PlatformQuestionGroup["questions"],
  objectiveRecords: Record<string, Grade11QuestionRecord | undefined>,
  essayRecords: Record<string, Grade11EssayRecord | undefined>,
): JavaScriptGroupSummary {
  const objective = questions.filter(isObjective);
  const written = questions.filter(isWritten);
  const objectiveSummary = summarizeGrade11ObjectiveProgress(
    objective,
    objectiveRecords,
  );
  const writtenSummary = summarizeGrade11Essays(written, essayRecords);
  const answered = objectiveSummary.answered + writtenSummary.revealed;
  const total = questions.length;
  return {
    total,
    answered,
    correct: objectiveSummary.correct,
    mastered: writtenSummary.mastered,
    percent: total === 0 ? 0 : Math.round((answered / total) * 100),
    objectiveTotal: objectiveSummary.total,
  };
}

const javascriptLessonQuestionGroups = grade11PlatformQuestionGroups.filter(
  group => /^g11js-\d+$/.test(group.id),
);
const javascriptFinalQuestionGroups = grade11PlatformQuestionGroups.filter(
  group => !/^g11js-\d+$/.test(group.id),
);

export type Grade11JavaScriptPlatformPortalProps = {
  accessCode: string | null | undefined;
  completedLessonIds: readonly string[];
  onToggleLessonComplete: (lessonId: string) => Promise<void> | void;
  completePending?: boolean;
};

/**
 * JavaScript branch of «منهج المنصة» for Grade 11:
 *  - 14 ordered lessons from the JavaScript section, each with simplified
 *    idea, code example/output and common mistake (code rendered LTR);
 *  - lesson completion stored with the student's account under course
 *    `Grade11` using `g11js-*` ids, independent from Python, school and Grade10;
 *  - 27 exercises (5 objective + 22 written) in a separate always-open bank;
 *  - question progress lives in the new JavaScript-only localStorage key.
 */
export default function Grade11JavaScriptPlatformPortal({
  accessCode,
  completedLessonIds,
  onToggleLessonComplete,
  completePending = false,
}: Grade11JavaScriptPlatformPortalProps) {
  const questionProgress = useGrade11Progress(accessCode ?? null, "javascript");
  const [selectedLessonId, setSelectedLessonId] = useState(
    allGrade11PlatformLessons[0]!.id,
  );
  const [showQuestions, setShowQuestions] = useState(false);
  const [activeGroupId, setActiveGroupId] = useState(
    grade11PlatformQuestionGroups[0]!.id,
  );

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
    grade11PlatformQuestionGroups.find(group => group.id === activeGroupId) ??
    grade11PlatformQuestionGroups[0]!;

  const totalQuestionsProgress = summarizeJavaScriptQuestions(
    allGrade11PlatformQuestions,
    questionProgress.state.objective,
    questionProgress.state.essay,
  );
  const activeGroupProgress = summarizeJavaScriptQuestions(
    activeGroup.questions,
    questionProgress.state.objective,
    questionProgress.state.essay,
  );

  const selectJavaScriptLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setShowQuestions(false);
    scrollToId("grade11-platform-lesson-detail");
  };

  const openQuestions = () => {
    if (
      grade11PlatformQuestionGroups.some(group => group.id === selectedLesson.id)
    ) {
      setActiveGroupId(selectedLesson.id);
    }
    setShowQuestions(true);
    scrollToId("grade11-platform-questions-detail");
  };

  const renderGroupButton = (group: Grade11PlatformQuestionGroup) => {
    const groupProgress = summarizeJavaScriptQuestions(
      group.questions,
      questionProgress.state.objective,
      questionProgress.state.essay,
    );
    const active = activeGroup.id === group.id;
    return (
      <button
        key={group.id}
        type="button"
        data-grade11-platform-question-group={group.id}
        aria-current={active ? "page" : undefined}
        onClick={() => {
          setActiveGroupId(group.id);
          scrollToId("grade11-platform-questions-detail");
        }}
        className={`w-full rounded-xl border p-3 text-start transition ${
          active
            ? "border-primary bg-primary/10 shadow-sm"
            : "border-border/70 hover:border-primary/40"
        }`}
      >
        <div className="text-sm font-bold leading-6">
          {sanitizeGrade10DisplayText(group.title)}
        </div>
        <div className="mt-1 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
          <span>{`${group.questions.length} سؤالًا`}</span>
          <span>{`${groupProgress.answered}/${groupProgress.total} · ${groupProgress.percent}%`}</span>
        </div>
      </button>
    );
  };

  return (
    <div
      dir="rtl"
      data-grade11-javascript-portal
      className="scroll-mt-6 space-y-8"
    >
      <Card className="overflow-hidden rounded-[2rem] border-amber-500/20 bg-gradient-to-br from-amber-500/15 via-card to-card">
        <CardContent className="p-6 md:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-background/70 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
                <BookOpen className="h-3.5 w-3.5" />
                تانية بكالوريا · منهج المنصة · جافا سكريبت
              </div>
              <h2 className="text-2xl font-bold sm:text-3xl">
                جافا سكريبت — منهج المنصة
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
                {`${GRADE11_PLATFORM_LESSON_COUNT} درسًا مرتبة، و${GRADE11_PLATFORM_QUESTION_COUNT} سؤالًا تفاعليًا: ${GRADE11_PLATFORM_OBJECTIVE_QUESTION_COUNT} أسئلة اختيار من متعدد و${GRADE11_PLATFORM_WRITTEN_QUESTION_COUNT} سؤالًا كتابيًا. الدروس وبنك الأسئلة متاحان من أول دخول دون انتظار إكمال الدروس.`}
              </p>
            </div>
            <div className="hidden rounded-2xl bg-amber-500/10 p-4 text-amber-700 dark:text-amber-300 sm:block">
              <Target className="h-7 w-7" />
            </div>
          </div>
          <div className="mt-7 flex items-center justify-between text-sm sm:text-base">
            <span>تقدمك في دروس جافا سكريبت</span>
            <b>
              {completedCount}/{GRADE11_PLATFORM_LESSON_COUNT} ·{" "}
              {completionPercent}%
            </b>
          </div>
          <Progress value={completionPercent} className="mt-2 h-3" />
          <p className="mt-2 text-[13px] leading-6 text-muted-foreground">
            شريط تقدم الدروس محفوظ في حسابك على الخادم ويُحدَّث تلقائيًا، وتقدم
            الأسئلة محفوظ على هذا الجهاز في مساحة مستقلة لجافا سكريبت. هذا
            المسار مستقل عن بايثون وعن منهج المدرسة وعن أولى بكالوريا.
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
                دروس جافا سكريبت
              </div>
              <span className="text-xs text-muted-foreground sm:text-sm">
                {GRADE11_PLATFORM_LESSON_COUNT} درسًا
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
                    onClick={() => selectJavaScriptLesson(lesson.id)}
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
                        <div className="mt-1 text-start text-sm font-bold leading-6 sm:text-base">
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
                  بنك الأسئلة — اختر المجموعة
                </div>
                <span className="text-[11px] text-muted-foreground sm:text-xs">
                  {totalQuestionsProgress.answered}/
                  {totalQuestionsProgress.total} ·{" "}
                  {totalQuestionsProgress.percent}%
                </span>
              </div>
              <div className="mb-2 text-xs font-semibold text-muted-foreground">
                تدريبات الدروس
              </div>
              <div className="space-y-2">
                {javascriptLessonQuestionGroups.map(renderGroupButton)}
              </div>
              <div className="mb-2 mt-4 text-xs font-semibold text-muted-foreground">
                تدريبات ختامية
              </div>
              <div className="space-y-2">
                {javascriptFinalQuestionGroups.map(renderGroupButton)}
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
                  بنك أسئلة جافا سكريبت
                </div>
                <Badge variant="outline" className="rounded-full">
                  {GRADE11_PLATFORM_QUESTION_COUNT} سؤالًا
                </Badge>
              </div>
              <p className="text-xs leading-6 text-muted-foreground sm:text-sm">
                {`بنك الأسئلة متاح من أول دخول: ${GRADE11_PLATFORM_OBJECTIVE_QUESTION_COUNT} أسئلة اختيار من متعدد و${GRADE11_PLATFORM_WRITTEN_QUESTION_COUNT} سؤالًا كتابيًا. اختر إجابة أو اكتب محاولتك ثم أكّد لتظهر الإجابة والتعليل، دون انتظار إكمال أي درس.`}
              </p>
              <Button
                type="button"
                data-grade11-platform-open-questions
                onClick={openQuestions}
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
                      جافا سكريبت
                    </Badge>
                    <Badge variant="outline" className="rounded-full">
                      بنك الأسئلة
                    </Badge>
                    <Badge variant="outline" className="rounded-full">
                      {GRADE11_PLATFORM_QUESTION_COUNT} سؤالًا إجمالًا
                    </Badge>
                  </div>
                  <h2 className="mt-5 break-words text-2xl font-bold sm:text-3xl">
                    {sanitizeGrade10DisplayText(activeGroup.title)}
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
                    اختر إجابة في أسئلة الاختيار من متعدد أو اكتب محاولتك في
                    التدريبات الكتابية، ثم اضغط «تأكيد الإجابة»؛ لا تظهر الإجابة
                    الصحيحة ولا التعليل قبل تأكيد المحاولة.
                  </p>
                  <div className="mt-5 rounded-2xl border border-border/70 bg-background/60 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
                      <span>
                        تقدم مجموعة:{" "}
                        {sanitizeGrade10DisplayText(activeGroup.title)}
                      </span>
                      <span className="text-xs text-muted-foreground sm:text-sm">
                        {activeGroupProgress.objectiveTotal > 0
                          ? `أجبت ${activeGroupProgress.answered} من ${activeGroupProgress.total} · الصحيح ${activeGroupProgress.correct} · ${activeGroupProgress.percent}%`
                          : `أجبت ${activeGroupProgress.answered} من ${activeGroupProgress.total} · أتقنت ${activeGroupProgress.mastered} · ${activeGroupProgress.percent}%`}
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
                    data-grade11-platform-question-group-panel={activeGroup.id}
                    className="overflow-hidden rounded-2xl border border-border/70 bg-card/70"
                  >
                    <div className="flex w-full flex-wrap items-center justify-between gap-3 border-b border-border/70 p-4 sm:p-5">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-mono text-sm font-bold text-primary">
                          {activeGroup.questions.length}
                        </span>
                        <span className="min-w-0 break-words text-base font-bold sm:text-lg">
                          {sanitizeGrade10DisplayText(activeGroup.title)}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground sm:text-sm">
                        {activeGroup.questions.length} سؤالًا
                      </span>
                    </div>
                    <div className="space-y-4 p-4 sm:p-5">
                      {activeGroup.questions.map((item, index) => (
                        <Grade11PlatformQuestionCard
                          key={item.id}
                          question={item}
                          dataPrefix="javascript"
                          headingIndex={index + 1}
                          objectiveRecord={
                            item.kind === "objective"
                              ? questionProgress.state.objective[item.id]
                              : undefined
                          }
                          onConfirmObjective={selectedIndex => {
                            if (item.kind !== "objective") return;
                            questionProgress.recordObjectiveAttempt(
                              item.id,
                              selectedIndex,
                              selectedIndex === item.answer,
                            );
                          }}
                          writtenRecord={
                            item.kind === "written"
                              ? questionProgress.state.essay[item.id]
                              : undefined
                          }
                          onUpdateWritten={patch => {
                            if (item.kind !== "written") return;
                            questionProgress.updateEssay(item.id, patch);
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="rounded-2xl border border-dashed border-border p-4 text-center text-xs leading-6 text-muted-foreground">
                    {GRADE11_PLATFORM_QUESTION_COUNT} سؤالًا موزعة على{" "}
                    {grade11PlatformQuestionGroups.length} مجموعات: تدريبات
                    مرتبطة بالدروس، ثم توقّع الناتج، وصحّح الخطأ، والتمارين
                    التطبيقية.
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
            <Card className="overflow-hidden rounded-[2rem] border-0 bg-gradient-to-br from-amber-400/20 via-card to-card">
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
                      جافا سكريبت
                    </Badge>
                    <Badge variant="outline" className="rounded-full">
                      الدرس{" "}
                      <bdi dir="ltr" className="inline-block">
                        {selectedLesson.number} / {GRADE11_PLATFORM_LESSON_COUNT}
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
                    شرح جافا سكريبت — الدرس {selectedLesson.number} من{" "}
                    {GRADE11_PLATFORM_LESSON_COUNT} في منهج المنصة. راجع الأقسام
                    بالترتيب، وبنك الأسئلة متاح دائمًا من أول دخول دون انتظار
                    إكمال الدروس.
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
