import { useMemo, useState } from "react";
import {
  BarChart3,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Copy,
  FileSpreadsheet,
  LayoutDashboard,
  Megaphone,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Trophy,
  UserPlus,
  Users,
} from "lucide-react";
import AchievementsManager from "@/components/AchievementsManager";
import AdminGate from "@/components/AdminGate";
import AdminAnalytics from "@/components/performance/AdminAnalytics";
import AnnouncementManager from "@/components/AnnouncementManager";
import BackupManager from "@/components/BackupManager";
import CoursesManager from "@/components/CoursesManager";
import DashboardLayout from "@/components/DashboardLayout";
import InstructorsManager from "@/components/InstructorsManager";
import LeadsManager from "@/components/leads/LeadsManager";
import PaymentRemindersPanel from "@/components/PaymentRemindersPanel";
import ScheduleCalendar from "@/components/ScheduleCalendar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { useLocation, useSearchParams } from "wouter";
import { trpc, LIVE_REFETCH_INTERVAL } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useDocumentLocale } from "@/hooks/useDocumentLocale";
import { PHONE_VALIDATION_MESSAGE, validatePhone } from "@shared/validation";
import { parseAmountToMinor, formatMinorPlain } from "@shared/money";
import "@/styles/admin.css";

/** Admin phone fields accept digits only; letters and punctuation never reach
 *  the form state (the shared validator still decides whether the number is a
 *  real Egyptian mobile/landline). Capped so a pasted +20 value fits too. */
function digitsOnly(value: string, maxLength = 13): string {
  return value.replace(/\D/g, "").slice(0, maxLength);
}

type StudentForm = {
  name: string;
  email: string;
  phone: string;
  groupIds: number[];
  status: StudentStatus;
  courses: Course[];
  nextPaymentDate: string;
  nextPaymentAmount: string;
  nextPaymentNote: string;
};

const EMPTY_STUDENT_FORM: StudentForm = {
  name: "",
  email: "",
  phone: "",
  groupIds: [],
  status: "active",
  courses: ["Python"],
  nextPaymentDate: "",
  nextPaymentAmount: "",
  nextPaymentNote: "",
};

function amountFromInput(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return { ok: true as const, minor: null as number | null, error: "" };
  const parsed = parseAmountToMinor(trimmed);
  return parsed.ok
    ? { ok: true as const, minor: parsed.minor, error: "" }
    : { ok: false as const, minor: null as number | null, error: parsed.error };
}

type Course = "Scratch" | "Robotics" | "Web" | "Python" | "Grade10" | "Grade11";
type StudentStatus = "active" | "paused";
type AdminTab =
  | "overview"
  | "analytics"
  | "students"
  | "instructors"
  | "schedule"
  | "courses"
  | "leads"
  | "achievements"
  | "announcements"
  | "backup"
  | "admins";

const COURSES: Course[] = [
  "Scratch",
  "Robotics",
  "Web",
  "Python",
  "Grade10",
  "Grade11",
];
const ADMIN_TABS: AdminTab[] = [
  "overview",
  "analytics",
  "students",
  "instructors",
  "schedule",
  "courses",
  "leads",
  "achievements",
  "announcements",
  "backup",
  "admins",
];

const COURSE_LABELS: Record<Course, string> = {
  Scratch: "Scratch",
  Robotics: "Robotics",
  Web: "Web Development",
  Python: "Python",
  Grade10: "أولى بكالوريا",
  Grade11: "تانية بكالوريا",
};

/** A small colour cue per course, used by the student table chips. */
const COURSE_DOT_TONES: Record<Course, string> = {
  Scratch: "bg-amber-500",
  Robotics: "bg-sky-500",
  Web: "bg-violet-500",
  Python: "bg-emerald-500",
  Grade10: "bg-teal-500",
  Grade11: "bg-sky-500",
};

const STUDENT_STATUS_LABELS: Record<StudentStatus, string> = {
  active: "نشط",
  paused: "موقوف",
};

function formatDate(value: Date | string | null | undefined): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("ar-EG", {
    timeZone: "Africa/Cairo",
    dateStyle: "medium",
    timeStyle: "short",
    numberingSystem: "latn",
  }).format(date);
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: typeof Users;
  label: string;
  value: string | number;
  hint?: string;
  tone: "navy" | "graphite" | "mist" | "azure";
}) {
  return (
    <Card className="admin-kpi">
      <div className="admin-kpi-top">
        <span className={`admin-kpi-icon admin-tone-${tone}`}>
          <Icon />
        </span>
        {hint ? <span className="admin-kpi-hint">{hint}</span> : null}
      </div>
      <div className="admin-kpi-value admin-number">{value}</div>
      <div className="admin-kpi-label">{label}</div>
    </Card>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label className="mb-2 flex items-center justify-between gap-2 text-sm font-semibold">
        <span>{label}</span>
        {hint ? <span className="text-[11px] font-normal text-muted-foreground">{hint}</span> : null}
      </Label>
      {children}
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="admin-empty">
      {text}
    </div>
  );
}

