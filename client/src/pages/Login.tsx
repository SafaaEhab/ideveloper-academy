import { useState } from "react";
import { Link, useSearchParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { useAuth } from "@/_core/hooks/useAuth";
import { API_BASE_URL } from "@/const";
import { useDocumentLocale } from "@/hooks/useDocumentLocale";

const MIN_PASSWORD_LENGTH = 8;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Mode = "login" | "signup";

type FieldErrors = {
  name?: string;
  email?: string;
  password?: string;
  form?: string;
};

function arabicServerError(raw: unknown, fallback: string): string {
  const text = typeof raw === "string" ? raw.trim() : "";
  if (!text) return fallback;
  if (/^[\[{]/.test(text)) {
    try {
      const parsed = JSON.parse(text) as unknown;
      const items = Array.isArray(parsed) ? parsed : [parsed];
      const first = items.find(
        item =>
          item &&
          typeof item === "object" &&
          typeof (item as { message?: unknown }).message === "string",
      ) as { message?: string } | undefined;
      if (first?.message && /[\u0600-\u06FF]/.test(first.message)) {
        return first.message;
      }
    } catch {
      return fallback;
    }
    return fallback;
  }
  return /[\u0600-\u06FF]/.test(text) ? text : fallback;
}

export default function Login() {
  useDocumentLocale("ar", "rtl");
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const { refresh } = useAuth();
  const [searchParams] = useSearchParams();

  const explicitReturnTo = searchParams.get("returnTo");
  // Only allow same-site paths — never a full URL or a protocol-relative one,
  // otherwise `returnTo=https://evil…` becomes an open redirect.
  const returnTo =
    explicitReturnTo && explicitReturnTo.startsWith("/") && !explicitReturnTo.startsWith("//")
      ? explicitReturnTo
      : "/student";
  const isSignup = mode === "signup";

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (!email.trim()) next.email = "اكتب البريد الإلكتروني";
    else if (!EMAIL_RE.test(email.trim())) next.email = "اكتب بريدًا إلكترونيًا صحيحًا";
    if (!password) next.password = "اكتب كلمة المرور";
    else if (isSignup && password.length < MIN_PASSWORD_LENGTH) {
      next.password = `كلمة المرور يجب أن تكون ${MIN_PASSWORD_LENGTH} أحرف على الأقل`;
    }
    return next;
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setBusy(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/${isSignup ? "signup" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: email.trim(),
          password,
          name: name.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const message = arabicServerError(
          data?.error,
          isSignup ? "تعذّر إنشاء الحساب. جرّب مرة أخرى." : "تعذّر تسجيل الدخول. جرّب مرة أخرى.",
        );
        if (res.status === 401) {
          setErrors({ password: message });
        } else if (message.includes("بريد") || message.includes("البريد")) {
          setErrors({ email: message });
        } else if (message.includes("كلمة المرور")) {
          setErrors({ password: message });
        } else {
          setErrors({ form: message });
        }
        setBusy(false);
        return;
      }

      // Mirror the session for browsers that block the cookie (Safari ITP,
      // private mode). The server accepts it as a Bearer token.
      try {
        if (data?.token) {
          const { COOKIE_NAME } = await import("@shared/const");
          sessionStorage.setItem("manus-cookie", `${COOKIE_NAME}=${data.token}`);
        }
      } catch {
        // sessionStorage unavailable — the cookie alone still works.
      }

      const result = await refresh();
      // No explicit `returnTo`: send each role to the workspace it can use.
      const role = result?.data?.role;
      const destination =
        explicitReturnTo ??
        (role === "admin"
          ? "/admin"
          : result?.data?.leadAccess
            ? "/leads"
            : role === "instructor"
              ? "/instructor"
              : returnTo);
      window.location.href = destination;
    } catch {
      setErrors({ form: "تعذّر الاتصال بالسيرفر. تحقق من الاتصال وجرّب مرة أخرى." });
      setBusy(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="admin-shell flex min-h-screen items-center justify-center bg-background p-6"
    >
      <Card className="admin-card w-full max-w-md">
        <CardHeader>
          <h1 className="leading-none font-extrabold">
            {isSignup ? "إنشاء حسابك" : "تسجيل الدخول"}
          </h1>
          <CardDescription className="leading-7">
            {isSignup
              ? "أنشئ حساباً للوصول إلى بوابة الطالب."
              : "أهلاً بعودتك — سجّل الدخول للمتابعة."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} noValidate className="space-y-4">
            {isSignup && (
              <div className="space-y-2">
                <Label htmlFor="login-name">الاسم</Label>
                <Input
                  id="login-name"
                  autoComplete="name"
                  value={name}
                  onChange={e => {
                    setName(e.target.value);
                    setErrors(current => ({ ...current, name: undefined, form: undefined }));
                  }}
                  placeholder="اسمك"
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name ? (
                  <p role="alert" className="text-xs text-destructive">
                    {errors.name}
                  </p>
                ) : null}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="login-email">البريد الإلكتروني</Label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={e => {
                  setEmail(e.target.value);
                  setErrors(current => ({ ...current, email: undefined, form: undefined }));
                }}
                placeholder="you@example.com"
                dir="ltr"
                aria-invalid={Boolean(errors.email)}
              />
              {errors.email ? (
                <p role="alert" className="text-xs text-destructive">
                  {errors.email}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="login-password">كلمة المرور</Label>
              <Input
                id="login-password"
                type="password"
                autoComplete={isSignup ? "new-password" : "current-password"}
                value={password}
                onChange={e => {
                  setPassword(e.target.value);
                  setErrors(current => ({ ...current, password: undefined, form: undefined }));
                }}
                placeholder={isSignup ? "8 أحرف على الأقل" : "كلمة المرور"}
                aria-invalid={Boolean(errors.password || errors.form)}
              />
              {errors.password || errors.form ? (
                <p role="alert" className="text-xs text-destructive">
                  {errors.password ?? errors.form}
                </p>
              ) : null}
            </div>

            <Button type="submit" className="h-12 w-full rounded-2xl" disabled={busy}>
              {busy
                ? "جارٍ الانتظار…"
                : isSignup
                  ? "إنشاء الحساب"
                  : "تسجيل الدخول"}
            </Button>
          </form>

          <p className="mt-6 flex flex-wrap items-center justify-center gap-x-1 text-center text-sm text-muted-foreground">
            {isSignup ? "لديك حساب بالفعل؟" : "أول مرة هنا؟"}{" "}
            <button
              type="button"
              className="inline-flex min-h-11 items-center px-2 font-semibold text-primary underline-offset-4 hover:underline"
              onClick={() => {
                setMode(isSignup ? "login" : "signup");
                setPassword("");
                setErrors({});
              }}
            >
              {isSignup ? "تسجيل الدخول" : "إنشاء حساب"}
            </button>
          </p>

          <p className="mt-4 text-center text-sm">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center px-2 text-muted-foreground underline-offset-4 hover:underline"
            >
              العودة إلى الرئيسية
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
