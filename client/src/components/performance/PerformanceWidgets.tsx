import type { ReactNode } from "react";
import {
  BookOpenCheck,
  CalendarCheck2,
  ClipboardCheck,
  Flame,
  Star,
  TrendingUp,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  type ChartConfig,
} from "@/components/ui/chart";
import { cn } from "@/lib/utils";
import {
  arabicDateLabel,
  arabicTimeRange,
} from "@/pages/instructor/shared";
import { formatArabicDateKey } from "@/lib/arabicFormat";
import type {
  PerformanceSessionPoint,
  PerformanceStudentRow,
  PerformanceSummary,
} from "@shared/performance";

/**
 * The compact performance dashboard.
 *
 * Only two numbers are presented per student (attendance and homework) plus a
 * single chronological interaction/focus chart. The old monthly rates,
 * trend badges, insight lists and comparison tables were removed from this
 * section on purpose.
 */

const INTERACTION_COLOR = "rgb(var(--primary))";
const FOCUS_COLOR = "rgb(14 165 233)";

const ratingConfigAr = {
  participation: { label: "التفاعل", color: INTERACTION_COLOR },
  focus: { label: "التركيز", color: FOCUS_COLOR },
} satisfies ChartConfig;

const ratingConfigEn = {
  participation: { label: "Interaction", color: INTERACTION_COLOR },
  focus: { label: "Focus", color: FOCUS_COLOR },
} satisfies ChartConfig;

function attendanceLabel(
  value: PerformanceSessionPoint["attendance"],
  english = false,
): string {
  if (value === "present") return english ? "Present" : "حاضر";
  if (value === "absent") return english ? "Absent" : "غائب";
  return english ? "Not recorded" : "غير مسجّل";
}

function homeworkLabel(
  value: PerformanceSessionPoint["homework"],
  english = false,
): string {
  if (value === "completed") return english ? "Submitted" : "مسلّم";
  if (value === "not_completed") return english ? "Not submitted" : "غير مسلّم";
  return english ? "Not recorded" : "غير مسجّل";
}

function validRating(value: number | null): number | null {
  return typeof value === "number" && value >= 1 && value <= 5 ? value : null;
}

function shortDate(dateKey: string, english = false): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  if (!year || !month || !day) return dateKey;
  return new Date(year, month - 1, day).toLocaleDateString(
    english ? "en-GB" : "ar-EG",
    {
      day: "numeric",
      month: "short",
    },
  );
}

function englishDateLabel(dateKey: string): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1).toLocaleDateString(
    "en-GB",
    { weekday: "long", day: "numeric", month: "long" },
  );
}