export default function Admin() {
  useDocumentLocale("ar", "rtl");
  const { user, loading } = useAuth();
  const isAdmin = user?.role === "admin";
  const isOwner = user?.isOwner === true;
  const [, setLocation] = useLocation();
  const [searchParams] = useSearchParams();
  const requested = searchParams.get("tab");
  const tab: AdminTab =
    ADMIN_TABS.includes(requested as AdminTab) &&
    (requested !== "admins" || isOwner)
      ? (requested as AdminTab)
      : "overview";
  const setTab = (next: AdminTab) =>
    setLocation(next === "overview" ? "/admin" : `/admin?tab=${next}`);

  const [studentId, setStudentId] = useState<number | null>(null);
  const [studentSearch, setStudentSearch] = useState("");
  const [studentForm, setStudentForm] = useState<StudentForm>(() => ({ ...EMPTY_STUDENT_FORM }));
  const [archiveTarget, setArchiveTarget] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const stats = trpc.admin.stats.useQuery(undefined, {
    retry: false,
    enabled: isAdmin,
    refetchInterval: LIVE_REFETCH_INTERVAL,
  });
  const students = trpc.admin.students.useQuery(undefined, {
    retry: false,
    enabled: isAdmin,
    refetchInterval: LIVE_REFETCH_INTERVAL,
  });
  const archivedStudents = trpc.admin.archivedStudents.useQuery(undefined, {
    retry: false,
    enabled: isAdmin,
  });
  const groups = trpc.admin.groups.useQuery(undefined, {
    retry: false,
    enabled: isAdmin,
    refetchInterval: LIVE_REFETCH_INTERVAL,
  });
  const admins = trpc.admin.admins.useQuery(undefined, {
    retry: false,
    enabled: isOwner,
    refetchInterval: LIVE_REFETCH_INTERVAL,
  });
  const requests = trpc.admin.accessRequests.useQuery(undefined, {
    retry: false,
    enabled: isOwner,
    refetchInterval: LIVE_REFETCH_INTERVAL,
  });
  const utils = trpc.useUtils();
  const [adminEmail, setAdminEmail] = useState("");
  const invalidateAdminLists = () => {
    utils.admin.admins.invalidate();
    utils.admin.accessRequests.invalidate();
  };
  const addAdmin = trpc.admin.addAdmin.useMutation({
    onSuccess: () => {
      toast.success("تم منح صلاحية الإدارة");
      setAdminEmail("");
      invalidateAdminLists();
    },
    onError: e => toast.error(e.message),
  });
  const removeAdmin = trpc.admin.removeAdmin.useMutation({
    onSuccess: () => {
      toast.success("تم سحب صلاحية الإدارة");
      invalidateAdminLists();
    },
    onError: e => toast.error(e.message),
  });
  const approveAccess = trpc.admin.approveAccess.useMutation({
    onSuccess: () => {
      toast.success("تمت الموافقة على الوصول");
      invalidateAdminLists();
    },
    onError: e => toast.error(e.message),
  });
  const dismissAccess = trpc.admin.dismissAccess.useMutation({
    onSuccess: () => {
      toast.success("تم رفض الطلب");
      invalidateAdminLists();
    },
    onError: e => toast.error(e.message),
  });

  const resetStudent = () => {
    setStudentId(null);
    setStudentForm({ ...EMPTY_STUDENT_FORM, courses: ["Python"] });
  };
  const invalidateStudentViews = () => {
    utils.admin.students.invalidate();
    utils.admin.archivedStudents.invalidate();
    utils.admin.stats.invalidate();
    utils.admin.paymentReminders.invalidate();
  };
  const createStudent = trpc.admin.createStudent.useMutation({
    onSuccess: data => {
      toast.success(`تم إنشاء الطالب — كود الدخول: ${data.accessCode}`);
      resetStudent();
      invalidateStudentViews();
    },
    onError: e => toast.error(e.message),
  });
  const updateStudent = trpc.admin.updateStudent.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث بيانات الطالب");
      resetStudent();
      invalidateStudentViews();
    },
    onError: e => toast.error(e.message),
  });
  const deleteStudent = trpc.admin.deleteStudent.useMutation({
    onSuccess: (_result, variables) => {
      toast.success("تمت أرشفة الطالب ويمكن استرجاعه لاحقًا");
      setArchiveTarget(null);
      if (studentId === variables.id) resetStudent();
      invalidateStudentViews();
    },
    onError: e => toast.error(e.message),
  });
  const restoreStudent = trpc.admin.restoreStudent.useMutation({
    onSuccess: () => {
      toast.success("تم استرجاع الطالب");
      invalidateStudentViews();
    },
    onError: e => toast.error(e.message),
  });
  const toggleCourse = (course: Course) =>
    setStudentForm(current => ({
      ...current,
      courses: current.courses.includes(course)
        ? current.courses.filter(item => item !== course)
        : [...current.courses, course],
    }));
  const toggleStudentGroup = (groupId: number) =>
    setStudentForm(current => ({
      ...current,
      groupIds: current.groupIds.includes(groupId)
        ? current.groupIds.filter(item => item !== groupId)
        : [...current.groupIds, groupId],
    }));
  const startStudentEdit = (student: any) => {
    const memberGroups: { id: number }[] = Array.isArray(student.groups)
      ? student.groups
      : student.group
        ? [student.group]
        : [];
    setStudentId(student.id);
    setStudentForm({
      name: student.name,
      email: student.email || "",
      phone: student.phone || "",
      groupIds: Array.from(
        new Set(
          (memberGroups.length > 0
            ? memberGroups.map(group => group.id)
            : student.groupId
              ? [student.groupId]
              : []
          ).filter((id: unknown): id is number => typeof id === "number"),
        ),
      ),
      status: student.status,
      courses: student.courses?.length ? student.courses : ["Python"],
      nextPaymentDate: student.nextPaymentDate ?? "",
      nextPaymentAmount:
        student.nextPaymentAmountMinor != null
          ? formatMinorPlain(student.nextPaymentAmountMinor)
          : "",
      nextPaymentNote: student.nextPaymentNote ?? "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const filteredStudents = useMemo(() => {
    const term = studentSearch.trim().toLowerCase();
    const rows = students.data ?? [];
    if (!term) return rows;
    return rows.filter(
      (student: any) =>
        student.name?.toLowerCase().includes(term) ||
        student.phone?.includes(term) ||
        student.accessCode?.toLowerCase().includes(term) ||
        (student.groups ?? (student.group ? [student.group] : [])).some(
          (group: { name?: string }) => group.name?.toLowerCase().includes(term),
        ),
    );
  }, [students.data, studentSearch]);
  const amountState = studentForm.nextPaymentDate
    ? amountFromInput(studentForm.nextPaymentAmount)
    : { ok: true as const, minor: null as number | null, error: "" };
  const canSubmitStudent =
    studentForm.name.trim().length >= 2 &&
    validatePhone(studentForm.phone).ok &&
    studentForm.courses.length > 0 &&
    amountState.ok &&
    !createStudent.isPending &&
    !updateStudent.isPending;
  const studentPayload = () => ({
    name: studentForm.name,
    email: studentForm.email,
    phone: studentForm.phone,
    // `groupIds` is the multi-group contract; `groupId` mirrors the first choice
    // for any older client still expecting the legacy single field.
    groupId: studentForm.groupIds[0] ?? null,
    groupIds: studentForm.groupIds,
    status: studentForm.status,
    courses: studentForm.courses,
    nextPaymentDate: studentForm.nextPaymentDate || null,
    nextPaymentAmountMinor:
      studentForm.nextPaymentDate && amountState.ok ? amountState.minor : null,
    nextPaymentNote: studentForm.nextPaymentDate
      ? studentForm.nextPaymentNote.trim() || null
      : null,
  });
  const onStudentReminderDateChange = (value: string) =>
    setStudentForm(current => ({
      ...current,
      nextPaymentDate: value,
      ...(value
        ? {}
        : { nextPaymentAmount: "", nextPaymentNote: "" }),
    }));

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <p className="text-sm text-muted-foreground">جارٍ تحميل مساحة العمل…</p>
      </div>
    );
  }
  if (!isAdmin) return <AdminGate />;

  return (
    <DashboardLayout activeTab={tab}>
      {tab === "overview" && (
        <div className="space-y-5">
          <section className="admin-hero">
            <div className="relative">
              <span className="admin-hero-kicker">
                <Sparkles className="h-3.5 w-3.5" />
                Academy OS · مساحة العمل
              </span>
              <h2>أهلاً بك، {user?.name || "مدير الأكاديمية"}</h2>
              <p>
                نظرة سريعة على الطلاب والعملاء والمهام اليومية. كل ما تحتاجه
                لإدارة الأكاديمية من مكان واحد.
              </p>
              <div className="admin-hero-actions">
                <Button className="gap-2" onClick={() => setTab("students")}>
                  <Plus className="h-4 w-4" />
                  إضافة طالب
                </Button>
                <Button
                  variant="outline"
                  className="gap-2"
                  onClick={() => setTab("leads")}
                >
                  <ClipboardList className="h-4 w-4" />
                  متابعة العملاء
                </Button>
              </div>
            </div>
            <div className="admin-hero-aside">
              <div className="admin-hero-stat">
                <span>عملاء جدد</span>
                <b className="admin-number">{stats.data ? stats.data.newLeads : "—"}</b>
              </div>
              <div className="admin-hero-stat">
                <span>مجموعات نشطة</span>
                <b className="admin-number">{stats.data ? stats.data.groups : "—"}</b>
              </div>
              <div className="admin-hero-stat">
                <span>طلاب نشطون</span>
                <b className="admin-number">{stats.data ? stats.data.active : "—"}</b>
              </div>
            </div>
          </section>

          <PaymentRemindersPanel />

          {stats.data && stats.data.registrationPending > 0 ? (
            <button
              type="button"
              onClick={() => setTab("leads")}
              className="admin-attention"
            >
              <span>
                {stats.data.newLeads} عميل جديد بانتظار المتابعة
                {stats.data.overdueLeads > 0
                  ? ` — ${stats.data.overdueLeads} متأخر في الاتصال`
                  : ""}
              </span>
              <span className="admin-attention-pill">مراجعة</span>
            </button>
          ) : null}

          <div className="admin-kpi-grid">
            <StatCard
              icon={Users}
              label="إجمالي الطلاب"
              value={stats.data?.students ?? "—"}
              hint="كل الطلاب المسجلين"
              tone="navy"
            />
            <StatCard
              icon={CalendarDays}
              label="المجموعات النشطة"
              value={stats.data?.groups ?? "—"}
              hint="مجموعات الجدول"
              tone="graphite"
            />
            <StatCard
              icon={BarChart3}
              label="الطلاب النشطون"
              value={stats.data?.active ?? "—"}
              hint="حسابات مفتوحة"
              tone="mist"
            />
            <StatCard
              icon={ClipboardList}
              label="عملاء جدد"
              value={stats.data?.newLeads ?? "—"}
              hint="بانتظار المتابعة"
              tone="azure"
            />
          </div>

          <div className="grid gap-5">
            <Card className="admin-panel">
              <CardHeader className="admin-panel-head">
                <div>
                  <span className="admin-kicker">Shortcuts</span>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Sparkles className="h-5 w-5 text-primary" />
                    إجراءات سريعة
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="admin-quick-grid">
                {[
                  { label: "إضافة طالب جديد", tab: "students" as const, icon: UserPlus },
                  { label: "فتح جدول الحصص", tab: "schedule" as const, icon: CalendarClock },
                  { label: "نشر إنجاز", tab: "achievements" as const, icon: Trophy },
                  { label: "إعلان للموقع", tab: "announcements" as const, icon: Megaphone },
                  { label: "نسخة Google Sheet", tab: "backup" as const, icon: FileSpreadsheet },
                ].map(action => (
                  <button
                    key={action.tab + action.label}
                    type="button"
                    onClick={() => setTab(action.tab)}
                    className="admin-quick-item"
                  >
                    <span className="admin-quick-icon">
                      <action.icon />
                    </span>
                    <span>{action.label}</span>
                    <span className="admin-quick-arrow">←</span>
                  </button>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {tab === "students" && (
        <div className="grid gap-6 xl:grid-cols-[370px_1fr]">
          <Card className="admin-card h-fit">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                {studentId ? "تعديل بيانات طالب" : "إضافة طالب جديد"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Field label="الاسم الكامل">
                  <Input
                    value={studentForm.name}
                    onChange={e => setStudentForm({ ...studentForm, name: e.target.value })}
                    placeholder="مثال: لينا أحمد"
                  />
                </Field>
                <Field label="البريد الإلكتروني" hint="اختياري">
                  <Input
                    type="email"
                    value={studentForm.email}
                    onChange={e => setStudentForm({ ...studentForm, email: e.target.value })}
                    placeholder="parent@example.com"
                    dir="ltr"
                  />
                </Field>
                <Field label="رقم الهاتف" hint="أرقام فقط">
                  <Input
                    required
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    autoComplete="tel"
                    value={studentForm.phone}
                    onChange={e =>
                      setStudentForm({
                        ...studentForm,
                        phone: digitsOnly(e.target.value),
                      })
                    }
                    placeholder="01012345678"
                    dir="ltr"
                    aria-invalid={
                      studentForm.phone.length > 0 &&
                      !validatePhone(studentForm.phone).ok
                    }
                  />
                  {studentForm.phone.length > 0 &&
                  !validatePhone(studentForm.phone).ok ? (
                    <p className="mt-1.5 text-xs text-destructive">
                      {PHONE_VALIDATION_MESSAGE}
                    </p>
                  ) : (
                    <p className="mt-1.5 text-[11px] text-muted-foreground">
                      يقبل الأرقام فقط — مثال: 01012345678
                    </p>
                  )}
                </Field>
                <div>
                  <Label className="mb-1 block text-sm font-semibold">
                    المجموعات{" "}
                    <span className="text-[11px] font-normal text-muted-foreground">
                      (يمكن اختيار أكثر من مجموعة)
                    </span>
                  </Label>
                  {groups.data?.length ? (
                    <div className="grid max-h-44 grid-cols-1 gap-2 overflow-y-auto rounded-xl border border-border/70 bg-background/40 p-2 sm:grid-cols-2">
                      {groups.data.map(group => {
                        const checked = studentForm.groupIds.includes(group.id);
                        return (
                          <label
                            key={group.id}
                            className={`flex cursor-pointer items-center gap-2 rounded-xl border p-2.5 text-sm transition ${
                              checked
                                ? "border-primary/50 bg-primary/10"
                                : "border-border/60 hover:border-primary/30"
                            }`}
                          >
                            <Checkbox
                              checked={checked}
                              onCheckedChange={() => toggleStudentGroup(group.id)}
                              aria-label={`عضوية ${group.name}`}
                            />
                            <span className="min-w-0 truncate">{group.name}</span>
                          </label>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="rounded-xl border border-dashed border-border px-3 py-2.5 text-xs text-muted-foreground">
                      لا توجد مجموعات بعد — أنشئ مجموعة من جدول الحصص أولًا.
                    </p>
                  )}
                  {studentForm.groupIds.length > 0 ? (
                    <p className="mt-1.5 text-[11px] text-muted-foreground">
                      الطالب عضو في {studentForm.groupIds.length}{" "}
                      {studentForm.groupIds.length === 1 ? "مجموعة" : "مجموعات"} حالياً.
                    </p>
                  ) : (
                    <p className="mt-1.5 text-[11px] text-muted-foreground">
                      بدون مجموعة — يمكن تركه فارغاً أو اختيار مجموعة أو أكثر.
                    </p>
                  )}
                </div>
                {studentId ? (
                  <Field label="حالة الطالب">
                    <Select
                      value={studentForm.status}
                      onValueChange={value =>
                        setStudentForm({
                          ...studentForm,
                          status: value as StudentStatus,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">نشط</SelectItem>
                        <SelectItem value="paused">موقوف</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                ) : null}
                <div>
                  <Label className="mb-3 block text-sm font-semibold">الكورسات</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {COURSES.map(course => (
                      <label
                        key={course}
                        className="flex cursor-pointer items-center gap-2 rounded-xl border border-border/70 bg-background/50 p-3 text-sm transition hover:border-primary/30"
                      >
                        <Checkbox
                          checked={studentForm.courses.includes(course)}
                          onCheckedChange={() => toggleCourse(course)}
                        />
                        {COURSE_LABELS[course]}
                      </label>
                    ))}
                  </div>
                </div>
                <div className="space-y-3 rounded-2xl border border-border/70 bg-background/40 p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">تذكير الدفع القادم</p>
                      <p className="mt-0.5 text-[11px] leading-5 text-muted-foreground">
                        اختياري — يظهر في «تذكيرات المصاريف» عند الاستحقاق خلال 3 أيام أو اليوم أو التأخر.
                      </p>
                    </div>
                    {studentForm.nextPaymentDate ||
                    studentForm.nextPaymentAmount ||
                    studentForm.nextPaymentNote ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="shrink-0 px-2 text-xs"
                        onClick={() =>
                          setStudentForm(current => ({
                            ...current,
                            nextPaymentDate: "",
                            nextPaymentAmount: "",
                            nextPaymentNote: "",
                          }))
                        }
                      >
                        مسح التذكير
                      </Button>
                    ) : null}
                  </div>
                  <Field label="تاريخ الدفع القادم" hint="اختياري">
                    <Input
                      type="date"
                      value={studentForm.nextPaymentDate}
                      onChange={e =>
                        onStudentReminderDateChange(e.target.value)
                      }
                      aria-label="تاريخ الدفع القادم"
                    />
                  </Field>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="المبلغ" hint="اختياري">
                      <Input
                        value={studentForm.nextPaymentAmount}
                        onChange={e =>
                          setStudentForm({
                            ...studentForm,
                            nextPaymentAmount: e.target.value,
                          })
                        }
                        placeholder="مثال: 500"
                        inputMode="decimal"
                        dir="ltr"
                        disabled={!studentForm.nextPaymentDate}
                        aria-invalid={
                          studentForm.nextPaymentDate.length > 0 && !amountState.ok
                        }
                      />
                    </Field>
                    <Field label="العملة">
                      <div className="flex h-10 items-center rounded-xl border border-border/70 bg-muted/30 px-3 text-sm text-muted-foreground">
                        جنيه مصري (EGP)
                      </div>
                    </Field>
                  </div>
                  {studentForm.nextPaymentDate && !amountState.ok ? (
                    <p className="text-xs text-destructive" role="alert">
                      {amountState.error}
                    </p>
                  ) : null}
                  <Field label="ملاحظة" hint="اختيارية">
                    <Input
                      value={studentForm.nextPaymentNote}
                      onChange={e =>
                        setStudentForm({
                          ...studentForm,
                          nextPaymentNote: e.target.value,
                        })
                      }
                      maxLength={500}
                      disabled={!studentForm.nextPaymentDate}
                      placeholder="مثال: اشتراك شهر ديسمبر"
                    />
                  </Field>
                </div>
                <Button
                  className="h-11 w-full rounded-xl"
                  disabled={!canSubmitStudent}
                  onClick={() => {
                    const payload = studentPayload();
                    if (studentId) {
                      updateStudent.mutate({ id: studentId, ...payload });
                    } else {
                      createStudent.mutate(payload);
                    }
                  }}
                >
                  {createStudent.isPending || updateStudent.isPending
                    ? "جارٍ الحفظ…"
                    : studentId
                      ? "حفظ التعديلات"
                      : "إنشاء الطالب"}
                </Button>
                {studentId ? (
                  <Button variant="ghost" className="w-full" onClick={resetStudent}>
                    إلغاء التعديل
                  </Button>
                ) : null}
                <p className="text-[11px] leading-6 text-muted-foreground">
                  يتم إنشاء كود الدخول تلقائياً ولا يُكتب يدوياً.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="admin-card min-w-0">
            <CardHeader className="gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <CardTitle className="text-base">
                  الطلاب{" "}
                  <span className="text-muted-foreground">
                    ({students.data ? students.data.length : "—"})
                  </span>
                </CardTitle>
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto h-4 w-4 text-muted-foreground" />
                  <Input
                    value={studentSearch}
                    onChange={e => setStudentSearch(e.target.value)}
                    placeholder="بحث بالاسم أو الهاتف أو الكود"
                    className="ps-9"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {students.isError ? (
                <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive">
                  تعذر تحميل الطلاب. تحقق من الاتصال ثم أعد المحاولة.
                  <Button
                    size="sm"
                    variant="outline"
                    className="ms-3 rounded-lg"
                    onClick={() => students.refetch()}
                  >
                    إعادة المحاولة
                  </Button>
                </div>
              ) : students.isLoading ? (
                <div className="space-y-2">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <div key={index} className="h-14 animate-pulse rounded-xl bg-muted/50" />
                  ))}
                </div>
              ) : !filteredStudents.length ? (
                <Empty text="لا يوجد طلاب مطابقون. أضف أول طالب من النموذج." />
              ) : (
                <div className="admin-table-wrap">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>الطلاب</TableHead>
                        <TableHead>المجموعات</TableHead>
                        <TableHead>الكورسات</TableHead>
                        <TableHead>الحالة</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredStudents.map((student: any) => (
                        <TableRow key={student.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                                {student.name?.charAt(0) || "ط"}
                              </span>
                              <div className="min-w-0">
                                <div className="truncate font-semibold">{student.name}</div>
                                <div className="mt-0.5 text-[11px] text-muted-foreground" dir="ltr">
                                  {student.phone || "—"}
                                </div>
                                <div className="mt-2 flex items-center gap-1.5">
                                  <code
                                    className="select-all rounded-lg border border-primary/25 bg-primary/10 px-2 py-1 text-xs font-bold tracking-wider text-primary"
                                    dir="ltr"
                                  >
                                    {student.accessCode}
                                  </code>
                                  <button
                                    type="button"
                                    className="rounded-md p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                                    aria-label="نسخ كود الدخول"
                                    onClick={() => {
                                      navigator.clipboard.writeText(student.accessCode);
                                      toast.success("تم نسخ كود الدخول");
                                    }}
                                  >
                                    <Copy className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                                <div className="mt-1.5 flex items-center gap-1">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-7 rounded-lg px-2.5 text-xs"
                                    onClick={() => startStudentEdit(student)}
                                  >
                                    تعديل
                                  </Button>
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    className="h-7 w-7 text-destructive"
                                    aria-label={`أرشفة ${student.name}`}
                                    onClick={() =>
                                      setArchiveTarget({
                                        id: student.id,
                                        name: student.name,
                                      })
                                    }
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="whitespace-normal">
                            {(() => {
                              const studentGroups: { id: number; name: string }[] =
                                Array.isArray(student.groups) && student.groups.length
                                  ? student.groups
                                  : student.group
                                    ? [student.group]
                                    : [];
                              return studentGroups.length ? (
                                <div className="flex flex-wrap gap-1.5">
                                  {studentGroups.map(group => (
                                    <span
                                      key={group.id}
                                      className="inline-flex max-w-full items-center rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold leading-5 text-primary"
                                    >
                                      <span className="truncate">{group.name}</span>
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-xs text-muted-foreground">بدون مجموعة</span>
                              );
                            })()}
                          </TableCell>
                          <TableCell className="whitespace-normal">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {student.courses?.length ? (
                                student.courses.map((course: Course) => (
                                  <span
                                    key={course}
                                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border/70 bg-muted/50 px-2 py-0.5 text-[10px] font-medium leading-5 text-foreground sm:px-2.5 sm:text-[11px]"
                                  >
                                    <span
                                      aria-hidden="true"
                                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${COURSE_DOT_TONES[course] ?? "bg-muted-foreground"}`}
                                    />
                                    <span dir="ltr">{COURSE_LABELS[course] ?? course}</span>
                                  </span>
                                ))
                              ) : (
                                <span className="text-xs text-muted-foreground">—</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              className={
                                student.status === "active"
                                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                                  : "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-200"
                              }
                            >
                              {STUDENT_STATUS_LABELS[student.status as StudentStatus] ?? student.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
              {(archivedStudents.data ?? []).length > 0 ? (
                <div className="mt-6 rounded-2xl border border-border/70 p-4">
                  <h3 className="mb-3 text-sm font-bold text-muted-foreground">
                    الطلاب المؤرشفون ({archivedStudents.data?.length})
                  </h3>
                  <div className="space-y-2">
                    {(archivedStudents.data ?? []).map((student: any) => (
                      <div
                        key={student.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/60 bg-muted/20 px-3 py-2 text-sm"
                      >
                        <div>
                          <span className="font-semibold">{student.name}</span>
                          <span className="ms-2 text-xs text-muted-foreground" dir="ltr">
                            {student.phone || "—"}
                          </span>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={restoreStudent.isPending}
                          onClick={() => restoreStudent.mutate({ id: student.id })}
                        >
                          استرجاع
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "instructors" && <InstructorsManager />}
      {tab === "schedule" && <ScheduleCalendar />}
      {tab === "courses" && <CoursesManager />}
      {tab === "leads" && <LeadsManager />}
      {tab === "analytics" && <AdminAnalytics />}
      {tab === "achievements" && <AchievementsManager />}
      {tab === "announcements" && <AnnouncementManager />}
      {tab === "backup" && <BackupManager />}

      {tab === "admins" && isOwner && (
        <div className="space-y-6">
          <Card className="admin-card border-amber-500/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-5 w-5 text-amber-500" />
                طلبات الوصول
                {requests.data?.length ? (
                  <Badge variant="secondary">{requests.data.length}</Badge>
                ) : null}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {requests.data?.length ? (
                <div className="space-y-3">
                  {requests.data.map(request => (
                    <div
                      key={request.id}
                      className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-background/50 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-semibold" dir="ltr">{request.email}</div>
                        {request.name ? (
                          <div className="mt-0.5 text-sm text-muted-foreground">{request.name}</div>
                        ) : null}
                        <div className="mt-1 text-[11px] text-muted-foreground">
                          طلب في {formatDate(request.createdAt)}
                        </div>
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <Button
                          className="rounded-xl"
                          disabled={approveAccess.isPending}
                          onClick={() => approveAccess.mutate({ email: request.email })}
                        >
                          موافقة
                        </Button>
                        <Button
                          variant="outline"
                          className="rounded-xl"
                          disabled={dismissAccess.isPending}
                          onClick={() => dismissAccess.mutate({ email: request.email })}
                        >
                          رفض
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <Empty text="لا توجد طلبات وصول جديدة حالياً." />
              )}
            </CardContent>
          </Card>

          <div className="grid gap-6 xl:grid-cols-[370px_1fr]">
            <Card className="admin-card">
              <CardHeader>
                <CardTitle className="text-base">إضافة مشرف مباشرة</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Field label="البريد الإلكتروني">
                  <Input
                    type="email"
                    value={adminEmail}
                    onChange={e => setAdminEmail(e.target.value)}
                    placeholder="teacher@example.com"
                    dir="ltr"
                  />
                </Field>
                <Button
                  className="h-11 w-full rounded-xl"
                  disabled={!adminEmail.trim() || addAdmin.isPending}
                  onClick={() => addAdmin.mutate({ email: adminEmail.trim() })}
                >
                  {addAdmin.isPending ? "جارٍ المنح…" : "منح صلاحية الإدارة"}
                </Button>
              </CardContent>
            </Card>
            <Card className="admin-card">
              <CardHeader>
                <CardTitle className="text-base">من يستطيع فتح لوحة الإدارة</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {admins.data?.length ? (
                    admins.data.map(entry => (
                      <div
                        key={entry.id}
                        className="flex items-center justify-between gap-4 rounded-xl border border-border/70 bg-background/50 p-3.5"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate font-semibold" dir="ltr">{entry.email}</span>
                            {entry.email.toLowerCase() === (user?.email ?? "").toLowerCase() ? (
                              <Badge variant="outline" className="text-[10px]">أنت</Badge>
                            ) : null}
                          </div>
                          <div className="mt-1 text-[11px] text-muted-foreground">
                            {entry.locked
                              ? entry.isOwner
                                ? "حساب المالك المثبّت — يملك صلاحية الوصول دائماً"
                                : "صلاحية مثبّتة في إعدادات الخادم"
                              : entry.invitedBy
                                ? `دعوة من ${entry.invitedBy}`
                                : "مدعو"}
                            {entry.createdAt ? ` · ${formatDate(entry.createdAt)}` : ""}
                          </div>
                        </div>
                        {entry.locked ? (
                          <Badge variant="secondary">
                            {entry.isOwner ? (entry.email.toLowerCase() === (user?.email ?? "").toLowerCase() ? "المالك (أنت)" : "المالك") : "مثبّت"}
                          </Badge>
                        ) : (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive"
                            disabled={removeAdmin.isPending}
                            aria-label={`سحب صلاحية ${entry.email}`}
                            onClick={() => {
                              if (window.confirm(`سحب صلاحية الإدارة من ${entry.email}؟`)) {
                                removeAdmin.mutate({ email: entry.email });
                              }
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))
                  ) : (
                    <Empty text="لا أحد يملك صلاحية الوصول بعد." />
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      <Dialog
        open={Boolean(archiveTarget)}
        onOpenChange={open => {
          if (!open && !deleteStudent.isPending) setArchiveTarget(null);
        }}
      >
        <DialogContent dir="rtl" className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>أرشفة الطالب؟</DialogTitle>
            <DialogDescription>
              سيتم نقل <b>{archiveTarget?.name ?? "الطالب"}</b> إلى الطلاب
              المؤرشفين وإخفاؤه من قائمة الطلاب النشطين ومن تذكيرات المصاريف.
              يمكنك استرجاعه في أي وقت من قسم «الطلاب المؤرشفون».
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm leading-7 text-muted-foreground">
            البيانات والسجل الدراسي يبقيان محفوظين، ولا يتم حذف الطالب نهائيًا.
          </p>
          <DialogFooter className="gap-2 sm:justify-start">
            <Button
              type="button"
              variant="destructive"
              disabled={deleteStudent.isPending}
              onClick={() => {
                if (archiveTarget) deleteStudent.mutate({ id: archiveTarget.id });
              }}
            >
              {deleteStudent.isPending ? "جارٍ الأرشفة…" : "تأكيد الأرشفة"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={deleteStudent.isPending}
              onClick={() => setArchiveTarget(null)}
            >
              إلغاء
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
