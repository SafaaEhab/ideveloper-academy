import { useId, useState } from "react";
import { Award, Loader2, Printer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import Certificate, { printCertificate } from "@/components/Certificate";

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
  const displayName = studentName?.trim() || "Student";
  const displayCourse = courseName?.trim() || "Course";

  if (!complete) return null;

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
      toast.error("The print dialog could not open. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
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
              Certificate of achievement
            </h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Congratulations, {displayName}. Your {displayCourse} certificate
              is ready.
            </p>
          </div>
        </div>

        <Button
          type="button"
          className="h-11 w-full shrink-0 rounded-2xl sm:w-auto"
          onClick={handlePrint}
          disabled={busy}
        >
          {busy ? (
            <Loader2 className="me-2 h-4 w-4 animate-spin" />
          ) : (
            <Printer className="me-2 h-4 w-4" />
          )}
          Download / Print
        </Button>
      </div>

      <div className="relative mt-5">
        <Certificate studentName={displayName} courseName={displayCourse} />
      </div>

      <p className="relative mt-3 text-xs leading-5 text-muted-foreground">
        Opens the print dialog — choose “Save as PDF”. Use A4 landscape, no
        margins, and turn on background graphics for the exact design.
      </p>
    </section>
  );
}
