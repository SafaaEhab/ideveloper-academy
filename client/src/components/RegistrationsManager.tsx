import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { trpc, LIVE_REFETCH_INTERVAL } from "@/lib/trpc";

const STATUS_LABEL: Record<string, string> = {
  pending: "بانتظار المتابعة",
  contacted: "تم التواصل",
  approved: "تم القبول",
  rejected: "مرفوض",
};

/**
 * Public registration requests plus the course waiting list. Both are written
 * by the public site, so this is the only screen where they can be reviewed,
 * approved into a student account, or marked as handled.
 */
export default function RegistrationsManager() {
  const utils = trpc.useUtils();
  const [statusFilter, setStatusFilter] = useState("pending");
  const requests = trpc.admin.registrationRequests.useQuery(
    { status: statusFilter === "all" ? undefined : (statusFilter as "pending" | "contacted" | "approved" | "rejected") },
    { retry: false, refetchInterval: LIVE_REFETCH_INTERVAL },
  );
  const waiting = trpc.admin.waitingList.useQuery(undefined, {
    retry: false,
    refetchInterval: LIVE_REFETCH_INTERVAL,
  });
  const updateStatus = trpc.admin.updateRegistrationStatus.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث الطلب");
      utils.admin.registrationRequests.invalidate();
      utils.admin.stats.invalidate();
    },
    onError: error => toast.error(error.message),
  });
  const approve = trpc.admin.approveRegistration.useMutation({
    onSuccess: data => {
      toast.success(`تم إنشاء الطالب — كود الدخول: ${data.accessCode}`);
      utils.admin.registrationRequests.invalidate();
      utils.admin.students.invalidate();
      utils.admin.stats.invalidate();
    },
    onError: error => toast.error(error.message),
  });
  const updateWaiting = trpc.admin.updateWaitingListStatus.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث طلب قائمة الانتظار");
      utils.admin.waitingList.invalidate();
    },
    onError: error => toast.error(error.message),
  });

  const rows = requests.data ?? [];
  const waitingRows = waiting.data ?? [];

  return (
    <div className="space-y-5">
      <Card className="rounded-3xl">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>طلبات التسجيل</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              كل تسجيل عام يُحفظ هنا، سواء أرسل ولي الأمر واتساب أم لا.
            </p>
          </div>
          <div className="w-44">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-10 rounded-xl" aria-label="تصفية حالة الطلب">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">بانتظار المتابعة</SelectItem>
                <SelectItem value="contacted">تم التواصل</SelectItem>
                <SelectItem value="approved">تم القبول</SelectItem>
                <SelectItem value="rejected">مرفوض</SelectItem>
                <SelectItem value="all">الكل</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {requests.isLoading ? (
            <p className="text-sm text-muted-foreground">جارٍ تحميل الطلبات…</p>
          ) : requests.isError ? (
            <p className="text-sm text-destructive">تعذر تحميل طلبات التسجيل.</p>
          ) : rows.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
              لا توجد طلبات في هذا العرض.
            </div>
          ) : (
            <div className="space-y-3">
              {rows.map(request => (
                <div key={request.id} className="rounded-2xl border border-border/70 p-4">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">{request.fullName}</span>
                        <Badge variant={request.status === "pending" ? "default" : "secondary"}>
                          {STATUS_LABEL[request.status] ?? request.status}
                        </Badge>
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                          {request.course}
                        </span>
                      </div>
                      <div className="mt-2 grid gap-1 text-sm text-muted-foreground sm:grid-cols-2">
                        <span dir="ltr">هاتف الطالب: {request.phone}</span>
                        <span dir="ltr">ولي الأمر: {request.parentPhone}</span>
                        <span dir="ltr">البريد: {request.parentEmail}</span>
                        <span>السن: {request.age}</span>
                        <span>المدرسة: {request.school}</span>
                        <span>تاريخ التسليم: {new Date(request.createdAt).toLocaleString("ar-EG")}</span>
                      </div>
                      <p className="mt-2 text-sm text-muted-foreground">{request.address}</p>
                      {request.notes ? (
                        <p className="mt-2 rounded-xl bg-muted/40 px-3 py-2 text-sm">{request.notes}</p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      {request.status === "pending" ? (
                        <>
                          <Button
                            size="sm"
                            className="rounded-xl"
                            disabled={approve.isPending}
                            onClick={() => approve.mutate({ id: request.id })}
                          >
                            قبول وإنشاء طالب
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="rounded-xl"
                            disabled={updateStatus.isPending}
                            onClick={() => updateStatus.mutate({ id: request.id, status: "contacted" })}
                          >
                            تم التواصل
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="rounded-xl text-destructive"
                            disabled={updateStatus.isPending}
                            onClick={() => updateStatus.mutate({ id: request.id, status: "rejected" })}
                          >
                            رفض
                          </Button>
                        </>
                      ) : request.status === "approved" && request.studentId ? (
                        <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          الطالب #{request.studentId}
                        </span>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-xl"
                          disabled={updateStatus.isPending}
                          onClick={() => updateStatus.mutate({ id: request.id, status: "pending" })}
                        >
                          إعادة فتح
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="rounded-3xl">
        <CardHeader>
          <CardTitle>قائمة انتظار الكورسات</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            طلبات واردة من بطاقات الكورسات في الموقع العام.
          </p>
        </CardHeader>
        <CardContent>
          {waiting.isLoading ? (
            <p className="text-sm text-muted-foreground">جارٍ تحميل قائمة الانتظار…</p>
          ) : waiting.isError ? (
            <p className="text-sm text-destructive">تعذر تحميل قائمة الانتظار.</p>
          ) : waitingRows.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
              لا توجد طلبات انتظار بعد.
            </div>
          ) : (
            <div className="space-y-3">
              {waitingRows.map(entry => (
                <div key={entry.id} className="flex flex-col justify-between gap-3 rounded-2xl border border-border/70 p-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{entry.name}</span>
                      <Badge variant="secondary">{entry.course}</Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(entry.createdAt).toLocaleString("ar-EG")}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap gap-x-3 text-sm text-muted-foreground">
                      <span dir="ltr">{entry.phone}</span>
                      {entry.email ? <span dir="ltr">{entry.email}</span> : null}
                    </div>
                    {entry.note ? <p className="mt-1 text-sm">{entry.note}</p> : null}
                  </div>
                  <div className="w-40 shrink-0">
                    <Select
                      value={entry.status}
                      onValueChange={value =>
                        updateWaiting.mutate({
                          id: entry.id,
                          status: value as "pending" | "contacted" | "enrolled",
                        })
                      }
                      disabled={updateWaiting.isPending}
                    >
                      <SelectTrigger className="h-10 rounded-xl" aria-label={`حالة ${entry.name}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">بانتظار المتابعة</SelectItem>
                        <SelectItem value="contacted">تم التواصل</SelectItem>
                        <SelectItem value="enrolled">تم التسجيل</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
