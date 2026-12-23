import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Grade10PlatformPortal, {
  type Grade10PlatformPortalProps,
} from "@/components/Grade10PlatformPortal";
import { allGrade10Lessons } from "@/data/grade10Curriculum";
import {
  allGrade10PlatformLessons,
  allGrade10PlatformQuestions,
} from "@/data/grade10PlatformCurriculum";

const noop = () => {};
const platformIds = allGrade10PlatformLessons.map(lesson => lesson.id);
const UNLOCKED_BUTTON = /<button[^>]*data-platform-open-questions[^>]*\sdisabled(=|\s|>)/;

function renderPortal(props: Partial<Grade10PlatformPortalProps> = {}) {
  const merged: Grade10PlatformPortalProps = {
    accessCode: "IDA-TEST-PORTAL",
    completedLessonIds: [],
    onToggleLessonComplete: noop,
    completePending: false,
    selectedLessonId: "g10p-1",
    onSelectLesson: noop,
    showQuestions: false,
    onShowQuestionsChange: noop,
    questionLessonNumber: 1,
    onQuestionLessonNumberChange: noop,
    ...props,
  };
  return renderToStaticMarkup(<Grade10PlatformPortal {...merged} />);
}

describe("Grade10PlatformPortal question bank unlocked from first entry", () => {
  it("offers an enabled question-bank entry point with zero completed lessons", () => {
    const html = renderPortal();
    expect(html).toContain("data-platform-question-gate");
    expect(html).toContain("بنك أسئلة منهج المنصة");
    expect(html).toContain("184");
    expect(html).toContain("متاح من أول دخول");
    expect(html).toContain("افتح بنك الأسئلة");
    expect(html).toMatch(/<button[^>]*data-platform-open-questions[^>]*>/);
    expect(html).not.toMatch(UNLOCKED_BUTTON);
    expect(html).not.toContain("مقفلة");
    expect(html).not.toContain("لفتح الأسئلة");
    expect(html).not.toContain("أكمل الدروس");
    // The lesson view stays visible before the separate bank is requested.
    expect(html).toContain("data-grade10-platform-lesson-section");
    expect(html).toContain("data-platform-lesson-content");
    expect(html).not.toContain("data-grade10-platform-questions");
    expect(html).not.toContain("data-question-id");
    // 8 platform lesson shortcuts are listed and no school lesson id leaks in.
    expect(html.match(/data-platform-lesson-button="g10p-/g) ?? []).toHaveLength(8);
    expect(html).not.toContain('data-platform-lesson-button="g10-');
    expect(html).not.toContain("شهادة");
    expect(html).not.toMatch(/ملزمة\s+(?:صفاء|الزميل|ص)/u);
  });

  it("opens all 184 platform questions at zero progress when requested", () => {
    const questionsOpen = renderPortal({
      completedLessonIds: [],
      showQuestions: true,
      questionLessonNumber: 1,
    });
    expect(questionsOpen).toContain("data-grade10-platform-questions");
    expect(questionsOpen).toContain("184 سؤالًا إجمالًا");
    expect(questionsOpen).toContain('data-platform-question-group-panel="1"');
    expect(questionsOpen).toContain("الدرس 1: مقدمة");
    expect(questionsOpen).not.toContain("data-platform-question-gate");
    // Questions are opened separately: lesson body is not rendered alongside them.
    expect(questionsOpen).not.toContain("data-platform-lesson-content");
    expect(questionsOpen).not.toContain("data-platform-lesson-section");
    // 24 questions for lesson 1, grouped from the source.
    expect(questionsOpen.match(/data-question-id="g10p-1-q/g) ?? []).toHaveLength(24);
    expect(questionsOpen.match(/data-platform-question-group="\d+"/g) ?? []).toHaveLength(8);
    expect(questionsOpen).toContain("تأكيد الإجابة");
    expect(questionsOpen).toContain("دي ليه صح");
    expect(questionsOpen).not.toContain("مرجع الكتاب");
    expect(questionsOpen).not.toContain("شهادة");
    expect(questionsOpen).not.toContain("الملزمة");
    expect(questionsOpen).not.toContain("صفحات PDF");
    expect(questionsOpen).not.toContain("|---");
    expect(questionsOpen).not.toMatch(/ملزمة\s+(?:صفاء|الزميل|ص)/u);
    expect(questionsOpen).not.toContain("مقفلة");
    expect(questionsOpen).not.toContain("أكمل الدروس");
  });

  it("stays open with 7/8 lessons complete and does not depend on school lesson ids", () => {
    const almostDone = renderPortal({
      completedLessonIds: platformIds.slice(0, 7),
      showQuestions: true,
    });
    expect(almostDone).toContain("data-grade10-platform-questions");
    expect(almostDone.match(/data-question-id="g10p-1-q/g) ?? []).toHaveLength(24);
    expect(almostDone).not.toMatch(UNLOCKED_BUTTON);
    expect(almostDone).not.toContain("مقفلة");

    const schoolProgressOnly = renderPortal({
      completedLessonIds: allGrade10Lessons.map(lesson => lesson.id),
      showQuestions: true,
    });
    expect(schoolProgressOnly).toContain("data-grade10-platform-questions");
    expect(schoolProgressOnly.match(/data-question-id="g10p-1-q/g) ?? []).toHaveLength(24);
    expect(allGrade10Lessons).toHaveLength(18);
  });

  it("still renders lesson completion and lesson 8's 16-question group", () => {
    const completedLessonView = renderPortal({
      completedLessonIds: platformIds,
      showQuestions: false,
    });
    expect(completedLessonView).toContain("data-platform-complete-lesson");
    expect(completedLessonView).toContain("تمت هذه الجلسة");
    expect(completedLessonView).not.toMatch(UNLOCKED_BUTTON);
    expect(completedLessonView).toContain("data-platform-lesson-content");

    const lesson8Open = renderPortal({
      completedLessonIds: [],
      showQuestions: true,
      questionLessonNumber: 8,
    });
    expect(lesson8Open).toContain('data-platform-question-group-panel="8"');
    expect(lesson8Open.match(/data-question-id="g10p-8-q/g) ?? []).toHaveLength(16);
    expect(lesson8Open).toContain("باقي المنهج — HTML وCSS");
    expect(allGrade10PlatformQuestions.filter(question => question.lessonNumber === 8)).toHaveLength(16);
  });
});
