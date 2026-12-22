/**
 * Arabic interface labels derived from the English curriculum metadata.
 * The lesson material itself stays English (LTR); only the interface wording
 * shown around it is translated here.
 */
export function arabicPhaseMeta(meta: string): string {
  const sessions = meta.match(/^Sessions\s+(\d+)\s*[-\u2013\u2014]\s*(\d+)$/i);
  if (sessions) return `الجلسات ${sessions[1]}–${sessions[2]}`;
  const month = meta.match(/^Month\s+(\d+)$/i);
  if (month) return `الشهر ${month[1]}`;
  return meta;
}

/** Formats a YYYY-MM-DD key as an Arabic date without shifting the day. */
export function formatArabicDateKey(dateKey: string): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  if (!year || !month || !day) return dateKey;
  return new Intl.DateTimeFormat("ar-EG", {
    day: "numeric",
    month: "long",
    year: "numeric",
    numberingSystem: "latn",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}
