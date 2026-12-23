import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  Grade10TrackChooser,
  Grade10TrackSwitcher,
} from "@/components/Grade10TrackSelector";

describe("Grade10TrackChooser", () => {
  it("shows three independent tracks with their counts and independent progress", () => {
    const html = renderToStaticMarkup(
      <Grade10TrackChooser
        schoolCompleted={3}
        platformCompleted={1}
        englishCompleted={2}
        onChoose={() => {}}
      />,
    );
    expect(html).toContain("data-grade10-track-chooser");
    expect(html).toContain('data-grade10-track-option="school"');
    expect(html).toContain('data-grade10-track-option="platform"');
    expect(html).toContain('data-grade10-track-option="english"');
    expect(html).toContain("منهج المدرسة");
    expect(html).toContain("منهج المنصة");
    expect(html).toContain("School Curriculum — English");
    expect(html).toContain("18");
    expect(html).toContain("271");
    expect(html).toContain("8");
    expect(html).toContain("184");
    expect(html).toContain("الدروس المكتملة: 3/");
    expect(html).toContain("الدروس المكتملة: 1/");
    expect(html).toContain("Completed lessons: 2/");
    expect(html).toContain("ثلاثة مسارات مستقلة");
    expect(html).toContain("التبديل بينها في أي وقت دون فقدان تقدمك");
    expect(html).not.toContain("شهادة");
    // No question-bank lock promises remain in the track descriptions.
    expect(html).not.toContain("تفتح بعد");
    expect(html).not.toContain("مقفلة");
    expect(html).toContain("متاحًا من أول");
    // The English card is fully LTR/English.
    const englishCard = html.match(
      /<button[^>]*data-grade10-track-option="english"[^>]*>/,
    )?.[0];
    expect(englishCard).toContain('dir="ltr"');
    expect(englishCard).toContain('lang="en"');
  });
});

describe("Grade10TrackSwitcher", () => {
  it("shows all three track tabs with the active one pressed and progress counts", () => {
    const schoolHtml = renderToStaticMarkup(
      <Grade10TrackSwitcher
        track="school"
        onChange={() => {}}
        schoolCompleted={3}
        platformCompleted={1}
        englishCompleted={2}
      />,
    );
    expect(schoolHtml).toContain("data-grade10-track-switch");
    expect(schoolHtml).toContain("منهج المدرسة");
    expect(schoolHtml).toContain("منهج المنصة");
    expect(schoolHtml).toContain("School English");
    expect(schoolHtml).toContain('aria-label="School Curriculum — English"');
    expect(schoolHtml).toContain("3/18");
    expect(schoolHtml).toContain("1/8");
    expect(schoolHtml).toContain("2/18");
    expect(schoolHtml).toContain("التبديل بين المناهج الثلاثة يحتفظ بتقدمك في كل منها");
    expect(schoolHtml).toMatch(/data-grade10-track-tab="school" aria-pressed="true"/);
    expect(schoolHtml).toMatch(/data-grade10-track-tab="platform" aria-pressed="false"/);
    expect(schoolHtml).toMatch(/data-grade10-track-tab="english"[^>]*aria-pressed="false"/);

    const platformHtml = renderToStaticMarkup(
      <Grade10TrackSwitcher
        track="platform"
        onChange={() => {}}
        schoolCompleted={3}
        platformCompleted={1}
        englishCompleted={2}
      />,
    );
    expect(platformHtml).toMatch(/data-grade10-track-tab="school" aria-pressed="false"/);
    expect(platformHtml).toMatch(/data-grade10-track-tab="platform" aria-pressed="true"/);

    const englishHtml = renderToStaticMarkup(
      <Grade10TrackSwitcher
        track="english"
        onChange={() => {}}
        schoolCompleted={3}
        platformCompleted={1}
        englishCompleted={2}
      />,
    );
    expect(englishHtml).toMatch(
      /data-grade10-track-tab="english"[^>]*aria-pressed="true"/,
    );
    expect(englishHtml).toMatch(
      /data-grade10-track-tab="english"[^>]*dir="ltr"[^>]*lang="en"/,
    );
  });
});
