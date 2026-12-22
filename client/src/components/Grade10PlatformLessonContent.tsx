import { Fragment, useEffect, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Info,
  Lightbulb,
  Sparkles,
} from "lucide-react";
import type {
  Grade10PlatformCalloutTone,
  Grade10PlatformLesson,
  Grade10PlatformLessonBlock,
} from "@/data/grade10PlatformLessons";
import { renderGrade10Inline } from "@/components/Grade10LessonContent";
import { sanitizeGrade10DisplayText } from "@/lib/grade10Display";

const ARABIC_LETTER = /[\u0600-\u06FF]/;

/** Renders inline Markdown code/plain text with internal source refs hidden. */
export function renderGrade10PlatformCell(text: string): ReactNode {
  if (!ARABIC_LETTER.test(text) && text.trim().length > 0 && !text.includes("`")) {
    return (
      <code
        dir="ltr"
        className="inline-block max-w-full whitespace-pre-wrap break-words text-left font-mono text-[0.9em] leading-7 [overflow-wrap:anywhere]"
      >
        {sanitizeGrade10DisplayText(text)}
      </code>
    );
  }
  return (
    <span className="whitespace-pre-line break-words [overflow-wrap:anywhere]">
      {renderGrade10Inline(text)}
    </span>
  );
}

function Grade10PlatformTable({
  headers,
  rows,
  tableKey,
}: {
  headers: string[];
  rows: string[][];
  tableKey: string;
}) {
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
                  {header ? renderGrade10PlatformCell(header) : null}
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
                    {renderGrade10PlatformCell(cell)}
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
                        {renderGrade10PlatformCell(header)}
                      </dt>
                    ) : null}
                    <dd className="m-0 break-words whitespace-pre-line text-sm leading-7 text-foreground/90 [overflow-wrap:anywhere]">
                      {renderGrade10PlatformCell(cell)}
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

function CalloutToneBox({
  tone,
  children,
}: {
  tone: Grade10PlatformCalloutTone;
  children: ReactNode;
}) {
  const config: Record<
    Grade10PlatformCalloutTone,
    { box: string; icon: ReactNode }
  > = {
    info: {
      box: "border-sky-500/25 bg-sky-500/5 text-foreground/90",
      icon: (
        <Info
          aria-hidden="true"
          className="mt-1.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-300"
        />
      ),
    },
    success: {
      box: "border-emerald-500/25 bg-emerald-500/5 text-foreground/90",
      icon: (
        <Lightbulb
          aria-hidden="true"
          className="mt-1.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-300"
        />
      ),
    },
    warning: {
      box: "border-amber-500/25 bg-amber-500/10 text-foreground/90",
      icon: (
        <AlertTriangle
          aria-hidden="true"
          className="mt-1.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300"
        />
      ),
    },
    summary: {
      box: "border-s-4 border-slate-400/60 border-y border-e border-y-slate-400/25 border-e-slate-400/25 bg-slate-500/10 text-foreground/90",
      icon: (
        <Sparkles
          aria-hidden="true"
          className="mt-1.5 h-4 w-4 shrink-0 text-slate-600 dark:text-slate-300"
        />
      ),
    },
  };
  const item = config[tone];
  return (
    <div
      data-platform-callout-tone={tone}
      className={`flex gap-3 rounded-xl border p-4 text-sm leading-8 ${item.box}`}
    >
      {item.icon}
      <div className="min-w-0 flex-1 whitespace-pre-line break-words [overflow-wrap:anywhere]">
        {children}
      </div>
    </div>
  );
}

