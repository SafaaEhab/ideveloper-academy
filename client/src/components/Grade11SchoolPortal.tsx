import { useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Map,
  Target,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import Grade10LessonContent, {
  renderGrade10Inline,
} from "@/components/Grade10LessonContent";
import Grade10QuestionCard from "@/components/Grade10QuestionCard";
import Grade11EssayQuestionCard from "@/components/Grade11EssayQuestionCard";
import LessonArt from "@/components/LessonArt";
import {
  GRADE11_ESSAY_QUESTION_COUNT,
  GRADE11_LESSON_COUNT,
  GRADE11_OBJECTIVE_QUESTION_COUNT,
  GRADE11_QUESTION_COUNT,
  allGrade11Lessons,
  grade11Chapters,
  grade11EssayQuestions,
  grade11ObjectiveQuestions,
  grade11QuestionGroups,
  type Grade11Lesson,
} from "@/data/grade11Curriculum";
import { useGrade11Progress } from "@/hooks/useGrade11Progress";
import { sanitizeGrade10DisplayText } from "@/lib/grade10Display";
import {
  summarizeGrade11Essays,
  summarizeGrade11ObjectiveProgress,
} from "@/lib/grade11Progress";

export type Grade11SchoolPortalProps = {
  accessCode: string | null | undefined;
  completedLessonIds: readonly string[];
  onToggleLessonComplete: (lessonId: string) => Promise<void> | void;
  completePending?: boolean;
};

const CHAPTER_NAMES: Record<number, string> = Object.fromEntries(
  grade11Chapters.map(chapter => [chapter.id, chapter.en]),
);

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

function questionCardsForGroup(
  group: (typeof grade11QuestionGroups)[number],
) {
  return {
    objective: group.questions.filter(
      question => question.kind === "objective",
    ),
    essay: group.questions.filter(question => question.kind === "essay"),
  };
}

/**
 * Independent «منهج المدرسة» track for Grade 11:
 *  - 14 lessons in 4 chapters, each with the source explanation, definitions
 *    and mistake warnings;
 *  - lesson completion stored with the student's account under course
 *    `Grade11` (`g11-*` ids), independent from Grade 10 and from the platform
 *    branches (`g11js-*` and `g11py-*` ids);
 *  - separate question bank of 559 items (280 objective + 279 essay) always
 *    open from first entry, with per-question progress in the school-only
 *    localStorage namespace.
 */
export default function Grade11SchoolPortal({
  accessCode,
  completedLessonIds,
  onToggleLessonComplete,
  completePending = false,
}: Grade11SchoolPortalProps) {
  const progress = useGrade11Progress(accessCode ?? null, "school");
  const [activeChapter, setActiveChapter] = useState(
    allGrade11Lessons[0]!.chapter,
  );
  const [selectedLessonId, setSelectedLessonId] = useState(
    allGrade11Lessons[0]!.id,
  );
  const [bankMode, setBankMode] = useState(false);
  const [bankLessonId, setBankLessonId] = useState(allGrade11Lessons[0]!.id);
  const [closedPartIds, setClosedPartIds] = useState<string[]>([]);

  const completedSet = useMemo(
    () =>
      new Set(
        allGrade11Lessons
          .map(lesson => lesson.id)
          .filter(id => completedLessonIds.includes(id)),
      ),
    [completedLessonIds],
  );
  const completedCount = completedSet.size;
  const completionPercent = Math.round(
    (completedCount / allGrade11Lessons.length) * 100,
  );

  const selectedLesson =
    allGrade11Lessons.find(lesson => lesson.id === selectedLessonId) ??
    allGrade11Lessons[0]!;
  const chapterLessons = allGrade11Lessons.filter(
    lesson => lesson.chapter === activeChapter,
  );
  const activeBankGroup =
    grade11QuestionGroups.find(group => group.lessonId === bankLessonId) ??
    grade11QuestionGroups[0]!;

  const objectiveSummary = summarizeGrade11ObjectiveProgress(
    grade11ObjectiveQuestions,
    progress.state.objective,
  );
  const essaySummary = summarizeGrade11Essays(
    grade11EssayQuestions,
    progress.state.essay,
  );

  const selectChapter = (chapterId: number) => {
    setActiveChapter(chapterId);
    setBankMode(false);
    const firstLesson = allGrade11Lessons.find(
      lesson => lesson.chapter === chapterId,
    );
    if (firstLesson) setSelectedLessonId(firstLesson.id);
    scrollToId("grade11-school-lesson-detail");
  };

  const selectLesson = (lesson: Grade11Lesson) => {
    setSelectedLessonId(lesson.id);
    setActiveChapter(lesson.chapter);
    setBankMode(false);
    scrollToId("grade11-school-lesson-detail");
  };

  const openBank = () => {
    setBankLessonId(selectedLesson.id);
    setBankMode(true);
    scrollToId("grade11-school-bank");
  };

  return (
    <div
      dir="rtl"
      data-grade11-school-portal
      className="scroll-mt-6 space-y-8"
    >
      <Card className="overflow-hidden rounded-[2rem] border-primary/20 bg-gradient-to-br from-primary/15 via-card to-card">
        <CardContent className="p-6 md:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/70 px-3 py-1 text-xs font-semibold text-primary">
                <BookOpen className="h-3.5 w-3.5" />
                تانية بكالوريا · منهج المدرسة
              </div>
              <h2 className="text-2xl font-bold sm:text-3xl">منهج المدرسة</h2>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
                {GRADE11_LESSON_COUNT} درسًا في 4 فصول، و{" "}
                {GRADE11_QUESTION_COUNT} سؤالًا للتدريب:{" "}
                {GRADE11_OBJECTIVE_QUESTION_COUNT} سؤال اختيار من متعدد +{" "}
                {GRADE11_ESSAY_QUESTION_COUNT} سؤال مقالي. بنك الأسئلة متاح من
                أول دخول دون انتظار إكمال الدروس.
              </p>
            </div>
            <div className="hidden rounded-2xl bg-primary/10 p-4 text-primary sm:block">
              <Target className="h-7 w-7" />
            </div>
          </div>
          <div className="mt-7 flex items-center justify-between text-sm sm:text-base">
            <span>تقدمك في دروس منهج المدرسة</span>
            <b>
              {completedCount}/{GRADE11_LESSON_COUNT} · {completionPercent}%
            </b>
          </div>
          <Progress value={completionPercent} className="mt-2 h-3" />
          <p className="mt-2 text-[13px] leading-6 text-muted-foreground">
            شريط تقدم الدروس محفوظ في حسابك على الخادم ويُحدَّث تلقائيًا، وتقدم
            الأسئلة محفوظ على هذا الجهاز. هذا المسار مستقل عن المناهج الأخرى
            وعن منهج المنصة.
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-8 lg:grid-cols-[.7fr_1.3fr]">
        <aside className="min-w-0 space-y-4">
          {bankMode ? (
            <div
              data-grade11-bank-lessons-card
              className="rounded-2xl border border-border bg-card p-4"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold sm:text-base">
                  <BookOpen className="h-4 w-4 text-primary" />
                  بنك الأسئلة — اختر الدرس
                </div>
                <Badge variant="outline" className="rounded-full">
                  {GRADE11_QUESTION_COUNT} سؤالًا
                </Badge>
              </div>
              <div className="space-y-2">
                {grade11QuestionGroups.map(group => {
                  const { objective, essay } = questionCardsForGroup(group);
                  const objectiveProgress = summarizeGrade11ObjectiveProgress(
                    objective,
                    progress.state.objective,
                  );
                  const essayProgress = summarizeGrade11Essays(
                    essay,
                    progress.state.essay,
                  );
                  const active = activeBankGroup.lessonId === group.lessonId;
                  return (
                    <button
                      key={group.lessonId}
                      type="button"
                      data-grade11-bank-lesson={group.lessonId}
                      aria-current={active ? "page" : undefined}
                      onClick={() => {
                        setBankLessonId(group.lessonId);
                        scrollToId("grade11-school-bank");
                      }}
                      className={`w-full rounded-xl border p-3 text-start transition ${
                        active
                          ? "border-primary bg-primary/10 shadow-sm"
                          : "border-border/70 hover:border-primary/40"
                      }`}
                    >
                      <div className="text-sm font-bold leading-6">
                        الدرس {group.lessonNumber}:{" "}
                        {sanitizeGrade10DisplayText(group.lessonTitle)}
                      </div>
                      <div className="mt-1 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
                        <span>
                          {group.questions.length} سؤالًا ·{" "}
                          {objective.length} موضوعي · {essay.length} مقالي
                        </span>
                        <span>{`${objectiveProgress.answered}/${objectiveProgress.total} · ${essayProgress.mastered + essayProgress.review}/${essayProgress.total} مقالي`}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
              <Button
                type="button"
                variant="outline"
                data-grade11-school-back-to-lessons
                className="mt-3 min-h-11 w-full rounded-xl"
                onClick={() => {
                  setBankMode(false);
                  scrollToId("grade11-school-lesson-detail");
                }}
              >
                <Map className="me-2 h-4 w-4" />
                العودة إلى الدروس
              </Button>
            </div>
          ) : (
            <>
              <div
                data-grade11-chapters-card
                className="rounded-2xl border border-border bg-card p-4"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-semibold sm:text-base">
                    <Map className="h-4 w-4 text-primary" />
                    خريطة الفصول
                  </div>
                  <span className="text-xs text-muted-foreground sm:text-sm">
                    {grade11Chapters.length} فصول
                  </span>
                </div>
                <div className="space-y-2">
                  {grade11Chapters.map(chapter => {
                    const chapterLessonCount = allGrade11Lessons.filter(
                      lesson => lesson.chapter === chapter.id,
                    ).length;
                    const active = activeChapter === chapter.id;
                    return (
                      <button
                        key={chapter.id}
                        type="button"
                        data-grade11-chapter={chapter.id}
                        aria-current={active ? "page" : undefined}
                        onClick={() => selectChapter(chapter.id)}
                        className={`w-full rounded-xl border p-3 text-start transition ${
                          active
                            ? "border-primary bg-primary/10 shadow-sm"
                            : "border-border/70 hover:border-primary/40"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs text-muted-foreground">
                            الفصل {chapter.id}
                          </span>
                          <span
                            className={`h-2 w-2 rounded-full bg-gradient-to-r ${chapter.color}`}
                          />
                        </div>
                        <div className="mt-1 text-sm font-bold leading-6 sm:text-base">
                          {chapter.en}
                        </div>
                        <div className="mt-1 text-xs text-muted-foreground">
                          {chapterLessonCount} دروس
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                data-grade11-school-lessons-card
                className="rounded-2xl border border-border bg-card p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <div className="text-sm font-semibold sm:text-base">
                    دروس الفصل {activeChapter}
                  </div>
                  <span className="text-xs text-muted-foreground sm:text-sm">
                    {chapterLessons.length} دروس
                  </span>
                </div>
                <div className="space-y-2">
                  {chapterLessons.map(lesson => {
                    const active = selectedLesson.id === lesson.id;
                    const done = completedSet.has(lesson.id);
                    const group = grade11QuestionGroups.find(
                      item => item.lessonId === lesson.id,
                    );
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        data-grade11-lesson-button={lesson.id}
                        aria-current={active ? "page" : undefined}
                        onClick={() => selectLesson(lesson)}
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
                                الدرس {lesson.lessonCode}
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
                            <div className="mt-1 text-xs text-muted-foreground">
                              {group?.questions.length ?? 0} سؤالًا
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                data-grade11-school-bank-card
                className="rounded-2xl border border-border bg-card p-4"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold sm:text-base">
                    <BookOpen className="h-4 w-4 text-primary" />
                    بنك أسئلة منهج المدرسة
                  </div>
                  <Badge variant="outline" className="rounded-full">
                    {GRADE11_QUESTION_COUNT} سؤالًا
                  </Badge>
                </div>
                <p className="text-xs leading-6 text-muted-foreground sm:text-sm">
                  {GRADE11_OBJECTIVE_QUESTION_COUNT} سؤال اختيار من متعدد +{" "}
                  {GRADE11_ESSAY_QUESTION_COUNT} سؤال مقالي. البنك متاح من أول
                  دخول، ويمكنك التدريب على أي درس في أي وقت.
                </p>
                <Button
                  type="button"
                  data-grade11-school-open-bank
                  onClick={openBank}
                  className="mt-3 min-h-11 w-full rounded-xl"
                >
                  <BookOpen className="me-2 h-4 w-4" />
                  افتح بنك الأسئلة
                </Button>
              </div>
            </>
          )}
        </aside>

        {bankMode ? (
          <section
            id="grade11-school-bank"
            data-grade11-school-bank
            className="min-w-0 scroll-mt-6"
          >
            <Card className="overflow-hidden rounded-[2rem] border-0 bg-gradient-to-br from-slate-400/15 via-card to-card">
              <CardContent className="p-0">
                <div className="border-b border-white/10 bg-card/70 p-4 backdrop-blur sm:p-7 md:p-9">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary" className="rounded-full">
                      منهج المدرسة
                    </Badge>
                    <Badge variant="outline" className="rounded-full">
                      بنك الأسئلة
                    </Badge>
                    <Badge variant="outline" className="rounded-full">
                      {GRADE11_QUESTION_COUNT} سؤالًا إجمالًا
                    </Badge>
                  </div>
                  <h2 className="mt-5 break-words text-2xl font-bold sm:text-3xl">
                    الدرس {activeBankGroup.lessonNumber}:{" "}
                    {sanitizeGrade10DisplayText(activeBankGroup.lessonTitle)}
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
                    اختر إجابة ثم اضغط «تأكيد الإجابة» للأسئلة الموضوعية؛
                    وللأسئلة المقالية اكتب محاولتك أولًا ثم اضغط «عرض الإجابة
                    النموذجية» واختر حالتك بعد المقارنة.
                  </p>
                  <div className="mt-5 grid gap-3 rounded-2xl border border-border/70 bg-background/60 p-4 sm:grid-cols-2">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
                        <span>الأسئلة الموضوعية</span>
                        <span className="text-xs text-muted-foreground sm:text-sm">
                          {`أجبت ${objectiveSummary.answered} من ${objectiveSummary.total} · الصحيح ${objectiveSummary.correct} · ${objectiveSummary.percent}%`}
                        </span>
                      </div>
                      <Progress
                        value={objectiveSummary.percent}
                        className="mt-2 h-2.5"
                      />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
                        <span>الأسئلة المقالية</span>
                        <span className="text-xs text-muted-foreground sm:text-sm">
                          {`أتقنتها ${essaySummary.mastered} · أراجعها ${essaySummary.review} · من ${essaySummary.total}`}
                        </span>
                      </div>
                      <Progress
                        value={essaySummary.percent}
                        className="mt-2 h-2.5"
                      />
                    </div>
                  </div>
                </div>
                <div className="space-y-4 p-4 sm:p-7 md:p-9">
                  {activeBankGroup.parts.map(part => {
                    const open = !closedPartIds.includes(part.id);
                    const objectiveCount = part.questions.filter(
                      question => question.kind === "objective",
                    ).length;
                    const essayCount = part.questions.length - objectiveCount;
                    return (
                      <div
                        key={part.id}
                        data-grade11-bank-part={part.id}
                        className="overflow-hidden rounded-2xl border border-border/70 bg-card/70"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setClosedPartIds(current =>
                              open
                                ? [...current, part.id]
                                : current.filter(id => id !== part.id),
                            )
                          }
                          className="flex w-full items-center justify-between gap-4 p-4 text-start sm:p-5"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-mono text-sm font-bold text-primary">
                              {activeBankGroup.parts.indexOf(part) + 1}
                            </span>
                            <div className="min-w-0">
                              <div className="break-words text-sm font-bold leading-6 sm:text-base">
                                {part.title}
                              </div>
                              <div className="mt-1 text-xs text-muted-foreground">
                                {part.questions.length} سؤالًا ·{" "}
                                {essayCount} مقالي · {objectiveCount} موضوعي
                              </div>
                            </div>
                          </div>
                          {open ? (
                            <ChevronUp className="h-5 w-5 shrink-0 text-muted-foreground" />
                          ) : (
                            <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground" />
                          )}
                        </button>
                        {open ? (
                          <div className="space-y-4 border-t border-border/70 p-4 sm:p-5">
                            {part.questions.map(item =>
                              item.kind === "essay" ? (
                                <Grade11EssayQuestionCard
                                  key={item.id}
                                  question={item}
                                  record={progress.state.essay[item.id]}
                                  onUpdate={patch =>
                                    progress.updateEssay(item.id, patch)
                                  }
                                />
                              ) : (
                                <Grade10QuestionCard
                                  key={item.id}
                                  question={{
                                    id: item.id,
                                    question: item.question,
                                    options: item.options,
                                    answer: item.answer,
                                    explanation: item.explanation,
                                    lessonNumber: item.lessonNumber,
                                    lessonTitle: item.lessonTitle,
                                    reference: item.reference,
                                  }}
                                  headingIndex={item.questionNumber}
                                  record={progress.state.objective[item.id]}
                                  onConfirm={selectedIndex =>
                                    progress.recordObjectiveAttempt(
                                      item.id,
                                      selectedIndex,
                                      selectedIndex === item.answer,
                                    )
                                  }
                                />
                              ),
                            )}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                  <p className="rounded-2xl border border-dashed border-border p-4 text-center text-xs leading-6 text-muted-foreground">
                    {GRADE11_QUESTION_COUNT} سؤالًا في بنك الأسئلة:{" "}
                    {GRADE11_OBJECTIVE_QUESTION_COUNT} موضوعيًا +{" "}
                    {GRADE11_ESSAY_QUESTION_COUNT} مقاليًا، موزعة على{" "}
                    {GRADE11_LESSON_COUNT} درسًا.
                  </p>
                </div>
              </CardContent>
            </Card>
          </section>
        ) : (
          <section
            id="grade11-school-lesson-detail"
            data-grade11-school-lesson-section
            data-grade11-school-lesson-id={selectedLesson.id}
            className="min-w-0 scroll-mt-6"
          >
            <Card className="overflow-hidden rounded-[2rem] border-0 bg-gradient-to-br from-primary/15 via-card to-card">
              <CardContent className="p-0">
                <div className="border-b border-white/10 bg-card/70 p-4 backdrop-blur sm:p-7 md:p-9">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary" className="rounded-full">
                      تانية بكالوريا
                    </Badge>
                    <Badge variant="outline" className="rounded-full">
                      الفصل {selectedLesson.chapter}
                    </Badge>
                    <Badge variant="outline" className="rounded-full">
                      الدرس{" "}
                      <bdi dir="ltr" className="inline-block">
                        {selectedLesson.number} / {GRADE11_LESSON_COUNT}
                      </bdi>
                    </Badge>
                    <Badge variant="outline" className="rounded-full">
                      {selectedLesson.lessonCode}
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
                  {selectedLesson.idea ? (
                    <p
                      dir="rtl"
                      className="mt-3 max-w-4xl whitespace-pre-line text-start text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8"
                    >
                      {renderGrade10Inline(selectedLesson.idea)}
                    </p>
                  ) : null}
                  <div className="mt-3 inline-flex max-w-full items-center gap-2 rounded-full border border-border/70 bg-background/60 px-3 py-1.5 text-xs font-medium text-muted-foreground sm:text-sm">
                    <BookOpen className="h-3.5 w-3.5 shrink-0" />
                    <span dir="rtl" className="break-words">
                      مرجع الكتاب:{" "}
                      {sanitizeGrade10DisplayText(selectedLesson.reference)}
                    </span>
                  </div>
                  <LessonArt
                    lesson={selectedLesson}
                    unitNumber={selectedLesson.chapter}
                    total={GRADE11_LESSON_COUNT}
                    phaseNames={CHAPTER_NAMES}
                    mark={<BookOpen className="h-28 w-28" />}
                    alt="تانية بكالوريا"
                    labels={{
                      session: "الدرس",
                      month: "الفصل",
                      phase: "المرحلة",
                    }}
                  />
                </div>
                <div className="space-y-4 p-4 sm:p-7 md:p-9">
                  <Grade10LessonContent
                    key={selectedLesson.id}
                    lesson={selectedLesson}
                  />
                  <Button
                    type="button"
                    data-grade11-complete-lesson
                    className="h-14 w-full rounded-2xl text-base"
                    variant={
                      completedSet.has(selectedLesson.id) ? "outline" : "default"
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
