import type { ReactNode } from "react";
import { Grade10Table } from "@/components/Grade10LessonContent";
import { renderGrade10Inline } from "@/components/Grade10InlineMarkdown";
import { parseGrade10DisplaySegments } from "@/lib/grade10Display";

/**
 * Rich Grade10 text renderer for question text, options and explanations.
 * Any embedded Markdown table (with |---|) or plain pipe truth table is
 * rendered as the same responsive table/mobile-card component used elsewhere,
 * without modifying the stored wording, values or answer.
 */
export default function Grade10RichText({
  text,
  tableKey,
}: {
  text: string;
  tableKey: string;
}): ReactNode {
  const segments = parseGrade10DisplaySegments(text);
  const hasTable = segments.some(segment => segment.kind === "table");
  if (!hasTable) {
    return <>{renderGrade10Inline(text)}</>;
  }
  return (
    <span
      className="block max-w-full min-w-0 space-y-2"
      data-grade10-rich-text
    >
      {segments.map((segment, index) => {
        if (segment.kind === "text") {
          if (!segment.text) return null;
          return (
            <span
              key={`${tableKey}-text-${index}`}
              className="block whitespace-pre-line break-words [overflow-wrap:anywhere]"
            >
              {renderGrade10Inline(segment.text)}
            </span>
          );
        }
        return (
          <Grade10Table
            key={`${tableKey}-table-${index}`}
            headers={segment.headers}
            rows={segment.rows}
            tableKey={`${tableKey}-table-${index}`}
          />
        );
      })}
    </span>
  );
}