function PlatformCodeBlock({
  block,
  blockKey,
}: {
  block: Extract<Grade10PlatformLessonBlock, { kind: "code" }>;
  blockKey: string;
}) {
  const hasOutput = Boolean(block.output && block.output.length > 0);
  const outputHasArabic = ARABIC_LETTER.test(block.output);
  const isError = block.outputLabel === "خطأ";
  return (
    <div
      key={blockKey}
      data-platform-code-block
      dir="ltr"
      className="w-full max-w-full overflow-hidden rounded-2xl border border-slate-900/40 bg-slate-950 text-slate-100 shadow-sm"
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-slate-900/70 px-4 py-2.5">
        <span className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
        </span>
        <span dir="rtl" className="text-xs font-semibold text-slate-300">
          الكود
        </span>
      </div>
      <pre
        dir="ltr"
        lang="en"
        data-platform-code
        className="max-w-full whitespace-pre-wrap break-words px-4 py-4 text-left font-mono text-[13px] leading-7 text-slate-100 [overflow-wrap:anywhere] sm:text-sm"
      >
        <code>{block.code}</code>
      </pre>
      {hasOutput ? (
        <div
          data-platform-code-output
          className="border-t border-dashed border-white/15 bg-slate-900/45 px-4 py-3"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <span
              data-platform-output-label
              className={`shrink-0 text-xs font-bold ${
                isError ? "text-rose-400" : "text-emerald-400"
              }`}
            >
              {block.outputLabel ?? "الناتج"}
            </span>
            <pre
              dir={outputHasArabic ? "rtl" : "ltr"}
              lang={outputHasArabic ? "ar" : "en"}
              data-platform-output
              className="min-w-0 max-w-full whitespace-pre-wrap break-words font-mono text-sm leading-7 text-slate-100 [overflow-wrap:anywhere] sm:text-end"
            >
              {block.output}
            </pre>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function PlatformBlock({
  block,
  blockKey,
}: {
  block: Grade10PlatformLessonBlock;
  blockKey: string;
}) {
  if (block.kind === "paragraph") {
    return (
      <p
        data-platform-block-kind="paragraph"
        className="whitespace-pre-line break-words text-sm leading-8 text-muted-foreground [overflow-wrap:anywhere] sm:text-base sm:leading-9"
      >
        {renderGrade10Inline(block.text)}
      </p>
    );
  }
  if (block.kind === "callout") {
    return (
      <div data-platform-block-kind="callout">
        <CalloutToneBox tone={block.tone}>
          {renderGrade10Inline(block.text)}
        </CalloutToneBox>
      </div>
    );
  }
  if (block.kind === "code") {
    return <PlatformCodeBlock block={block} blockKey={blockKey} />;
  }
  return (
    <div data-platform-block-kind="table">
      <Grade10PlatformTable
        headers={block.headers}
        rows={block.rows}
        tableKey={blockKey}
      />
    </div>
  );
}

/**
 * Collapsible platform lesson body in the same accordion/table style as the
 * school, Python, Scratch and Web lessons. Renders only the literal lesson
 * content (paragraphs, callouts, code + output, tables) — never questions.
 */
export default function Grade10PlatformLessonContent({
  lesson,
}: {
  lesson: Grade10PlatformLesson;
}) {
  const [openSections, setOpenSections] = useState<number[]>([0, 1, 2]);

  useEffect(() => {
    setOpenSections([0, 1, 2]);
  }, [lesson.id]);

  return (
    <div
      dir="rtl"
      lang="ar"
      data-platform-lesson-content
      data-platform-lesson-id={lesson.id}
      className="space-y-4"
    >
      {lesson.sections.map((section, index) => {
        const isOpen = openSections.includes(index);
        const panelId = `${section.id}-panel`;
        return (
          <div
            key={section.id}
            data-section-id={section.id}
            className="overflow-hidden rounded-2xl border border-border/70 bg-card/70"
          >
            <button
              type="button"
              dir="rtl"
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
                  dir="rtl"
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
                className="space-y-4 border-t border-border/70 p-3 pt-3 sm:p-5 sm:pt-4"
              >
                {section.blocks.map((block, blockIndex) => (
                  <Fragment key={block.id}>
                    <PlatformBlock
                      block={block}
                      blockKey={`${section.id}-${blockIndex}`}
                    />
                  </Fragment>
                ))}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
