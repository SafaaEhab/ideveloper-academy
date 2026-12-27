/**
 * Course availability is persisted in `academy_course_offerings`; these are the
 * defaults used only when a row has to be created for the first time. Both the
 * admin and the public site read the database afterwards, never this constant.
 */
export type CourseOfferingStatus = "live" | "coming_soon" | "waiting_list";

export const COURSE_NAMES = [
  "Scratch",
  "Robotics",
  "Web",
  "Python",
  "Grade10",
  "Grade11",
] as const;
export type CourseName = (typeof COURSE_NAMES)[number];

/**
 * Derived from the admin workspace at the time of the audit: Python was live
 * and the other three were "Coming soon". A migration seeds exactly these
 * values, and `ensureCourseOfferings` only inserts rows that do not exist.
 */
export const DEFAULT_COURSE_STATUS: Record<CourseName, CourseOfferingStatus> = {
  Scratch: "coming_soon",
  Robotics: "coming_soon",
  Web: "coming_soon",
  Python: "live",
  Grade10: "coming_soon",
  Grade11: "coming_soon",
};

export const COURSE_STATUS_LABELS: Record<CourseOfferingStatus, string> = {
  live: "متاح",
  coming_soon: "قريبًا",
  waiting_list: "قريبًا",
};

/** The public card's call to action: every course opens «اشترك الآن». */
export function courseActionFor(_status: CourseOfferingStatus): {
  kind: "subscribe";
  label: string;
} {
  return { kind: "subscribe", label: "اشترك الآن" };
}
