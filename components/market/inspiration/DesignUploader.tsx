"use client";

import { ImagePlus, Loader2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { publishDesign } from "@/lib/actions/inspiration";
import { getBrowserClient } from "@/lib/supabase/client";
import { format, type Dictionary, type Locale } from "@/lib/i18n";
import type { Category } from "@/lib/market/inspiration";
import { Field, FormMessage, inputClass } from "../forms";

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_EDGE = 2000;

/** Downscales large images to MAX_EDGE (JPEG); GIFs are kept as-is to preserve animation. */
async function optimise(file: File): Promise<Blob> {
  if (file.type === "image/gif") return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 1_500_000) return file;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff"; // flatten transparency for JPEG
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b ?? file), "image/jpeg", 0.86));
}

export function DesignUploader({ locale, d, userId, categories }: { locale: Locale; d: Dictionary; userId: string; categories: Category[] }) {
  const t = d.portfolio;
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<{ file: File; preview: string }[]>([]);
  const [error, setError] = useState<string>();
  const [status, setStatus] = useState<string>();

  useEffect(() => () => files.forEach((f) => URL.revokeObjectURL(f.preview)), [files]);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    setError(undefined);
    const incoming = Array.from(list);
    if (incoming.some((f) => !TYPES.includes(f.type))) setError(t.errorType);
    const ok = incoming.filter((f) => TYPES.includes(f.type)).map((file) => ({ file, preview: URL.createObjectURL(file) }));
    setFiles((cur) => {
      const next = [...cur, ...ok];
      if (next.length > 8) setError(t.errorTooMany);
      return next.slice(0, 8);
    });
  };

  const submit = async (form: FormData) => {
    setError(undefined);
    const title = String(form.get("title") ?? "").trim();
    if (title.length < 3 || title.length > 90) return setError(t.errorTitle);
    if (files.length === 0) return setError(t.errorNoImages);
    if (!form.get("ownership")) return setError(t.errorOwnership);

    const postId = crypto.randomUUID();
    const supabase = getBrowserClient();
    const paths: string[] = [];
    try {
      for (let i = 0; i < files.length; i++) {
        setStatus(format(t.uploading, { n: i + 1, total: files.length }));
        const blob = await optimise(files[i].file);
        const ext = blob.type === "image/gif" ? "gif" : blob.type === "image/png" ? "png" : blob.type === "image/webp" ? "webp" : "jpg";
        const path = `${userId}/${postId}/${String(i).padStart(2, "0")}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: upErr } = await supabase.storage.from("inspiration").upload(path, blob, { contentType: blob.type || "image/jpeg", upsert: false });
        if (upErr) throw upErr;
        paths.push(path);
      }
      setStatus(t.publishing);
      const res = await publishDesign(locale, {
        id: postId,
        title,
        description: String(form.get("description") ?? ""),
        categoryId: Number(form.get("category")) || null,
        tags: String(form.get("tags") ?? ""),
        paths,
        ownership: Boolean(form.get("ownership")),
      });
      if (res.error) throw new Error(res.error);
      router.push(`/${locale}/dashboard/portfolio`);
      router.refresh();
    } catch (e) {
      if (paths.length) await supabase.storage.from("inspiration").remove(paths); // no orphan files
      setError(e instanceof Error && e.message && !e.message.startsWith("new row") ? e.message : t.errorUpload);
      setStatus(undefined);
    }
  };

  const busy = Boolean(status);

  return (
    <form action={submit} className="space-y-6">
      <section className="space-y-5 rounded-3xl bg-white p-6 ring-1 ring-mist-200 sm:p-8">
        <Field label={t.fieldImages} htmlFor="images" hint={t.fieldImagesHint}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {files.map((f, i) => (
              <div key={f.preview} className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-mist-100 ring-1 ring-mist-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.preview} alt="" className="size-full object-cover" />
                {i === 0 && <span className="absolute start-2 top-2 rounded-full bg-ink-900 px-2 py-0.5 text-[0.65rem] font-bold text-white">Cover</span>}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setFiles((cur) => cur.filter((_, j) => j !== i))}
                  aria-label={t.removeImage}
                  className="absolute end-2 top-2 grid size-7 place-items-center rounded-full bg-white/90 text-ink-900 shadow hover:bg-red-600 hover:text-white"
                >
                  <X className="size-3.5" aria-hidden />
                </button>
              </div>
            ))}
            {files.length < 8 && (
              <button
                type="button"
                disabled={busy}
                onClick={() => inputRef.current?.click()}
                className="grid aspect-[4/3] place-items-center rounded-2xl border-2 border-dashed border-mist-300 text-sm font-semibold text-mist-600 transition-colors hover:border-brand-500 hover:text-brand-700"
              >
                <span className="flex flex-col items-center gap-1.5">
                  <ImagePlus className="size-6" aria-hidden />
                  {t.addImages}
                </span>
              </button>
            )}
          </div>
          <input
            ref={inputRef}
            id="images"
            type="file"
            accept={TYPES.join(",")}
            multiple
            className="sr-only"
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </Field>

        <Field label={t.fieldTitle} htmlFor="title">
          <input id="title" name="title" required minLength={3} maxLength={90} placeholder={t.fieldTitlePlaceholder} className={inputClass} />
        </Field>
        <Field label={t.fieldDescription} htmlFor="description">
          <textarea id="description" name="description" rows={4} maxLength={2000} placeholder={t.fieldDescriptionPlaceholder} className={inputClass} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t.fieldCategory} htmlFor="category">
            <select id="category" name="category" className={inputClass} defaultValue="">
              <option value="">—</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {locale === "ar" ? c.name_ar : c.name_fr}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t.fieldTags} htmlFor="tags" hint={t.fieldTagsHint}>
            <input id="tags" name="tags" maxLength={200} className={inputClass} />
          </Field>
        </div>
        <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-mist-50 p-4 text-sm text-ink-800 ring-1 ring-mist-200">
          <input type="checkbox" name="ownership" required className="mt-0.5 size-4 accent-brand-600" />
          {t.ownership}
        </label>
      </section>

      <FormMessage error={error} />
      <button
        type="submit"
        disabled={busy}
        className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ink-900 px-8 font-bold text-white transition-colors hover:bg-coral-500 hover:text-ink-950 disabled:opacity-70"
      >
        {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {status ?? t.publish}
      </button>
    </form>
  );
}
