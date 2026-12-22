import { useCallback, useEffect, useState } from "react";
import { FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { COOKIE_NAME } from "@shared/const";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { API_BASE_URL } from "@/const";
import { publicErrorMessage } from "@/lib/publicErrorMessage";

const BACKUP_API = `${API_BASE_URL}/api/admin/backups`;

/**
 * Cross-origin browsers can block the HttpOnly cookie (Safari ITP, private
 * mode). The login flow mirrors the same session into sessionStorage, so send
 * it as a Bearer token when present. The server accepts either.
 */
function authHeaders(): Record<string, string> {
  try {
    const raw = sessionStorage.getItem("manus-cookie");
    const prefix = `${COOKIE_NAME}=`;
    const pair = raw?.split(";").find(item => item.trim().startsWith(prefix));
    const token = pair?.trim().slice(prefix.length);
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
}

type BackupSheetStatus = {
  configured: boolean;
  spreadsheetUrl: string | null;
  lastSyncedAt: string | null;
  lastAttemptAt: string | null;
  lastError: string | null;
  lastTables: number;
  lastRows: number;
  syncing: boolean;
};

type BackupStatus = {
  sheet?: BackupSheetStatus;
};

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("ar-EG", {
    dateStyle: "medium",
    timeStyle: "short",
    numberingSystem: "latn",
  }).format(date);
}

/**
 * Admin screen for the live Google Sheets copy of the database. The server
 * mirrors the data after every successful write; this screen only reports the
 * latest sync and links to the spreadsheet.
 */
export default function BackupManager() {
  const [data, setData] = useState<BackupStatus>({});
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch(BACKUP_API, {
        credentials: "include",
        headers: authHeaders(),
      });
      if (!response.ok) throw new Error("تعذر تحميل حالة النسخ الاحتياطي");
      setData((await response.json()) as BackupStatus);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "تعذر تحميل حالة النسخ الاحتياطي",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (loading) {
    return (
      <Card className="admin-card">
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          جارٍ تحميل حالة المزامنة…
        </CardContent>
      </Card>
    );
  }

  if (!data.sheet) return null;

  return (
    <Card className="admin-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileSpreadsheet className="h-5 w-5 text-primary" />
          نسخة Google Sheet المباشرة
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {data.sheet.configured ? (
          <>
            <p className="max-w-3xl text-sm leading-8 text-muted-foreground">
              كل تغيير ناجح في لوحة الإدارة يُحدّث هذا الشيت تلقائياً خلال دقيقة تقريباً.
              الشيت نسخة للقراءة والاسترجاع، والتعديل عليه يدوياً لا يرجع إلى الموقع
              وسيُستبدل في المزامنة التالية.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Button asChild className="rounded-2xl">
                <a href={data.sheet.spreadsheetUrl ?? undefined} target="_blank" rel="noreferrer">
                  <FileSpreadsheet className="me-2 h-4 w-4" />
                  فتح Google Sheet
                </a>
              </Button>
              {data.sheet.lastSyncedAt ? (
                <Badge variant="secondary" className="rounded-full">
                  آخر مزامنة: {formatDate(data.sheet.lastSyncedAt)} · {data.sheet.lastTables} جدول · {data.sheet.lastRows} صف
                </Badge>
              ) : (
                <Badge variant="outline" className="rounded-full">
                  لم تتم المزامنة بعد
                </Badge>
              )}
            </div>
            {data.sheet.lastError ? (
              <p className="text-sm text-destructive">
                آخر محاولة فشلت:{" "}
                {publicErrorMessage(data.sheet.lastError, "Google Sheet غير مهيأ بعد.")}
              </p>
            ) : null}
          </>
        ) : (
          <p className="text-sm leading-7 text-muted-foreground">
            Google Sheet غير مهيأ بعد. التسجيلات تُحفظ في قاعدة البيانات،
            لكن النسخ الاحتياطي إلى Google Sheet سيعمل بعد استكمال إعداد
            المزامنة على السيرفر. تواصل مع مسؤول النظام.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
