import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Grade10LessonContent, {
  buildGrade10LessonSections,
} from "@/components/Grade10LessonContent";
import { allGrade10Lessons } from "@/data/grade10Curriculum";

describe("Grade10LessonContent", () => {
  it("splits the booklet into independent ordered sections without dropping content", () => {
    const lesson = allGrade10Lessons[0]!;
    const sections = buildGrade10LessonSections(lesson);
    expect(sections.map(section => section.title)).toEqual([
      "أولًا: البيانات والمعلومات والمعرفة",
      "ثانيًا: خصائص المعلومات الثلاث",
      "ثالثًا: المعلومات الأولية والثانوية والتحقق المتبادل",
      "رابعًا: الوسائط (Media) وأنواعها",
      "خامسًا: الثقافة الإعلامية (Media literacy)",
      "تعريفات ونقاط حفظ كما بالكتاب",
      "تنبيهات أخطاء",
    ]);
    expect(sections[0]!.tone).toBe("default");
    expect(sections.at(-2)).toMatchObject({
      title: "تعريفات ونقاط حفظ كما بالكتاب",
      tone: "definitions",
    });
    expect(sections.at(-2)!.blocks).toEqual(lesson.definitions);
    expect(sections.at(-1)).toMatchObject({
      title: "تنبيهات أخطاء",
      tone: "warnings",
    });
    expect(sections.at(-1)!.blocks).toEqual(lesson.warnings);
    // Every non-heading explanation block is still present in a section.
    const originalBlockCount =
      lesson.explanationBlocks.filter(block => block.kind !== "heading").length +
      lesson.definitions.length +
      lesson.warnings.length;
    expect(
      sections.reduce((total, section) => total + section.blocks.length, 0),
    ).toBe(originalBlockCount);
  });

  it("renders collapsible RTL sections with responsive tables and no lesson-header cards", () => {
    const lesson = allGrade10Lessons[0]!;
    const html = renderToStaticMarkup(<Grade10LessonContent lesson={lesson} />);
    expect(html).toContain('dir="rtl"');
    // The book reference / idea / question progress now belong to the page
    // header, not inside the lesson body.
    expect(html).not.toContain("مرجع الكتاب");
    expect(html).not.toContain("الفكرة في سطر");
    expect(html).not.toContain("تقدم أسئلة");
    // Booklet section headings stay verbatim and become accordion buttons.
    expect(html).toContain("أولًا: البيانات والمعلومات والمعرفة");
    expect(html).toContain("خامسًا: الثقافة الإعلامية (Media literacy)");
    expect(html).toContain("تعريفات ونقاط حفظ كما بالكتاب");
    expect(html).toContain("تنبيهات أخطاء");
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain('aria-expanded="false"');
    // Tables render as a regular desktop table and as stacked mobile cards.
    expect(html).toContain("<table");
    expect(html).toContain("md:block");
    expect(html).toContain("md:hidden");
    expect(html).toContain("data-grade10-mobile-cards");
    expect(html).toContain("data-grade10-mobile-card");
    expect(html).toContain("<dt");
    expect(html).toContain("<dd");
    expect(html).toContain("break-words");
    expect(html).not.toContain("min-w-max");
    expect(html).not.toContain("overflow-x-auto");
    // Inline markdown is rendered, never leaked as raw markers.
    expect(html).not.toContain("**");
    expect(html).not.toContain("`");
  });

  it("turns wide tables into stacked mobile cards without changing their text", () => {
    // Unit 6 lesson 3 has the 6-column hexadecimal conversion table.
    const hexLesson = allGrade10Lessons.find(item => item.id === "g10-10")!;
    const hexTable = hexLesson.tables[0]!;
    expect(hexTable.headers).toHaveLength(6);
    expect(hexTable.rows).toHaveLength(8);
    const hexHtml = renderToStaticMarkup(
      <Grade10LessonContent lesson={hexLesson} />,
    );
    expect(hexHtml.match(/data-grade10-mobile-card="true"/g) ?? []).toHaveLength(
      hexTable.rows.length,
    );
    for (const header of new Set(hexTable.headers)) {
      expect(hexHtml).toContain(`>${header}</dt>`);
    }
    for (const cell of hexTable.rows[0]!) {
      expect(hexHtml).toContain(`>${cell}</dd>`);
    }

    // Unit 3 lesson 31 has the wide CIA table (4 columns, long descriptions).
    const ciaLesson = allGrade10Lessons.find(item => item.id === "g10-6")!;
    const ciaHtml = renderToStaticMarkup(
      <Grade10LessonContent lesson={ciaLesson} />,
    );
    expect(ciaHtml).toContain("data-grade10-mobile-cards");
    for (const header of [
      "العنصر",
      "تعريفه كما بالكتاب",
      "متى يتعرض للخطر؟",
      "أمثلة أضرار/إجراءات من أسئلة الكتاب",
    ]) {
      expect(ciaHtml).toContain(`>${header}</dt>`);
    }
    expect(ciaHtml).toContain("الحالة التي يمكن فيها فقط للأفراد المصرّح لهم الوصول إلى المعلومات");
    expect(ciaHtml).toContain(">السرية (Confidentiality)</strong>");
  });

  it("renders the Hello example as a responsive table and hides internal source references", () => {
    const lesson = allGrade10Lessons.find(item => item.id === "g10-11")!;
    const html = renderToStaticMarkup(<Grade10LessonContent lesson={lesson} />);
    expect(html).toContain("كلمة Hello:");
    // Raw pipe markdown must never leak as text.
    expect(html).not.toContain("|");
    expect(html).not.toContain("---");
    expect(html).not.toContain("ملزمة الزميل");
    expect(html).not.toContain("ملزمة صفاء");
    expect(html).not.toContain("ملزمة ص");
    // Same responsive table/card system as the regular lesson tables.
    expect(html).toContain("<table");
    expect(html).toContain("md:block");
    expect(html).toContain("md:hidden");
    expect(html).toContain("data-grade10-mobile-cards");
    expect(html).toContain("data-grade10-mobile-card");
    for (const header of ["الحرف", "H", "e", "l", "l", "o"]) {
      expect(html).toContain(`>${header}</dt>`);
    }
    expect(html.match(/data-grade10-mobile-card="true"/g) ?? []).toHaveLength(3);
    for (const value of [
      "ثنائي",
      "01001000",
      "01100101",
      "01101100",
      "01101111",
      "سادس عشر",
      "48",
      "65",
      "6C",
      "6F",
      "عشري",
      "72",
      "101",
      "108",
      "111",
    ]) {
      expect(html).toContain(value);
    }
  });

  it("removes internal source references from all rendered lesson sections", () => {
    for (const lesson of allGrade10Lessons) {
      const html = renderToStaticMarkup(<Grade10LessonContent lesson={lesson} />);
      expect(html, lesson.id).not.toMatch(/ملزمة\s+(?:صفاء|الزميل|ص)/u);
    }
  });

  it("keeps later-unit lead sections and memory-points sections in order", () => {
    const lesson = allGrade10Lessons.find(item => item.id === "g10-9")!;
    expect(buildGrade10LessonSections(lesson).map(section => section.title)).toEqual([
      "الشرح المبسّط",
      "خطوات التحويل",
      "نقاط الحفظ",
    ]);
    const html = renderToStaticMarkup(<Grade10LessonContent lesson={lesson} />);
    expect(html).toContain("الشرح المبسّط");
    expect(html).toContain("خطوات التحويل");
    expect(html).toContain("نقاط الحفظ");
    expect(html).toContain("<table");
    expect(html).toContain("table-fixed");
    expect(html).toContain("md:hidden");
    expect(html).toContain("data-grade10-mobile-cards");
    expect(html).toContain("<code");
    expect(html).not.toContain("JavaScript");
    expect(html).not.toContain("min-w-max");
    expect(html).not.toContain("overflow-x-auto");
  });
});