export function AttendanceHomeworkCards({
  summary,
  className,
  english = false,
}: {
  summary: PerformanceSummary;
  className?: string;
  english?: boolean;
}) {
  const assignmentTotal = summary.assignmentTotal ?? 0;
  const assignmentRate =
    summary.assignmentCompletionRate ??
    (assignmentTotal > 0 && summary.assignmentSubmitted != null
      ? Math.round((summary.assignmentSubmitted / assignmentTotal) * 1000) / 10
      : null);
  const averageGrade =
    summary.assignmentAverageGrade == null
      ? "—"
      : String(summary.assignmentAverageGrade);
  return (
    <div className={cn("grid gap-3 sm:grid-cols-2", className)}>
      <MetricCard
        icon={<CalendarCheck2 className="h-4 w-4" />}
        label={
          english
            ? summary.attendanceSinceJoining
              ? "Attendance since joining"
              : "Attendance"
            : summary.attendanceSinceJoining
              ? "الحضور منذ الانضمام"
              : "الحضور"
        }
        available={summary.attendanceAvailable}
        value={summary.attendanceAttended}
        total={summary.attendanceEligible}
        unit={english ? "sessions" : "حصة"}
        sentence={
          summary.attendanceAvailable
            ? summary.attendanceSinceJoining && summary.attendanceEffectiveFrom
              ? english
                ? `Attended ${summary.attendanceAttended} of ${summary.attendanceEligible} sessions since joining on ${summary.attendanceEffectiveFrom}`
                : `حضر ${summary.attendanceAttended} من أصل ${summary.attendanceEligible} حصة منذ انضمامه في ${formatArabicDateKey(summary.attendanceEffectiveFrom)}`
              : english
                ? `Attended ${summary.attendanceAttended} of ${summary.attendanceEligible} sessions due`
                : `حضر ${summary.attendanceAttended} من أصل ${summary.attendanceEligible} حصة مستحقة`
            : english
              ? "No sessions are due in this period"
              : "لا توجد حصص مستحقة في هذه الفترة"
        }
        tone="primary"
        english={english}
      />
      <MetricCard
        icon={<ClipboardCheck className="h-4 w-4" />}
        label={english ? "Homework" : "الواجب"}
        available={summary.homeworkAvailable}
        value={summary.homeworkSubmitted}
        total={summary.homeworkRequired}
        unit={english ? "assignments" : "واجب"}
        sentence={
          summary.homeworkAvailable
            ? assignmentTotal > 0
              ? english
                ? `Submitted ${summary.homeworkSubmitted} of ${summary.homeworkRequired} assignments, including ${assignmentTotal} from the curriculum · Submitted assignments: ${assignmentRate ?? 0}% · Average grade: ${averageGrade}`
                : `سلّم ${summary.homeworkSubmitted} من أصل ${summary.homeworkRequired} واجبًا، منها ${assignmentTotal} واجبًا من المقرر · الواجبات المسلمة من المطلوبة: ${assignmentRate ?? 0}% · متوسط الدرجات: ${averageGrade}`
              : english
                ? `Submitted ${summary.homeworkSubmitted} of ${summary.homeworkRequired} required assignments`
                : `سلّم ${summary.homeworkSubmitted} من أصل ${summary.homeworkRequired} واجبًا مطلوبًا`
            : english
              ? "No assignments are required in this period"
              : "لا توجد واجبات مطلوبة في هذه الفترة"
        }
        tone="sky"
        english={english}
      />
    </div>
  );
}

