import { useState } from "react";
import {
  BellRing,
  CalendarClock,
  CheckCircle2,
  RefreshCw,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { trpc, LIVE_REFETCH_INTERVAL } from "@/lib/trpc";
import { formatMinorAmount } from "@shared/money";
import { paymentReminderTimingLabel, type PaymentReminderAlert } from "@shared/paymentReminders";
import { formatDateKeyArabic } from "@shared/time";

const BUCKET_STYLES = {
  overdue: {
    title: "متأخر",
    description: "الأقدم أولاً",
    badge:
      "border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  },
  today: {
    title: "اليوم",
    description: "مستحق اليوم",
    badge:
      "border-amber-500/35 bg-amber-500/10 text-amber-800 dark:text-amber-200",
  },
  soon: {
    title: "خلال 3 أيام",
    description: "مواعيد قريبة",
    badge:
      "border-sky-500/35 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
} as const;

function moneyLabel(minor: number): string {
  return formatMinorAmount(minor, {
    locale: "ar-EG-u-nu-latn",
    withCurrency: true,
  });
}

function ReminderRow({
  alert,
  onPaid,
}: {
  alert: PaymentReminderAlert;
  onPaid: (alert: PaymentReminderAlert) => void;
}) {
  const style = BUCKET_STYLES[alert.bucket];
  return (
    <div
      dir="rtl"
      className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-background/45 p-3.5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">{alert.studentName}</span>
          <Badge className={style.badge}>{alert.label}</Badge>
          <span className="text-[11px] text-muted-foreground">
            {paymentReminderTimingLabel(alert)}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span>{alert.groupName ?? "بدون مجموعة"}</span>
          {alert.courses.length > 0 ? (
            <span dir="ltr">{alert.courses.join(" · ")}</span>
          ) : null}
          <span className="inline-flex items-center gap-1">
            <CalendarClock className="h-3.5 w-3.5" />
            {formatDateKeyArabic(alert.dueDate)}
          </span>
          {alert.amountMinor != null ? (
            <span className="inline-flex items-center gap-1 font-semibold text-foreground">
              <Wallet className="h-3.5 w-3.5 text-primary" />
              {moneyLabel(alert.amountMinor)}
            </span>
          ) : null}
        </div>
        {alert.note ? (
          <p className="whitespace-pre-wrap break-words text-xs leading-6 text-muted-foreground">
            ملاحظة: {alert.note}
          </p>
        ) : null}
      </div>
      <Button
        type="button"
        size="sm"
        className="shrink-0 gap-1.5 rounded-xl"
        onClick={() => onPaid(alert)}
      >
        <CheckCircle2 className="h-3.5 w-3.5" />
        تم الدفع
      </Button>
    </div>
  );
}

export default function PaymentRemindersPanel() {
  const utils = trpc.useUtils();
  const query = trpc.admin.paymentReminders.useQuery(undefined, {
    retry: false,
    refetchInterval: LIVE_REFETCH_INTERVAL,
  });
  const [paying, setPaying] = useState<PaymentReminderAlert | null>(null);
  const [nextDate, setNextDate] = useState("");

  const resolve = trpc.admin.resolvePaymentReminder.useMutation({
    onSuccess: async result => {
      toast.success(
        result.cancelled
          ? "تم إلغاء تذكير الدفع"
          : "تم تحديث موعد الدفع القادم",
      );
      setPaying(null);
      setNextDate("");
      await Promise.all([
        utils.admin.paymentReminders.invalidate(),
        utils.admin.students.invalidate(),
        utils.admin.stats.invalidate(),
      ]);
    },
    onError: error => toast.error(error.message),
  });

  const openPaidDialog = (alert: PaymentReminderAlert) => {
    setPaying(alert);
    setNextDate("");
  };

  const data = query.data;
  const empty =
    !query.isLoading &&
    !query.isError &&
    data != null &&
    data.overdue.length === 0 &&
    data.dueToday.length === 0 &&
    data.soon.length === 0;
  const sections = [
    { key: "overdue" as const, items: data?.overdue ?? [] },
    { key: "today" as const, items: data?.dueToday ?? [] },
    { key: "soon" as const, items: data?.soon ?? [] },
  ];

  return (
    <>
      <Card className="admin-card">
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="admin-kicker">Payment reminders</span>
              <CardTitle className="mt-1 flex items-center gap-2 text-lg">
                <BellRing className="h-5 w-5 text-primary" />
                تذكيرات المصاريف
              </CardTitle>
              <p className="mt-1 max-w-2xl text-xs leading-6 text-muted-foreground">
                تظهر هنا مواعيد الدفع للطلاب النشطين وغير المؤرشفين خلال 3 أيام
                أو المستحقة اليوم أو المتأخرة. لا تُرسل أي رسائل واتساب أو بريد
                تلقائيًا، ولا يُسجَّل أي مبلغ مالي هنا.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-2 rounded-xl"
              onClick={() => query.refetch()}
              disabled={query.isFetching}
            >
              <RefreshCw
                className={query.isFetching ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"}
              />
              تحديث
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {query.isLoading ? (
            <div className="grid gap-3 lg:grid-cols-3">
              {[0, 1, 2].map(item => (
                <div
                  key={item}
                  className="h-28 animate-pulse rounded-2xl bg-muted/50"
                />
              ))}
            </div>
          ) : query.isError ? (
            <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
              تعذّر تحميل تذكيرات المصاريف. {query.error.message}
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="ms-3 rounded-lg"
                onClick={() => query.refetch()}
              >
                إعادة المحاولة
              </Button>
            </div>
          ) : empty ? (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center">
              <BellRing className="mx-auto h-7 w-7 text-muted-foreground" />
              <p className="mt-3 font-semibold">لا توجد تذكيرات مستحقة حالياً</p>
              <p className="mt-1 text-xs leading-6 text-muted-foreground">
                ستظهر هنا تلقائياً تذكيرات الدفع التي تستحق خلال 3 أيام أو اليوم
                أو المتأخرة، بمجرد إضافة تاريخ الدفع القادم من ملف الطالب.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 xl:grid-cols-3">
              {sections.map(section => {
                const style = BUCKET_STYLES[section.key];
                return (
                  <section
                    key={section.key}
                    aria-label={`تذكيرات ${style.title}`}
                    className="space-y-2.5 rounded-2xl border border-border/60 bg-muted/15 p-3"
                  >
                    <div className="flex items-center justify-between gap-2 px-1">
                      <div>
                        <h3 className="text-sm font-bold">{style.title}</h3>
                        <p className="text-[11px] text-muted-foreground">
                          {style.description}
                        </p>
                      </div>
                      <Badge variant="secondary">{section.items.length}</Badge>
                    </div>
                    {section.items.length === 0 ? (
                      <p className="rounded-xl border border-dashed border-border/70 px-3 py-5 text-center text-[11px] text-muted-foreground">
                        لا توجد تذكيرات في هذا القسم.
                      </p>
                    ) : (
                      section.items.map(alert => (
                        <ReminderRow
                          key={alert.studentId}
                          alert={alert}
                          onPaid={openPaidDialog}
                        />
                      ))
                    )}
                  </section>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(paying)}
        onOpenChange={open => {
          if (!open && !resolve.isPending) {
            setPaying(null);
            setNextDate("");
          }
        }}
      >
        <DialogContent dir="rtl" className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              تأكيد الدفع — {paying?.studentName ?? ""}
            </DialogTitle>
            <DialogDescription>
              حدّد موعد الدفع القادم لتحديث التذكير، أو ألغِ التذكير بالكامل.
              هذه مجرد إزالة أو نقل للتنبيه — لا يتم تسجيل أي عملية مالية.
            </DialogDescription>
          </DialogHeader>
          {paying ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-border/70 bg-muted/20 p-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold">{paying.studentName}</span>
                  <Badge className={BUCKET_STYLES[paying.bucket].badge}>
                    {paying.label}
                  </Badge>
                </div>
                <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
                  الموعد الحالي: {formatDateKeyArabic(paying.dueDate)}
                  {paying.amountMinor != null
                    ? ` · ${moneyLabel(paying.amountMinor)}`
                    : ""}
                </p>
                {paying.note ? (
                  <p className="mt-1 text-xs leading-6 text-muted-foreground">
                    الملاحظة: {paying.note}
                  </p>
                ) : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="paid-next-date">موعد الدفع القادم</Label>
                <Input
                  id="paid-next-date"
                  type="date"
                  value={nextDate}
                  onChange={event => setNextDate(event.target.value)}
                />
                <p className="text-[11px] leading-5 text-muted-foreground">
                  سيُحفظ التاريخ الجديد مع الاحتفاظ بالمبلغ والملاحظة الحاليين.
                  إذا كان الموعد أبعد من 3 أيام سيختفي التنبيه حتى يقترب.
                </p>
              </div>
            </div>
          ) : null}
          <DialogFooter className="gap-2 sm:justify-start">
            <Button
              type="button"
              disabled={!nextDate || resolve.isPending}
              onClick={() =>
                paying &&
                resolve.mutate({
                  studentId: paying.studentId,
                  nextPaymentDate: nextDate,
                })
              }
            >
              {resolve.isPending ? "جارٍ الحفظ…" : "حفظ موعد الدفع القادم"}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="text-destructive"
              disabled={resolve.isPending}
              onClick={() =>
                paying &&
                resolve.mutate({
                  studentId: paying.studentId,
                  nextPaymentDate: null,
                })
              }
            >
              إلغاء التذكير
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={resolve.isPending}
              onClick={() => {
                setPaying(null);
                setNextDate("");
              }}
            >
              تراجع
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
