import type { ReactNode } from "react";
import type { Grade10QuestionContentVariant } from "@/components/Grade10QuestionCard";
import Grade10RichText from "@/components/Grade10RichText";
import {
  parseGrade10DisplaySegments,
  sanitizeGrade10DisplayText,
} from "@/lib/grade10Display";

const ARABIC_LETTER = /[\u0600-\u06FF]/;
const FENCED_CODE = /```[^\n]*\n?([\s\S]*?)```/g;

function trimFenceCode(code: string): string {
  return code.replace(/^\r?\n/, "").replace(/\r?\n$/, "");
}

/**
 * Platform question prose comes from the attached Markdown source. Some
 * questions include fenced code snippets and some options are multi-line code
 * snippets; render both LTR monospace without altering the recorded text.
 */
export function renderGrade10PlatformQuestionContent(
  text: string,
  variant: Grade10QuestionContentVariant,
): ReactNode {
  // Render embedded Markdown / pipe truth tables through the same responsive
  // table component used by the school track; check outside fenced code only.
  const textOutsideCode = text.replace(/```[\s\S]*?```/g, "");
  if (
    parseGrade10DisplaySegments(textOutsideCode).some(
      segment => segment.kind === "table",
    )
  ) {
    return (
      <Grade10RichText text={text} tableKey={`platform-${variant}`} />
    );
  }
  if (variant === "option") {
    if (!ARABIC_LETTER.test(text) && text.trim().length > 0) {
      return (
        <code
          dir="ltr"
          className="inline-block max-w-full whitespace-pre-wrap break-words text-left font-mono text-[0.92em] leading-7 [overflow-wrap:anywhere]"
        >
          {sanitizeGrade10DisplayText(text)}
        </code>
      );
    }
    return (
      <span className="whitespace-pre-line">
        {sanitizeGrade10DisplayText(text)}
      </span>
    );
  }

  if (variant === "question" && text.includes("```")) {
    const segments: ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    const pattern = new RegExp(FENCED_CODE.source, "g");
    let key = 0;
    while ((match = pattern.exec(text)) !== null) {
      const before = text.slice(lastIndex, match.index).replace(/\s+$/, "");
      if (before.trim()) {
        segments.push(
          <span key={key++} className="block whitespace-pre-line">
            {sanitizeGrade10DisplayText(before)}
          </span>,
        );
      }
      segments.push(
        <code
          key={key++}
          dir="ltr"
          lang="en"
          className="mt-2 block max-w-full whitespace-pre-wrap break-words rounded-xl border border-border/70 bg-slate-950 px-3 py-2 text-left font-mono text-xs font-normal leading-7 text-slate-100 [overflow-wrap:anywhere] sm:text-sm"
        >
          {sanitizeGrade10DisplayText(trimFenceCode(match[1] ?? ""))}
        </code>,
      );
      lastIndex = match.index + match[0].length;
    }
    const after = text.slice(lastIndex).replace(/^\s+/, "");
    if (after.trim()) {
      segments.push(
        <span key={key++} className="block whitespace-pre-line">
          {sanitizeGrade10DisplayText(after)}
        </span>,
      );
    }
    if (segments.length > 0) {
      return <span className="block space-y-2">{segments}</span>;
    }
  }

  return (
    <span className="whitespace-pre-line">
      {sanitizeGrade10DisplayText(text)}
    </span>
  );
}
