"use client";

import { Flag } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { reportDesign } from "@/lib/actions/inspiration";
import type { Dictionary } from "@/lib/i18n";
import { FormMessage, inputClass } from "../forms";

export function ReportButton({ postId, locale, t }: { postId: string; locale: string; t: Dictionary["inspiration"] }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<{ ok?: boolean; error?: string }>({});
  const [pending, start] = useTransition();
  const router = useRouter();

  const submit = (form: FormData) =>
    start(async () => {
      const res = await reportDesign(locale, postId, String(form.get("reason")), String(form.get("details") ?? ""));
      if (res.needsLogin) {
        router.push(`/${locale}/login?next=${encodeURIComponent(window.location.pathname)}`);
        return;
      }
      setState(res.ok ? { ok: true } : { error: res.error });
    });

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setState({});
          ref.current?.showModal();
        }}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-mist-500 transition-colors hover:text-red-600"
      >
        <Flag className="size-3.5" aria-hidden />
        {t.report}
      </button>
      <dialog
        ref={ref}
        onClick={(e) => e.target === ref.current && ref.current?.close()}
        aria-labelledby="report-title"
        className="project-dialog m-auto w-[min(440px,calc(100vw-2rem))] rounded-3xl bg-white p-0 backdrop:bg-ink-950/60"
      >
        <form action={submit} className="space-y-4 p-6 sm:p-8">
          <h2 id="report-title" className="font-display text-xl font-bold text-ink-900">
            {t.reportTitle}
          </h2>
          {state.ok ? (
            <FormMessage success={t.reportThanks} />
          ) : (
            <>
              <fieldset className="space-y-2">
                <legend className="mb-1 text-sm font-semibold text-ink-800">{t.reportReason}</legend>
                {(Object.keys(t.reasons) as (keyof typeof t.reasons)[]).map((r, i) => (
                  <label key={r} className="flex cursor-pointer items-start gap-3 rounded-xl p-2 text-sm text-ink-800 hover:bg-mist-50">
                    <input type="radio" name="reason" value={r} defaultChecked={i === 0} className="mt-0.5 accent-coral-500" />
                    {t.reasons[r]}
                  </label>
                ))}
              </fieldset>
              <textarea name="details" rows={3} maxLength={1000} placeholder={t.reportDetails} className={inputClass} />
              <FormMessage error={state.error} />
            </>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => ref.current?.close()} className="h-11 rounded-full px-5 text-sm font-semibold text-ink-700 hover:bg-mist-100">
              {state.ok ? "OK" : "×"}
            </button>
            {!state.ok && (
              <button type="submit" disabled={pending} className="h-11 rounded-full bg-ink-900 px-5 text-sm font-bold text-white hover:bg-red-600 disabled:opacity-60">
                {t.reportSend}
              </button>
            )}
          </div>
        </form>
      </dialog>
    </>
  );
}
