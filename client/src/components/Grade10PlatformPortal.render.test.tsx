import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Grade10PlatformPortal, {
  type Grade10PlatformPortalProps,
} from "@/components/Grade10PlatformPortal";
import {
  allGrade10Lessons,
} from "@/data/grade10Curriculum";
import {
  allGrade10PlatformLessons,
  allGrade10PlatformQuestions,
} from "@/data/grade10PlatformCurriculum";

const noop = () => {};
const platformIds = allGrade10PlatformLessons.map(lesson => lesson.id);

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

describe("Grade10PlatformPortal gating and separation", () => {
  it("keeps the platform question bank locked until all 8 platform lessons are complete", () => {
    const schoolIds = allGrade10Lessons.map(lesson => lesson.id);
    // Even with school progress (and even if bank open is requested), it stays locked.
    const lockedHtml = renderPortal({
      completedLessonIds: schoolIds,
      showQuestions: true,
    });
    expect(lockedHtml).toContain("data-platform-question-gate");
    expect(lockedHtml).toContain("بنك أسئلة منهج المنصة");
    expect(lockedHtml).toContain("184");
    expect(lockedHtml).toMatch(
      /<button[^>]*data-platform-open-questions[^>]*\sdisabled(=|\s|>)/,
    );
    expect(lockedHtml).toContain("لفتح الأسئلة");
    expect(lockedHtml).not.toContain("data-grade10-platform-questions");
    expect(lockedHtml).not.toContain("data-question-id");
    // Only the lesson content is visible.
    expect(lockedHtml).toContain('id="platform-lesson-detail"');
    expect(lockedHtml).toContain("data-grade10-platform-lesson-section");
    expect(lockedHtml).toContain("data-platform-lesson-content");
    // 8 platform lesson shortcuts are listed and no school lesson id leaks in.
    expect(lockedHtml.match(/data-platform-lesson-button="g10p-/g) ?? []).toHaveLength(8);
    expect(lockedHtml).not.toContain("data-platform-lesson-button=\"g10-");
    // No certificate is offered in the platform track.
    expect(lockedHtml).not.toContain("شهادة");
    expect(lockedHtml).not.toMatch(/ملزمة\s+(?:صفاء|الزميل|ص)/u);
  });

  it("stays locked when only 7 platform lessons are completed", () => {
    const almostDone = renderPortal({
      completedLessonIds: platformIds.slice(0, 7),
      showQuestions: true,
    });
    expect(almostDone).toContain("أكمل الدروس (7/");
    expect(almostDone).toMatch(
      /<button[^>]*data-platform-open-questions[^>]*\sdisabled(=|\s|>)/,
    );
    expect(almostDone).not.toContain("data-grade10-platform-questions");
    expect(almostDone).not.toContain("data-question-id");
  });

  it("offers the separate question bank after all 8 lessons, and opens it only on request", () => {
    const unlockedLessonView = renderPortal({
      completedLessonIds: platformIds,
      showQuestions: false,
    });
    expect(unlockedLessonView).toContain("فتح بنك الأسئلة");
    expect(unlockedLessonView).toContain("data-platform-complete-lesson");
    expect(unlockedLessonView).toContain("تمت هذه الجلسة");
    expect(unlockedLessonView).not.toMatch(
      /<button[^>]*data-platform-open-questions[^>]*\sdisabled(=|\s|>)/,
    );
    expect(unlockedLessonView).not.toContain("تكملة");
    expect(unlockedLessonView).not.toContain("data-grade10-platform-questions");
    expect(unlockedLessonView).not.toContain("data-question-id");
    expect(unlockedLessonView).toContain("data-platform-lesson-content");

    const questionsOpen = renderPortal({
      completedLessonIds: platformIds,
      showQuestions: true,
      questionLessonNumber: 1,
    });
    expect(questionsOpen).toContain("data-grade10-platform-questions");
    expect(questionsOpen).toContain("184 سؤالًا إجمالًا");
    expect(questionsOpen).toContain("data-platform-question-group-panel=\"1\"");
    expect(questionsOpen).toContain("الدرس 1: مقدمة");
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
  });

  it("renders the lesson 8 question group with its 16 questions", () => {
    const lesson8Open = renderPortal({
      completedLessonIds: platformIds,
      showQuestions: true,
      questionLessonNumber: 8,
    });
    expect(lesson8Open).toContain("data-platform-question-group-panel=\"8\"");
    expect(lesson8Open.match(/data-question-id="g10p-8-q/g) ?? []).toHaveLength(16);
    expect(lesson8Open).toContain("باقي المنهج — HTML وCSS");
    expect(allGrade10PlatformQuestions.filter(question => question.lessonNumber === 8)).toHaveLength(16);
  });
});
