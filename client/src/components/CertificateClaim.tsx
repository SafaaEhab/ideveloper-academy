import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { Award, Eye, Loader2, Printer, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import Certificate, { printCertificate } from "@/components/Certificate";
import { getCertificateCourse } from "@/lib/certificateCourses";

type CertificateClaimProps = {
  studentName: string;
  courseName: string;
  complete: boolean;
};

/**
 * The course-completion certificate panel. It appears only at 100% and shows
 * the real certificate, followed by the browser print / Save as PDF action.
 */
export default function CertificateClaim({
  studentName,
  courseName,
  complete,
}: CertificateClaimProps) {
  const headingId = useId();
  const [busy, setBusy] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const displayName = studentName?.trim() || "الطالب";
  const displayCourse = courseName?.trim() || "الكورس";

  useEffect(() => {
    if (!previewOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPreviewOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewOpen]);

  // Only courses with a configured certificate can ever claim one; Grade10
  // and both Grade11 tracks intentionally have no certificate.
  if (!complete || !getCertificateCourse(courseName)) return null;

  const handlePrint = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await printCertificate({
        studentName: displayName,
        courseName: displayCourse,
      });
    } catch (error) {
      console.error("[certificate] print failed", error);
      toast.error("تعذّر فتح نافذة الطباعة. جرّب مرة أخرى.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      dir="rtl"
      lang="ar"
      className="relative mt-6 overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/12 via-card to-card p-4 sm:p-6"
      aria-labelledby={headingId}
    >
      <Award className="pointer-events-none absolute -bottom-4 -end-3 h-24 w-24 text-primary/15" />

      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/12 text-primary">
            <Award className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <h3 id={headingId} className="text-lg font-bold">
              شهادة إتمام
            </h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              مبروك يا <bdi>{displayName}</bdi>! شهادة كورس <bdi>{displayCourse}</bdi> جاهزة.
            </p>
          </div>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <Button
            type="button"
            variant="outline"
            className="min-h-11 w-full shrink-0 rounded-2xl sm:w-auto"
            onClick={() => setPreviewOpen(true)}
          >
            <Eye className="me-2 h-4 w-4" />
            عرض الشهادة
          </Button>
          <Button
            type="button"
            className="min-h-11 w-full shrink-0 rounded-2xl sm:w-auto"
            onClick={handlePrint}
            disabled={busy}
          >
            {busy ? (
              <Loader2 className="me-2 h-4 w-4 animate-spin" />
            ) : (
              <Printer className="me-2 h-4 w-4" />
            )}
            تحميل / طباعة
          </Button>
        </div>
      </div>

      <div className="relative mt-5">
        {!previewOpen ? (
          <div className="w-full max-w-full">
            <Certificate studentName={displayName} courseName={displayCourse} />
          </div>
        ) : null}
      </div>

      <p className="relative mt-3 text-xs leading-5 text-muted-foreground">
        تُفتح نافذة الطباعة — اختر «حفظ بصيغة PDF». استخدم A4 أفقي وبدون هوامش
        وفعّل رسومات الخلفية للحصول على التصميم بدقة.
      </p>

      {previewOpen && typeof document !== "undefined"
        ? createPortal(
            <div
              dir="rtl"
              role="dialog"
              aria-modal="true"
              aria-label="عرض الشهادة"
              className="fixed inset-0 z-[200] flex flex-col bg-black/90 p-3 sm:p-6"
              onClick={() => setPreviewOpen(false)}
            >
              <div className="mb-3 flex shrink-0 items-center justify-between gap-3">
                <h4 className="text-base font-bold text-white">عرض الشهادة</h4>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  aria-label="إغلاق"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div
                className="flex-1 overflow-auto rounded-2xl bg-black/30 p-2 sm:p-4"
                onClick={event => event.stopPropagation()}
              >
                <div className="mx-auto w-[1123px] min-w-[1123px] max-w-none">
                  <Certificate
                    studentName={displayName}
                    courseName={displayCourse}
                  />
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </section>
  );
}
