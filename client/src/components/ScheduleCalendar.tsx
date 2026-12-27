// @ts-check
/**
 * جدول المواعيد — the group timetable, drawn like a calendar app.
 *
 * Week view is a real time grid: sessions are blocks positioned by their actual
 * minutes, you can drag one to another day or time, and clicking one opens the
 * editor. Month view is the familiar chip grid for spotting a bad week.
 *
 * Recurring slots are expanded client-side from `lib/schedule`, so dragging a
 * block has to answer the question Google Calendar asks: does this move just
 * this week, or every week? That choice stays in `pendingMove` until the admin
 * picks it in the scope dialog.
 */
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import {
  Calendar as CalendarIcon,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  Link2,
  Plus,
  Repeat,
  Trash2,
  TriangleAlert,
  Wand2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { normalizeWhatsAppGroupUrl } from "@shared/whatsapp";
import { trpc, LIVE_REFETCH_INTERVAL } from "@/lib/trpc";
import {
  DAY_LABELS_AR,
  DAY_LABELS_SHORT_AR,
  buildColorMap,
  buildOccurrences,
  colorFor,
  findConflicts,
  findInstructorScheduleConflicts,
  formatDurationAr,
  formatTimeAr,
  formatTimeRangeAr,
  fromDateKey,
  layoutOverlaps,
  minutesToTime,
  monthGrid,
  parseGroupSchedule,
  timeToMinutes,
  toDateKey,
  weekDays,
  type GroupColor,
  type Occurrence,
  type ScheduleException,
} from "@/lib/schedule";

/** 44 minutes per hour keeps a 90-minute class readable inside a 640px grid. */
const HOUR_HEIGHT = 44;
const GRID_HEIGHT = HOUR_HEIGHT * 24;
/** Dragging snaps like every other calendar. */
const SNAP_MINUTES = 15;
/** Pointer travel, in px, below which a press counts as a click rather than a drag. */
const DRAG_THRESHOLD = 5;
const MONTH_CHIPS = 3;

type ViewMode = "week" | "month";

type MoveTarget = {
  occurrence: Occurrence;
  /** Where the admin dropped it. */
  dateKey: string;
  startTime: string;
  endTime: string;
};

type EditorForm = {
  groupName: string;
  /** Selected instructor as a string (Select values); "" means unassigned. */
  instructorId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  notes: string;
  /** Metadata that lives on the group row, not the session slot. */
  whatsappUrl: string;
};

type ConflictNotice = {
  conflicts: {
    instructorName: string;
    groupName: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
  }[];
  onConfirm: () => void;
};

type EditorState = {
  /** `null` while creating. */
  sessionId: number | null;
  occurrence: Occurrence | null;
  form: EditorForm;
  scope: "series" | "week";
};

const emptyForm: EditorForm = {
  groupName: "",
  instructorId: "",
  dayOfWeek: 6,
  startTime: "17:00",
  endTime: "18:30",
  notes: "",
  whatsappUrl: "",
};

export type InstructorOption = {
  id: number;
  name: string;
  active: boolean;
};

type GroupRow = {
  id: number;
  name: string;
  level: string | null;
  scheduleDays: string | null;
  scheduleTime: string | null;
  whatsappUrl: string | null;
};

export default function ScheduleCalendar() {
  const utils = trpc.useUtils();

  const [view, setView] = useState<ViewMode>("week");
  const [anchor, setAnchor] = useState(() => new Date());
  const [weekStartsOn, setWeekStartsOn] = useState(0);
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [pendingMove, setPendingMove] = useState<MoveTarget | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [groupToDelete, setGroupToDelete] = useState<{ id: number; name: string } | null>(null);
  const [conflictNotice, setConflictNotice] = useState<ConflictNotice | null>(null);

  const sessions = trpc.admin.groupSessions.useQuery(undefined, { retry: false, refetchInterval: LIVE_REFETCH_INTERVAL });
  const groups = trpc.admin.groups.useQuery(undefined, { retry: false, refetchInterval: LIVE_REFETCH_INTERVAL });
  const instructorsQuery = trpc.admin.instructors.useQuery(undefined, { retry: false, refetchInterval: LIVE_REFETCH_INTERVAL });
  // The editor dialog lists inactive instructors too (greyed), so an old
  // assignment stays visible and nameable instead of breaking the select.
  const instructorOptions: InstructorOption[] = useMemo(
    () =>
      (instructorsQuery.data ?? []).map(instructor => ({
        id: instructor.id,
        name: instructor.name,
        active: instructor.active,
      })),
    [instructorsQuery.data],
  );

  const sessionRows = sessions.data ?? [];
  const groupRows = groups.data ?? [];

  // The window the grid draws. A month pads out to whole weeks, so this is
  // wider than the anchor month; exceptions for the whole window load at once.
  const days = useMemo(
    () =>
      view === "week"
        ? weekDays(anchor, weekStartsOn)
        : monthGrid(anchor, weekStartsOn),
    [anchor, view, weekStartsOn],
  );

  const exceptions = trpc.admin.sessionExceptions.useQuery(
    { from: toDateKey(days[0]), to: toDateKey(days[days.length - 1]) },
    { retry: false, refetchInterval: LIVE_REFETCH_INTERVAL },
  );

  const occurrenceRows = useMemo(
    () =>
      buildOccurrences(
        sessionRows,
        (exceptions.data ?? []) as ScheduleException[],
        days[0],
        days[days.length - 1],
      ),
    [sessionRows, exceptions.data, days],
  );

  const conflicts = useMemo(() => findConflicts(occurrenceRows), [occurrenceRows]);

  const colors = useMemo(
    () => buildColorMap(groupRows.map(group => group.id)),
    [groupRows],
  );

  const byDate = useMemo(() => {
    const map = new Map<string, Occurrence[]>();
    for (const occurrence of occurrenceRows) {
      const list = map.get(occurrence.dateKey);
      if (list) list.push(occurrence);
      else map.set(occurrence.dateKey, [occurrence]);
    }
    return map;
  }, [occurrenceRows]);

  const refresh = () => {
    utils.admin.groupSessions.invalidate();
    utils.admin.sessionExceptions.invalidate();
  };

  const ensureGroup = trpc.admin.ensureGroup.useMutation({
    onSuccess: result => {
      if (result.created) {
        utils.admin.groups.invalidate();
        utils.admin.stats.invalidate();
      }
    },
    onError: error => toast.error(error.message),
  });

  const updateGroup = trpc.admin.updateGroup.useMutation({
    onSuccess: () => {
      utils.admin.groups.invalidate();
      utils.admin.stats.invalidate();
    },
    onError: error => toast.error(error.message),
  });

  const deleteGroup = trpc.admin.deleteGroup.useMutation({
    onSuccess: (_result, variables) => {
      toast.success("تم حذف المجموعة");
      setGroupToDelete(null);
      utils.admin.groups.setData(undefined, rows =>
        rows?.filter(group => group.id !== variables.id),
      );
      utils.admin.groupSessions.setData(undefined, rows =>
        rows?.filter(session => session.groupId !== variables.id),
      );
      utils.admin.groups.invalidate();
      utils.admin.groupSessions.invalidate();
      utils.admin.sessionExceptions.invalidate();
      utils.admin.students.invalidate();
      utils.admin.stats.invalidate();
    },
    onError: error => toast.error(error.message),
  });

  const createSession = trpc.admin.createGroupSession.useMutation({
    onSuccess: result => {
      if ("conflicts" in result && result.conflicts?.length) return;
      toast.success("تمت إضافة الحصة إلى الجدول");
      setEditor(null);
      refresh();
    },
    onError: error => toast.error(error.message),
  });

  const updateSession = trpc.admin.updateGroupSession.useMutation({
    onSuccess: result => {
      if ("conflicts" in result && result.conflicts?.length) return;
      toast.success("تم تحديث الجدول");
      setEditor(null);
      setPendingMove(null);
      refresh();
    },
    onError: error => toast.error(error.message),
  });

  const deleteSession = trpc.admin.deleteGroupSession.useMutation({
    onSuccess: () => {
      toast.success("تمت إزالة الحصة من الجدول");
      setEditor(null);
      refresh();
    },
    onError: error => toast.error(error.message),
  });

  const saveException = trpc.admin.saveSessionException.useMutation({
    onSuccess: () => {
      toast.success("تم التعديل لهذا الأسبوع فقط — بقية الأسابيع دون تغيير");
      setEditor(null);
      setPendingMove(null);
      refresh();
    },
    onError: error => toast.error(error.message),
  });

  // ── Navigation ───────────────────────────────────────────────────────────

  const step = (direction: number) => {
    setAnchor(current => {
      const next = new Date(current.getTime());
      if (view === "week") next.setDate(next.getDate() + 7 * direction);
      else next.setMonth(next.getMonth() + direction);
      return next;
    });
  };

  const heading = useMemo(() => {
    if (view === "month") {
      return anchor.toLocaleDateString("ar-EG", {
        month: "long",
        year: "numeric",
        numberingSystem: "latn",
      });
    }
    const week = weekDays(anchor, weekStartsOn);
    const first = week[0];
    const last = week[6];
    // Always spell the month on both ends. Omitting `month` makes some ICU
    // builds fall back to "2026 (day: 10)", which reads as a bug to the admin.
    return `${first.toLocaleDateString("ar-EG", {
      month: "long",
      day: "numeric",
      numberingSystem: "latn",
    })} – ${last.toLocaleDateString("ar-EG", {
      month: "long",
      day: "numeric",
      year: "numeric",
      numberingSystem: "latn",
    })}`;
  }, [anchor, view, weekStartsOn]);

  // ── Creating and editing ─────────────────────────────────────────────────

  function openCreate(date: Date, startTime = "17:00") {
    const endTime = minutesToTime((timeToMinutes(startTime) ?? 1020) + 90);
    setEditor({
      sessionId: null,
      occurrence: null,
      form: {
        ...emptyForm,
        dayOfWeek: date.getDay(),
        startTime,
        endTime,
      },
      scope: "series",
    });
  }

  function openEdit(occurrence: Occurrence) {
    const series = sessionRows.find(item => item.id === occurrence.sessionId);
    const matchingGroup = groupRows.find(g => g.id === occurrence.groupId);
    setEditor({
      sessionId: occurrence.sessionId,
      occurrence,
      form: {
        groupName: occurrence.groupName,
        instructorId: series?.instructorId ? String(series.instructorId) : "",
        // A recurring slot carries its own weekday; a moved week shows where it
        // actually sits.
        dayOfWeek: series ? series.dayOfWeek : occurrence.dayOfWeek,
        startTime: occurrence.startTime,
        endTime: occurrence.endTime,
        notes: series?.notes ?? "",
        whatsappUrl: matchingGroup?.whatsappUrl ?? "",
      },
      scope: "series",
    });
  }

  function editorPayload(form: EditorForm) {
    const groupName = form.groupName.trim();
    if (!groupName) return { error: "اكتب اسم المجموعة أو اخترها" };
    const start = timeToMinutes(form.startTime);
    const end = timeToMinutes(form.endTime);
    if (start === null || end === null) return { error: "أدخل وقت البداية والنهاية" };
    if (end <= start) return { error: "يجب أن تنتهي الحصة بعد بدايتها" };
    // An empty select String is "unassigned" — the slot waits for an instructor.
    return {
      values: {
        groupName,
        instructorId: form.instructorId ? Number(form.instructorId) : null,
        dayOfWeek: form.dayOfWeek,
        startTime: form.startTime,
        endTime: form.endTime,
        notes: form.notes,
      },
    };
  }

  function showConflictNotice(
    clashes: {
      instructorName?: string | null;
      groupName: string;
      dayOfWeek: number;
      startTime: string;
      endTime: string;
    }[],
    fallbackInstructorName: string,
    onConfirm: () => void,
  ) {
    const seen = new Set<string>();
    const conflicts: ConflictNotice["conflicts"] = [];
    for (const clash of clashes) {
      const key = `${clash.groupName}|${clash.dayOfWeek}|${clash.startTime}|${clash.endTime}`;
      if (seen.has(key)) continue;
      seen.add(key);
      conflicts.push({
        instructorName: clash.instructorName || fallbackInstructorName,
        groupName: clash.groupName,
        dayOfWeek: clash.dayOfWeek,
        startTime: clash.startTime,
        endTime: clash.endTime,
      });
    }
    if (conflicts.length === 0) return false;
    setConflictNotice({ conflicts, onConfirm });
    return true;
  }

  async function saveEditor(confirmConflict = false) {
    const current = editor;
    if (!current || saving) return;
    const parsed = editorPayload(current.form);
    if ("error" in parsed) {
      toast.error(parsed.error);
      return;
    }
    const { groupName, instructorId, ...values } = parsed.values;

    if (instructorId !== null && !instructorOptions.some(item => item.id === instructorId)) {
      toast.error("اختر مدرباً من القائمة");
      return;
    }

    // Validate and normalize the WhatsApp link before persisting it.
    const linkResult = normalizeWhatsAppGroupUrl(current.form.whatsappUrl.trim() || undefined);
    if (linkResult.error) {
      toast.error(linkResult.error);
      return;
    }

    // Editing one week writes an exception and leaves the series alone — the
    // instructor on the series itself stays untouched by a one-off move.
    if (current.sessionId && current.scope === "week" && current.occurrence) {
      const originalDay = fromDateKey(current.occurrence.dateKey).getDay();
      const sameDay = current.form.dayOfWeek === originalDay;
      saveException.mutate({
        sessionId: current.sessionId,
        dateKey: current.occurrence.dateKey,
        kind: "moved",
        moveToDate: sameDay ? "" : shiftWeek(current.occurrence.dateKey, originalDay, current.form.dayOfWeek),
        startTime: values.startTime,
        endTime: values.endTime,
      });
      return;
    }

    const matchedBefore = groupRows.find(group => group.name === groupName);
    const targetGroupId = matchedBefore?.id ?? null;
    const instructorName =
      instructorOptions.find(item => item.id === instructorId)?.name ?? "المدرّب";

    // Warn before saving when the same instructor already teaches another group
    // that overlaps this weekday/time slot. The admin can confirm or go back.
    if (instructorId !== null && confirmConflict !== true) {
      const clashes = findInstructorScheduleConflicts(sessionRows, {
        instructorId,
        groupId: targetGroupId,
        excludeSessionId: current.sessionId,
        dayOfWeek: values.dayOfWeek,
        startTime: values.startTime,
        endTime: values.endTime,
      });
      if (
        showConflictNotice(
          clashes.map(clash => ({
            instructorName: clash.instructorName,
            groupName: clash.groupName,
            dayOfWeek: clash.dayOfWeek,
            startTime: clash.startTime,
            endTime: clash.endTime,
          })),
          instructorName,
          () => {
            setConflictNotice(null);
            void saveEditor(true);
          },
        )
      ) {
        return;
      }
    }

    setSaving(true);
    try {
      // The admin types the group name here; reuse it when it already exists.
      const group = await ensureGroup.mutateAsync({ name: groupName });
      const payload = { ...values, groupId: group.id, instructorId, confirmConflict: true };
      const result = current.sessionId
        ? await updateSession.mutateAsync({ id: current.sessionId, ...payload })
        : await createSession.mutateAsync(payload);
      if ("conflicts" in result && result.conflicts?.length) {
        showConflictNotice(result.conflicts, instructorName, () => {
          setConflictNotice(null);
          void saveEditor(true);
        });
        return;
      }

      // Persist the WhatsApp link whenever it changed — even if the session
      // itself was not touched.
      const matched = groupRows.find(g => g.id === group.id);
      const needsGroupUpdate =
        (matched?.whatsappUrl ?? "") !== (linkResult.url ?? "");
      if (needsGroupUpdate) {
        updateGroup.mutate({
          id: group.id,
          name: groupName,
          // `level` is not part of this form, so carry the stored value
          // instead of letting the server default it back to null.
          level: matched?.level ?? "",
          scheduleDays: matched?.scheduleDays ?? "",
          scheduleTime: matched?.scheduleTime ?? "",
          whatsappUrl: linkResult.url ?? "",
        });
      }
    } catch {
      // ensureGroup already showed the failure reason.
    } finally {
      setSaving(false);
    }
  }

  /** Skips one dated occurrence without touching the series. */
  function cancelWeek(occurrence: Occurrence) {
    saveException.mutate({
      sessionId: occurrence.sessionId,
      dateKey: occurrence.dateKey,
      kind: "cancelled",
      moveToDate: "",
      startTime: occurrence.startTime,
      endTime: occurrence.endTime,
    });
  }

  /**
   * Applies a finished drag. `week` writes a one-off exception; `series`
   * rewrites the recurring slot so every future week follows.
   */
  async function applyMove(
    target: MoveTarget,
    scope: "series" | "week",
    confirmConflict = false,
  ) {
    if (
      target.dateKey === target.occurrence.dateKey &&
      target.startTime === target.occurrence.startTime
    ) {
      setPendingMove(null);
      return;
    }
    if (scope === "week") {
      saveException.mutate({
        sessionId: target.occurrence.sessionId,
        dateKey: target.occurrence.dateKey,
        kind: "moved",
        moveToDate:
          target.dateKey === target.occurrence.dateKey ? "" : target.dateKey,
        startTime: target.startTime,
        endTime: target.endTime,
      });
      return;
    }
    const nextDayOfWeek = fromDateKey(target.dateKey).getDay();
    const instructorId = target.occurrence.instructorId ?? null;
    const instructorName = target.occurrence.instructorName ?? "المدرّب";
    if (instructorId !== null && !confirmConflict) {
      const clashes = findInstructorScheduleConflicts(sessionRows, {
        instructorId,
        groupId: target.occurrence.groupId,
        excludeSessionId: target.occurrence.sessionId,
        dayOfWeek: nextDayOfWeek,
        startTime: target.startTime,
        endTime: target.endTime,
      });
      if (
        showConflictNotice(
          clashes.map(clash => ({
            instructorName: clash.instructorName,
            groupName: clash.groupName,
            dayOfWeek: clash.dayOfWeek,
            startTime: clash.startTime,
            endTime: clash.endTime,
          })),
          instructorName,
          () => {
            setConflictNotice(null);
            void applyMove(target, scope, true);
          },
        )
      ) {
        setPendingMove(null);
        return;
      }
    }
    try {
      const result = await updateSession.mutateAsync({
        id: target.occurrence.sessionId,
        groupId: target.occurrence.groupId,
        // The drag only cares about when; whoever teaches it stays on the slot.
        instructorId,
        dayOfWeek: nextDayOfWeek,
        startTime: target.startTime,
        endTime: target.endTime,
        notes: target.occurrence.notes ?? "",
        confirmConflict: true,
      });
      if ("conflicts" in result && result.conflicts?.length) {
        setPendingMove(null);
        showConflictNotice(result.conflicts, instructorName, () => {
          setConflictNotice(null);
          void applyMove(target, scope, true);
        });
      }
    } catch {
      // updateSession's onError already toasted the failure.
    }
  }

  // ── Dragging ─────────────────────────────────────────────────────────────

  const gridRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  /** Where inside the block the pointer grabbed it, in minutes. */
  const grabOffset = useRef(0);
  /** Where the pointer went down, so a plain click can be told from a drag. */
  const dragOrigin = useRef({ x: 0, y: 0 });

  useEffect(() => {
    // Open the grid near the afternoon, where an academy actually teaches.
    if (scrollRef.current) scrollRef.current.scrollTop = HOUR_HEIGHT * 7;
  }, [view, weekStartsOn]);

  /** Turns a pointer position over the grid into a day index and a snapped time. */
  function locate(event: { clientX: number; clientY: number }) {
    const node = gridRef.current;
    if (!node) return null;
    const box = node.getBoundingClientRect();
    if (box.width === 0 || box.height === 0) return null;
    const dayWidth = box.width / 7;
    const dayIndex = Math.min(
      6,
      Math.max(0, Math.floor((event.clientX - box.left) / dayWidth)),
    );
    const rawMinutes = ((event.clientY - box.top) / HOUR_HEIGHT) * 60 - grabOffset.current;
    const snapped = Math.min(
      24 * 60 - SNAP_MINUTES,
      Math.max(0, Math.round(rawMinutes / SNAP_MINUTES) * SNAP_MINUTES),
    );
    return { dayIndex, snapped };
  }

  function beginDrag(event: React.PointerEvent, occurrence: Occurrence) {
    if (event.button !== 0) return;
    const node = gridRef.current;
    if (!node) return;
    // Capture on the grid so the drag survives leaving the block or the column.
    node.setPointerCapture?.(event.pointerId);
    const box = node.getBoundingClientRect();
    const start = timeToMinutes(occurrence.startTime) ?? 0;
    grabOffset.current = ((event.clientY - box.top) / HOUR_HEIGHT) * 60 - start;
    dragOrigin.current = { x: event.clientX, y: event.clientY };
    setDrag(occurrence.key);
  }

  function onGridPointerUp(event: React.PointerEvent) {
    const key = drag;
    if (!key) return;
    setDrag(null);
    gridRef.current?.releasePointerCapture?.(event.pointerId);
    const occurrence = occurrenceRows.find(item => item.key === key);
    if (!occurrence) return;
    // The grid captures the pointer, so this handler — not the block's onClick —
    // is the one that sees the release. A pointer that never travelled is a
    // click, so open the editor instead of the move dialog.
    const travelled =
      Math.abs(event.clientX - dragOrigin.current.x) +
      Math.abs(event.clientY - dragOrigin.current.y);
    if (travelled < DRAG_THRESHOLD) {
      openEdit(occurrence);
      return;
    }
    const located = locate(event);
    if (!located) return;
    const length = Math.max(
      SNAP_MINUTES,
      (timeToMinutes(occurrence.endTime) ?? 0) -
        (timeToMinutes(occurrence.startTime) ?? 0),
    );
    setPendingMove({
      occurrence,
      dateKey: toDateKey(days[located.dayIndex]),
      startTime: minutesToTime(located.snapped),
      endTime: minutesToTime(located.snapped + length),
    });
  }

  // ── Importing the old free-text schedule ─────────────────────────────────

  const importSessions = trpc.admin.createGroupSession.useMutation();

  async function importFromGroups() {
    const pending: Record<string, unknown>[] = [];
    const skipped: string[] = [];
    for (const group of groupRows) {
      const slots = parseGroupSchedule(group);
      if (slots.length === 0) {
        if (group.scheduleDays || group.scheduleTime) skipped.push(group.name);
        continue;
      }
      for (const slot of slots) {
        pending.push({
          groupId: group.id,
          dayOfWeek: slot.dayOfWeek,
          startTime: slot.startTime,
          endTime: slot.endTime,
          notes: "",
        });
      }
    }
    if (pending.length === 0) {
      toast.error(
        skipped.length > 0
          ? `تعذر قراءة الجدول من ${skipped.join("، ")} — تحقق من نص اليوم والوقت.`
          : "لا توجد مجموعات لديها يوم ووقت لاستيرادهما بعد",
      );
      return;
    }
    setImporting(true);
    try {
      for (const values of pending) {
        await importSessions.mutateAsync(values as never);
      }
      toast.success(`تم استيراد ${pending.length} حصة أسبوعية`);
      if (skipped.length > 0) {
        toast.warning(`تم تخطي ${skipped.join("، ")} — تعذر قراءة الجدول`);
      }
    } catch (error) {
      // `mutateAsync` throws instead of toasting — surface the reason here.
      toast.error(
        error instanceof Error
          ? error.message
          : "تعذر استيراد الجدول القديم. حاول مرة أخرى.",
      );
    } finally {
      // Always refresh so partially imported sessions are visible.
      refresh();
      setImporting(false);
    }
  }

  const hasLegacyText = groupRows.some(
    group => group.scheduleDays || group.scheduleTime,
  );

  const upcoming = useMemo(() => {
    const today = toDateKey(new Date());
    return occurrenceRows.filter(item => item.dateKey >= today).slice(0, 6);
  }, [occurrenceRows]);

  const clashCount = conflicts.size / 2;

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => step(-1)}
            aria-label={view === "week" ? "الأسبوع السابق" : "الشهر السابق"}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => step(1)}
            aria-label={view === "week" ? "الأسبوع التالي" : "الشهر التالي"}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" onClick={() => setAnchor(new Date())}>
            اليوم
          </Button>
          <h2 className="ms-2 text-lg font-bold tracking-tight">{heading}</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={String(weekStartsOn)}
            onValueChange={value => setWeekStartsOn(Number(value))}
          >
            <SelectTrigger className="w-[190px]" aria-label="أول يوم في الأسبوع">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">الأسبوع يبدأ الأحد</SelectItem>
              <SelectItem value="1">الأسبوع يبدأ الاثنين</SelectItem>
              <SelectItem value="6">الأسبوع يبدأ السبت</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex rounded-2xl border border-border p-1">
            {(["week", "month"] as ViewMode[]).map(mode => (
              <button
                key={mode}
                type="button"
                onClick={() => setView(mode)}
                aria-pressed={view === mode}
                className={`rounded-xl px-4 py-1.5 text-sm font-semibold transition-colors ${
                  view === mode
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                {mode === "week" ? "أسبوع" : "شهر"}
              </button>
            ))}
          </div>
          <Button onClick={() => openCreate(weekDays(anchor, weekStartsOn)[0])}>
            <Plus className="me-2 h-4 w-4" />
            حصة جديدة
          </Button>
        </div>
      </div>

      {groupRows.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border p-12 text-center">
          <CalendarClock className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-4 font-semibold">لا توجد حصص بعد</p>
          <p className="mt-1 text-sm text-muted-foreground">
            أنشئ حصة واكتب اسم المجموعة؛ ستُضاف المجموعة معها تلقائياً.
          </p>
          <Button className="mt-4" onClick={() => openCreate(weekDays(anchor, weekStartsOn)[0])}>
            <Plus className="me-2 h-4 w-4" />
            حصة جديدة
          </Button>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-border bg-card px-4 py-3">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {sessionRows.length} حصة أسبوعية
            </span>
            {groupRows.map(group => (
              <span key={group.id} className="flex items-center gap-1.5 text-sm">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${colorFor(group.id, colors).dot}`}
                />
                {group.name}
                <button
                  type="button"
                  onClick={() => setGroupToDelete({ id: group.id, name: group.name })}
                  className="ms-1 flex h-6 w-6 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                  aria-label={`حذف ${group.name}`}
                  title={`حذف ${group.name}`}
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </span>
            ))}
            {clashCount > 0 && (
              <span
                className="ms-auto flex flex-wrap items-center gap-1.5 text-sm text-amber-600 dark:text-amber-400"
                title="تعارض مواعيد المدرّب: المدرّب نفسه مسؤول عن مجموعتين متداخلتين في الوقت. المجموعات المتزامنة بمدرّبين مختلفين تعمل بشكل طبيعي."
              >
                <TriangleAlert className="h-4 w-4 shrink-0" />
                <span>{clashCount} تعارض</span>
                <span className="text-[11px] font-normal text-muted-foreground">
                  (تداخل مواعيد نفس المدرّب)
                </span>
              </span>
            )}
          </div>

          {hasLegacyText && sessionRows.length === 0 && (
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-4 sm:flex-row sm:items-center">
              <p className="text-sm leading-7">
                مجموعاتك لديها بالفعل نص لليوم والوقت. حوّله إلى مواعيد حقيقية
                في الجدول دفعة واحدة.
              </p>
              <Button variant="outline" disabled={importing} onClick={importFromGroups}>
                <Wand2 className="me-2 h-4 w-4" />
                {importing ? "جارٍ الاستيراد…" : "استيراد من المجموعات"}
              </Button>
            </div>
          )}

          {view === "week" ? (
            <WeekGrid
              days={days}
              byDate={byDate}
              colors={colors}
              conflicts={conflicts}
              gridRef={gridRef}
              scrollRef={scrollRef}
              dragKey={drag}
              onPointerDown={beginDrag}
              onPointerUp={onGridPointerUp}
              onSelect={openEdit}
              onCreateSlot={openCreate}
            />
          ) : (
            <MonthGrid
              days={days}
              anchor={anchor}
              byDate={byDate}
              colors={colors}
              conflicts={conflicts}
              onSelect={openEdit}
              onSelectDay={openCreate}
            />
          )}

          {upcoming.length > 0 && (
            <div className="rounded-3xl border border-border bg-card p-5">
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                الحصص القادمة
              </h3>
              <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
                {upcoming.map(occurrence => (
                  <button
                    key={occurrence.key}
                    type="button"
                    onClick={() => openEdit(occurrence)}
                    className="flex items-start gap-3 rounded-2xl border border-border/70 p-3 text-start transition-colors hover:bg-muted/50"
                  >
                    <span
                      className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                        colorFor(occurrence.groupId, colors).dot
                      }`}
                    />
                    <span className="min-w-0">
                      <span className="block truncate font-medium">
                        {occurrence.groupName}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {fromDateKey(occurrence.dateKey).toLocaleDateString("ar-EG", {
                          weekday: "long",
                          month: "long",
                          day: "numeric",
                          numberingSystem: "latn",
                        })}
                        {` · ${formatTimeRangeAr(occurrence.startTime, occurrence.endTime)}`}
                        {occurrence.instructorName ? ` · ${occurrence.instructorName}` : ""}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <SessionDialog
        state={editor}
        groups={groupRows.map(group => ({
          id: group.id,
          name: group.name,
        }))}
        fullGroups={groupRows as GroupRow[]}
        instructors={instructorOptions}
        busy={
          saving ||
          ensureGroup.isPending ||
          createSession.isPending ||
          updateSession.isPending ||
          saveException.isPending
        }
        onChange={patch =>
          setEditor(current => (current ? { ...current, ...patch } : current))
        }
        onClose={() => setEditor(null)}
        onSave={saveEditor}
        onDelete={
          editor?.sessionId
            ? () => deleteSession.mutate({ id: editor.sessionId as number })
            : undefined
        }
        onSkipWeek={
          editor?.occurrence ? () => cancelWeek(editor.occurrence as Occurrence) : undefined
        }
      />

      <MoveScopeDialog
        target={pendingMove}
        busy={saveException.isPending || updateSession.isPending}
        onClose={() => setPendingMove(null)}
        onApply={applyMove}
      />

      <Dialog
        open={conflictNotice !== null}
        onOpenChange={open => !open && setConflictNotice(null)}
      >
        <DialogContent className="sm:max-w-lg" dir="rtl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <TriangleAlert className="h-5 w-5 text-amber-500" />
              تحذير: تعارض مواعيد المدرّب
            </DialogTitle>
            <DialogDescription className="leading-7">
              المدرّب نفسه مسؤول عن مجموعة أخرى في نفس اليوم والوقت. يمكنك
              تأكيد المتابعة والحفظ، أو الرجوع لتغيير الموعد أو المدرّب.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            {(conflictNotice?.conflicts ?? []).map((clash, index) => (
              <div
                key={`${clash.groupName}-${clash.dayOfWeek}-${clash.startTime}-${index}`}
                className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-sm leading-7"
              >
                <div className="font-semibold">
                  المدرّب: <span>{clash.instructorName}</span>
                </div>
                <div className="text-muted-foreground">
                  المجموعة المتعارضة:{" "}
                  <span className="font-semibold text-foreground">
                    {clash.groupName}
                  </span>
                </div>
                <div className="text-muted-foreground">
                  الموعد:{" "}
                  <span className="font-medium text-foreground">
                    {DAY_LABELS_AR[clash.dayOfWeek] ?? clash.dayOfWeek} ·{" "}
                    {formatTimeRangeAr(clash.startTime, clash.endTime)}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <DialogFooter className="gap-2 sm:justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => setConflictNotice(null)}
            >
              رجوع لتعديل الموعد
            </Button>
            <Button
              type="button"
              onClick={() => {
                const confirm = conflictNotice?.onConfirm;
                setConflictNotice(null);
                confirm?.();
              }}
            >
              تأكيد والمتابعة
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={groupToDelete !== null}
        onOpenChange={open => !open && setGroupToDelete(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>حذف المجموعة؟</DialogTitle>
            <DialogDescription>
              {groupToDelete
                ? `"${groupToDelete.name}" وجميع حصصها ستُحذف. ستبقى عضويات الطلاب في مجموعاتهم الأخرى، ومن لا يملك مجموعة أخرى يصبح بدون مجموعة.`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setGroupToDelete(null)}>
              إلغاء
            </Button>
            <Button
              variant="destructive"
              disabled={deleteGroup.isPending}
              onClick={() =>
                groupToDelete && deleteGroup.mutate({ id: groupToDelete.id })
              }
            >
              {deleteGroup.isPending ? "جارٍ الحذف…" : "حذف المجموعة"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** Moves a date to another weekday inside the same week. */
function shiftWeek(dateKey: string, fromDay: number, toDay: number): string {
  const date = fromDateKey(dateKey);
  date.setDate(date.getDate() + ((toDay - fromDay + 7) % 7));
  return toDateKey(date);
}

// ── Week time grid ─────────────────────────────────────────────────────────

type WeekGridProps = {
  days: Date[];
  byDate: Map<string, Occurrence[]>;
  colors: Map<number, GroupColor>;
  conflicts: Set<string>;
  gridRef: React.RefObject<HTMLDivElement | null>;
  scrollRef: React.RefObject<HTMLDivElement | null>;
  dragKey: string | null;
  onPointerDown: (event: React.PointerEvent, occurrence: Occurrence) => void;
  onPointerUp: (event: React.PointerEvent) => void;
  onSelect: (occurrence: Occurrence) => void;
  onCreateSlot: (date: Date, startTime?: string) => void;
};

function WeekGrid({
  days,
  byDate,
  colors,
  conflicts,
  gridRef,
  scrollRef,
  dragKey,
  onPointerDown,
  onPointerUp,
  onSelect,
  onCreateSlot,
}: WeekGridProps) {
  const today = toDateKey(new Date());
  const hours = Array.from({ length: 24 }, (_, index) => index);
  const gridColumns = `repeat(7, minmax(0, 1fr))`;

  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-card">
      <div className="overflow-x-auto">
        <div className="min-w-[720px]" style={{ minWidth: 720 }}>
          <div
            className="grid border-b border-border bg-muted/40"
            style={{ gridTemplateColumns: `64px ${gridColumns}` }}
          >
            <div />
            {days.map(day => {
              const isToday = toDateKey(day) === today;
              return (
                <div key={day.getTime()} className="border-s border-border/60 px-2 py-2 text-center">
                  <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {DAY_LABELS_SHORT_AR[day.getDay()]}
                  </div>
                  <div
                    className={`mx-auto mt-0.5 flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                      isToday ? "bg-primary text-primary-foreground" : ""
                    }`}
                  >
                    {day.getDate()}
                  </div>
                </div>
              );
            })}
          </div>

          <div ref={scrollRef} className="max-h-[640px] overflow-y-auto overscroll-contain">
            <div className="flex">
              <div className="w-16 shrink-0" style={{ height: GRID_HEIGHT }}>
                {hours.map(hour => (
                  <div key={hour} className="relative" style={{ height: HOUR_HEIGHT }}>
                    <span className="absolute -top-2 end-2 text-[11px] font-medium text-muted-foreground" dir="ltr">
                      {String(hour).padStart(2, "0")}:00
                    </span>
                  </div>
                ))}
              </div>

              <div
                ref={gridRef}
                className="relative grid flex-1 touch-none select-none"
                style={{ gridTemplateColumns: gridColumns, height: GRID_HEIGHT }}
                onPointerUp={onPointerUp}
              >
                {hours.map(hour => (
                  <div
                    key={hour}
                    className="pointer-events-none absolute inset-x-0 border-t border-border/60"
                    style={{ top: hour * HOUR_HEIGHT }}
                  />
                ))}

                {days.map((day, dayIndex) => {
                  const key = toDateKey(day);
                  const placed = layoutOverlaps(byDate.get(key) ?? []);
                  const isToday = key === today;
                  const now = new Date();
                  const nowTop =
                    isToday
                      ? ((now.getHours() * 60 + now.getMinutes()) / 60) * HOUR_HEIGHT
                      : -1;
                  return (
                    <div
                      key={key}
                      className={`relative border-s border-border/60 ${
                        isToday ? "bg-primary/[0.05]" : ""
                      }`}
                      style={{ gridColumn: dayIndex + 1, gridRow: 1 }}
                    >
                      {hours.map(hour => {
                        const hourTime = `${String(hour).padStart(2, "0")}:00`;
                        return (
                          <button
                            key={hour}
                            type="button"
                            tabIndex={-1}
                            aria-label={`إضافة حصة يوم ${DAY_LABELS_AR[day.getDay()]} ${day.getDate()} الساعة ${formatTimeAr(hourTime)}`}
                            className="block w-full transition-colors hover:bg-primary/10"
                            style={{ height: HOUR_HEIGHT }}
                            onDoubleClick={() => onCreateSlot(day, hourTime)}
                          />
                        );
                      })}

                      {nowTop >= 0 && (
                        <div
                          className="pointer-events-none absolute inset-x-0 z-20 border-t-2 border-destructive"
                          style={{ top: nowTop }}
                        >
                          <span className="absolute -top-1 start-0 h-2 w-2 rounded-full bg-destructive" />
                        </div>
                      )}

                      {placed.map(({ occurrence, column, columns }) => (
                        <SessionBlock
                          key={occurrence.key}
                          occurrence={occurrence}
                          color={colorFor(occurrence.groupId, colors)}
                          top={
                            ((timeToMinutes(occurrence.startTime) ?? 0) / 60) * HOUR_HEIGHT
                          }
                          height={Math.max(
                            22,
                            (((timeToMinutes(occurrence.endTime) ?? 0) -
                              (timeToMinutes(occurrence.startTime) ?? 0)) /
                              60) *
                              HOUR_HEIGHT -
                              2,
                          )}
                          left={column}
                          columns={columns}
                          clashing={conflicts.has(occurrence.key)}
                          dragging={dragKey === occurrence.key}
                          onPointerDown={onPointerDown}
                        />
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className="border-t border-border px-4 py-2 text-xs text-muted-foreground">
        انقر نقراً مزدوجاً على خانة فارغة لإضافة حصة، أو اسحب الحصة لتغيير موعدها.
      </p>
    </div>
  );
}

type SessionBlockProps = {
  occurrence: Occurrence;
  color: GroupColor;
  top: number;
  height: number;
  left: number;
  columns: number;
  clashing: boolean;
  dragging: boolean;
  onPointerDown: (event: React.PointerEvent, occurrence: Occurrence) => void;
};

function SessionBlock({
  occurrence,
  color,
  top,
  height,
  left,
  columns,
  clashing,
  dragging,
  onPointerDown,
}: SessionBlockProps) {
  const width = 100 / columns;
  return (
    <button
      type="button"
      onPointerDown={event => {
        // No onClick here: the grid captures the pointer on pointerdown, so the
        // release — and the decision between "click to edit" and "drag to move"
        // — happens in the grid's onPointerUp.
        onPointerDown(event, occurrence);
      }}
      className={`absolute overflow-hidden rounded-lg border text-start transition-shadow ${color.chip} ${
        clashing ? "ring-2 ring-amber-500" : ""
      } ${
        dragging
          ? "z-30 cursor-grabbing opacity-80 shadow-lg"
          : "z-10 cursor-grab hover:shadow-md"
      }`}
      style={{
        top,
        height,
        insetInlineStart: `calc(${left * width}% + 2px)`,
        width: `calc(${width}% - 4px)`,
        touchAction: "none",
      }}
    >
      <span className="block truncate px-1.5 pt-0.5 text-[11px] font-bold leading-tight">
        {occurrence.groupName}
      </span>
      {height > 34 && (
        <span className="block truncate px-1.5 text-[11px] font-medium leading-tight">
          {formatTimeRangeAr(occurrence.startTime, occurrence.endTime)}
        </span>
      )}
      {height > 48 && occurrence.instructorName && (
        <span className="block truncate px-1.5 text-[11px] leading-tight opacity-90">
          {occurrence.instructorName}
        </span>
      )}
      {occurrence.moved && (
        <span className="absolute end-1 top-0.5">
          <Repeat className="h-3 w-3 opacity-80" />
        </span>
      )}
    </button>
  );
}

// ── Month grid ─────────────────────────────────────────────────────────────

type MonthGridProps = {
  days: Date[];
  anchor: Date;
  byDate: Map<string, Occurrence[]>;
  colors: Map<number, GroupColor>;
  conflicts: Set<string>;
  onSelect: (occurrence: Occurrence) => void;
  onSelectDay: (date: Date) => void;
};

function MonthGrid({
  days,
  anchor,
  byDate,
  colors,
  conflicts,
  onSelect,
  onSelectDay,
}: MonthGridProps) {
  const today = toDateKey(new Date());
  const [expanded, setExpanded] = useState<string | null>(null);
  const weekdayLabels = days.slice(0, 7).map(day => DAY_LABELS_SHORT_AR[day.getDay()]);

  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-card">
      <div className="grid grid-cols-7 border-b border-border bg-muted/40">
        {weekdayLabels.map(label => (
          <div
            key={label}
            className="px-2 py-2 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          >
            {label}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {days.map((day, index) => {
          const key = toDateKey(day);
          const occurrences = byDate.get(key) ?? [];
          const outside = day.getMonth() !== anchor.getMonth();
          const isToday = key === today;
          const isExpanded = expanded === key;
          const shown = isExpanded
            ? occurrences
            : occurrences.slice(0, MONTH_CHIPS);
          const hidden = occurrences.length - shown.length;
          return (
            <div
              key={key}
              className={`group min-h-[124px] border-b border-border/60 p-1.5 ${
                index % 7 === 6 ? "" : "border-e"
              } ${outside ? "bg-muted/20" : ""}`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                    isToday
                      ? "bg-primary text-primary-foreground"
                      : outside
                        ? "text-muted-foreground"
                        : ""
                  }`}
                >
                  {day.getDate()}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectDay(day)}
                  aria-label={`إضافة حصة يوم ${DAY_LABELS_AR[day.getDay()]} ${day.getDate()}`}
                  className="rounded-md p-0.5 text-muted-foreground opacity-0 transition-opacity hover:bg-muted hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-1 space-y-0.5">
                {shown.map(occurrence => {
                  const color = colorFor(occurrence.groupId, colors);
                  return (
                    <button
                      key={occurrence.key}
                      type="button"
                      onClick={() => onSelect(occurrence)}
                      className={`flex w-full items-center gap-1 truncate rounded-md border px-1.5 py-0.5 text-start text-[11px] font-medium transition-colors hover:brightness-95 ${color.chip} ${
                        conflicts.has(occurrence.key) ? "ring-1 ring-amber-500" : ""
                      }`}
                    >
                      <span className="shrink-0 font-mono opacity-90">
                        {occurrence.startTime}
                      </span>
                      <span className="truncate">{occurrence.groupName}</span>
                    </button>
                  );
                })}
                {hidden > 0 && (
                  <button
                    type="button"
                    className="px-1 text-[11px] font-medium text-muted-foreground hover:text-foreground"
                    onClick={() => setExpanded(key)}
                  >
                    +{hidden} أخرى
                  </button>
                )}
                {isExpanded && occurrences.length > MONTH_CHIPS && (
                  <button
                    type="button"
                    className="px-1 text-[11px] font-medium text-muted-foreground hover:text-foreground"
                    onClick={() => setExpanded(null)}
                  >
                    عرض أقل
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Editor dialog ──────────────────────────────────────────────────────────

type SessionDialogProps = {
  state: EditorState | null;
  groups: { id: number; name: string }[];
  /** Full group rows so the dialog can show / prefill the stored link and level. */
  fullGroups: GroupRow[];
  instructors: InstructorOption[];
  busy: boolean;
  onChange: (patch: Partial<EditorState>) => void;
  onClose: () => void;
  onSave: () => void;
  onDelete?: () => void;
  onSkipWeek?: () => void;
};

export function SessionDialog({
  state,
  groups,
  fullGroups,
  instructors,
  busy,
  onChange,
  onClose,
  onSave,
  onDelete,
  onSkipWeek,
}: SessionDialogProps) {
  const [pickDate, setPickDate] = useState<Date | undefined>(undefined);
  if (!state) return null;
  const { form } = state;
  const setForm = (patch: Partial<EditorForm>) =>
    onChange({ form: { ...form, ...patch } });

  const dateLabel = state.occurrence
    ? fromDateKey(state.occurrence.dateKey).toLocaleDateString("ar-EG", {
        weekday: "long",
        month: "long",
        day: "numeric",
        numberingSystem: "latn",
      })
    : "كل أسبوع";

  return (
    <Dialog open onOpenChange={open => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {state.sessionId ? "تعديل الحصة" : "حصة جديدة"}
          </DialogTitle>
          <DialogDescription>
            {state.sessionId
              ? `حصة أسبوعية · ${dateLabel}`
              : "ستصبح هذه حصة أسبوعية يكررها الجدول تلقائياً."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label className="mb-2 block text-sm font-semibold" htmlFor="session-group">
              المجموعة
            </Label>
            <Input
              id="session-group"
              list="session-group-names"
              autoComplete="off"
              autoFocus
              maxLength={120}
              value={form.groupName}
              onChange={event => setForm({ groupName: event.target.value })}
              placeholder="اكتب اسم المجموعة"
            />
            <datalist id="session-group-names">
              {groups.map(group => (
                <option key={group.id} value={group.name} />
              ))}
            </datalist>
            {groups.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {groups.map(group => (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => setForm({ groupName: group.name })}
                    className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${
                      form.groupName === group.name
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {group.name}
                  </button>
                ))}
              </div>
            )}
            <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
              اكتب اسماً جديداً لإنشاء مجموعة، أو اختر مجموعة موجودة.
            </p>
          </div>

          <div>
            <Label className="mb-2 block text-sm font-semibold" htmlFor="session-instructor">
              المدرب
            </Label>
            <Select
              value={form.instructorId || "none"}
              onValueChange={value => setForm({ instructorId: value === "none" ? "" : value })}
            >
              <SelectTrigger id="session-instructor">
                <SelectValue placeholder="اختر المدرب" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">بدون إسناد — لا يوجد مدرب بعد</SelectItem>
                {instructors.map(instructor => (
                  <SelectItem
                    key={instructor.id}
                    value={String(instructor.id)}
                    disabled={!instructor.active && String(instructor.id) !== form.instructorId}
                  >
                    {instructor.name}
                    {instructor.active ? "" : " (موقوف)"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
              {instructors.length === 0
                ? "أضف المدربين من تبويب المدربين — ستختار من القائمة الموجودة."
                : "المدرب المختار يرى هذه المجموعة في لوحته تلقائياً."}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label className="mb-2 block text-sm font-semibold" htmlFor="session-day">
                تتكرر كل
              </Label>
              <Select
                value={String(form.dayOfWeek)}
                onValueChange={value => setForm({ dayOfWeek: Number(value) })}
              >
                <SelectTrigger id="session-day">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DAY_LABELS_AR.map((label, index) => (
                    <SelectItem key={label} value={String(index)}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-2 block text-sm font-semibold">أو اختر ذلك اليوم</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start font-normal">
                    <CalendarIcon className="me-2 h-4 w-4" />
                    {pickDate
                      ? pickDate.toLocaleDateString("ar-EG", {
                          month: "long",
                          day: "numeric",
                          numberingSystem: "latn",
                        })
                      : DAY_LABELS_AR[form.dayOfWeek]}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={pickDate}
                    onSelect={date => {
                      setPickDate(date);
                      if (date) setForm({ dayOfWeek: date.getDay() });
                    }}
                    classNames={{
                      // The popover already sits inside a Dialog, so Radix has
                      // marked everything outside it aria-hidden. Hiding the
                      // caption keeps the picker to its 7x6 grid.
                      caption_label: "sr-only",
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label className="mb-2 block text-sm font-semibold" htmlFor="session-start">
                تبدأ
              </Label>
              <Input
                id="session-start"
                type="text"
                inputMode="numeric"
                dir="ltr"
                maxLength={5}
                placeholder="17:00"
                value={form.startTime}
                onChange={event => setForm({ startTime: event.target.value })}
              />
            </div>
            <div>
              <Label className="mb-2 block text-sm font-semibold" htmlFor="session-end">
                تنتهي
              </Label>
              <Input
                id="session-end"
                type="text"
                inputMode="numeric"
                dir="ltr"
                maxLength={5}
                placeholder="18:30"
                value={form.endTime}
                onChange={event => setForm({ endTime: event.target.value })}
              />
            </div>
          </div>

          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            {formatTimeRangeAr(form.startTime, form.endTime)}
            {formatDurationAr(form.startTime, form.endTime) &&
              ` · ${formatDurationAr(form.startTime, form.endTime)}`}
          </p>
          <p className="text-[11px] text-muted-foreground">
            اكتب الوقت بصيغة 24 ساعة، مثال: 17:00
          </p>

          <div>
            <Label className="mb-2 block text-sm font-semibold" htmlFor="session-notes">
              ملاحظات
            </Label>
            <Textarea
              id="session-notes"
              rows={2}
              value={form.notes}
              onChange={event => setForm({ notes: event.target.value })}
              placeholder="أحضر حقيبة الروبوتات"
            />
          </div>

          {/* Group-level metadata — not stored on the session slot itself, but
              persisted on the group row so the instructor's report dialog can
              open the WhatsApp link directly. */}
          <Separator />
          <div className="space-y-3 rounded-2xl border border-border bg-muted/20 p-4">
            <h3 className="text-sm font-semibold">بيانات المجموعة</h3>
            <div>
              <Label className="mb-1.5 block text-xs text-muted-foreground" htmlFor="group-whatsapp">
                رابط مجموعة واتساب
              </Label>
              <div className="relative">
                <Link2 className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="group-whatsapp"
                  type="url"
                  dir="ltr"
                  value={form.whatsappUrl}
                  maxLength={500}
                  onChange={event => setForm({ whatsappUrl: event.target.value })}
                  placeholder="https://chat.whatsapp.com/..."
                  className="ps-10 text-left font-mono text-xs"
                />
              </div>
              {(() => {
                const existing = fullGroups.find(g => g.name === form.groupName.trim());
                if (existing?.whatsappUrl && !form.whatsappUrl) {
                  return (
                    <p className="mt-1 text-[11px] text-emerald-700 dark:text-emerald-300" dir="ltr">
                      مرتبط حالياً: {existing.whatsappUrl}
                    </p>
                  );
                }
                if (!form.whatsappUrl.trim()) {
                  return (
                    <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                      يستخدم المدربون هذا الرابط عند مشاركة تقرير التقييم. اتركه
                      فارغاً لإزالته.
                    </p>
                  );
                }
                const state = normalizeWhatsAppGroupUrl(form.whatsappUrl.trim());
                if (state.error) {
                  return <p className="mt-1 text-[11px] text-destructive">{state.error}</p>;
                }
                return (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-3 w-3 shrink-0" />
                    رابط دعوة مجموعة صالح
                  </p>
                );
              })()}
            </div>
          </div>

          {state.sessionId && state.occurrence && (
            <>
              <Separator />
              <div>
                <Label className="mb-2 block text-sm font-semibold">تطبيق التغييرات على</Label>
                <RadioGroup
                  value={state.scope}
                  onValueChange={value => onChange({ scope: value as "series" | "week" })}
                  className="gap-2"
                >
                  <label
                    htmlFor="scope-series"
                    className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 has-[[data-state=checked]]:border-primary"
                  >
                    <RadioGroupItem value="series" id="scope-series" className="mt-0.5" />
                    <span>
                      <span className="block text-sm font-medium">كل أسبوع</span>
                      <span className="block text-xs leading-5 text-muted-foreground">
                        ينقل السلسلة كاملة، بما يشمل الأسابيع الماضية.
                      </span>
                    </span>
                  </label>
                  <label
                    htmlFor="scope-week"
                    className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 has-[[data-state=checked]]:border-primary"
                  >
                    <RadioGroupItem value="week" id="scope-week" className="mt-0.5" />
                    <span>
                      <span className="block text-sm font-medium">هذا الأسبوع فقط</span>
                      <span className="block text-xs leading-5 text-muted-foreground">
                        يتغير {dateLabel} فقط، وتبقى بقية الأسابيع كما هي.
                      </span>
                    </span>
                  </label>
                </RadioGroup>
              </div>

              {state.occurrence.moved && (
                <div className="flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs">
                  <Repeat className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span className="leading-6">
                    تم نقل هذا الأسبوع مرة واحدة بالفعل. الحفظ يحافظ على بقية
                    السلسلة دون تغيير.
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {state.sessionId &&
        (state.occurrence?.groupId ??
          fullGroups.find(group => group.name === form.groupName.trim())?.id) ? (
          <SessionAssignmentPanel
            groupId={
              (state.occurrence?.groupId ??
                fullGroups.find(group => group.name === form.groupName.trim())
                  ?.id) as number
            }
            sessionId={state.sessionId}
            sessionLabel={`${DAY_LABELS_AR[form.dayOfWeek]} · ${formatTimeRangeAr(form.startTime, form.endTime)}`}
          />
        ) : null}

        <DialogFooter className="gap-2 sm:justify-between">
          <div className="flex gap-1">
            {onSkipWeek && (
              <Button variant="ghost" disabled={busy} onClick={onSkipWeek}>
                تخطي هذا الأسبوع
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                className="text-destructive"
                disabled={busy}
                onClick={onDelete}
              >
                <Trash2 className="me-2 h-4 w-4" />
                حذف
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              إلغاء
            </Button>
            <Button disabled={busy} onClick={() => onSave()}>
              {busy ? "جارٍ الحفظ…" : "حفظ"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ── Quick assignment from a recorded session ───────────────────────────────

function SessionAssignmentPanel({
  groupId,
  sessionId,
  sessionLabel,
}: {
  groupId: number;
  sessionId: number;
  sessionLabel: string;
}) {
  const utils = trpc.useUtils();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [submissionType, setSubmissionType] = useState<
    "python_code" | "text" | "file"
  >("python_code");
  const [course, setCourse] = useState("Python");
  const [dueAt, setDueAt] = useState("");
  const [maxGrade, setMaxGrade] = useState("10");
  const [targetMode, setTargetMode] = useState<"group" | "students">("group");
  const [targetIds, setTargetIds] = useState<number[]>([]);
  const [notifyParent, setNotifyParent] = useState(false);
  const [attachments, setAttachments] = useState<
    { kind: "image" | "file"; name: string; mimeType: string; dataBase64: string }[]
  >([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const studentsQuery = trpc.admin.students.useQuery(undefined, {
    enabled: open,
    retry: false,
  });
  const groupStudents = useMemo(
    () =>
      ((studentsQuery.data ?? []) as Array<{
        id: number;
        name: string;
        groupId: number | null;
        groupIds?: number[];
        groups?: { id: number }[];
        courses?: string[];
      }>).filter(student => {
        const memberIds =
          student.groupIds ??
          student.groups?.map(group => group.id) ??
          (student.groupId != null ? [student.groupId] : []);
        return memberIds.includes(groupId);
      }),
    [studentsQuery.data, groupId],
  );
  const courseOptions = useMemo(() => {
    const set = new Set<string>();
    for (const student of groupStudents) {
      for (const item of student.courses ?? []) set.add(item);
    }
    return set.size ? Array.from(set) : ["Scratch", "Robotics", "Web", "Python", "Grade10", "Grade11"];
  }, [groupStudents]);
  const create = trpc.admin.createAssignment.useMutation({
    onSuccess: () => {
      toast.success("تم إنشاء الواجب وربطه بالحصة");
      setOpen(false);
      setTitle("");
      setInstructions("");
      setDueAt("");
      setMaxGrade("10");
      setTargetIds([]);
      setAttachments([]);
      setFileError(null);
      utils.admin.assignments?.invalidate?.();
    },
    onError: error => toast.error(error.message),
  });

  const pickFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;
    const next: typeof attachments = [];
    for (const chosen of files) {
      if (chosen.size > 10 * 1024 * 1024) {
        setFileError("حجم الملف أكبر من 10MB.");
        return;
      }
      if (!/\.(pdf|png|jpe?g|webp|gif|txt|py|js|mjs|cjs|ts|tsx|jsx|html?|css|json|xml|md|java|cpp|cc|c|h|hpp|cs|sql|sh|ya?ml)$/i.test(chosen.name)) {
        setFileError("نوع الملف غير مسموح. المسموح: صور، PDF، أو ملفات كود.");
        return;
      }
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = String(reader.result ?? "");
          const comma = result.indexOf(",");
          resolve(comma >= 0 ? result.slice(comma + 1) : result);
        };
        reader.onerror = () => reject(new Error("تعذر قراءة الملف."));
        reader.readAsDataURL(chosen);
      }).catch(error => {
        setFileError(error instanceof Error ? error.message : "تعذر قراءة الملف.");
        return null;
      });
      if (!dataBase64) return;
      const lower = chosen.name.toLowerCase();
      const mimeType =
        chosen.type ||
        (lower.endsWith(".png")
          ? "image/png"
          : lower.endsWith(".jpg") || lower.endsWith(".jpeg")
            ? "image/jpeg"
            : lower.endsWith(".webp")
              ? "image/webp"
              : lower.endsWith(".gif")
                ? "image/gif"
                : lower.endsWith(".pdf")
                  ? "application/pdf"
                  : lower.endsWith(".py")
                    ? "text/x-python"
                    : lower.endsWith(".html") || lower.endsWith(".htm")
                      ? "text/html"
                      : lower.endsWith(".css")
                        ? "text/css"
                        : lower.endsWith(".js") || lower.endsWith(".mjs") || lower.endsWith(".cjs")
                          ? "text/javascript"
                          : lower.endsWith(".json")
                            ? "application/json"
                            : "text/plain");
      next.push({
        kind: mimeType.startsWith("image/") ? "image" : "file",
        name: chosen.name,
        mimeType,
        dataBase64,
      });
    }
    setAttachments(current => [...current, ...next]);
    setFileError(null);
  };

  const submit = () => {
    if (title.trim().length < 2) {
      toast.error("اكتب عنوان الواجب");
      return;
    }
    if (instructions.trim().length < 1) {
      toast.error("اكتب تعليمات الواجب");
      return;
    }
    const parsedMax = Number(maxGrade);
    if (!Number.isInteger(parsedMax) || parsedMax < 1) {
      toast.error("اكتب درجة عظمى صحيحة");
      return;
    }
    if (targetMode === "students" && targetIds.length === 0) {
      toast.error("اختر طالبًا واحدًا على الأقل");
      return;
    }
    create.mutate({
      groupId,
      course: course as "Scratch" | "Robotics" | "Web" | "Python" | "Grade10" | "Grade11",
      sessionId,
      title: title.trim(),
      instructions: instructions.trim(),
      submissionType,
      status: "published",
      notifyParent,
      targetMode,
      targetStudentIds: targetMode === "students" ? targetIds : undefined,
      attachments,
      dueAt,
      maxGrade: parsedMax,
    });
  };

  return (
    <div className="mt-4 rounded-2xl border border-primary/20 bg-primary/5 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-sm font-semibold">واجب الحصة</div>
          <div className="text-[11px] text-muted-foreground">{sessionLabel}</div>
        </div>
        <Button
          type="button"
          size="sm"
          variant={open ? "ghost" : "outline"}
          className="gap-1"
          onClick={() => setOpen(value => !value)}
        >
          <Plus className="h-3.5 w-3.5" />
          واجب جديد
        </Button>
      </div>
      {open ? (
        <div className="mt-3 space-y-3">
          <div>
            <Label className="mb-1 block text-xs" htmlFor="session-assignment-title">
              العنوان *
            </Label>
            <Input
              id="session-assignment-title"
              value={title}
              onChange={event => setTitle(event.target.value)}
            />
          </div>
          <div>
            <Label className="mb-1 block text-xs" htmlFor="session-assignment-instructions">
              التعليمات *
            </Label>
            <Textarea
              id="session-assignment-instructions"
              value={instructions}
              onChange={event => setInstructions(event.target.value)}
              rows={3}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label className="mb-1 block text-xs">نوع التسليم</Label>
              <Select
                value={submissionType}
                onValueChange={value =>
                  setSubmissionType(value as "python_code" | "text" | "file")
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="python_code">كود بايثون</SelectItem>
                  <SelectItem value="text">نص</SelectItem>
                  <SelectItem value="file">رفع ملف أو صورة</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1 block text-xs">الكورس</Label>
              <Select value={course} onValueChange={setCourse}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {courseOptions.map(item => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1 block text-xs" htmlFor="session-assignment-due">
                موعد التسليم (اختياري)
              </Label>
              <Input
                id="session-assignment-due"
                type="datetime-local"
                value={dueAt}
                onChange={event => setDueAt(event.target.value)}
              />
            </div>
            <div>
              <Label className="mb-1 block text-xs" htmlFor="session-assignment-max">
                الدرجة العظمى
              </Label>
              <Input
                id="session-assignment-max"
                type="number"
                min={1}
                value={maxGrade}
                onChange={event => setMaxGrade(event.target.value)}
              />
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <Label className="mb-1 block text-xs">المستهدفون</Label>
              <Select
                value={targetMode}
                onValueChange={value =>
                  setTargetMode(value as "group" | "students")
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="group">المجموعة كاملة</SelectItem>
                  <SelectItem value="students">طلاب محددون</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {targetMode === "students" ? (
              <div className="max-h-28 space-y-1 overflow-auto rounded-xl border border-border bg-background p-2 text-xs">
                {groupStudents.map(student => (
                  <label key={student.id} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={targetIds.includes(student.id)}
                      onChange={() =>
                        setTargetIds(current =>
                          current.includes(student.id)
                            ? current.filter(id => id !== student.id)
                            : [...current, student.id],
                        )
                      }
                    />
                    {student.name}
                  </label>
                ))}
              </div>
            ) : null}
          </div>
          <div>
            <input
              ref={fileRef}
              type="file"
              multiple
              accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,.txt,.py,.js,.mjs,.cjs,.ts,.tsx,.jsx,.html,.htm,.css,.json,.xml,.md,.java,.cpp,.cc,.c,.h,.hpp,.cs,.sql,.sh,.yml,.yaml"
              className="hidden"
              onChange={pickFiles}
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => fileRef.current?.click()}
            >
              إضافة صور / ملفات للتعليمات
            </Button>
            {attachments.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {attachments.map((attachment, index) => (
                  <span
                    key={`${attachment.name}-${index}`}
                    className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2 py-1 text-[11px]"
                  >
                    {attachment.name}
                    <button
                      type="button"
                      className="text-destructive"
                      onClick={() =>
                        setAttachments(current =>
                          current.filter((_, i) => i !== index),
                        )
                      }
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            ) : null}
            {fileError ? (
              <p className="mt-1 text-xs text-destructive">{fileError}</p>
            ) : null}
          </div>
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={notifyParent}
              onChange={event => setNotifyParent(event.target.checked)}
            />
            إرسال رسالة لولي الأمر
          </label>
          <Button
            type="button"
            size="sm"
            className="rounded-xl"
            disabled={create.isPending}
            onClick={submit}
          >
            {create.isPending ? "جارٍ الحفظ…" : "نشر الواجب"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

// ── Drag scope dialog ──────────────────────────────────────────────────────

type MoveScopeDialogProps = {
  target: MoveTarget | null;
  busy: boolean;
  onClose: () => void;
  onApply: (target: MoveTarget, scope: "series" | "week") => void;
};

function MoveScopeDialog({ target, busy, onClose, onApply }: MoveScopeDialogProps) {
  if (!target) return null;
  const { occurrence, dateKey, startTime, endTime } = target;
  const landing = fromDateKey(dateKey).toLocaleDateString("ar-EG", {
    weekday: "long",
    month: "long",
    day: "numeric",
    numberingSystem: "latn",
  });
  const movedDay = dateKey !== occurrence.dateKey;

  return (
    <Dialog open onOpenChange={open => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>نقل {occurrence.groupName}</DialogTitle>
          <DialogDescription>
            {formatTimeRangeAr(startTime, endTime)} · {landing}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="flex items-start gap-3 rounded-xl border border-border p-4 text-sm">
            <Repeat className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
            <p className="leading-6 text-muted-foreground">
              تجتمع هذه المجموعة كل {DAY_LABELS_AR[occurrence.dayOfWeek]} الساعة{" "}
              {formatTimeRangeAr(occurrence.startTime, occurrence.endTime)}. إلى أي
              مدى تريد تطبيق النقل؟
            </p>
          </div>

          <Button
            className="h-12 w-full justify-between rounded-2xl"
            disabled={busy}
            onClick={() => onApply(target, "series")}
          >
            نقل كل أسبوع
            <Repeat className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            className="h-12 w-full justify-between rounded-2xl"
            disabled={busy}
            onClick={() => onApply(target, "week")}
          >
            {movedDay ? `فقط ${landing}` : "هذا الأسبوع فقط"}
            <CalendarClock className="h-4 w-4" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}