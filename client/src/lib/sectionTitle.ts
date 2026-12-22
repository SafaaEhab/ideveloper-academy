/**
 * Section titles in the curriculum data carry their display index as a text
 * prefix ("1 — What You Will Learn Today"). The lesson view renders that index
 * in its own badge, so remove only the redundant prefix at display time while
 * keeping the stored title (and its ids/matching logic) untouched.
 */
export function stripSectionNumberPrefix(title: string): string {
  return title.replace(
    /^\s*(?:\d+|[٠-٩]+|[۰-۹]+)\s*[—–-]\s*/,
    "",
  );
}
