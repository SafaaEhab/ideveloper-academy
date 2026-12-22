import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  Grade10TrackChooser,
  Grade10TrackSwitcher,
} from "@/components/Grade10TrackSelector";

describe("Grade10TrackChooser", () => {
  it("shows a clear choice between منهج المدرسة and منهج المنصة with their counts and progress", () => {
    const html = renderToStaticMarkup(
      <Grade10TrackChooser
        schoolCompleted={3}
        platformCompleted={1}
        onChoose={() => {}}
      />,
    );
    expect(html).toContain("data-grade10-track-chooser");
    expect(html).toContain("data-grade10-track-option=\"school\"");
    expect(html).toContain("data-grade10-track-option=\"platform\"");
    expect(html).toContain("منهج المدرسة");
    expect(html).toContain("منهج المنصة");
    expect(html).toContain("18");
    expect(html).toContain("271");
    expect(html).toContain("8");
    expect(html).toContain("184");
    expect(html).toContain("الدروس المكتملة: 3/");
    expect(html).toContain("الدروس المكتملة: 1/");
    expect(html).toContain("التبديل بينهما في أي وقت دون فقدان تقدمك");
    expect(html).not.toContain("شهادة");
  });
});

describe("Grade10TrackSwitcher", () => {
  it("shows both track tabs with the active one pressed and progress counts", () => {
    const schoolHtml = renderToStaticMarkup(
      <Grade10TrackSwitcher
        track="school"
        onChange={() => {}}
        schoolCompleted={3}
        platformCompleted={1}
      />,
    );
    expect(schoolHtml).toContain("data-grade10-track-switch");
    expect(schoolHtml).toContain("منهج المدرسة");
    expect(schoolHtml).toContain("منهج المنصة");
    expect(schoolHtml).toContain("3/18");
    expect(schoolHtml).toContain("1/8");
    expect(schoolHtml).toMatch(/data-grade10-track-tab="school" aria-pressed="true"/);
    expect(schoolHtml).toMatch(/data-grade10-track-tab="platform" aria-pressed="false"/);

    const platformHtml = renderToStaticMarkup(
      <Grade10TrackSwitcher
        track="platform"
        onChange={() => {}}
        schoolCompleted={3}
        platformCompleted={1}
      />,
    );
    expect(platformHtml).toMatch(/data-grade10-track-tab="school" aria-pressed="false"/);
    expect(platformHtml).toMatch(/data-grade10-track-tab="platform" aria-pressed="true"/);
  });
});
