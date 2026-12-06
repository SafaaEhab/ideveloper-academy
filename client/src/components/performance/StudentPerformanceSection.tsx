import { useMemo, useState } from "react";
import { Activity, CalendarDays, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { trpc, LIVE_REFETCH_INTERVAL } from "@/lib/trpc";
import { addDays, toDateKey } from "@/lib/schedule";
import { StudentPerformancePanel } from "@/components/performance/PerformanceWidgets";

const RANGE_OPTIONS = [
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 3 months" },
  { value: "180", label: "Last 6 months" },
  { value: "365", label: "Last 12 months" },
];

/**
 * The student's own performance report. The query carries no student id: the
 * server reads it from the signed HttpOnly cookie, so changing a filter can
 * never point the report at somebody else. Only the student's own attendance,
 * homework and interaction/focus chart are rendered here.
 */
export default function StudentPerformanceSection() {
  const [days, setDays] = useState("180");

  const range = useMemo(() => {
    const to = new Date();
    return {
      from: toDateKey(addDays(to, -Number(days))),
      to: toDateKey(to),
    };
  }, [days]);

  const performance = trpc.portal.performance.useQuery(
    {
      from: range.from,
      to: range.to,
      limit: 1,
      offset: 0,
    },
    { retry: false, refetchInterval: LIVE_REFETCH_INTERVAL },
  );

  if (performance.isLoading) {
    return (
      <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
        Loading your performance…
      </div>
    );
  }

  if (performance.isError) {
    return (
      <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm leading-7 text-destructive">
        Your performance could not be loaded right now. Refresh the page and
        try again; if the problem continues, contact the academy.
      </div>
    );
  }

  const data = performance.data;
  if (!data) return null;

  return (
    <div dir="ltr" lang="en" className="space-y-5">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <Activity className="h-5 w-5 text-primary" />
            My performance
          </h2>
          <p className="mt-1 text-xs leading-6 text-muted-foreground">
            Sessions attended out of those due, assignments submitted out of
            those required, plus interaction and focus progress.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-xs font-semibold">
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
            <Select
              value={days}
              onValueChange={value => setDays(value)}
            >
              <SelectTrigger className="h-10 w-[11rem] rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {RANGE_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          <Button
            variant="outline"
            size="icon"
            className="h-10 w-10 rounded-xl"
            onClick={() => performance.refetch()}
            disabled={performance.isFetching}
            aria-label="Refresh data"
          >
            <RefreshCw
              className={`h-4 w-4 ${performance.isFetching ? "animate-spin" : ""}`}
            />
          </Button>
        </div>
      </div>

      <StudentPerformancePanel
        summary={data.summary}
        sessions={data.sessions}
        title="Period summary"
        description={`${data.range.from} → ${data.range.to} · Unrecorded fields appear as a gap and are not counted as zero.`}
        english
      />

      {data.progress ? (
        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="text-base font-bold">Saved lessons and quizzes</h3>
          <p className="mt-1 text-xs leading-6 text-muted-foreground">
            This record is stored on the server, so it stays after a refresh or
            a device change.
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-primary/10 px-3 py-1 font-semibold text-primary">
              {data.progress.completed} lessons completed
            </span>
            <span className="rounded-full bg-muted px-3 py-1 font-semibold text-muted-foreground">
              {data.progress.totalTracked} lessons tracked
            </span>
          </div>
          {data.progress.bestQuizzes.length > 0 ? (
            <div className="mt-4 space-y-2">
              {data.progress.bestQuizzes.slice(0, 12).map(quiz => (
                <div key={`${quiz.course}:${quiz.lessonId}`} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/40 px-3 py-2 text-sm">
                  <span className="font-semibold">{quiz.course} · {quiz.lessonId}</span>
                  <span className="tabular-nums">{quiz.score} / {quiz.total}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-xs text-muted-foreground">No saved quiz results yet.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
