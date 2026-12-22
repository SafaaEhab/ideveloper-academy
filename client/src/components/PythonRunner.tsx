import { useState } from "react";
import { Copy, Loader2, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { formatPythonError } from "@/lib/pythonError";

type Pyodide = {
  runPythonAsync: (code: string) => Promise<unknown>;
  setStdout: (options: { batched: (value: string) => void }) => void;
  setStdin: (options: { stdin: () => string }) => void;
};

type PyodideLoader = () => Promise<Pyodide>;

declare global {
  interface Window {
    loadPyodide?: PyodideLoader;
  }
}

let pyodidePromise: Promise<Pyodide> | null = null;

function loadPyodideRuntime() {
  if (window.loadPyodide) return Promise.resolve(window.loadPyodide());
  if (pyodidePromise) return pyodidePromise;
  pyodidePromise = new Promise<Pyodide>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-pyodide="true"]');
    const script = existing ?? document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js";
    script.async = true;
    script.dataset.pyodide = "true";
    script.onload = () => window.loadPyodide ? window.loadPyodide().then(resolve).catch(reject) : reject(new Error("تعذّر تحميل بيئة تشغيل Python"));
    script.onerror = () => reject(new Error("تعذّر تحميل بيئة تشغيل Python"));
    if (!existing) document.head.appendChild(script);
  });
  return pyodidePromise;
}

type Props = {
  code: string;
  exampleLabel: string;
  runLabel: string;
  copyLabel: string;
  /** Confirmation shown after copying; defaults to `copyLabel`. */
  copiedLabel?: string;
  /** Controlled editor value (used by assignment submissions/grading). */
  value?: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  hideCopy?: boolean;
};

export default function PythonRunner({
  code,
  exampleLabel,
  runLabel,
  copyLabel,
  copiedLabel,
  value: controlledValue,
  onChange,
  readOnly = false,
  hideCopy = false,
}: Props) {
  const [internalValue, setInternalValue] = useState(code);
  const value = controlledValue ?? internalValue;
  const setValue = (next: string) => {
    if (controlledValue === undefined) setInternalValue(next);
    onChange?.(next);
  };
  const [output, setOutput] = useState("");
  const [running, setRunning] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(value);
    toast.success(copiedLabel ?? copyLabel);
  };

  const run = async () => {
    setRunning(true);
    setOutput("");
    try {
      const pyodide = await loadPyodideRuntime();
      let captured = "";
      pyodide.setStdout({ batched: (value) => { captured += `${value}\n`; } });
      pyodide.setStdin({ stdin: () => window.prompt("أدخل قيمة:") ?? "" });
      await pyodide.runPythonAsync(value);
      setOutput(captured || "تم التشغيل بنجاح بدون أي مخرجات مطبوعة.");
      toast.success("تم تشغيل الكود بنجاح");
    } catch (error) {
      setOutput(formatPythonError(error));
      toast.error("راجع الكود وجرّب مرة أخرى");
    } finally {
      setRunning(false);
    }
  };

  const editorHeight = Math.min(320, Math.max(140, value.split("\n").length * 28 + 44));

  return <div className="mt-5 overflow-hidden rounded-2xl bg-slate-950 text-slate-100 shadow-xl">
    <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
      <div className="flex min-w-0 flex-1 items-center gap-2 text-sm font-semibold leading-6">
        <span className="shrink-0 font-mono text-cyan-300">&gt;_</span>
        <span className="min-w-0 break-words">{exampleLabel}</span>
      </div>
      {!hideCopy ? <Button type="button" variant="ghost" size="icon" onClick={copy} className="shrink-0 text-slate-400 hover:bg-white/10 hover:text-white" aria-label={copyLabel}><Copy className="h-4 w-4" /></Button> : null}
    </div>
    <textarea dir="ltr" value={value} onChange={(event) => setValue(event.target.value)} readOnly={readOnly} spellCheck={false} aria-label={exampleLabel} style={{ height: editorHeight }} className="min-h-[220px] w-full resize-none overflow-y-auto border-0 bg-slate-950 p-5 text-left font-mono text-sm leading-7 text-emerald-200 outline-none focus:ring-2 focus:ring-cyan-400 sm:min-h-0" />
    <div className="flex items-center gap-2 border-t border-white/10 p-2.5 sm:p-4">
      <Button type="button" size="sm" variant="secondary" className="min-h-11 flex-1" onClick={run} disabled={running}><Play className="h-4 w-4 shrink-0" />{running ? "جارٍ التحميل…" : runLabel}</Button>
      {!hideCopy ? <Button type="button" size="sm" variant="ghost" className="min-h-11 flex-1 text-slate-300 hover:bg-white/10 hover:text-white" onClick={copy}><Copy className="h-4 w-4 shrink-0" />{copyLabel}</Button> : null}
      {running && <Loader2 className="h-4 w-4 shrink-0 animate-spin text-cyan-300" />}
    </div>
    <div aria-live="polite">
      {output && (
        <pre dir="ltr" className="max-h-64 overflow-auto border-t border-white/10 bg-slate-900 px-5 py-4 text-left text-sm leading-7 whitespace-pre-wrap text-cyan-100">{output}</pre>
      )}
    </div>
  </div>;
}
