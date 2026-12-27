import { useEffect, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Lightbulb,
} from "lucide-react";
import type {
  Grade10InlineBlock,
  Grade10Lesson,
} from "@/data/grade10Lessons";
import { renderGrade10Inline } from "@/components/Grade10InlineMarkdown";
import { splitGrade10EmbeddedTable } from "@/lib/grade10Display";

export { renderGrade10Inline } from "@/components/Grade10InlineMarkdown";

export type Grade10LessonSectionTone = "default" | "definitions" | "warnings";

export type Grade10LessonSection = {
  id: string;
  title: string;
  blocks: Grade10InlineBlock[];
  tone: Grade10LessonSectionTone;
};

/**
 * Flatten a lesson's blocks into the booklet's own numbered/collapsible
 * sections without touching the stored content:
 *  - every `heading` block (e.g. «أولًا: …», «خطوات التحويل», «نقاط الحفظ»)
 *    starts its own section in the exact original order;
 *  - any blocks before the first heading (unit 6/7 lessons) form the
 *    «الشرح المبسّط» section;
 *  - the definitions and warnings sections are appended as alert sections.
 */
export type Grade10LessonContentLocale = "ar" | "en";

const LESSON_SECTION_TITLES: Record<
  Grade10LessonContentLocale,
  { explanation: string; definitions: string; warnings: string }
> = {
  ar: {
    explanation: "الشرح المبسّط",
    definitions: "تعريفات ونقاط حفظ كما بالكتاب",
    warnings: "تنبيهات أخطاء",
  },
  en: {
    explanation: "Simplified Explanation",
    definitions: "Definitions and Key Points to Memorize (as in the Textbook)",
    warnings: "Mistake Warnings",
  },
};

export function buildGrade10LessonSections(
  lesson: Grade10Lesson,
  locale: Grade10LessonContentLocale = "ar",
): Grade10LessonSection[] {
  const titles = LESSON_SECTION_TITLES[locale];
  const sections: Grade10LessonSection[] = [];
  let current: Grade10LessonSection | null = null;

  for (const block of lesson.explanationBlocks) {
    if (block.kind === "heading") {
      current = {
        id: `${lesson.id}-section-${sections.length}`,
        title: block.text,
        blocks: [],
        tone: "default",
      };
      sections.push(current);
      continue;
    }
    if (!current) {
      current = {
        id: `${lesson.id}-section-${sections.length}`,
        title: titles.explanation,
        blocks: [],
        tone: "default",
      };
      sections.push(current);
    }
    current.blocks.push(block);
  }

  if (lesson.definitions.length > 0) {
    sections.push({
      id: `${lesson.id}-definitions`,
      title: titles.definitions,
      blocks: lesson.definitions,
      tone: "definitions",
    });
  }
  if (lesson.warnings.length > 0) {
    sections.push({
      id: `${lesson.id}-warnings`,
      title: titles.warnings,
      blocks: lesson.warnings,
      tone: "warnings",
    });
  }
  return sections;
}