function MetricCard({
  icon,
  label,
  available,
  value,
  total,
  unit,
  sentence,
  tone,
  english = false,
}: {
  icon: ReactNode;
  label: string;
  available: boolean;
  value: number;
  total: number;
  unit: string;
  sentence: string;
  tone: "primary" | "sky";
  english?: boolean;
}) {
  const percent = total > 0 ? Math.round((value / total) * 100) : 0;
  const toneClass =
    tone === "primary"
      ? "bg-primary/10 text-primary"
      : "bg-sky-500/10 text-sky-600 dark:text-sky-300";
  const barClass = tone === "primary" ? "bg-primary" : "bg-sky-500";

  return (
    <div
      className="rounded-2xl border border-border bg-card p-4 sm:p-5"
      role="group"
      aria-label={`${label}: ${sentence}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-bold">{label}</span>
        <span
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-xl",
            toneClass,
          )}
        >
          {icon}
        </span>
      </div>

      {available ? (
        <>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-3xl font-bold tabular-nums">{value}</span>
            <span className="text-sm font-semibold text-muted-foreground">
              {english ? `of ${total} ${unit}` : `من ${total} ${unit}`}
            </span>
          </div>
          <p className="mt-1 text-[13px] leading-6 text-muted-foreground">
            {sentence}
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className={cn("h-full rounded-full", barClass)}
              style={{ width: `${percent}%` }}
            />
          </div>
        </>
      ) : (
        <div className="mt-3 flex min-h-[4.5rem] items-center rounded-xl border border-dashed border-border px-3 text-xs font-semibold text-muted-foreground">
          {english ? "Not enough data for this period" : "لا توجد بيانات كافية في هذه الفترة"}
        </div>
      )}
    </div>
  );
}

type ChartRow = PerformanceSessionPoint & { label: string };

type ChartDotProps = {
  cx?: number;
  cy?: number;
  active?: boolean;
};

const FLAME_PATH =
  "M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z";

const STAR_PATH =
  "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z";

function FlameDot({ cx, cy, active = false }: ChartDotProps) {
  if (typeof cx !== "number" || typeof cy !== "number") return null;
  const scale = active ? 0.85 : 0.65;
  const offset = 12 * scale;
  return (
    <path
      d={FLAME_PATH}
      transform={`translate(${cx - offset} ${cy - offset}) scale(${scale})`}
      fill={INTERACTION_COLOR}
      stroke="none"
      pointerEvents="none"
    />
  );
}

function StarDot({ cx, cy, active = false }: ChartDotProps) {
  if (typeof cx !== "number" || typeof cy !== "number") return null;
  const scale = active ? 0.85 : 0.65;
  const offset = 12 * scale;
  return (
    <path
      d={STAR_PATH}
      transform={`translate(${cx - offset} ${cy - offset}) scale(${scale})`}
      fill={FOCUS_COLOR}
      stroke="none"
      pointerEvents="none"
    />
  );
}

export function InteractionFocusChart({
  sessions,
  compact = false,
  english = false,
}: {
  sessions: PerformanceSessionPoint[];
  compact?: boolean;
  english?: boolean;
}) {
  const dateCounts = new Map<string, number>();
  for (const session of sessions) {
    dateCounts.set(session.dateKey, (dateCounts.get(session.dateKey) ?? 0) + 1);
  }

  const rows: ChartRow[] = sessions.map(session => ({
    ...session,
    participation: validRating(session.participation),
    focus: validRating(session.focus),
    label:
      (dateCounts.get(session.dateKey) ?? 0) > 1 && session.startTime
        ? `${shortDate(session.dateKey, english)} · ${session.startTime}`
        : shortDate(session.dateKey, english),
  }));

  const hasRatings = rows.some(
    row => row.participation !== null || row.focus !== null,
  );

  return (
    <section
      className={cn(
        "rounded-3xl border border-border bg-card",
        compact ? "p-4" : "p-4 sm:p-5",
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-base font-bold">
            <TrendingUp className="h-4 w-4 text-primary" />
            {english
              ? "Interaction and focus progress"
              : "تطور التفاعل والتركيز"}
          </h3>
          <p className="mt-1 text-[13px] leading-6 text-muted-foreground">
            {english
              ? "Each point is a session by date. A gap means no rating was recorded — not a zero."
              : "كل نقطة تمثل حصة بتاريخها. الفجوة تعني أن التقييم غير مسجّل، وليست قيمة صفر."}
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-semibold">
          <LegendItem
            kind="flame"
            label={english ? "Interaction" : "التفاعل"}
          />
          <LegendItem kind="star" label={english ? "Focus" : "التركيز"} />
        </div>
      </div>

      {hasRatings ? (
        <ChartContainer
          config={english ? ratingConfigEn : ratingConfigAr}
          className={cn(
            "aspect-auto w-full",
            compact ? "mt-3 h-48" : "mt-4 h-64 sm:h-72",
          )}
          role="img"
          aria-label={
            english
              ? "Timeline chart of interaction and focus for each session"
              : "رسم بياني زمني لمستوى التفاعل والتركيز في كل حصة"
          }
        >
          <LineChart
            data={rows}
            margin={{ top: 20, right: 20, left: 0, bottom: 10 }}
          >
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={18}
            />
            <YAxis
              domain={[1, 5]}
              ticks={[1, 2, 3, 4, 5]}
              width={28}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
            />
            <Tooltip
              content={<SessionTooltip english={english} />}
              cursor={{ stroke: "rgb(var(--border))", strokeWidth: 1 }}
            />
            <Line
              type="monotone"
              dataKey="participation"
              name={english ? "Interaction" : "التفاعل"}
              stroke="var(--color-participation)"
              strokeWidth={2.5}
              connectNulls={false}
              dot={<FlameDot />}
              activeDot={<FlameDot active />}
            />
            <Line
              type="monotone"
              dataKey="focus"
              name={english ? "Focus" : "التركيز"}
              stroke="var(--color-focus)"
              strokeWidth={2.5}
              connectNulls={false}
              dot={<StarDot />}
              activeDot={<StarDot active />}
            />
          </LineChart>
        </ChartContainer>
      ) : (
        <div className="mt-4 flex h-56 items-center justify-center rounded-2xl border border-dashed border-border text-center text-xs leading-6 text-muted-foreground">
          {english
            ? "Not enough interaction or focus ratings to draw the chart."
            : "لا توجد تقييمات تفاعل أو تركيز كافية لعرض الرسم البياني."}
        </div>
      )}
    </section>
  );
}

function LegendItem({
  kind,
  label,
}: {
  kind: "flame" | "star";
  label: string;
}) {
  const Icon = kind === "flame" ? Flame : Star;
  const color = kind === "flame" ? INTERACTION_COLOR : FOCUS_COLOR;
  return (
    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
      <Icon
        className="h-3.5 w-3.5"
        style={{ color }}
        fill="currentColor"
        aria-hidden="true"
      />
      {label}
    </span>
  );
}

type TooltipPayload = { payload?: ChartRow };

function SessionTooltip({
  active,
  payload,
  english = false,
}: {
  active?: boolean;
  payload?: TooltipPayload[];
  english?: boolean;
}) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;

  return (
    <div
      dir={english ? "ltr" : "rtl"}
      lang={english ? "en" : "ar"}
      className="min-w-[13rem] rounded-xl border border-border/60 bg-background px-3 py-2.5 text-xs shadow-xl"
    >
      <div className="font-bold">
        {english ? englishDateLabel(point.dateKey) : arabicDateLabel(point.dateKey)}
      </div>
      <div className="mt-0.5 text-xs text-muted-foreground">
        {point.groupName || (english ? "Session" : "حصّة")}
        {point.startTime && point.endTime
          ? english
            ? ` · ${point.startTime} – ${point.endTime}`
            : ` · ${arabicTimeRange(point.startTime, point.endTime)}`
          : ""}
      </div>
      <div className="mt-2 grid gap-1.5">
        <TooltipRow
          kind="flame"
          label={english ? "Interaction" : "التفاعل"}
          value={point.participation}
          english={english}
        />
        <TooltipRow
          kind="star"
          label={english ? "Focus" : "التركيز"}
          value={point.focus}
          english={english}
        />
      </div>
      <div className="mt-2 border-t border-border/60 pt-2 text-xs leading-5 text-muted-foreground">
        {english ? "Attendance" : "الحضور"}:{" "}
        {attendanceLabel(point.attendance, english)} ·{" "}
        {english ? "Homework" : "الواجب"}:{" "}
        {homeworkLabel(point.homework, english)}
      </div>
    </div>
  );
}

function TooltipRow({
  kind,
  label,
  value,
  english = false,
}: {
  kind: "flame" | "star";
  label: string;
  value: number | null;
  english?: boolean;
}) {
  const Icon = kind === "flame" ? Flame : Star;
  const color = kind === "flame" ? INTERACTION_COLOR : FOCUS_COLOR;
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
        <Icon
          className="h-3 w-3"
          style={{ color }}
          fill="currentColor"
          aria-hidden="true"
        />
        {label}
      </span>
      <span className="font-bold tabular-nums">
        {value === null
          ? english
            ? "Not recorded"
            : "غير مسجّل"
          : `${value} / 5`}
      </span>
    </div>
  );
}

export function StudentPerformanceTable({
  rows,
  onSelect,
  selectedStudentId,
  emptyLabel = "لا يوجد طلاب مطابقون للفلاتر الحالية.",
}: {
  rows: PerformanceStudentRow[];
  onSelect?: (row: PerformanceStudentRow) => void;
  selectedStudentId?: number | null;
  emptyLabel?: string;
}) {
  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
        {emptyLabel}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-card">
      <table className="w-full min-w-[640px] text-right text-sm">
        <thead className="text-xs text-muted-foreground">
          <tr className="border-b border-border/70">
            <th className="px-4 py-3 font-semibold">الطالب</th>
            <th className="hidden px-4 py-3 font-semibold sm:table-cell">
              المجموعة
            </th>
            <th className="px-4 py-3 font-semibold">الحضور</th>
            <th className="px-4 py-3 font-semibold">الواجب</th>
            <th className="px-4 py-3 font-semibold" />
          </tr>
        </thead>
        <tbody>
          {rows.map(row => {
            const selected = row.studentId === selectedStudentId;
            return (
              <tr
                key={row.studentId}
                className={cn(
                  "border-b border-border/50 last:border-0",
                  selected && "bg-primary/5",
                )}
              >
                <td className="px-4 py-3">
                  <div className="font-semibold">{row.name}</div>
                  {row.courses.length > 0 ? (
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      {row.courses.join(" · ")}
                    </div>
                  ) : null}
                </td>
                <td className="hidden px-4 py-3 text-xs text-muted-foreground sm:table-cell">
                  {row.groups?.length
                    ? row.groups.map(group => group.name).join("، ")
                    : row.groupName ?? "بدون مجموعة"}
                </td>
                <td className="px-4 py-3">
                  <CompactMetric
                    available={row.summary.attendanceAvailable}
                    value={row.summary.attendanceAttended}
                    total={row.summary.attendanceEligible}
                    unit="حصة"
                  />
                </td>
                <td className="px-4 py-3">
                  <CompactMetric
                    available={row.summary.homeworkAvailable}
                    value={row.summary.homeworkSubmitted}
                    total={row.summary.homeworkRequired}
                    unit="واجب"
                  />
                </td>
                <td className="px-4 py-3 text-end">
                  {onSelect ? (
                    <Button
                      type="button"
                      size="sm"
                      variant={selected ? "default" : "outline"}
                      className="rounded-xl"
                      onClick={() => onSelect(row)}
                      aria-pressed={selected}
                    >
                      عرض الأداء
                    </Button>
                  ) : null}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function CompactMetric({
  available,
  value,
  total,
  unit,
}: {
  available: boolean;
  value: number;
  total: number;
  unit: string;
}) {
  if (!available) {
    return (
      <span className="text-xs text-muted-foreground">
        لا توجد بيانات في هذه الفترة
      </span>
    );
  }
  return (
    <span className="tabular-nums">
      <b>{value}</b>
      <span className="text-muted-foreground"> من {total} </span>
      {unit}
    </span>
  );
}

/**
 * Cards + one chart, shared by the student portal, the instructor drill-down
 * and the admin student dialog.
 */
export function StudentPerformancePanel({
  summary,
  sessions,
  title,
  description,
  action,
  compact = false,
  english = false,
}: {
  summary: PerformanceSummary;
  sessions: PerformanceSessionPoint[];
  title?: string;
  description?: string;
  action?: ReactNode;
  compact?: boolean;
  english?: boolean;
}) {
  return (
    <div className={compact ? "space-y-3" : "space-y-4"}>
      {title || description || action ? (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            {title ? <h3 className="text-base font-bold">{title}</h3> : null}
            {description ? (
              <p className="mt-1 text-[13px] leading-6 text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
          {action}
        </div>
      ) : null}
      <AttendanceHomeworkCards summary={summary} english={english} />
      <InteractionFocusChart
        sessions={sessions}
        compact={compact}
        english={english}
      />
    </div>
  );
}

export function PerformanceUnavailable({
  message = "لا توجد بيانات كافية لعرض أداء هذا الطالب في الفترة المحددة.",
}: {
  message?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border p-8 text-center">
      <BookOpenCheck className="h-6 w-6 text-muted-foreground" />
      <p className="text-xs font-semibold text-muted-foreground">{message}</p>
    </div>
  );
}
