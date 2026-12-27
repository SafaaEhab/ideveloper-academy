import { Fragment, type ReactNode } from "react";
import { sanitizeGrade10DisplayText } from "@/lib/grade10Display";

const INLINE_PATTERN = /(\*\*[^*]+\*\*|`[^`]+`)/g;
const CODE_PATTERN = /(`[^`]+`)/g;

function renderInlineCode(part: string, key: string | number): ReactNode {
  if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
    return (
      <code
        key={key}
        dir="ltr"
        className="mx-0.5 inline-block max-w-full rounded bg-muted px-1.5 py-0.5 align-middle font-mono text-[0.9em] text-foreground [overflow-wrap:anywhere]"
      >
        {part.slice(1, -1)}
      </code>
    );
  }
  return <Fragment key={key}>{part}</Fragment>;
}

/** Renders the inside of a bold span, still turning `inline code` into LTR code. */
function renderBoldContent(text: string, keyPrefix: string): ReactNode[] {
  return text
    .split(CODE_PATTERN)
    .filter(part => part.length > 0)
    .map((part, index) => renderInlineCode(part, `${keyPrefix}-${index}`));
}

/** Safe inline Markdown: **bold**, `code` (including code nested in bold); source refs hidden, text literal. */
export function renderGrade10Inline(text: string): ReactNode {
  const displayText = sanitizeGrade10DisplayText(text);
  const parts = displayText.split(INLINE_PATTERN).filter(part => part.length > 0);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      const inner = part.slice(2, -2);
      return (
        <strong key={index} className="font-bold text-foreground">
          {inner.includes("`")
            ? renderBoldContent(inner, String(index))
            : inner}
        </strong>
      );
    }
    return renderInlineCode(part, index);
  });
}
