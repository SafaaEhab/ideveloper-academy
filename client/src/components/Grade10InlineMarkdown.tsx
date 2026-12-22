import { Fragment, type ReactNode } from "react";
import { sanitizeGrade10DisplayText } from "@/lib/grade10Display";

const INLINE_PATTERN = /(\*\*[^*]+\*\*|`[^`]+`)/g;

/** Safe inline Markdown: **bold**, `code`; source refs hidden, text literal. */
export function renderGrade10Inline(text: string): ReactNode {
  const displayText = sanitizeGrade10DisplayText(text);
  const parts = displayText.split(INLINE_PATTERN).filter(part => part.length > 0);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={index} className="font-bold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={index}
          dir="ltr"
          className="mx-0.5 inline-block max-w-full rounded bg-muted px-1.5 py-0.5 align-middle font-mono text-[0.9em] text-foreground [overflow-wrap:anywhere]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={index}>{part}</Fragment>;
  });
}