export function Grade10Table({
  headers,
  rows,
  tableKey,
}: {
  headers: string[];
  rows: string[][];
  tableKey: string;
}) {
  // Narrow screens turn every row into its own stacked card with the column
  // name above the value. Wider screens keep the regular platform table. Both
  // layouts render the exact stored headers and cells; only presentation changes.
  return (
    <div className="w-full max-w-full" data-grade10-table-block>
      <div className="hidden w-full max-w-full overflow-hidden rounded-xl border border-border/70 bg-background/70 md:block">
        <table className="w-full max-w-full table-fixed border-collapse text-start text-sm leading-7">
          <thead className="bg-muted/60">
            <tr>
              {headers.map((header, index) => (
                <th
                  key={`${tableKey}-h-${index}`}
                  scope="col"
                  className="break-words whitespace-normal border-b border-border/70 px-3 py-2.5 text-start align-top font-bold text-foreground [overflow-wrap:anywhere]"
                >
                  {header ? renderGrade10Inline(header) : null}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr
                key={`${tableKey}-r-${rowIndex}`}
                className="odd:bg-card/40 even:bg-muted/15"
              >
                {row.map((cell, cellIndex) => (
                  <td
                    key={`${tableKey}-r-${rowIndex}-c-${cellIndex}`}
                    className="break-words whitespace-normal border-t border-border/50 px-3 py-2.5 align-top text-muted-foreground [overflow-wrap:anywhere]"
                  >
                    {renderGrade10Inline(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="space-y-3 md:hidden" data-grade10-mobile-cards>
        {rows.map((row, rowIndex) => (
          <div
            key={`${tableKey}-mobile-r-${rowIndex}`}
            data-grade10-mobile-card
            className="w-full max-w-full min-w-0 overflow-hidden rounded-xl border border-border/70 bg-card/70 p-3 shadow-sm sm:p-4"
          >
            <dl className="space-y-3">
              {row.map((cell, cellIndex) => {
                const header = headers[cellIndex];
                return (
                  <div
                    key={`${tableKey}-mobile-r-${rowIndex}-c-${cellIndex}`}
                    className="min-w-0 space-y-1"
                  >
                    {header ? (
                      <dt className="break-words text-[11px] font-bold leading-5 text-primary [overflow-wrap:anywhere]">
                        {renderGrade10Inline(header)}
                      </dt>
                    ) : null}
                    <dd className="m-0 break-words whitespace-pre-line text-sm leading-7 text-foreground/90 [overflow-wrap:anywhere]">
                      {renderGrade10Inline(cell)}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}

function Grade10RichText({
  text,
  textClassName,
  tableKey,
}: {
  text: string;
  textClassName: string;
  tableKey: string;
}) {
  const embedded = splitGrade10EmbeddedTable(text);
  if (!embedded) return <>{renderGrade10Inline(text)}</>;
  return (
    <div className="min-w-0 space-y-3">
      {embedded.prefix ? (
        <p className={textClassName}>{renderGrade10Inline(embedded.prefix)}</p>
      ) : null}
      <Grade10Table
        headers={embedded.headers}
        rows={embedded.rows}
        tableKey={`${tableKey}-embedded`}
      />
      {embedded.suffix ? (
        <p className={textClassName}>{renderGrade10Inline(embedded.suffix)}</p>
      ) : null}
    </div>
  );
}

function Grade10Block({
  block,
  blockKey,
}: {
  block: Grade10InlineBlock;
  blockKey: string;
}) {
  if (block.kind === "heading") {
    return (
      <h4 className="border-s-4 border-primary/40 ps-3 text-base font-bold leading-8 sm:text-lg">
        {renderGrade10Inline(block.text)}
      </h4>
    );
  }
  if (block.kind === "paragraph") {
    const textClassName =
      "whitespace-pre-line text-sm leading-8 text-muted-foreground sm:text-base sm:leading-9";
    if (splitGrade10EmbeddedTable(block.text)) {
      return (
        <Grade10RichText
          text={block.text}
          textClassName={textClassName}
          tableKey={blockKey}
        />
      );
    }
    return <p className={textClassName}>{renderGrade10Inline(block.text)}</p>;
  }
  if (block.kind === "note") {
    const textClassName =
      "whitespace-pre-line text-sm leading-8 text-foreground/90";
    const hasEmbeddedTable = Boolean(splitGrade10EmbeddedTable(block.text));
    return (
      <div className="flex gap-3 rounded-xl border border-amber-500/25 bg-amber-500/10 p-4 text-sm leading-8 text-foreground/90">
        <Lightbulb
          aria-hidden="true"
          className="mt-1.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300"
        />
        <div className="min-w-0 flex-1">
          {hasEmbeddedTable ? (
            <Grade10RichText
              text={block.text}
              textClassName={textClassName}
              tableKey={blockKey}
            />
          ) : (
            renderGrade10Inline(block.text)
          )}
        </div>
      </div>
    );
  }
  if (block.kind === "code") {
    const language = block.language?.trim().toUpperCase();
    return (
      <div
        dir="ltr"
        lang="en"
        data-grade10-code-block
        className="w-full max-w-full overflow-hidden rounded-2xl border border-slate-900/40 bg-slate-950 text-slate-100 shadow-sm"
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-slate-900/70 px-4 py-2.5">
          <span className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </span>
          <span dir="rtl" className="text-xs font-semibold text-slate-300">
            الكود{language ? ` · ${language}` : ""}
          </span>
        </div>
        <pre
          dir="ltr"
          lang="en"
          data-grade10-code-content
          className="max-w-full whitespace-pre-wrap break-words px-4 py-4 text-left font-mono text-[13px] leading-7 text-slate-100 [overflow-wrap:anywhere] sm:text-sm"
        >
          <code>{block.code}</code>
        </pre>
      </div>
    );
  }
  if (block.kind === "list") {
    if (block.ordered) {
      return (
        <ol className="list-decimal space-y-2.5 ps-6 text-sm leading-8 text-muted-foreground marker:font-bold marker:text-primary sm:text-base sm:leading-9">
          {block.items.map((item, index) => (
            <li key={`${blockKey}-${index}`} className="ps-1">
              {renderGrade10Inline(item)}
            </li>
          ))}
        </ol>
      );
    }
    return (
      <ul className="space-y-2.5">
        {block.items.map((item, index) => (
          <li
            key={`${blockKey}-${index}`}
            className="flex gap-2.5 text-sm leading-8 text-muted-foreground sm:text-base sm:leading-9"
          >
            <span
              aria-hidden="true"
              className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/70"
            />
            <span className="min-w-0">{renderGrade10Inline(item)}</span>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <Grade10Table
      headers={block.headers}
      rows={block.rows}
      tableKey={blockKey}
    />
  );
}

function Grade10Blocks({
  blocks,
  prefix,
}: {
  blocks: Grade10InlineBlock[];
  prefix: string;
}) {
  return (
    <>
      {blocks.map((block, index) => (
        <Grade10Block
          key={`${prefix}-${index}`}
          block={block}
          blockKey={`${prefix}-${index}`}
        />
      ))}
    </>
  );
}

/**
 * Collapsible lesson body in the same accordion style as Python/Scratch/Web.
 * Section titles and body blocks stay in the booklet's order and wording.
 */
export default function Grade10LessonContent({
  lesson,
  locale = "ar",
}: {
  lesson: Grade10Lesson;
  locale?: Grade10LessonContentLocale;
}) {
  const isEnglish = locale === "en";
  const dir = isEnglish ? "ltr" : "rtl";
  const lang = isEnglish ? "en" : "ar";
  const sections = buildGrade10LessonSections(lesson, locale);
  const [openSections, setOpenSections] = useState<number[]>([0, 1, 2]);

  useEffect(() => {
    setOpenSections([0, 1, 2]);
  }, [lesson.id]);

  return (
    <div
      dir={dir}
      lang={lang}
      data-grade10-lesson-locale={locale}
      className="space-y-4"
    >
      {sections.map((section, index) => {
        const isOpen = openSections.includes(index);
        const panelId = `${section.id}-panel`;
        return (
          <div
            key={section.id}
            data-section-id={section.id}
            data-section-tone={section.tone}
            className="overflow-hidden rounded-2xl border border-border/70 bg-card/70"
          >
            <button
              type="button"
              dir={dir}
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() =>
                setOpenSections(current =>
                  isOpen
                    ? current.filter(item => item !== index)
                    : [...current, index],
                )
              }
              className="flex w-full items-center justify-between gap-4 p-4 text-start sm:p-5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-mono text-sm text-primary">
                  {index + 1}
                </span>
                <span
                  dir={dir}
                  className="min-w-0 break-words text-start text-base font-bold leading-7 sm:text-lg"
                >
                  {renderGrade10Inline(section.title)}
                </span>
              </div>
              {isOpen ? (
                <ChevronUp className="h-5 w-5 shrink-0 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground" />
              )}
            </button>
            {isOpen ? (
              <div
                id={panelId}
                className="border-t border-border/70 p-3 pt-3 sm:p-5 sm:pt-4"
              >
                {section.tone === "definitions" ? (
                  <div className="flex gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4">
                    <BookOpen
                      aria-hidden="true"
                      className="mt-1.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-300"
                    />
                    <div className="min-w-0 flex-1 space-y-4">
                      <Grade10Blocks
                        blocks={section.blocks}
                        prefix={`${section.id}-blocks`}
                      />
                    </div>
                  </div>
                ) : section.tone === "warnings" ? (
                  <div className="flex gap-3 rounded-xl border border-rose-500/25 bg-rose-500/5 p-4">
                    <AlertTriangle
                      aria-hidden="true"
                      className="mt-1.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-300"
                    />
                    <div className="min-w-0 flex-1 space-y-4">
                      <Grade10Blocks
                        blocks={section.blocks}
                        prefix={`${section.id}-blocks`}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Grade10Blocks
                      blocks={section.blocks}
                      prefix={`${section.id}-blocks`}
                    />
                  </div>
                )}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
