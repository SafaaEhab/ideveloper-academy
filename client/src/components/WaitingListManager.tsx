import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { trpc, LIVE_REFETCH_INTERVAL } from "@/lib/trpc";

type WaitingRow = {
  id: number;
  name: string;
  course: "Scratch" | "Robotics" | "Web" | "Python" | "Grade10";
  phone: string;
  email: string | null;
  note: string | null;
  status: "pending" | "contacted" | "enrolled";
  createdAt: string | Date;
};

/**
 * Course waiting-list requests submitted from the public course cards.
 * New public registrations live in the Leads tab; this screen only covers the
 * "join waiting list" path, which had no admin view before.
 */
export default function WaitingListManager() {
  const utils = trpc.useUtils();
  const waiting = trpc.admin.waitingList.useQuery(undefined, {
    retry: false,
    refetchInterval: LIVE_REFETCH_INTERVAL,
  });
  const updateWaiting = trpc.admin.updateWaitingListStatus.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث طلب قائمة الانتظار");
      utils.admin.waitingList.invalidate();
    },
    onError: error => toast.error(error.message),
  });
  const deleteWaiting = trpc.admin.deleteWaitingList.useMutation({
    onSuccess: () => {
      toast.success("تم حذف طلب قائمة الانتظار");
      setConfirmDelete(null);
      setConfirmName("");
      utils.admin.waitingList.invalidate();
    },
    onError: error => toast.error(error.message),
  });

  const [confirmDelete, setConfirmDelete] = useState<WaitingRow | null>(null);
  const [confirmName, setConfirmName] = useState("");
  const rows = (waiting.data ?? []) as WaitingRow[];
  const nameMatches = confirmDelete
    ? confirmName.trim() === confirmDelete.name.trim()
    : false;

  return (
    <>
    <Card className="rounded-3xl">
      <CardHeader>
        <CardTitle>قائمة انتظار الكورسات</CardTitle>
        <p className="mt-1 text-sm text-muted-foreground">
          طلبات واردة من بطاقات الكورسات في الموقع العام. التسجيلات الكاملة
          تظهر في تبويب «العملاء المحتملون».
        </p>
      </CardHeader>
      <CardContent>
        {waiting.isLoading ? (
          <p className="text-sm text-muted-foreground">جارٍ تحميل قائمة الانتظار…</p>
        ) : waiting.isError ? (
          <p className="text-sm text-destructive">تعذر تحميل قائمة الانتظار.</p>
        ) : rows.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
            لا توجد طلبات انتظار بعد.
          </div>
        ) : (
          <div className="space-y-3">
            {rows.map(entry => (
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
                <div className="flex shrink-0 items-center gap-2">
                  <div className="w-40">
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
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive"
                    aria-label={`حذف طلب ${entry.name}`}
                    onClick={() => {
                      setConfirmDelete(entry);
                      setConfirmName("");
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>

    <Dialog
      open={confirmDelete !== null}
      onOpenChange={open => {
        if (!open) {
          setConfirmDelete(null);
          setConfirmName("");
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>حذف طلب قائمة الانتظار؟</DialogTitle>
          <DialogDescription>
            {confirmDelete
              ? `سيُحذف طلب "${confirmDelete.name}" (${confirmDelete.course}) نهائيًا. هذا الإجراء لا يمكن التراجع عنه.`
              : ""}
          </DialogDescription>
        </DialogHeader>
        {confirmDelete ? (
          <div className="space-y-3">
            <div className="rounded-xl border border-border/70 bg-muted/30 p-3 text-sm">
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-muted-foreground">
                <span dir="ltr">{confirmDelete.phone}</span>
                {confirmDelete.email ? <span dir="ltr">{confirmDelete.email}</span> : null}
              </div>
              {confirmDelete.note ? <p className="mt-1">{confirmDelete.note}</p> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="waitlist-delete-confirm">
                اكتب اسم الطلب للتأكيد: <span className="font-semibold">{confirmDelete.name}</span>
              </Label>
              <Input
                id="waitlist-delete-confirm"
                value={confirmName}
                onChange={event => setConfirmName(event.target.value)}
                placeholder={confirmDelete.name}
                autoComplete="off"
              />
            </div>
            {confirmDelete.status === "enrolled" ? (
              <p className="text-sm text-destructive">
                هذا الطلب مسجّل بالفعل ولا يمكن حذفه من هنا.
              </p>
            ) : null}
          </div>
        ) : null}
        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => {
              setConfirmDelete(null);
              setConfirmName("");
            }}
          >
            إلغاء
          </Button>
          <Button
            variant="destructive"
            disabled={
              !confirmDelete ||
              confirmDelete.status === "enrolled" ||
              !nameMatches ||
              deleteWaiting.isPending
            }
            onClick={() => {
              if (!confirmDelete) return;
              deleteWaiting.mutate({ id: confirmDelete.id, confirmName });
            }}
          >
            {deleteWaiting.isPending ? "جارٍ الحذف…" : "حذف الطلب"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </>
  );
}
